import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean, jsonb } from 'drizzle-orm/pg-core';

// 1. Users Table
export const users = pgTable('users', {
  id: text('id').primaryKey(), // Unique user identifier (e.g., usr-abc, admin-1)
  email: text('email').notNull().unique(),
  role: text('role').notNull(), // 'student' | 'organizer' | 'admin'
  fullName: text('full_name').notNull(),
  passwordHash: text('password_hash'),
  isSuspended: boolean('is_suspended').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  lastLoginAt: timestamp('last_login_at'),
});

// 2. Student Profiles Table
export const studentProfiles = pgTable('student_profiles', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  universityName: text('university_name').notNull(),
  department: text('department').notNull(),
  batchYear: text('batch_year').notNull(),
  bio: text('bio').default('').notNull(),
  photoUrl: text('photo_url'),
  socialLinks: jsonb('social_links').default({}).notNull(), // To store github, linkedin, twitter
});

// 3. Student Interests Table (Junction Table)
export const studentInterests = pgTable('student_interests', {
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  interest: text('interest').notNull(),
}, (t) => [
  {
    pk: [t.userId, t.interest],
  }
]);

// 4. Organizer Profiles Table
export const organizerProfiles = pgTable('organizer_profiles', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  organizationName: text('organization_name').notNull(),
  officialEmailDomain: text('official_email_domain').notNull(),
  designation: text('designation').notNull(),
  status: text('status').default('pending').notNull(), // 'pending' | 'verified' | 'rejected'
  rejectionReason: text('rejection_reason'),
  logoUrl: text('logo_url'),
  description: text('description'),
  verificationDocumentUrl: text('verification_document_url'),
  verificationDocumentName: text('verification_document_name'),
  verificationNotes: text('verification_notes'),
  verificationSubmittedAt: timestamp('verification_submitted_at'),
});

// 5. Universities Table
export const universities = pgTable('universities', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  code: text('code').notNull().unique(), // e.g. 'fast.edu', 'umt.edu.pk'
  logo: text('logo'),
  verificationStatus: text('verification_status').default('pending').notNull(), // 'pending' | 'verified' | 'rejected'
});

// 6. Categories Table
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
});

// 7. Events Table
export const events = pgTable('events', {
  id: text('id').primaryKey(), // Unique event ID (e.g. evt-abc)
  title: text('title').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  description: text('description').notNull(),
  dateTime: timestamp('date_time').notNull(),
  venue: text('venue').notNull(),
  registrationDeadline: timestamp('registration_deadline').notNull(),
  capacityLimit: integer('capacity_limit').notNull(),
  eligibilityCriteria: text('eligibility_criteria'),
  bannerImage: text('banner_image').notNull(),
  contactInfo: text('contact_info').notNull(),
  organizerId: text('organizer_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  status: text('status').default('pending_approval').notNull(), // 'draft' | 'pending_approval' | 'published' | 'rejected' | 'cancelled'
  rejectionReason: text('rejection_reason'),
  adminNotes: text('admin_notes'),
  registeredCount: integer('registered_count').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. Event Registrations Table
export const eventRegistrations = pgTable('event_registrations', {
  id: text('id').primaryKey(), // e.g., reg-abc
  eventId: text('event_id')
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  studentId: text('student_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  studentName: text('student_name').notNull(),
  studentEmail: text('student_email').notNull(),
  studentUniversity: text('student_university').notNull(),
  registeredAt: timestamp('registered_at').defaultNow().notNull(),
  attendanceStatus: text('attendance_status').default('pending').notNull(), // 'pending' | 'attended' | 'missed'
  result: text('result'),
  certificateUrl: text('certificate_url'),
}, (t) => [
  {
    unique_reg: [t.eventId, t.studentId],
  }
]);

// 9. System Notifications Table
export const systemNotifications = pgTable('system_notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. Email Logs Table
export const emailLogs = pgTable('email_logs', {
  id: text('id').primaryKey(),
  to: text('to_email').notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
});

// 11. Audit Logs Table
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  userId: text('user_id')
    .references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Define Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  studentProfile: one(studentProfiles, {
    fields: [users.id],
    references: [studentProfiles.userId],
  }),
  organizerProfile: one(organizerProfiles, {
    fields: [users.id],
    references: [organizerProfiles.userId],
  }),
  interests: many(studentInterests),
  events: many(events),
  registrations: many(eventRegistrations),
  notifications: many(systemNotifications),
  auditLogs: many(auditLogs),
}));

export const studentProfilesRelations = relations(studentProfiles, ({ one }) => ({
  user: one(users, {
    fields: [studentProfiles.userId],
    references: [users.id],
  }),
}));

export const organizerProfilesRelations = relations(organizerProfiles, ({ one }) => ({
  user: one(users, {
    fields: [organizerProfiles.userId],
    references: [users.id],
  }),
}));

export const studentInterestsRelations = relations(studentInterests, ({ one }) => ({
  user: one(users, {
    fields: [studentInterests.userId],
    references: [users.id],
  }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  organizer: one(users, {
    fields: [events.organizerId],
    references: [users.id],
  }),
  registrations: many(eventRegistrations),
}));

export const eventRegistrationsRelations = relations(eventRegistrations, ({ one }) => ({
  event: one(events, {
    fields: [eventRegistrations.eventId],
    references: [events.id],
  }),
  student: one(users, {
    fields: [eventRegistrations.studentId],
    references: [users.id],
  }),
}));

export const systemNotificationsRelations = relations(systemNotifications, ({ one }) => ({
  user: one(users, {
    fields: [systemNotifications.userId],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));
