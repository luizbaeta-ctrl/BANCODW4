import {
  INestApplication,
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  /**
   * Opens the Prisma database connection when the NestJS runtime starts.
   */
  async onModuleInit() {
    await this.$connect();
  }

  /**
   * Closes the Prisma connection when NestJS tears down the module.
   */
  async onModuleDestroy() {
    await this.$disconnect();
  }

  /**
   * Hooks into the Node lifecycle so Prisma disconnects gracefully on shutdown.
   */
  async enableShutdownHooks(app: INestApplication) {
    // Since Prisma 5.0.0, we should use process events directly
    process.on('beforeExit', async () => {
      await this.$disconnect();
      await app.close();
    });
  }
}
