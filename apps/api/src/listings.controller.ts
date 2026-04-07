import { Body, Controller, Get, Headers, NotFoundException, Param, Patch, Post, Query } from '@nestjs/common';
import { listingInputSchema, type ListingInput } from '@freelancer/shared';
import { requireUser } from './current-user.js';
import { marketplaceService } from './marketplace-service.js';

@Controller('/api/v1/listings')
export class ListingsController {
  @Get()
  listListings(
    @Query('keyword') keyword?: string,
    @Query('country') country?: string,
    @Query('city') city?: string,
    @Query('workMode') workMode?: string,
  ) {
    return marketplaceService.listPublicListings({ keyword, country, city, workMode });
  }

  @Get('/:listingId')
  async getListing(@Param('listingId') listingId: string) {
    const listing = await marketplaceService.getListing(listingId);
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    return listing;
  }

  @Post()
  async createListing(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: ListingInput,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    return marketplaceService.createListing(user.id, listingInputSchema.parse(body));
  }

  @Patch('/:listingId')
  async updateListing(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('listingId') listingId: string,
    @Body() body: Partial<ListingInput>,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    const listing = await marketplaceService.updateListing(user.id, listingId, body);
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return listing;
  }

  @Post('/:listingId/publish')
  async publishListing(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('listingId') listingId: string,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    const listing = await marketplaceService.publishListing(user.id, listingId);
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return listing;
  }

  @Post('/:listingId/close')
  async closeListing(
    @Headers('x-demo-user-id') userId: string | undefined,
    @Headers('authorization') authorization: string | undefined,
    @Param('listingId') listingId: string,
  ) {
    const user = await requireUser(marketplaceService, userId, authorization);
    const listing = await marketplaceService.closeListing(user.id, listingId);
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return listing;
  }
}
