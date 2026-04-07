import { Body, Controller, Get, Headers, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { applicationInputSchema, type ApplicationInput, type ApplicationStatus } from '@freelancer/shared';
import { requireUser } from './current-user.js';
import { marketplaceService } from './marketplace-service.js';

@Controller('/api/v1')
export class ApplicationsController {
  @Post('/listings/:listingId/applications')
  async createApplication(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('listingId') listingId: string,
    @Body() body: ApplicationInput,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.createApplication(listingId, user.id, applicationInputSchema.parse(body));
  }

  @Get('/me/applications')
  async listMyApplications(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.listApplicationsForSeeker(user.id);
  }

  @Get('/me/received-applications')
  async listReceivedApplications(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.listApplicationsForHirer(user.id);
  }

  @Patch('/applications/:applicationId')
  async updateApplication(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('applicationId') applicationId: string,
    @Body() body: { status: ApplicationStatus },
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    const application = await marketplaceService.updateApplicationStatus(user.id, applicationId, body.status);
    if (!application) {
      throw new NotFoundException('Application not found');
    }
    return application;
  }
}
