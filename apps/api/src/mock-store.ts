import { Injectable } from '@nestjs/common';
import {
  applicationInputSchema,
  canApplyToListing,
  canPublishListing,
  canSendMessage,
  demoAdminActions,
  demoApplications,
  demoAuthIdentities,
  demoHirerProfiles,
  demoListings,
  demoMessages,
  demoReports,
  demoSeekerProfiles,
  demoThreads,
  demoUsers,
  hirerProfileSchema,
  listingInputSchema,
  messageInputSchema,
  seekerProfileSchema,
  type AdminAction,
  type Application,
  type ApplicationInput,
  type ApplicationStatus,
  type AuthIdentity,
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

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

@Injectable()
export class MockStore {
  users: User[] = clone(demoUsers);
  authIdentities: AuthIdentity[] = clone(demoAuthIdentities);
  seekerProfiles: SeekerProfile[] = clone(demoSeekerProfiles);
  hirerProfiles: HirerProfile[] = clone(demoHirerProfiles);
  listings: JobListing[] = clone(demoListings);
  applications: Application[] = clone(demoApplications);
  threads: ConversationThread[] = clone(demoThreads);
  messages: Message[] = clone(demoMessages);
  reports: Report[] = clone(demoReports);
  adminActions: AdminAction[] = clone(demoAdminActions);

  getUser(userId: string) {
    return this.users.find((user) => user.id === userId);
  }

  listUsers() {
    return this.users;
  }

  listPublicListings(filters?: { keyword?: string; country?: string; city?: string; workMode?: string }) {
    return this.listings.filter((listing) => {
      if (listing.status !== 'published') {
        return false;
      }

      const keyword = filters?.keyword?.trim().toLowerCase();
      if (
        keyword &&
        !`${listing.title} ${listing.description} ${listing.category}`.toLowerCase().includes(keyword)
      ) {
        return false;
      }

      if (filters?.country && listing.country !== filters.country) {
        return false;
      }

      if (filters?.city && listing.city !== filters.city) {
        return false;
      }

      if (filters?.workMode && listing.workMode !== filters.workMode) {
        return false;
      }

      return true;
    });
  }

  getListing(listingId: string) {
    return this.listings.find((listing) => listing.id === listingId);
  }

  getSeekerProfile(userId: string) {
    return this.seekerProfiles.find((profile) => profile.userId === userId) ?? null;
  }

  getHirerProfile(userId: string) {
    return this.hirerProfiles.find((profile) => profile.userId === userId) ?? null;
  }

  upsertSeekerProfile(userId: string, input: SeekerProfileInput) {
    const parsed = seekerProfileSchema.parse(input);
    const existing = this.getSeekerProfile(userId);

    if (existing) {
      Object.assign(existing, parsed);
      return existing;
    }

    const created = { userId, ...parsed };
    this.seekerProfiles.push(created);
    return created;
  }

  upsertHirerProfile(userId: string, input: HirerProfileInput) {
    const parsed = hirerProfileSchema.parse(input);
    const existing = this.getHirerProfile(userId);

    if (existing) {
      Object.assign(existing, parsed, { website: parsed.website || undefined });
      return existing;
    }

    const created = { userId, ...parsed, website: parsed.website || undefined };
    this.hirerProfiles.push(created);
    return created;
  }

  createListing(userId: string, input: ListingInput) {
    const hirerProfile = this.getHirerProfile(userId);
    if (!canPublishListing(hirerProfile)) {
      throw new Error('HIRER_PROFILE_INCOMPLETE');
    }

    const parsed = listingInputSchema.parse(input);
    const listing: JobListing = {
      id: createId('listing'),
      ownerUserId: userId,
      status: 'draft',
      createdAt: new Date().toISOString(),
      ...parsed,
    };

    this.listings.unshift(listing);
    return listing;
  }

  updateListing(userId: string, listingId: string, input: Partial<ListingInput>) {
    const listing = this.getListing(listingId);
    if (!listing || listing.ownerUserId !== userId) {
      return null;
    }

    const merged = { ...listing, ...input };
    const parsed = listingInputSchema.parse({
      title: merged.title,
      description: merged.description,
      category: merged.category,
      skills: merged.skills,
      compensationType: merged.compensationType,
      compensationAmount: merged.compensationAmount,
      workMode: merged.workMode,
      remote: merged.remote,
      country: merged.country,
      city: merged.city,
      timezone: merged.timezone,
      languageRequirements: merged.languageRequirements,
    });
    Object.assign(listing, parsed);
    return listing;
  }

  publishListing(userId: string, listingId: string) {
    const listing = this.getListing(listingId);
    const hirerProfile = this.getHirerProfile(userId);
    if (!listing || listing.ownerUserId !== userId || !canPublishListing(hirerProfile)) {
      return null;
    }

    listing.status = 'published';
    return listing;
  }

  closeListing(userId: string, listingId: string) {
    const listing = this.getListing(listingId);
    if (!listing || listing.ownerUserId !== userId) {
      return null;
    }

    listing.status = 'closed';
    return listing;
  }

  createApplication(listingId: string, seekerUserId: string, input: ApplicationInput) {
    const listing = this.getListing(listingId);
    if (!listing) {
      throw new Error('LISTING_NOT_FOUND');
    }

    if (!canApplyToListing(listing, this.applications, seekerUserId)) {
      throw new Error('APPLICATION_NOT_ALLOWED');
    }

    const parsed = applicationInputSchema.parse(input);
    const application: Application = {
      id: createId('application'),
      listingId,
      seekerUserId,
      coverNote: parsed.coverNote,
      status: 'submitted',
      createdAt: new Date().toISOString(),
    };

    this.applications.unshift(application);
    this.threads.unshift({
      id: createId('thread'),
      applicationId: application.id,
      participantUserIds: [seekerUserId, listing.ownerUserId],
      locked: false,
    });
    return application;
  }

  listApplicationsForSeeker(userId: string) {
    return this.applications.filter((application) => application.seekerUserId === userId);
  }

  listApplicationsForHirer(userId: string) {
    const ownedListingIds = new Set(
      this.listings.filter((listing) => listing.ownerUserId === userId).map((listing) => listing.id),
    );
    return this.applications.filter((application) => ownedListingIds.has(application.listingId));
  }

  updateApplicationStatus(userId: string, applicationId: string, status: ApplicationStatus) {
    const application = this.applications.find((item) => item.id === applicationId);
    if (!application) {
      return null;
    }

    const listing = this.getListing(application.listingId);
    if (!listing || listing.ownerUserId !== userId) {
      return null;
    }

    application.status = status;
    return application;
  }

  listThreadsForUser(userId: string) {
    return this.threads.filter((thread) => thread.participantUserIds.includes(userId));
  }

  listMessages(threadId: string) {
    return this.messages.filter((message) => message.threadId === threadId);
  }

  createMessage(userId: string, threadId: string, input: MessageInput) {
    const thread = this.threads.find((item) => item.id === threadId);
    const user = this.getUser(userId);
    if (!thread || !user || !canSendMessage(thread, user)) {
      throw new Error('THREAD_WRITE_FORBIDDEN');
    }

    const parsed = messageInputSchema.parse(input);
    const message: Message = {
      id: createId('message'),
      threadId,
      senderUserId: userId,
      body: parsed.body,
      createdAt: new Date().toISOString(),
    };

    this.messages.push(message);
    return message;
  }

  listReports() {
    return this.reports;
  }

  listListingsForAdmin() {
    return this.listings;
  }

  createAdminAction(adminUserId: string, action: AdminAction['action'], targetId: string, reason: string) {
    const adminAction: AdminAction = {
      id: createId('admin-action'),
      adminUserId,
      action,
      targetId,
      reason,
      createdAt: new Date().toISOString(),
    };
    this.adminActions.unshift(adminAction);

    if (action === 'suspend-user') {
      const user = this.getUser(targetId);
      if (user) {
        user.suspended = true;
      }
    }

    if (action === 'hide-listing') {
      const listing = this.getListing(targetId);
      if (listing) {
        listing.status = 'closed';
      }
    }

    if (action === 'lock-thread') {
      const thread = this.threads.find((item) => item.id === targetId);
      if (thread) {
        thread.locked = true;
      }
    }

    return adminAction;
  }
}
