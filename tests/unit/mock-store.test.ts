import { MockStore } from '../../apps/api/src/mock-store.js';

const listingInput = {
  title: 'Weekend Runner',
  description: 'Help with venue setup, delivery runs, and event floor support over the weekend.',
  category: 'Events',
  skills: ['Running', 'Support'],
  compensationType: 'daily' as const,
  compensationAmount: 'JPY 16000',
  workMode: 'on-site' as const,
  remote: false,
  country: 'Japan',
  city: 'Tokyo',
  timezone: 'Asia/Tokyo',
  languageRequirements: ['English'],
};

describe('MockStore', () => {
  it('covers listing, application, messaging, and moderation flows', () => {
    const store = new MockStore();

    expect(store.getUser('user-seeker-1')?.email).toBe('seeker@example.com');
    expect(store.listUsers()).toHaveLength(3);
    expect(store.listPublicListings()).toHaveLength(2);
    store.listings.push({ ...store.listings[0], id: 'draft-listing', status: 'draft' });
    expect(store.listPublicListings().some((listing) => listing.id === 'draft-listing')).toBe(false);
    expect(store.listPublicListings({ keyword: 'conference' })).toHaveLength(1);
    expect(store.listPublicListings({ country: 'Japan', city: 'Tokyo', workMode: 'on-site' })).toHaveLength(1);
    expect(store.listPublicListings({ city: 'Osaka' })).toHaveLength(0);
    expect(store.listPublicListings({ workMode: 'hybrid' })).toHaveLength(0);
    expect(store.listPublicListings({ country: 'France' })).toHaveLength(0);
    expect(store.getListing('listing-1')?.title).toContain('Bilingual');
    expect(store.getSeekerProfile('user-seeker-1')?.headline).toContain('bilingual');
    expect(store.getSeekerProfile('missing')).toBeNull();
    expect(store.getHirerProfile('user-hirer-1')?.organizationName).toContain('North Star');
    expect(store.getHirerProfile('missing')).toBeNull();

    const createdSeeker = store.upsertSeekerProfile('new-user', {
      headline: 'Field helper',
      bio: 'I can support logistics, customer handoff, and fast-paced gig assignments.',
      skills: ['Logistics'],
      languages: ['English'],
      preferredLocations: ['Tokyo'],
      workModes: ['remote'],
      compensationExpectation: 'Hourly',
      availability: 'Flexible',
    });
    expect(createdSeeker.userId).toBe('new-user');
    expect(
      store.upsertSeekerProfile('new-user', {
        ...createdSeeker,
        headline: 'Updated helper',
      }).headline,
    ).toBe('Updated helper');

    const createdHirer = store.upsertHirerProfile('new-hirer', {
      profileType: 'individual',
      organizationName: 'Aya',
      contactName: 'Aya',
      summary: 'I need help with event preparation and guest support on busy days.',
      website: '',
      country: 'Japan',
      city: 'Osaka',
      verified: false,
    });
    expect(createdHirer.website).toBeUndefined();
    expect(
      store.upsertHirerProfile('new-hirer', {
        ...createdHirer,
        summary: 'Updated summary for recurring event needs.',
        website: 'https://example.com',
      }).website,
    ).toBe('https://example.com');

    expect(() => store.createListing('user-seeker-1', listingInput)).toThrow('HIRER_PROFILE_INCOMPLETE');

    const draft = store.createListing('user-hirer-1', listingInput);
    expect(draft.status).toBe('draft');
    expect(store.updateListing('user-seeker-1', draft.id, { title: 'Denied' })).toBeNull();
    expect(store.updateListing('user-hirer-1', draft.id, { title: 'Updated Weekend Runner' })?.title).toBe(
      'Updated Weekend Runner',
    );
    expect(store.publishListing('user-seeker-1', draft.id)).toBeNull();
    expect(store.publishListing('user-hirer-1', draft.id)?.status).toBe('published');
    expect(store.closeListing('user-seeker-1', draft.id)).toBeNull();
    expect(store.closeListing('user-hirer-1', draft.id)?.status).toBe('closed');

    expect(() => store.createApplication('missing-listing', 'user-seeker-1', { coverNote: 'I can help here.' })).toThrow(
      'LISTING_NOT_FOUND',
    );
    expect(() =>
      store.createApplication('listing-1', 'user-seeker-1', {
        coverNote: 'I already applied for this opportunity before.',
      }),
    ).toThrow('APPLICATION_NOT_ALLOWED');

    const application = store.createApplication('listing-2', 'user-seeker-1', {
      coverNote: 'I have relevant research experience and can begin this week.',
    });
    expect(application.status).toBe('submitted');
    expect(store.listApplicationsForSeeker('user-seeker-1').length).toBeGreaterThan(1);
    expect(store.listApplicationsForHirer('user-hirer-1').length).toBeGreaterThan(1);
    expect(store.updateApplicationStatus('user-seeker-1', application.id, 'accepted')).toBeNull();
    expect(store.updateApplicationStatus('user-hirer-1', 'missing-application', 'accepted')).toBeNull();
    expect(store.updateApplicationStatus('user-hirer-1', application.id, 'accepted')?.status).toBe('accepted');

    const userThreads = store.listThreadsForUser('user-seeker-1');
    expect(userThreads.length).toBeGreaterThan(0);
    expect(store.listMessages('thread-1').length).toBeGreaterThan(0);
    expect(() => store.createMessage('user-seeker-1', 'missing-thread', { body: 'Hello' })).toThrow(
      'THREAD_WRITE_FORBIDDEN',
    );

    const lockedThread = userThreads[0];
    lockedThread.locked = true;
    expect(() => store.createMessage('user-seeker-1', lockedThread.id, { body: 'Hello again' })).toThrow(
      'THREAD_WRITE_FORBIDDEN',
    );
    lockedThread.locked = false;

    expect(store.createMessage('user-seeker-1', lockedThread.id, { body: 'Message delivered.' }).body).toBe(
      'Message delivered.',
    );

    expect(store.listReports()).toHaveLength(1);
    expect(store.listListingsForAdmin().length).toBeGreaterThan(0);

    expect(store.createAdminAction('user-admin-1', 'suspend-user', 'user-seeker-1', 'Unsafe behavior').action).toBe(
      'suspend-user',
    );
    expect(store.getUser('user-seeker-1')?.suspended).toBe(true);
    expect(store.createAdminAction('user-admin-1', 'hide-listing', 'listing-2', 'Hidden').action).toBe(
      'hide-listing',
    );
    expect(store.getListing('listing-2')?.status).toBe('closed');
    expect(store.createAdminAction('user-admin-1', 'lock-thread', lockedThread.id, 'Locked').action).toBe(
      'lock-thread',
    );
    expect(store.listThreadsForUser('user-seeker-1').find((thread) => thread.id === lockedThread.id)?.locked).toBe(
      true,
    );
    expect(store.createAdminAction('user-admin-1', 'lock-thread', 'missing-thread', 'Ignored').action).toBe(
      'lock-thread',
    );
    expect(store.createAdminAction('user-admin-1', 'suspend-user', 'missing-user', 'Ignored').action).toBe(
      'suspend-user',
    );
    expect(store.createAdminAction('user-admin-1', 'hide-listing', 'missing-listing', 'Ignored').action).toBe(
      'hide-listing',
    );
  });
});
