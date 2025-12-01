import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Account } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

type AccountWithoutPassword = Omit<Account, 'passwordHash'>;

@Injectable()
export class AccountsService {
  private readonly logger = new Logger(AccountsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persists a new account after hashing the password and normalizing payload data.
   * @param dto Account data coming from the HTTP layer.
   * @throws ConflictException when unique constraints (email/CPF/CNPJ) are violated.
   */
  async create(dto: CreateAccountDto): Promise<Account> {
    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      return await this.prisma.account.create({
        data: {
          username: dto.username,
          email: dto.email.toLowerCase(),
          passwordHash,
          personType: dto.personType,
          cpf: dto.personType === 'fisica' ? dto.cpf ?? null : null,
          cnpj: dto.personType === 'juridica' ? dto.cnpj ?? null : null,
        },
      });
    } catch (error) {
      this.logger.error(
        'Erro ao criar conta',
        error instanceof Error ? error.stack : error
      );
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email, CPF ou CNPJ já cadastrado. Verifique os dados e tente novamente.'
        );
      }

      throw new InternalServerErrorException(
        'Não foi possível criar a conta. Tente novamente mais tarde.',
        { cause: error }
      );
    }
  }

  /**
   * Retrieves every account sorted by creation date without exposing password hashes.
   * @returns Array of accounts stripped from sensitive fields.
   */
  async findAll(): Promise<AccountWithoutPassword[]> {
    const accounts = await this.prisma.account.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return accounts.map((account) => this.stripPassword(account));
  }

  /**
   * Finds a single account by identifier.
   * @param id Account identifier.
   */
  async findOne(id: string): Promise<AccountWithoutPassword> {
    try {
      const account = await this.prisma.account.findUnique({
        where: { id },
      });

      if (!account) {
        throw new NotFoundException('Conta não encontrada.');
      }

      return this.stripPassword(account);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.handlePrismaError(error, 'Erro ao buscar conta');
    }
  }

  /**
   * Updates an existing account, hashing the password when provided.
   * @param id Account identifier.
   * @param dto Validated payload coming from the controller.
   */
  async update(
    id: string,
    dto: UpdateAccountDto
  ): Promise<AccountWithoutPassword> {
    const passwordHash = dto.password
      ? await bcrypt.hash(dto.password, 10)
      : undefined;

    try {
      const account = await this.prisma.account.update({
        where: { id },
        data: {
          username: dto.username,
          email: dto.email.toLowerCase(),
          personType: dto.personType,
          cpf: dto.personType === 'fisica' ? dto.cpf ?? null : null,
          cnpj: dto.personType === 'juridica' ? dto.cnpj ?? null : null,
          ...(passwordHash ? { passwordHash } : {}),
        },
      });

      return this.stripPassword(account);
    } catch (error) {
      this.handlePrismaError(error, 'Erro ao atualizar conta');
    }
  }

  /**
   * Removes an account by identifier.
   * @param id Account identifier.
   */
  async remove(id: string): Promise<void> {
    try {
      await this.prisma.account.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error, 'Erro ao deletar conta');
    }
  }

  private stripPassword(account: Account): AccountWithoutPassword {
    const { passwordHash, ...rest } = account;
    return rest;
  }

  private handlePrismaError(error: unknown, logMessage: string): never {
    this.logger.error(
      logMessage,
      error instanceof Error ? error.stack : error
    );

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'Email, CPF ou CNPJ já cadastrado. Verifique os dados e tente novamente.'
        );
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Conta não encontrada.');
      }
    }

    throw new InternalServerErrorException(
      'Não foi possível concluir a operação. Tente novamente mais tarde.',
      { cause: error }
    );
  }
}
