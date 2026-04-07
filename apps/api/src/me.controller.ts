import { Body, Controller, Get, Headers, Patch } from '@nestjs/common';
import { seekerProfileSchema, hirerProfileSchema, type HirerProfileInput, type SeekerProfileInput } from '@freelancer/shared';
import { requireUser } from './current-user.js';
import { marketplaceService } from './marketplace-service.js';

@Controller('/api/v1')
export class MeController {
  @Get('/me')
  async getMe(@Headers('x-demo-user-id') userId?: string, @Headers('authorization') authorization?: string) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return {
      user,
      seekerProfile: await marketplaceService.getSeekerProfile(user.id),
      hirerProfile: await marketplaceService.getHirerProfile(user.id),
    };
  }

  @Patch('/me/seeker-profile')
  async upsertSeekerProfile(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: SeekerProfileInput,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.upsertSeekerProfile(user.id, seekerProfileSchema.parse(body));
  }

  @Patch('/me/hirer-profile')
  async upsertHirerProfile(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: HirerProfileInput,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.upsertHirerProfile(user.id, hirerProfileSchema.parse(body));
  }
}
