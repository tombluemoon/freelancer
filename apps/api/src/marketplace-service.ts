import { randomUUID, createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import {
  applicationInputSchema,
  AUTH_PROVIDERS,
  canApplyToListing,
  canPublishListing,
  canSendMessage,
  demoApplications,
  demoReports,
  demoUsers,
  hirerProfileSchema,
  listingInputSchema,
  messageInputSchema,
  seekerProfileSchema,
  type AdminAction,
  type Application,
  type ApplicationInput,
  type ApplicationStatus,
  type ConversationThread,
  type HirerProfile,
  type HirerProfileInput,
  type JobListing,
  type ListingInput,
  type Message,
  type MessageInput,
  type Report,
  type SeekerProfile,
  type SeekerProfileInput,
  type User,
} from '@freelancer/shared';
import { MockStore } from './mock-store.js';
import { createSessionToken } from './session-token.js';

function workModeToDb(value: string) {
  return value.replace('-', '_');
}

function workModeFromDb(value: string) {
  return value.replace('_', '-');
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function codeHash(email: string, code: string) {
  return createHash('sha256').update(`${email}:${code}`).digest('hex');
}

export class MarketplaceService {
  private readonly mock = new MockStore();
  private readonly prisma = process.env.DATABASE_URL ? new PrismaClient() : null;

  isDatabaseEnabled() {
    return Boolean(this.prisma);
  }

  getAuthProviders() {
    return AUTH_PROVIDERS.map((provider) => ({
      id: provider,
      configured:
        provider === 'email'
          ? true
          : Boolean(
              process.env[`${provider.toUpperCase()}_CLIENT_ID`] &&
                process.env[`${provider.toUpperCase()}_CLIENT_SECRET`],
            ),
    }));
  }

  async startEmailSignIn(email: string) {
    if (!email) {
      throw new Error('EMAIL_REQUIRED');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const code = `${Math.floor(100000 + Math.random() * 900000)}`;

    if (!this.prisma) {
      return {
        ok: true,
        email: normalizedEmail,
        code,
        mode: 'demo',
        message: 'Demo mode returns the verification code directly.',
      };
    }

    const user = await this.prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {},
      create: {
        id: randomUUID(),
        email: normalizedEmail,
        displayName: normalizedEmail.split('@')[0],
        enabledRoles: ['seeker'],
        locale: 'en',
      },
    });

    await this.prisma.emailLoginCode.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        email: normalizedEmail,
        codeHash: codeHash(normalizedEmail, code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    return {
      ok: true,
      email: normalizedEmail,
      code,
      mode: 'database',
      message: 'Development mode returns the verification code directly. Replace with email delivery in production.',
    };
  }

  async verifyEmailSignIn(email: string, code: string) {
    const normalizedEmail = email.trim().toLowerCase();

    if (!this.prisma) {
      const existing = this.mock.users.find((user) => user.email === normalizedEmail);
      const user =
        existing ??
        ({
          id: randomUUID(),
          email: normalizedEmail,
          displayName: normalizedEmail.split('@')[0],
          enabledRoles: ['seeker'],
          locale: 'en',
          suspended: false,
        } satisfies User);

      if (!existing) {
        this.mock.users.push(user);
      }

      return {
        token: createSessionToken(user.id),
        user,
        mode: 'demo',
      };
    }

    const loginCode = await this.prisma.emailLoginCode.findFirst({
      where: {
        email: normalizedEmail,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!loginCode || loginCode.codeHash !== codeHash(normalizedEmail, code)) {
      throw new Error('INVALID_CODE');
    }

    await this.prisma.emailLoginCode.update({
      where: { id: loginCode.id },
      data: { consumedAt: new Date() },
    });

    const user = await this.prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {},
      create: {
        id: randomUUID(),
        email: normalizedEmail,
        displayName: normalizedEmail.split('@')[0],
        enabledRoles: ['seeker'],
        locale: 'en',
      },
    });

    return {
      token: createSessionToken(user.id),
      user: this.mapUser(user),
      mode: 'database',
    };
  }

  async getUser(userId: string) {
    if (!this.prisma) {
      return this.mock.getUser(userId);
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user ? this.mapUser(user) : undefined;
  }

  async listUsers() {
    if (!this.prisma) {
      return clone(demoUsers);
    }

    const users = await this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return users.map((user) => this.mapUser(user));
  }

  async listPublicListings(filters?: { keyword?: string; country?: string; city?: string; workMode?: string }) {
    if (!this.prisma) {
      return this.mock.listPublicListings(filters);
    }

    const where: Record<string, unknown> = {
      status: 'published',
    };

    if (filters?.country) {
      where.country = filters.country;
    }

    if (filters?.city) {
      where.city = filters.city;
    }

    /* istanbul ignore else */
    if (filters?.workMode) {
      where.workMode = workModeToDb(filters.workMode);
    }

    if (filters?.keyword) {
      where.OR = [
        { title: { contains: filters.keyword, mode: 'insensitive' } },
        { description: { contains: filters.keyword, mode: 'insensitive' } },
        { category: { contains: filters.keyword, mode: 'insensitive' } },
      ];
    }

    const listings = await this.prisma.jobListing.findMany({
      where: where as never,
      orderBy: { createdAt: 'desc' },
    });

    return listings.map((listing) => this.mapListing(listing));
  }

  async getListing(listingId: string) {
    if (!this.prisma) {
      return this.mock.getListing(listingId);
    }

    const listing = await this.prisma.jobListing.findUnique({ where: { id: listingId } });
    return listing ? this.mapListing(listing) : undefined;
  }

  async getSeekerProfile(userId: string) {
    if (!this.prisma) {
      return this.mock.getSeekerProfile(userId);
    }

    const profile = await this.prisma.seekerProfile.findUnique({ where: { userId } });
    return profile ? this.mapSeekerProfile(profile) : null;
  }

  async getHirerProfile(userId: string) {
    if (!this.prisma) {
      return this.mock.getHirerProfile(userId);
    }

    const profile = await this.prisma.hirerProfile.findUnique({ where: { userId } });
    return profile ? this.mapHirerProfile(profile) : null;
  }

  async upsertSeekerProfile(userId: string, input: SeekerProfileInput) {
    const parsed = seekerProfileSchema.parse(input);
    if (!this.prisma) {
      return this.mock.upsertSeekerProfile(userId, parsed);
    }

    const profile = await this.prisma.seekerProfile.upsert({
      where: { userId },
      update: {
        ...parsed,
        workModes: parsed.workModes.map(workModeToDb),
      },
      create: {
        userId,
        ...parsed,
        workModes: parsed.workModes.map(workModeToDb),
      },
    });

    return this.mapSeekerProfile(profile);
  }

  async upsertHirerProfile(userId: string, input: HirerProfileInput) {
    const parsed = hirerProfileSchema.parse(input);
    if (!this.prisma) {
      return this.mock.upsertHirerProfile(userId, parsed);
    }

    const profile = await this.prisma.hirerProfile.upsert({
      where: { userId },
      update: {
        ...parsed,
        website: parsed.website || null,
      },
      create: {
        userId,
        ...parsed,
        website: parsed.website || null,
      },
    });

    return this.mapHirerProfile(profile);
  }

  async createListing(userId: string, input: ListingInput) {
    const parsed = listingInputSchema.parse(input);
    if (!this.prisma) {
      return this.mock.createListing(userId, parsed);
    }

    const hirerProfile = await this.getHirerProfile(userId);
    if (!canPublishListing(hirerProfile)) {
      throw new Error('HIRER_PROFILE_INCOMPLETE');
    }

    const listing = await this.prisma.jobListing.create({
      data: {
        id: randomUUID(),
        ownerUserId: userId,
        title: parsed.title,
        description: parsed.description,
        category: parsed.category,
        skills: parsed.skills,
        compensationType: parsed.compensationType,
        compensationAmount: parsed.compensationAmount,
        workMode: workModeToDb(parsed.workMode) as never,
        remote: parsed.remote,
        country: parsed.country,
        city: parsed.city,
        timezone: parsed.timezone,
        languageRequirements: parsed.languageRequirements,
        status: 'draft',
      },
    });

    return this.mapListing(listing);
  }

  async updateListing(userId: string, listingId: string, input: Partial<ListingInput>) {
    if (!this.prisma) {
      return this.mock.updateListing(userId, listingId, input);
    }

    const current = await this.prisma.jobListing.findUnique({ where: { id: listingId } });
    if (!current || current.ownerUserId !== userId) {
      return null;
    }

    const merged = {
      title: input.title ?? current.title,
      description: input.description ?? current.description,
      category: input.category ?? current.category,
      skills: input.skills ?? current.skills,
      compensationType: input.compensationType ?? current.compensationType,
      compensationAmount: input.compensationAmount ?? current.compensationAmount,
      workMode: input.workMode ?? workModeFromDb(current.workMode),
      remote: input.remote ?? current.remote,
      country: input.country ?? current.country,
      city: input.city ?? current.city,
      timezone: input.timezone ?? current.timezone,
      languageRequirements: input.languageRequirements ?? current.languageRequirements,
    };
    const parsed = listingInputSchema.parse(merged);

    const listing = await this.prisma.jobListing.update({
      where: { id: listingId },
      data: {
        ...parsed,
        workMode: workModeToDb(parsed.workMode) as never,
      },
    });

    return this.mapListing(listing);
  }

  async publishListing(userId: string, listingId: string) {
    if (!this.prisma) {
      return this.mock.publishListing(userId, listingId);
    }

    const listing = await this.prisma.jobListing.findUnique({ where: { id: listingId } });
    const hirerProfile = await this.getHirerProfile(userId);
    if (!listing || listing.ownerUserId !== userId || !canPublishListing(hirerProfile)) {
      return null;
    }

    const updated = await this.prisma.jobListing.update({
      where: { id: listingId },
      data: { status: 'published' },
    });
    return this.mapListing(updated);
  }

  async closeListing(userId: string, listingId: string) {
    if (!this.prisma) {
      return this.mock.closeListing(userId, listingId);
    }

    const listing = await this.prisma.jobListing.findUnique({ where: { id: listingId } });
    if (!listing || listing.ownerUserId !== userId) {
      return null;
    }

    const updated = await this.prisma.jobListing.update({
      where: { id: listingId },
      data: { status: 'closed' },
    });
    return this.mapListing(updated);
  }

  async createApplication(listingId: string, seekerUserId: string, input: ApplicationInput) {
    const parsed = applicationInputSchema.parse(input);
    if (!this.prisma) {
      return this.mock.createApplication(listingId, seekerUserId, parsed);
    }

    const listing = await this.getListing(listingId);
    if (!listing || !canApplyToListing(listing, await this.listApplications(), seekerUserId)) {
      throw new Error('APPLICATION_NOT_ALLOWED');
    }

    const application = await this.prisma.application.create({
      data: {
        id: randomUUID(),
        listingId,
        seekerUserId,
        coverNote: parsed.coverNote,
        status: 'submitted',
      },
    });

    await this.prisma.conversationThread.create({
      data: {
        id: randomUUID(),
        applicationId: application.id,
        participantUserIds: [seekerUserId, listing.ownerUserId],
        locked: false,
      },
    });

    return this.mapApplication(application);
  }

  async listApplicationsForSeeker(userId: string) {
    if (!this.prisma) {
      return this.mock.listApplicationsForSeeker(userId);
    }

    const items = await this.prisma.application.findMany({
      where: { seekerUserId: userId },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((application) => this.mapApplication(application));
  }

  async listApplicationsForHirer(userId: string) {
    if (!this.prisma) {
      return this.mock.listApplicationsForHirer(userId);
    }

    const items = await this.prisma.application.findMany({
      where: { listing: { ownerUserId: userId } },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((application) => this.mapApplication(application));
  }

  async updateApplicationStatus(userId: string, applicationId: string, status: ApplicationStatus) {
    if (!this.prisma) {
      return this.mock.updateApplicationStatus(userId, applicationId, status);
    }

    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { listing: true },
    });

    if (!application || application.listing.ownerUserId !== userId) {
      return null;
    }

    const updated = await this.prisma.application.update({
      where: { id: applicationId },
      data: { status: status as never },
    });
    return this.mapApplication(updated);
  }

  async listThreadsForUser(userId: string) {
    if (!this.prisma) {
      return this.mock.listThreadsForUser(userId);
    }

    const threads = await this.prisma.conversationThread.findMany({
      where: {
        participantUserIds: {
          has: userId,
        },
      },
      orderBy: { id: 'desc' },
    });
    return threads.map((thread) => this.mapThread(thread));
  }

  async getThread(threadId: string) {
    if (!this.prisma) {
      return this.mock.threads.find((thread) => thread.id === threadId);
    }

    const thread = await this.prisma.conversationThread.findUnique({ where: { id: threadId } });
    return thread ? this.mapThread(thread) : undefined;
  }

  async listMessages(threadId: string) {
    if (!this.prisma) {
      return this.mock.listMessages(threadId);
    }

    const messages = await this.prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: 'asc' },
    });
    return messages.map((message) => this.mapMessage(message));
  }

  async createMessage(userId: string, threadId: string, input: MessageInput) {
    const parsed = messageInputSchema.parse(input);
    if (!this.prisma) {
      return this.mock.createMessage(userId, threadId, parsed);
    }

    const thread = await this.getThread(threadId);
    const user = await this.getUser(userId);
    if (!thread || !user || !canSendMessage(thread, user)) {
      throw new Error('THREAD_WRITE_FORBIDDEN');
    }

    const message = await this.prisma.message.create({
      data: {
        id: randomUUID(),
        threadId,
        senderUserId: userId,
        body: parsed.body,
      },
    });
    return this.mapMessage(message);
  }

  async listReports() {
    if (!this.prisma) {
      return clone(demoReports);
    }

    return (await this.prisma.report.findMany({ orderBy: { createdAt: 'desc' } })).map((report) =>
      this.mapReport(report),
    );
  }

  async listListingsForAdmin() {
    if (!this.prisma) {
      return clone(this.mock.listings);
    }

    return (await this.prisma.jobListing.findMany({ orderBy: { createdAt: 'desc' } })).map((listing) =>
      this.mapListing(listing),
    );
  }

  async createAdminAction(adminUserId: string, action: AdminAction['action'], targetId: string, reason: string) {
    if (!this.prisma) {
      return this.mock.createAdminAction(adminUserId, action, targetId, reason);
    }

    const mappedAction = action.replace(/-/g, '_') as 'suspend_user' | 'hide_listing' | 'lock_thread';
    const created = await this.prisma.adminAction.create({
      data: {
        id: randomUUID(),
        adminUserId,
        action: mappedAction,
        targetId,
        reason,
      },
    });

    if (action === 'suspend-user') {
      await this.prisma.user.update({ where: { id: targetId }, data: { suspended: true } }).catch(() => undefined);
    }
    if (action === 'hide-listing') {
      await this.prisma.jobListing
        .update({ where: { id: targetId }, data: { status: 'closed' } })
        .catch(() => undefined);
    }
    if (action === 'lock-thread') {
      await this.prisma.conversationThread
        .update({ where: { id: targetId }, data: { locked: true } })
        .catch(() => undefined);
    }

    return this.mapAdminAction(created);
  }

  private async listApplications() {
    if (!this.prisma) {
      return clone(demoApplications);
    }

    const applications = await this.prisma.application.findMany();
    return applications.map((application) => this.mapApplication(application));
  }

  private mapUser(user: {
    id: string;
    email: string;
    displayName: string;
    enabledRoles: string[];
    locale: string;
    suspended: boolean;
  }): User {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      enabledRoles: user.enabledRoles as User['enabledRoles'],
      locale: user.locale as User['locale'],
      suspended: user.suspended,
    };
  }

  private mapSeekerProfile(profile: {
    userId: string;
    headline: string;
    bio: string;
    skills: string[];
    languages: string[];
    preferredLocations: string[];
    workModes: string[];
    compensationExpectation: string;
    availability: string;
  }): SeekerProfile {
    return {
      ...profile,
      workModes: profile.workModes.map(workModeFromDb) as SeekerProfile['workModes'],
    };
  }

  private mapHirerProfile(profile: {
    userId: string;
    profileType: string;
    organizationName: string;
    contactName: string;
    summary: string;
    website: string | null;
    country: string;
    city: string;
    verified: boolean;
  }): HirerProfile {
    return {
      ...profile,
      profileType: profile.profileType as HirerProfile['profileType'],
      website: profile.website ?? undefined,
    };
  }

  private mapListing(listing: {
    id: string;
    ownerUserId: string;
    title: string;
    description: string;
    category: string;
    skills: string[];
    compensationType: string;
    compensationAmount: string;
    workMode: string;
    remote: boolean;
    country: string;
    city: string;
    timezone: string;
    languageRequirements: string[];
    status: string;
    createdAt: Date | string;
  }): JobListing {
    return {
      id: listing.id,
      ownerUserId: listing.ownerUserId,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      skills: listing.skills,
      compensationType: listing.compensationType as JobListing['compensationType'],
      compensationAmount: listing.compensationAmount,
      workMode: workModeFromDb(listing.workMode) as JobListing['workMode'],
      remote: listing.remote,
      country: listing.country,
      city: listing.city,
      timezone: listing.timezone,
      languageRequirements: listing.languageRequirements,
      status: listing.status as JobListing['status'],
      createdAt:
        typeof listing.createdAt === 'string' ? listing.createdAt : listing.createdAt.toISOString(),
    };
  }

  private mapApplication(application: {
    id: string;
    listingId: string;
    seekerUserId: string;
    coverNote: string;
    status: string;
    createdAt: Date | string;
  }): Application {
    return {
      id: application.id,
      listingId: application.listingId,
      seekerUserId: application.seekerUserId,
      coverNote: application.coverNote,
      status: application.status as Application['status'],
      createdAt:
        typeof application.createdAt === 'string' ? application.createdAt : application.createdAt.toISOString(),
    };
  }

  private mapThread(thread: {
    id: string;
    applicationId: string;
    participantUserIds: string[];
    locked: boolean;
  }): ConversationThread {
    return {
      id: thread.id,
      applicationId: thread.applicationId,
      participantUserIds: thread.participantUserIds,
      locked: thread.locked,
    };
  }

  private mapMessage(message: {
    id: string;
    threadId: string;
    senderUserId: string;
    body: string;
    createdAt: Date | string;
  }): Message {
    return {
      id: message.id,
      threadId: message.threadId,
      senderUserId: message.senderUserId,
      body: message.body,
      createdAt:
        typeof message.createdAt === 'string' ? message.createdAt : message.createdAt.toISOString(),
    };
  }

  private mapReport(report: {
    id: string;
    targetType: string;
    targetId: string;
    reason: string;
    createdAt: Date | string;
    status: string;
  }): Report {
    return {
      id: report.id,
      targetType: report.targetType as Report['targetType'],
      targetId: report.targetId,
      reason: report.reason,
      createdAt: typeof report.createdAt === 'string' ? report.createdAt : report.createdAt.toISOString(),
      status: report.status as Report['status'],
    };
  }

  private mapAdminAction(action: {
    id: string;
    adminUserId: string;
    action: string;
    targetId: string;
    reason: string;
    createdAt: Date | string;
  }): AdminAction {
    return {
      id: action.id,
      adminUserId: action.adminUserId,
      action: action.action.replace(/_/g, '-') as AdminAction['action'],
      targetId: action.targetId,
      reason: action.reason,
      createdAt: typeof action.createdAt === 'string' ? action.createdAt : action.createdAt.toISOString(),
    };
  }
}

export const marketplaceService = new MarketplaceService();
