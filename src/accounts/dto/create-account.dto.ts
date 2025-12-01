import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * DTO responsável por validar a carga útil de criação de contas.
 */
export class CreateAccountDto {
  @IsString()
  @MinLength(3)
  username!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(7)
  password!: string;

  @IsIn(['fisica', 'juridica'])
  personType!: 'fisica' | 'juridica';

  @ValidateIf((dto) => dto.personType === 'fisica')
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/\D/g, '') : value))
  @Matches(/^\d{11}$/, {
    message: 'cpf must contain exactly 11 digits',
  })
  cpf?: string;

  @ValidateIf((dto) => dto.personType === 'juridica')
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/\D/g, '') : value))
  @Matches(/^\d{14}$/, {
    message: 'cnpj must contain exactly 14 digits',
  })
  cnpj?: string;
}
