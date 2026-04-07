import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { User } from '@freelancer/shared';
import type { MarketplaceService } from './marketplace-service.js';
import { parseSessionToken } from './session-token.js';

export async function requireUser(
  service: MarketplaceService,
  userId?: string,
  authorization?: string,
): Promise<User> {
  const bearerToken = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null;
  const resolvedUserId = userId ?? parseSessionToken(bearerToken);

  if (!resolvedUserId) {
    throw new BadRequestException('Missing x-demo-user-id header or Bearer token');
  }

  const user = await service.getUser(resolvedUserId);
  if (!user) {
    throw new BadRequestException('Unknown demo user');
  }

  if (user.suspended) {
    throw new ForbiddenException('Suspended users cannot access this resource');
  }

  return user;
}
