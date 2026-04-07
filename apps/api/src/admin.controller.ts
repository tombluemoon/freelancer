import { Body, Controller, ForbiddenException, Get, Headers, Post } from '@nestjs/common';
import { requireUser } from './current-user.js';
import { marketplaceService } from './marketplace-service.js';

@Controller('/api/v1/admin')
export class AdminController {
  @Get('/users')
  async listUsers(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    if (!user.enabledRoles.includes('admin')) {
      throw new ForbiddenException();
    }

    return marketplaceService.listUsers();
  }

  @Get('/listings')
  async listListings(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    if (!user.enabledRoles.includes('admin')) {
      throw new ForbiddenException();
    }

    return marketplaceService.listListingsForAdmin();
  }

  @Get('/reports')
  async listReports(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    if (!user.enabledRoles.includes('admin')) {
      throw new ForbiddenException();
    }

    return marketplaceService.listReports();
  }

  @Post('/moderation-actions')
  async createAction(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: { action: 'suspend-user' | 'hide-listing' | 'lock-thread'; targetId: string; reason: string },
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    if (!user.enabledRoles.includes('admin')) {
      throw new ForbiddenException();
    }

    return marketplaceService.createAdminAction(user.id, body.action, body.targetId, body.reason);
  }
}
