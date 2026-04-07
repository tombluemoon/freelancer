import {
  canAccessThread,
  canApplyToListing,
  canPublishListing,
  canSendMessage,
  demoApplications,
  demoHirerProfiles,
  demoListings,
  demoThreads,
  demoUsers,
} from '@freelancer/shared';

describe('domain rules', () => {
  it('allows publishing when a hirer profile is complete', () => {
    expect(canPublishListing(demoHirerProfiles[0])).toBe(true);
  });

  it('prevents a duplicate application for the same listing and seeker', () => {
    expect(canApplyToListing(demoListings[0], demoApplications, demoUsers[0].id)).toBe(false);
  });

  it('allows thread access for participants', () => {
    expect(canAccessThread(demoThreads[0], demoUsers[0])).toBe(true);
  });

  it('allows messages in an unlocked participant thread', () => {
    expect(canSendMessage(demoThreads[0], demoUsers[0])).toBe(true);
  });
});
