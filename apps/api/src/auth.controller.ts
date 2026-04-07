import { Body, Controller, Get, Post } from '@nestjs/common';
import { marketplaceService } from './marketplace-service.js';

@Controller('/api/v1/auth')
export class AuthController {
  @Get('/providers')
  getProviders() {
    return {
      providers: marketplaceService.getAuthProviders(),
      mode: marketplaceService.isDatabaseEnabled() ? 'database' : 'demo',
    };
  }

  @Post('/email/start')
  startEmailSignIn(@Body() body: { email?: string }) {
    return marketplaceService.startEmailSignIn(body.email ?? '');
  }

  @Post('/email/verify')
  verifyEmail(@Body() body: { email?: string; code?: string }) {
    return marketplaceService.verifyEmailSignIn(body.email ?? '', body.code ?? '');
  }
}
