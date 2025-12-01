import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  /**
   * Creates an account using the validated request payload.
   * @param dto Data transfer object validated by Nest pipes.
   */
  @Post()
  async create(@Body() dto: CreateAccountDto) {
    const { passwordHash, ...account } = await this.accountsService.create(dto);
    return account;
  }

  /**
   * Lists all registered accounts.
   * @returns Accounts without password hashes.
   */
  @Get()
  async findAll() {
    return this.accountsService.findAll();
  }

  /**
   * Returns a single account by UUID.
   * @param id UUID identifier.
   */
  @Get(':id')
  async findOne(
    @Param('id') id: string
  ) {
    return this.accountsService.findOne(id);
  }

  /**
   * Updates an existing account and returns the sanitized entity.
   * @param id UUID identifier.
   * @param dto Validated payload.
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateAccountDto
  ) {
    return this.accountsService.update(id, dto);
  }

  /**
   * Deletes an account by UUID.
   * @param id UUID identifier.
   */
  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param('id') id: string
  ): Promise<void> {
    await this.accountsService.remove(id);
  }
}
