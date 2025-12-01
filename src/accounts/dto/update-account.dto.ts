import { IsEmail, IsEnum, IsOptional, IsString, Length, ValidateIf } from 'class-validator';
import { PersonType } from '@prisma/client';

export class UpdateAccountDto {
  @IsString()
  @Length(1, 120)
  username!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  @Length(6, 100)
  password?: string;

  @IsEnum(PersonType)
  personType!: PersonType;

  @ValidateIf((o) => o.personType === 'fisica')
  @IsString()
  @Length(11, 11)
  cpf?: string;

  @ValidateIf((o) => o.personType === 'juridica')
  @IsString()
  @Length(14, 14)
  cnpj?: string;
}
