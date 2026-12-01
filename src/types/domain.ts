export type UserRole = "admin" | "staff" | "student";

export type EnrollmentStatus =
  | "active"
  | "pending"
  | "cancelled"
  | "completed"
  | "expired";

export type CampaignStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "sent"
  | "cancelled";

export type LiveEventStatus = "scheduled" | "live" | "completed" | "cancelled";

export type RecordingStatus = "draft" | "published" | "archived";

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  eduzzBuyerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  eduzzProductId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: EnrollmentStatus;
  enrolledAt: string;
  expiresAt: string | null;
  eduzzTransactionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LiveCalendar {
  id: string;
  courseId: string;
  name: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface LiveEvent {
  id: string;
  calendarId: string;
  title: string;
  description: string | null;
  startsAt: string;
  endsAt: string | null;
  meetingUrl: string | null;
  status: LiveEventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Recording {
  id: string;
  courseId: string;
  liveEventId: string | null;
  title: string;
  description: string | null;
  mediaUrl: string;
  status: RecordingStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  previewText: string | null;
  htmlBody: string;
  status: CampaignStatus;
  audienceTag: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  sentAt: string | null;
  mailchimpCampaignId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IntegrationHealth {
  supabaseConfigured: boolean;
  eduzzConfigured: boolean;
  mailchimpConfigured: boolean;
  whatsappConfigured: boolean;
}
