import { Module } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { AccountsController } from './accounts.controller';

@Module({
  controllers: [AccountsController],
  providers: [AccountsService],
})
/**
 * Module que expõe o fluxo de criação e listagem de contas.
 */
export class AccountsModule {}
