import { z } from 'zod';

export const SUPPORTED_LOCALES = ['en', 'ja'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const WORK_MODES = ['on-site', 'remote', 'hybrid'] as const;
export const COMPENSATION_TYPES = ['fixed', 'hourly', 'daily'] as const;
export const LISTING_STATUSES = ['draft', 'published', 'closed'] as const;
export const APPLICATION_STATUSES = ['submitted', 'reviewing', 'accepted', 'rejected'] as const;
export const HIRER_PROFILE_TYPES = ['individual', 'company'] as const;
export const AUTH_PROVIDERS = ['email', 'google', 'apple', 'line'] as const;

export type WorkMode = (typeof WORK_MODES)[number];
export type CompensationType = (typeof COMPENSATION_TYPES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type HirerProfileType = (typeof HIRER_PROFILE_TYPES)[number];
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export type UserRole = 'seeker' | 'hirer' | 'admin';

export interface User {
  id: string;
  email: string;
  displayName: string;
  enabledRoles: UserRole[];
  locale: Locale;
  suspended: boolean;
}

export interface AuthIdentity {
  id: string;
  userId: string;
  provider: AuthProvider;
  providerUserId: string;
  verifiedEmail: string;
}

export interface SeekerProfile {
  userId: string;
  headline: string;
  bio: string;
  skills: string[];
  languages: string[];
  preferredLocations: string[];
  workModes: WorkMode[];
  compensationExpectation: string;
  availability: string;
}

export interface HirerProfile {
  userId: string;
  profileType: HirerProfileType;
  organizationName: string;
  contactName: string;
  summary: string;
  website?: string;
  country: string;
  city: string;
  verified: boolean;
}

export interface JobListing {
  id: string;
  ownerUserId: string;
  title: string;
  description: string;
  category: string;
  skills: string[];
  compensationType: CompensationType;
  compensationAmount: string;
  workMode: WorkMode;
  remote: boolean;
  country: string;
  city: string;
  timezone: string;
  languageRequirements: string[];
  status: ListingStatus;
  createdAt: string;
}

export interface Application {
  id: string;
  listingId: string;
  seekerUserId: string;
  coverNote: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface ConversationThread {
  id: string;
  applicationId: string;
  participantUserIds: string[];
  locked: boolean;
}

export interface Message {
  id: string;
  threadId: string;
  senderUserId: string;
  body: string;
  createdAt: string;
}

export interface Report {
  id: string;
  targetType: 'user' | 'listing' | 'message';
  targetId: string;
  reason: string;
  createdAt: string;
  status: 'open' | 'resolved';
}

export interface AdminAction {
  id: string;
  adminUserId: string;
  action: 'suspend-user' | 'hide-listing' | 'lock-thread';
  targetId: string;
  reason: string;
  createdAt: string;
}

export const listingInputSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(20),
  category: z.string().min(2),
  skills: z.array(z.string()).min(1),
  compensationType: z.enum(COMPENSATION_TYPES),
  compensationAmount: z.string().min(1),
  workMode: z.enum(WORK_MODES),
  remote: z.boolean(),
  country: z.string().min(2),
  city: z.string().min(1),
  timezone: z.string().min(2),
  languageRequirements: z.array(z.string()).min(1),
});

export const seekerProfileSchema = z.object({
  headline: z.string().min(3),
  bio: z.string().min(20),
  skills: z.array(z.string()).min(1),
  languages: z.array(z.string()).min(1),
  preferredLocations: z.array(z.string()).min(1),
  workModes: z.array(z.enum(WORK_MODES)).min(1),
  compensationExpectation: z.string().min(1),
  availability: z.string().min(1),
});

export const hirerProfileSchema = z.object({
  profileType: z.enum(HIRER_PROFILE_TYPES),
  organizationName: z.string().min(2),
  contactName: z.string().min(2),
  summary: z.string().min(20),
  website: z.string().url().optional().or(z.literal('')),
  country: z.string().min(2),
  city: z.string().min(1),
  verified: z.boolean().default(false),
});

export const applicationInputSchema = z.object({
  coverNote: z.string().min(10),
});

export const messageInputSchema = z.object({
  body: z.string().min(1).max(1000),
});

export type ListingInput = z.infer<typeof listingInputSchema>;
export type SeekerProfileInput = z.infer<typeof seekerProfileSchema>;
export type HirerProfileInput = z.infer<typeof hirerProfileSchema>;
export type ApplicationInput = z.infer<typeof applicationInputSchema>;
export type MessageInput = z.infer<typeof messageInputSchema>;

export interface ApiErrorShape {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
