import type {
  Application,
  ConversationThread,
  HirerProfile,
  JobListing,
  Message,
  User,
} from './domain';

export function canPublishListing(hirerProfile?: HirerProfile | null): boolean {
  return Boolean(
    hirerProfile &&
      hirerProfile.organizationName &&
      hirerProfile.contactName &&
      hirerProfile.summary &&
      hirerProfile.country &&
      hirerProfile.city,
  );
}

export function canApplyToListing(listing: JobListing, applications: Application[], seekerUserId: string) {
  return (
    listing.status === 'published' &&
    !applications.some(
      (application) => application.listingId === listing.id && application.seekerUserId === seekerUserId,
    )
  );
}

export function canAccessThread(thread: ConversationThread, user: User): boolean {
  return thread.participantUserIds.includes(user.id) || user.enabledRoles.includes('admin');
}

export function canSendMessage(thread: ConversationThread, user: User): boolean {
  return !thread.locked && canAccessThread(thread, user) && !user.suspended;
}

export function listingIsPublic(listing: JobListing): boolean {
  return listing.status === 'published';
}

export function threadHasMessages(threadId: string, messages: Message[]): boolean {
  return messages.some((message) => message.threadId === threadId);
}
