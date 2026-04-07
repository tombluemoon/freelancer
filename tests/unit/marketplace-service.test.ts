import { createHash } from 'node:crypto';
import { demoListings } from '@freelancer/shared';
import { MarketplaceService } from '../../apps/api/src/marketplace-service.js';

function createDbService() {
  const service = new MarketplaceService();
  const prisma = {
    user: {
      upsert: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    emailLoginCode: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    seekerProfile: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    hirerProfile: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    jobListing: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    application: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    conversationThread: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    message: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    report: {
      findMany: vi.fn(),
    },
    adminAction: {
      create: vi.fn(),
    },
  };

  (service as unknown as { prisma: typeof prisma }).prisma = prisma;
  return { service, prisma };
}

const dbUser = {
  id: 'db-user-1',
  email: 'db@example.com',
  displayName: 'DB User',
  enabledRoles: ['seeker'],
  locale: 'en',
  suspended: false,
};

describe('MarketplaceService', () => {
  afterEach(() => {
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    delete process.env.APPLE_CLIENT_ID;
    delete process.env.APPLE_CLIENT_SECRET;
    delete process.env.LINE_CLIENT_ID;
    delete process.env.LINE_CLIENT_SECRET;
  });

  it('covers demo-mode behavior', async () => {
    const service = new MarketplaceService();

    expect(service.isDatabaseEnabled()).toBe(false);
    expect(service.getAuthProviders().find((provider) => provider.id === 'email')?.configured).toBe(true);
    expect(() => service.startEmailSignIn('')).rejects.toBeTruthy();

    const started = await service.startEmailSignIn(' Test@Example.com ');
    expect(started.email).toBe('test@example.com');
    expect(started.mode).toBe('demo');

    const verified = await service.verifyEmailSignIn('new@example.com', '123456');
    expect(verified.user.email).toBe('new@example.com');
    expect(verified.token).toContain('.');
    const existing = await service.verifyEmailSignIn('seeker@example.com', '654321');
    expect(existing.user.id).toBe('user-seeker-1');
    expect(
      await (service as unknown as { listApplications: () => Promise<unknown[]> }).listApplications(),
    ).toHaveLength(1);

    expect(await service.getUser('user-seeker-1')).toMatchObject({ id: 'user-seeker-1' });
    expect((await service.listUsers()).length).toBeGreaterThan(0);
    expect((await service.listPublicListings()).length).toBeGreaterThan(0);
    expect(await service.getListing('listing-1')).toMatchObject({ id: 'listing-1' });
    expect(await service.getSeekerProfile('user-seeker-1')).toBeTruthy();
    expect(await service.getHirerProfile('user-hirer-1')).toBeTruthy();
    expect(
      await service.upsertSeekerProfile('user-seeker-1', {
        headline: 'Updated',
        bio: 'I can help with operations, events, and bilingual support on short notice.',
        skills: ['Support'],
        languages: ['English'],
        preferredLocations: ['Tokyo'],
        workModes: ['remote'],
        compensationExpectation: 'Hourly',
        availability: 'Flexible',
      }),
    ).toMatchObject({ headline: 'Updated' });
    expect(
      await service.upsertHirerProfile('user-hirer-1', {
        profileType: 'company',
        organizationName: 'North Star',
        contactName: 'Kai',
        summary: 'We need people for short-term event operations and customer-facing support shifts.',
        website: '',
        country: 'Japan',
        city: 'Tokyo',
        verified: true,
      }),
    ).toMatchObject({ organizationName: 'North Star' });

    const created = await service.createListing('user-hirer-1', {
      title: 'Street Team Support',
      description: 'Help with a street team activation, flyer support, and visitor guidance over two days.',
      category: 'Marketing',
      skills: ['Support'],
      compensationType: 'daily',
      compensationAmount: 'JPY 15000',
      workMode: 'on-site',
      remote: false,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
    });
    expect(created.status).toBe('draft');
    expect(await service.updateListing('user-hirer-1', created.id, { title: 'Street Team Lead' })).toMatchObject({
      title: 'Street Team Lead',
    });
    expect(await service.publishListing('user-hirer-1', created.id)).toMatchObject({ status: 'published' });
    expect(await service.closeListing('user-hirer-1', created.id)).toMatchObject({ status: 'closed' });

    const app = await service.createApplication('listing-2', 'user-seeker-1', {
      coverNote: 'I can support the research workflow and deliver summaries quickly.',
    });
    expect(app.listingId).toBe('listing-2');
    expect((await service.listApplicationsForSeeker('user-seeker-1')).length).toBeGreaterThan(0);
    expect((await service.listApplicationsForHirer('user-hirer-1')).length).toBeGreaterThan(0);
    expect(await service.updateApplicationStatus('user-hirer-1', app.id, 'accepted')).toMatchObject({
      status: 'accepted',
    });
    expect((await service.listThreadsForUser('user-seeker-1')).length).toBeGreaterThan(0);
    expect(await service.getThread('thread-1')).toMatchObject({ id: 'thread-1' });
    expect((await service.listMessages('thread-1')).length).toBeGreaterThan(0);
    expect(await service.createMessage('user-seeker-1', 'thread-1', { body: 'Thanks for the update.' })).toMatchObject(
      { body: 'Thanks for the update.' },
    );
    expect((await service.listReports()).length).toBeGreaterThan(0);
    expect((await service.listListingsForAdmin()).length).toBeGreaterThan(0);
    expect(
      await service.createAdminAction('user-admin-1', 'lock-thread', 'thread-1', 'Close conversation'),
    ).toMatchObject({ action: 'lock-thread' });
  });

  it('covers database-mode provider, auth, and mapping branches', async () => {
    process.env.GOOGLE_CLIENT_ID = 'google-id';
    process.env.GOOGLE_CLIENT_SECRET = 'google-secret';
    const { service, prisma } = createDbService();

    expect(service.isDatabaseEnabled()).toBe(true);
    expect(service.getAuthProviders().find((provider) => provider.id === 'google')?.configured).toBe(true);
    expect(service.getAuthProviders().find((provider) => provider.id === 'apple')?.configured).toBe(false);

    prisma.user.upsert.mockResolvedValue(dbUser);
    prisma.emailLoginCode.create.mockResolvedValue({});
    const started = await service.startEmailSignIn('DB@Example.com');
    expect(started.mode).toBe('database');
    expect(started.code).toHaveLength(6);
    expect(prisma.user.upsert).toHaveBeenCalled();
    expect(prisma.emailLoginCode.create).toHaveBeenCalled();

    prisma.emailLoginCode.findFirst.mockResolvedValue({
      id: 'login-code-1',
      codeHash: (await service.startEmailSignIn('db@example.com')).code
        ? 'wrong-hash'
        : 'wrong-hash',
    });
    await expect(service.verifyEmailSignIn('db@example.com', '000000')).rejects.toThrow('INVALID_CODE');

    const startForVerify = await service.startEmailSignIn('verify@example.com');
    prisma.emailLoginCode.findFirst.mockResolvedValue({
      id: 'login-code-2',
      codeHash: createHashForTest('verify@example.com', startForVerify.code),
    });
    prisma.emailLoginCode.update.mockResolvedValue({});
    prisma.user.upsert.mockResolvedValue({
      ...dbUser,
      email: 'verify@example.com',
    });
    const verified = await service.verifyEmailSignIn('verify@example.com', startForVerify.code);
    expect(verified.mode).toBe('database');
    expect(verified.user.email).toBe('verify@example.com');

    prisma.user.findUnique.mockResolvedValue(dbUser);
    prisma.user.findMany.mockResolvedValue([dbUser]);
    prisma.seekerProfile.findUnique.mockResolvedValue({
      userId: 'db-user-1',
      headline: 'Analyst',
      bio: 'Long enough biography for mapping coverage in database mode.',
      skills: ['Research'],
      languages: ['English'],
      preferredLocations: ['Tokyo'],
      workModes: ['on_site'],
      compensationExpectation: 'Hourly',
      availability: 'Immediate',
    });
    prisma.hirerProfile.findUnique.mockResolvedValue({
      userId: 'db-user-1',
      profileType: 'company',
      organizationName: 'DB Co',
      contactName: 'DB Contact',
      summary: 'Long enough summary for hirer profile coverage in database mode.',
      website: null,
      country: 'Japan',
      city: 'Tokyo',
      verified: true,
    });
    prisma.seekerProfile.upsert.mockResolvedValue({
      userId: 'db-user-1',
      headline: 'Updated',
      bio: 'Long enough biography for updated seeker profile mapping.',
      skills: ['Support'],
      languages: ['English'],
      preferredLocations: ['Tokyo'],
      workModes: ['remote'],
      compensationExpectation: 'Daily',
      availability: 'Flexible',
    });
    prisma.hirerProfile.upsert.mockResolvedValue({
      userId: 'db-user-1',
      profileType: 'individual',
      organizationName: 'DB Solo',
      contactName: 'Solo',
      summary: 'Long enough summary for updated hirer profile mapping.',
      website: null,
      country: 'Japan',
      city: 'Osaka',
      verified: false,
    });
    prisma.jobListing.findMany.mockResolvedValue([
      {
        ...demoListings[0],
        workMode: 'on_site',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      },
    ]);
    prisma.jobListing.findUnique
      .mockResolvedValueOnce({
        ...demoListings[0],
        workMode: 'remote',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
      })
      .mockResolvedValueOnce({
        id: 'db-listing-1',
        ownerUserId: 'db-user-1',
        title: 'Current listing',
        description: 'This description is long enough to satisfy update validation.',
        category: 'Ops',
        skills: ['Ops'],
        compensationType: 'hourly',
        compensationAmount: 'USD 40',
        workMode: 'remote',
        remote: true,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
        status: 'draft',
        createdAt: new Date(),
      })
      .mockResolvedValueOnce({
        id: 'db-listing-1',
        ownerUserId: 'db-user-1',
        title: 'Current listing',
        description: 'This description is long enough to satisfy update validation.',
        category: 'Ops',
        skills: ['Ops'],
        compensationType: 'hourly',
        compensationAmount: 'USD 40',
        workMode: 'remote',
        remote: true,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
        status: 'draft',
        createdAt: new Date(),
      })
      .mockResolvedValueOnce({
        id: 'db-listing-1',
        ownerUserId: 'db-user-1',
        title: 'Current listing',
        description: 'This description is long enough to satisfy update validation.',
        category: 'Ops',
        skills: ['Ops'],
        compensationType: 'hourly',
        compensationAmount: 'USD 40',
        workMode: 'remote',
        remote: true,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
        status: 'draft',
        createdAt: new Date(),
      })
      .mockResolvedValueOnce({
        id: 'db-listing-1',
        ownerUserId: 'db-user-1',
        title: 'Current listing',
        description: 'This description is long enough to satisfy update validation.',
        category: 'Ops',
        skills: ['Ops'],
        compensationType: 'hourly',
        compensationAmount: 'USD 40',
        workMode: 'remote',
        remote: true,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
        status: 'published',
        createdAt: new Date(),
      });
    prisma.jobListing.create.mockResolvedValue({
      id: 'db-created-listing',
      ownerUserId: 'db-user-1',
      title: 'Database Listing',
      description: 'Database listing description that is long enough to be valid.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 40',
      workMode: 'on_site',
      remote: false,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
      status: 'draft',
      createdAt: new Date(),
    });
    prisma.jobListing.update.mockResolvedValue({
      id: 'db-listing-1',
      ownerUserId: 'db-user-1',
      title: 'Updated title',
      description: 'This description is long enough to satisfy update validation.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 40',
      workMode: 'hybrid',
      remote: false,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
      status: 'published',
      createdAt: new Date(),
    });
    prisma.application.findMany.mockResolvedValue([
      {
        id: 'db-app-1',
        listingId: 'db-listing-1',
        seekerUserId: 'db-user-1',
        coverNote: 'Strong note',
        status: 'submitted',
        createdAt: new Date(),
      },
    ]);
    prisma.application.create.mockResolvedValue({
      id: 'db-app-2',
      listingId: 'db-listing-2',
      seekerUserId: 'db-user-1',
      coverNote: 'Strong note',
      status: 'submitted',
      createdAt: new Date(),
    });
    prisma.application.findUnique.mockResolvedValue({
      id: 'db-app-2',
      listing: { ownerUserId: 'db-user-1' },
    });
    prisma.application.update.mockResolvedValue({
      id: 'db-app-2',
      listingId: 'db-listing-2',
      seekerUserId: 'db-user-1',
      coverNote: 'Strong note',
      status: 'accepted',
      createdAt: new Date(),
    });
    prisma.conversationThread.findMany.mockResolvedValue([
      { id: 'db-thread-1', applicationId: 'db-app-1', participantUserIds: ['db-user-1'], locked: false },
    ]);
    prisma.conversationThread.findUnique.mockResolvedValue({
      id: 'db-thread-1',
      applicationId: 'db-app-1',
      participantUserIds: ['db-user-1'],
      locked: false,
    });
    prisma.conversationThread.create.mockResolvedValue({});
    prisma.conversationThread.update.mockRejectedValueOnce(new Error('no thread'));
    prisma.message.findMany.mockResolvedValue([
      {
        id: 'db-message-1',
        threadId: 'db-thread-1',
        senderUserId: 'db-user-1',
        body: 'Hello',
        createdAt: new Date(),
      },
    ]);
    prisma.message.create.mockResolvedValue({
      id: 'db-message-2',
      threadId: 'db-thread-1',
      senderUserId: 'db-user-1',
      body: 'Sent',
      createdAt: new Date(),
    });
    prisma.report.findMany.mockResolvedValue([
      {
        id: 'db-report-1',
        targetType: 'listing',
        targetId: 'db-listing-1',
        reason: 'Reason',
        createdAt: new Date(),
        status: 'open',
      },
    ]);
    prisma.adminAction.create.mockResolvedValue({
      id: 'admin-action-1',
      adminUserId: 'db-user-1',
      action: 'lock_thread',
      targetId: 'db-thread-1',
      reason: 'Reason',
      createdAt: new Date(),
    });
    prisma.user.update.mockRejectedValueOnce(new Error('skip user'));

    expect(await service.getUser('db-user-1')).toMatchObject({ id: 'db-user-1' });
    prisma.user.findUnique.mockResolvedValueOnce(null);
    expect(await service.getUser('missing-user')).toBeUndefined();
    expect(await service.listUsers()).toHaveLength(1);
    expect(await service.listPublicListings({ keyword: 'Event', workMode: 'on-site' })).toHaveLength(1);
    expect(await service.listPublicListings({ country: 'Japan', city: 'Tokyo', workMode: 'on-site' })).toHaveLength(1);
    expect(await service.listPublicListings({ workMode: 'on-site' })).toHaveLength(1);
    expect((await service.getListing('db-listing-1'))?.workMode).toBe('remote');
    expect((await service.getSeekerProfile('db-user-1'))?.workModes[0]).toBe('on-site');
    expect((await service.getHirerProfile('db-user-1'))?.website).toBeUndefined();
    expect((await service.upsertSeekerProfile('db-user-1', {
      headline: 'Updated',
      bio: 'Long enough biography for updated seeker profile mapping.',
      skills: ['Support'],
      languages: ['English'],
      preferredLocations: ['Tokyo'],
      workModes: ['remote'],
      compensationExpectation: 'Daily',
      availability: 'Flexible',
    })).workModes[0]).toBe('remote');
    expect((await service.upsertHirerProfile('db-user-1', {
      profileType: 'individual',
      organizationName: 'DB Solo',
      contactName: 'Solo',
      summary: 'Long enough summary for updated hirer profile mapping.',
      website: '',
      country: 'Japan',
      city: 'Osaka',
      verified: false,
    })).profileType).toBe('individual');
    expect((await service.createListing('db-user-1', {
      title: 'Database Listing',
      description: 'Database listing description that is long enough to be valid.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 40',
      workMode: 'on-site',
      remote: false,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
    })).workMode).toBe('on-site');
    expect((await service.updateListing('db-user-1', 'db-listing-1', { title: 'Updated title' }))?.workMode).toBe(
      'hybrid',
    );
    expect(await service.publishListing('db-user-1', 'db-listing-1')).toMatchObject({ status: 'published' });
    expect(await service.closeListing('db-user-1', 'db-listing-1')).toMatchObject({ status: 'published' });

    prisma.jobListing.findUnique.mockResolvedValueOnce({
      id: 'db-listing-2',
      ownerUserId: 'owner-2',
      title: 'Second',
      description: 'Long enough description to satisfy validation branches for applications.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 30',
      workMode: 'remote',
      remote: true,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
      status: 'published',
      createdAt: new Date(),
    });
    prisma.application.findMany.mockResolvedValueOnce([]);
    expect(await service.createApplication('db-listing-2', 'db-user-1', { coverNote: 'Strong note here.' })).toMatchObject(
      { listingId: 'db-listing-2' },
    );
    prisma.jobListing.findUnique.mockResolvedValueOnce({
      id: 'db-listing-2',
      ownerUserId: 'owner-2',
      title: 'Second',
      description: 'Long enough description to satisfy validation branches for applications.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 30',
      workMode: 'remote',
      remote: true,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
      status: 'published',
      createdAt: new Date(),
    });
    prisma.application.findMany.mockResolvedValueOnce([
      {
        id: 'existing-app',
        listingId: 'db-listing-2',
        seekerUserId: 'db-user-1',
        coverNote: 'Existing',
        status: 'submitted',
        createdAt: new Date(),
      },
    ]);
    await expect(service.createApplication('db-listing-2', 'db-user-1', { coverNote: 'Duplicate note.' })).rejects.toThrow(
      'APPLICATION_NOT_ALLOWED',
    );
    expect(await service.listApplicationsForSeeker('db-user-1')).toHaveLength(1);
    expect(await service.listApplicationsForHirer('db-user-1')).toHaveLength(1);
    expect(await service.updateApplicationStatus('db-user-1', 'db-app-2', 'accepted')).toMatchObject({
      status: 'accepted',
    });
    prisma.application.findUnique.mockResolvedValueOnce(null);
    expect(await service.updateApplicationStatus('db-user-1', 'missing-app', 'accepted')).toBeNull();
    expect(await service.listThreadsForUser('db-user-1')).toHaveLength(1);
    expect(await service.getThread('db-thread-1')).toMatchObject({ id: 'db-thread-1' });
    expect(await service.listMessages('db-thread-1')).toHaveLength(1);
    expect(await service.createMessage('db-user-1', 'db-thread-1', { body: 'Sent' })).toMatchObject({ body: 'Sent' });
    prisma.conversationThread.findUnique.mockResolvedValueOnce(null);
    await expect(service.createMessage('db-user-1', 'missing-thread', { body: 'Nope' })).rejects.toThrow(
      'THREAD_WRITE_FORBIDDEN',
    );
    expect(await service.listReports()).toHaveLength(1);
    expect(await service.listListingsForAdmin()).toHaveLength(1);
    expect(await service.createAdminAction('db-user-1', 'suspend-user', 'db-user-1', 'Reason')).toMatchObject({
      action: 'lock-thread',
    });
    prisma.jobListing.update.mockRejectedValueOnce(new Error('skip listing'));
    expect(await service.createAdminAction('db-user-1', 'hide-listing', 'db-listing-1', 'Reason')).toMatchObject({
      action: 'lock-thread',
    });
    prisma.conversationThread.update.mockRejectedValueOnce(new Error('skip thread'));
    expect(await service.createAdminAction('db-user-1', 'lock-thread', 'db-thread-1', 'Reason')).toMatchObject({
      action: 'lock-thread',
    });
  });

  it('covers database null branches for publishing and closing listings', async () => {
    const { service, prisma } = createDbService();
    prisma.jobListing.findUnique.mockResolvedValue(null);
    prisma.hirerProfile.findUnique.mockResolvedValue(null);

    expect(await service.publishListing('db-user-1', 'missing-listing')).toBeNull();
    expect(await service.closeListing('db-user-1', 'missing-listing')).toBeNull();
  });

  it('covers database error branches for incomplete hirers and missing listing updates', async () => {
    const { service, prisma } = createDbService();
    prisma.hirerProfile.findUnique.mockResolvedValue(null);
    await expect(
      service.createListing('db-user-1', {
        title: 'DB Listing',
        description: 'Database listing description that is long enough to be valid for this branch.',
        category: 'Ops',
        skills: ['Ops'],
        compensationType: 'hourly',
        compensationAmount: 'USD 40',
        workMode: 'remote',
        remote: true,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
      }),
    ).rejects.toThrow('HIRER_PROFILE_INCOMPLETE');

    prisma.jobListing.findUnique.mockResolvedValue(null);
    expect(await service.updateListing('db-user-1', 'missing-listing', { title: 'Nope' })).toBeNull();
  });

  it('covers mapper helpers and update fallback branches directly', async () => {
    const { service, prisma } = createDbService();

    prisma.jobListing.findUnique.mockResolvedValue({
      id: 'db-listing-3',
      ownerUserId: 'db-user-1',
      title: 'Current title',
      description: 'This description is long enough to satisfy update validation.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 40',
      workMode: 'on_site',
      remote: false,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
      status: 'published',
      createdAt: '2026-04-07T00:00:00.000Z',
    });
    prisma.jobListing.update.mockResolvedValue({
      id: 'db-listing-3',
      ownerUserId: 'db-user-1',
      title: 'Current title',
      description: 'This description is long enough to satisfy update validation.',
      category: 'Ops',
      skills: ['Ops'],
      compensationType: 'hourly',
      compensationAmount: 'USD 40',
      workMode: 'on_site',
      remote: false,
      country: 'Japan',
      city: 'Tokyo',
      timezone: 'Asia/Tokyo',
      languageRequirements: ['English'],
      status: 'published',
      createdAt: '2026-04-07T00:00:00.000Z',
    });

    const unchanged = await service.updateListing('db-user-1', 'db-listing-3', {});
    expect(unchanged?.createdAt).toBe('2026-04-07T00:00:00.000Z');

    expect(
      (service as unknown as { mapListing: (value: Record<string, unknown>) => { createdAt: string } }).mapListing({
        ...demoListings[0],
        workMode: 'remote',
        createdAt: '2026-04-07T00:00:00.000Z',
      }).createdAt,
    ).toBe('2026-04-07T00:00:00.000Z');

    expect(
      (
        service as unknown as { mapApplication: (value: Record<string, unknown>) => { createdAt: string } }
      ).mapApplication({
        id: 'app-string',
        listingId: 'listing-string',
        seekerUserId: 'user-string',
        coverNote: 'Cover note',
        status: 'submitted',
        createdAt: '2026-04-07T00:00:00.000Z',
      }).createdAt,
    ).toBe('2026-04-07T00:00:00.000Z');

    expect(
      (service as unknown as { mapMessage: (value: Record<string, unknown>) => { createdAt: string } }).mapMessage({
        id: 'message-string',
        threadId: 'thread-string',
        senderUserId: 'user-string',
        body: 'Message body',
        createdAt: '2026-04-07T00:00:00.000Z',
      }).createdAt,
    ).toBe('2026-04-07T00:00:00.000Z');

    expect(
      (service as unknown as { mapReport: (value: Record<string, unknown>) => { createdAt: string } }).mapReport({
        id: 'report-string',
        targetType: 'listing',
        targetId: 'listing-string',
        reason: 'Reason',
        status: 'open',
        createdAt: '2026-04-07T00:00:00.000Z',
      }).createdAt,
    ).toBe('2026-04-07T00:00:00.000Z');

    expect(
      (
        service as unknown as { mapAdminAction: (value: Record<string, unknown>) => { action: string; createdAt: string } }
      ).mapAdminAction({
        id: 'admin-action-string',
        adminUserId: 'admin-string',
        action: 'lock_thread',
        targetId: 'thread-string',
        reason: 'Reason',
        createdAt: '2026-04-07T00:00:00.000Z',
      }),
    ).toEqual({
      id: 'admin-action-string',
      adminUserId: 'admin-string',
      action: 'lock-thread',
      targetId: 'thread-string',
      reason: 'Reason',
      createdAt: '2026-04-07T00:00:00.000Z',
    });
  });

  it('covers database null reads', async () => {
    const { service, prisma } = createDbService();
    prisma.jobListing.findUnique.mockResolvedValue(null);
    prisma.seekerProfile.findUnique.mockResolvedValue(null);
    prisma.hirerProfile.findUnique.mockResolvedValue(null);

    expect(await service.getListing('missing-listing')).toBeUndefined();
    expect(await service.getSeekerProfile('missing-user')).toBeNull();
    expect(await service.getHirerProfile('missing-user')).toBeNull();
  });

  it('covers the database work mode filter branch explicitly', async () => {
    const { service, prisma } = createDbService();
    prisma.jobListing.findMany.mockResolvedValue([]);

    await service.listPublicListings({ workMode: 'on-site' });

    expect(prisma.jobListing.findMany).toHaveBeenCalledWith({
      where: {
        status: 'published',
        workMode: 'on_site',
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('covers constructor database initialization when DATABASE_URL is present', async () => {
    vi.resetModules();
    process.env.DATABASE_URL = 'postgresql://example';
    vi.doMock('@prisma/client', () => ({
      PrismaClient: class PrismaClientMock {},
    }));

    const mod = await import('../../apps/api/src/marketplace-service.ts?db-constructor');
    const service = new mod.MarketplaceService();

    expect(service.isDatabaseEnabled()).toBe(true);

    delete process.env.DATABASE_URL;
    vi.doUnmock('@prisma/client');
  });
});

function createHashForTest(email: string, code: string) {
  return createHash('sha256').update(`${email}:${code}`).digest('hex');
}
