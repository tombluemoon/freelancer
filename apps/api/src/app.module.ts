import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AppController } from './app.controller.js';
import { ApplicationsController } from './applications.controller.js';
import { AuthController } from './auth.controller.js';
import { ListingsController } from './listings.controller.js';
import { MeController } from './me.controller.js';
import { MockStore } from './mock-store.js';
import { ThreadsController } from './threads.controller.js';

@Module({
  controllers: [
    AppController,
    AuthController,
    MeController,
    ListingsController,
    ApplicationsController,
    ThreadsController,
    AdminController,
  ],
  providers: [MockStore],
})
export class AppModule {}
