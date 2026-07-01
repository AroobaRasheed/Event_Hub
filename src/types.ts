export type UserRole = 'student' | 'organizer' | 'admin';

export interface BaseUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  createdAt: string;
  last_login_at?: string;
  lastLoginAt?: string;
}

export interface StudentProfile extends BaseUser {
  role: 'student';
  universityName: string;
  department: string;
  batchYear: string;
  bio: string;
  photoUrl?: string;
  uploadedCertificates?: any[];
  interests: string[]; // Event categories (e.g., 'Academic', 'Sports')
  socialLinks: {
    github?: string;
    linkedin?: string;
    twitter?: string;
  };
}

export interface OrganizerProfile extends BaseUser {
  role: 'organizer';
  organizationName: string;
  officialEmailDomain: string;
  designation: string;
  status: 'verified' | 'pending' | 'rejected';
  verification_status?: 'verified' | 'pending' | 'rejected';
  rejectionReason?: string;
  logoUrl?: string;
  description?: string;
  verificationDocumentUrl?: string;
  verificationDocumentName?: string;
  verificationNotes?: string;
  verificationSubmittedAt?: string;
}

export interface AdminProfile extends BaseUser {
  role: 'admin';
}

export type UserProfile = StudentProfile | OrganizerProfile | AdminProfile;

export interface Event {
  id: string;
  title: string;
  category: 'Academic' | 'Medical' | 'Arts & Culture' | 'Sports' | 'Entertainment' | 'Fashion & Design';
  subcategory: string;
  description: string;
  dateTime: string;
  venue: string;
  registrationDeadline: string;
  capacityLimit: number;
  eligibilityCriteria: string;
  bannerImage: string;
  contactInfo: string;
  organizerId: string;
  organizerName: string; // Dynamic from OrganizerProfile
  organizerLogo?: string;
  status: 'draft' | 'pending_approval' | 'published' | 'rejected' | 'cancelled';
  rejectionReason?: string;
  adminNotes?: string;
  registeredCount: number;
  createdAt: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentUniversity: string;
  registeredAt: string;
  attendanceStatus: 'pending' | 'attended' | 'missed';
  result?: string; // e.g. "1st Place", "Winner", "Participant"
  certificateUrl?: string; // mock path or base64 data for download
}

export interface SystemStats {
  totalUsers: number;
  studentCount: number;
  organizerCount: number;
  verifiedOrganizerCount: number;
  pendingVerificationCount: number;
  totalEvents: number;
  eventsByCategory: Record<string, number>;
  totalRegistrations: number;
}

export interface SystemNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
