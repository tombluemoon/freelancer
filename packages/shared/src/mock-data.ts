import type {
  AdminAction,
  Application,
  AuthIdentity,
  ConversationThread,
  HirerProfile,
  JobListing,
  Message,
  Report,
  SeekerProfile,
  User,
} from './domain';

const now = '2026-04-07T00:00:00.000Z';

export const demoUsers: User[] = [
  {
    id: 'user-seeker-1',
    email: 'seeker@example.com',
    displayName: 'Mina Ito',
    enabledRoles: ['seeker'],
    locale: 'ja',
    suspended: false,
  },
  {
    id: 'user-hirer-1',
    email: 'hirer@example.com',
    displayName: 'Kai Tan',
    enabledRoles: ['hirer'],
    locale: 'en',
    suspended: false,
  },
  {
    id: 'user-admin-1',
    email: 'admin@example.com',
    displayName: 'Rin Admin',
    enabledRoles: ['admin'],
    locale: 'en',
    suspended: false,
  },
];

export const demoAuthIdentities: AuthIdentity[] = [
  {
    id: 'auth-email-1',
    userId: 'user-seeker-1',
    provider: 'email',
    providerUserId: 'seeker@example.com',
    verifiedEmail: 'seeker@example.com',
  },
  {
    id: 'auth-google-1',
    userId: 'user-hirer-1',
    provider: 'google',
    providerUserId: 'google-hirer-1',
    verifiedEmail: 'hirer@example.com',
  },
];

export const demoSeekerProfiles: SeekerProfile[] = [
  {
    userId: 'user-seeker-1',
    headline: 'Reliable bilingual hospitality and event worker',
    bio: 'I help teams cover events, customer service shifts, and operational support in English and Japanese.',
    skills: ['Customer service', 'Event support', 'Translation'],
    languages: ['English', 'Japanese'],
    preferredLocations: ['Tokyo', 'Remote'],
    workModes: ['on-site', 'remote'],
    compensationExpectation: 'Hourly or daily',
    availability: 'Weekdays and weekends',
  },
];

export const demoHirerProfiles: HirerProfile[] = [
  {
    userId: 'user-hirer-1',
    profileType: 'company',
    organizationName: 'North Star Staffing',
    contactName: 'Kai Tan',
    summary: 'We hire flexible event and support workers for short-term opportunities across major cities.',
    website: 'https://example.com',
    country: 'Japan',
    city: 'Tokyo',
    verified: true,
  },
];

export const demoListings: JobListing[] = [
  {
    id: 'listing-1',
    ownerUserId: 'user-hirer-1',
    title: 'Bilingual Event Support Staff',
    description:
      'Support a three-day conference with attendee check-in, venue guidance, and speaker coordination.',
    category: 'Events',
    skills: ['Customer service', 'English', 'Japanese'],
    compensationType: 'daily',
    compensationAmount: 'JPY 18,000 / day',
    workMode: 'on-site',
    remote: false,
    country: 'Japan',
    city: 'Tokyo',
    timezone: 'Asia/Tokyo',
    languageRequirements: ['English', 'Japanese'],
    status: 'published',
    createdAt: now,
  },
  {
    id: 'listing-2',
    ownerUserId: 'user-hirer-1',
    title: 'Remote Content Research Assistant',
    description:
      'Help our small team collect creator market data, summarize findings, and organize research notes every week.',
    category: 'Research',
    skills: ['Research', 'Writing', 'Spreadsheets'],
    compensationType: 'hourly',
    compensationAmount: 'USD 22 / hour',
    workMode: 'remote',
    remote: true,
    country: 'United States',
    city: 'Remote',
    timezone: 'America/Los_Angeles',
    languageRequirements: ['English'],
    status: 'published',
    createdAt: now,
  },
];

export const demoApplications: Application[] = [
  {
    id: 'application-1',
    listingId: 'listing-1',
    seekerUserId: 'user-seeker-1',
    coverNote: 'I have worked at international events and can support both English and Japanese attendees.',
    status: 'reviewing',
    createdAt: now,
  },
];

export const demoThreads: ConversationThread[] = [
  {
    id: 'thread-1',
    applicationId: 'application-1',
    participantUserIds: ['user-seeker-1', 'user-hirer-1'],
    locked: false,
  },
];

export const demoMessages: Message[] = [
  {
    id: 'message-1',
    threadId: 'thread-1',
    senderUserId: 'user-hirer-1',
    body: 'Thanks for applying. Could you cover the morning shift on day one?',
    createdAt: now,
  },
];

export const demoReports: Report[] = [
  {
    id: 'report-1',
    targetType: 'listing',
    targetId: 'listing-2',
    reason: 'Needs compensation clarification',
    createdAt: now,
    status: 'open',
  },
];

export const demoAdminActions: AdminAction[] = [];

export const DEMO_ACCOUNT_IDS = {
  seeker: 'user-seeker-1',
  hirer: 'user-hirer-1',
  admin: 'user-admin-1',
} as const;
