import * as shared from '../../packages/shared/src/index.ts';

describe('shared domain and exports', () => {
  it('exports supported constants and mock data', () => {
    expect(shared.SUPPORTED_LOCALES).toEqual(['en', 'ja']);
    expect(shared.WORK_MODES).toEqual(['on-site', 'remote', 'hybrid']);
    expect(shared.COMPENSATION_TYPES).toEqual(['fixed', 'hourly', 'daily']);
    expect(shared.LISTING_STATUSES).toEqual(['draft', 'published', 'closed']);
    expect(shared.APPLICATION_STATUSES).toEqual(['submitted', 'reviewing', 'accepted', 'rejected']);
    expect(shared.HIRER_PROFILE_TYPES).toEqual(['individual', 'company']);
    expect(shared.AUTH_PROVIDERS).toEqual(['email', 'google', 'apple', 'line']);
    expect(shared.demoUsers).toHaveLength(3);
    expect(shared.demoAuthIdentities).toHaveLength(2);
    expect(shared.demoSeekerProfiles).toHaveLength(1);
    expect(shared.demoHirerProfiles).toHaveLength(1);
    expect(shared.demoListings).toHaveLength(2);
    expect(shared.demoApplications).toHaveLength(1);
    expect(shared.demoThreads).toHaveLength(1);
    expect(shared.demoMessages).toHaveLength(1);
    expect(shared.demoReports).toHaveLength(1);
    expect(shared.demoAdminActions).toHaveLength(0);
    expect(shared.DEMO_ACCOUNT_IDS.seeker).toBe('user-seeker-1');
  });

  it('loads the shared barrel file directly', async () => {
    const barrel = await import('../../packages/shared/src/index.ts');
    expect(barrel.AUTH_PROVIDERS).toContain('email');
  });

  it('validates listing, profile, application, and message schemas', () => {
    expect(
      shared.listingInputSchema.parse({
        title: 'Freelance Designer',
        description: 'Create campaign visuals and adapt branded social graphics for a two-week launch.',
        category: 'Design',
        skills: ['Figma'],
        compensationType: 'fixed',
        compensationAmount: 'USD 500',
        workMode: 'remote',
        remote: true,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
      }).title,
    ).toBe('Freelance Designer');

    expect(() => shared.listingInputSchema.parse({ title: 'x' })).toThrow();

    expect(
      shared.seekerProfileSchema.parse({
        headline: 'Fast support worker',
        bio: 'I support retail events and customer operations with English and Japanese coverage.',
        skills: ['Support'],
        languages: ['English'],
        preferredLocations: ['Tokyo'],
        workModes: ['remote'],
        compensationExpectation: 'Hourly',
        availability: 'Weekends',
      }).headline,
    ).toBe('Fast support worker');

    expect(
      shared.hirerProfileSchema.parse({
        profileType: 'individual',
        organizationName: 'Solo Founder',
        contactName: 'Aya',
        summary: 'I need short-term help for pop-up events and customer-facing tasks.',
        website: '',
        country: 'Japan',
        city: 'Tokyo',
      }).profileType,
    ).toBe('individual');

    expect(shared.applicationInputSchema.parse({ coverNote: 'I can help with this assignment.' }).coverNote).toContain(
      'help',
    );
    expect(shared.messageInputSchema.parse({ body: 'Hello there' }).body).toBe('Hello there');
  });

  it('covers shared rule branches', () => {
    const incompleteHirer = {
      ...shared.demoHirerProfiles[0],
      summary: '',
    };

    expect(shared.canPublishListing(null)).toBe(false);
    expect(shared.canPublishListing(incompleteHirer)).toBe(false);
    expect(shared.canPublishListing(shared.demoHirerProfiles[0])).toBe(true);

    expect(shared.canApplyToListing(shared.demoListings[0], shared.demoApplications, 'user-seeker-1')).toBe(false);
    expect(
      shared.canApplyToListing(
        {
          ...shared.demoListings[0],
          id: 'listing-new',
        },
        shared.demoApplications,
        'user-seeker-1',
      ),
    ).toBe(true);
    expect(
      shared.canApplyToListing(
        {
          ...shared.demoListings[0],
          status: 'closed',
        },
        [],
        'new-user',
      ),
    ).toBe(false);

    expect(shared.canAccessThread(shared.demoThreads[0], shared.demoUsers[0])).toBe(true);
    expect(
      shared.canAccessThread(shared.demoThreads[0], {
        ...shared.demoUsers[2],
        enabledRoles: ['admin'],
      }),
    ).toBe(true);
    expect(
      shared.canAccessThread(shared.demoThreads[0], {
        ...shared.demoUsers[0],
        id: 'outsider',
        enabledRoles: ['seeker'],
      }),
    ).toBe(false);

    expect(shared.canSendMessage(shared.demoThreads[0], shared.demoUsers[0])).toBe(true);
    expect(shared.canSendMessage({ ...shared.demoThreads[0], locked: true }, shared.demoUsers[0])).toBe(false);
    expect(shared.canSendMessage(shared.demoThreads[0], { ...shared.demoUsers[0], suspended: true })).toBe(false);

    expect(shared.listingIsPublic(shared.demoListings[0])).toBe(true);
    expect(shared.listingIsPublic({ ...shared.demoListings[0], status: 'draft' })).toBe(false);
    expect(shared.threadHasMessages('thread-1', shared.demoMessages)).toBe(true);
    expect(shared.threadHasMessages('thread-missing', shared.demoMessages)).toBe(false);
  });
});
