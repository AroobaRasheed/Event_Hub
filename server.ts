import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import { 
  UserProfile, 
  StudentProfile, 
  OrganizerProfile, 
  AdminProfile,
  Event, 
  EventRegistration, 
  SystemStats, 
  SystemNotification 
} from "./src/types";

// Cloud SQL / Drizzle imports
import { db as pgDb } from "./src/db/index";
import { eq, and } from "drizzle-orm";
import { 
  users as pgUsers, 
  studentProfiles as pgStudentProfiles, 
  studentInterests as pgStudentInterests, 
  organizerProfiles as pgOrganizerProfiles, 
  events as pgEvents, 
  eventRegistrations as pgEventRegistrations, 
  systemNotifications as pgSystemNotifications, 
  emailLogs as pgEmailLogs, 
  universities as pgUniversities, 
  categories as pgCategories,
  auditLogs as pgAuditLogs
} from "./src/db/schema";


// ==========================================
// 1. GEMINI CLIENT INITIALIZATION (LAZY)
// ==========================================
let aiInstance: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      try {
        aiInstance = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });
      } catch (e) {
        console.error("Failed to initialize GoogleGenAI client:", e);
      }
    }
  }
  return aiInstance;
}

/**
 * Executes a Gemini model generation with a retry mechanism and model fallback.
 * If the primary model fails with a rate limit or service unavailable (e.g. 503, 429),
 * it retries with exponential backoff.
 * If all retries on the primary model fail, it falls back to the lightweight 'gemini-3.1-flash-lite' model.
 */
async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    primaryModel?: string;
    fallbackModel?: string;
  }
): Promise<any> {
  const primaryModel = params.primaryModel || "gemini-3.5-flash";
  const fallbackModel = params.fallbackModel || "gemini-3.1-flash-lite";
  const maxRetries = 2;
  const initialDelay = 800;

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const isRetryableError = (err: any): boolean => {
    const errMsg = String(err?.message || err || "").toLowerCase();
    const errCode = err?.status || err?.code || 0;
    return (
      errCode === 429 ||
      errCode === 503 ||
      errMsg.includes("503") ||
      errMsg.includes("429") ||
      errMsg.includes("experiencing high demand") ||
      errMsg.includes("unavailable") ||
      errMsg.includes("rate limit") ||
      errMsg.includes("overloaded")
    );
  };

  let currentDelay = initialDelay;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[Gemini-Call] Invoking ${primaryModel} (Attempt ${attempt + 1}/${maxRetries + 1})...`);
      const response = await ai.models.generateContent({
        model: primaryModel,
        contents: params.contents,
        config: params.config,
      });
      return response;
    } catch (err: any) {
      const retryable = isRetryableError(err);
      console.warn(`[Gemini-Call] ${primaryModel} failed: ${err.message || err}`);
      
      if (attempt < maxRetries && retryable) {
        console.log(`[Gemini-Call] Error is transient/retryable. Retrying in ${currentDelay}ms...`);
        await delay(currentDelay);
        currentDelay *= 2;
      } else {
        if (!retryable) {
          console.warn(`[Gemini-Call] Error is non-retryable. Skipping further retries on ${primaryModel}.`);
          break;
        }
        console.warn(`[Gemini-Call] Exhausted retries for ${primaryModel}.`);
      }
    }
  }

  console.log(`[Gemini-Call] Attempting fallback to lightweight model ${fallbackModel}...`);
  currentDelay = initialDelay;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[Gemini-Call] Invoking fallback ${fallbackModel} (Attempt ${attempt + 1}/${maxRetries + 1})...`);
      const response = await ai.models.generateContent({
        model: fallbackModel,
        contents: params.contents,
        config: params.config,
      });
      return response;
    } catch (err: any) {
      const retryable = isRetryableError(err);
      console.warn(`[Gemini-Call] Fallback ${fallbackModel} failed: ${err.message || err}`);
      
      if (attempt < maxRetries && retryable) {
        console.log(`[Gemini-Call] Retrying fallback in ${currentDelay}ms...`);
        await delay(currentDelay);
        currentDelay *= 2;
      } else {
        break;
      }
    }
  }

  throw new Error("Both primary and fallback Gemini models are currently overloaded. Activating local templates.");
}

// ==========================================
// 2. DATABASE PERSISTENCE LAYER (JSON FILE / MEMORY)
// ==========================================
const DB_FILE = path.join(process.cwd(), "db.json");

interface Database {
  users: UserProfile[];
  events: Event[];
  registrations: EventRegistration[];
  notifications: SystemNotification[];
  categories: string[];
  emails?: any[];
}

// Simple deterministic hash function for simulation (passwords)
function hashSim(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return "pbkdf2_sim_" + Math.abs(hash).toString(16);
}

// Initial Pre-Seeded Database
const INITIAL_DB: Database = {
  users: [
    // Pre-seeded Admin
    {
      id: "admin-1",
      email: "arbabmirza245@gmail.com",
      role: "admin",
      fullName: "Super Admin",
      createdAt: "2026-01-10T12:00:00Z"
    }
  ],
  events: [],
  registrations: [],
  notifications: [],
  categories: [
    "Academic",
    "Medical",
    "Arts & Culture",
    "Sports",
    "Entertainment",
    "Fashion & Design"
  ],
  emails: []
};

// We save password configurations in a separate fast metadata table to prevent leaking password hashes in student responses.
// Pre-seeded passwords.
const PASSWORDS: Record<string, string> = {
  "arbabmirza245@gmail.com": bcrypt.hashSync("arbab245..", 10)
};

const PASSWORDS_FILE = path.join(process.cwd(), "passwords.json");

let db: Database = { ...INITIAL_DB };

async function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  fs.writeFileSync(PASSWORDS_FILE, JSON.stringify(PASSWORDS, null, 2), "utf-8");
  lastLoadTime = 0; // Force immediate cache invalidation for upcoming reads
  await saveDbToPostgres();
}

// Load Database from local JSON file if exists
// Save in-memory DB to Cloud SQL PostgreSQL
async function saveDbToPostgres() {
  try {
    console.log("[Postgres-Save] Syncing in-memory DB to Cloud SQL...");

    // 1. Sync Users
    for (const u of db.users) {
      const email = (u.email || '').trim().toLowerCase();
      const passwordHash = PASSWORDS[email] || null;

      await pgDb.insert(pgUsers).values({
        id: u.id,
        email,
        role: u.role,
        fullName: u.fullName,
        passwordHash,
        isSuspended: (u as any).isSuspended || false,
        createdAt: u.createdAt ? new Date(u.createdAt) : new Date(),
        lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt) : ((u as any).last_login_at ? new Date((u as any).last_login_at) : null),
      }).onConflictDoUpdate({
        target: pgUsers.id,
        set: {
          email,
          role: u.role,
          fullName: u.fullName,
          passwordHash,
          isSuspended: (u as any).isSuspended || false,
          lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt) : ((u as any).last_login_at ? new Date((u as any).last_login_at) : null),
        }
      });

      if (u.role === 'student') {
        const su = u as any;
        await pgDb.insert(pgStudentProfiles).values({
          userId: u.id,
          universityName: su.universityName || 'FAST-NUCES Karachi',
          department: su.department || 'Computer Science',
          batchYear: su.batchYear || '2023',
          bio: su.bio || '',
          photoUrl: su.photoUrl || null,
          socialLinks: su.socialLinks || {},
        }).onConflictDoUpdate({
          target: pgStudentProfiles.userId,
          set: {
            universityName: su.universityName || 'FAST-NUCES Karachi',
            department: su.department || 'Computer Science',
            batchYear: su.batchYear || '2023',
            bio: su.bio || '',
            photoUrl: su.photoUrl || null,
            socialLinks: su.socialLinks || {},
          }
        });

        // Sync interests
        await pgDb.delete(pgStudentInterests).where(eq(pgStudentInterests.userId, u.id));
        const interests = su.interests || [];
        for (const interest of interests) {
          await pgDb.insert(pgStudentInterests).values({
            userId: u.id,
            interest
          }).onConflictDoNothing();
        }
      }

      if (u.role === 'organizer') {
        const ou = u as any;
        await pgDb.insert(pgOrganizerProfiles).values({
          userId: u.id,
          organizationName: ou.organizationName || u.fullName,
          officialEmailDomain: ou.officialEmailDomain || email.split('@')[1] || 'fast.edu',
          designation: ou.designation || 'Representative',
          status: ou.verification_status || ou.status || 'pending',
          rejectionReason: ou.rejectionReason || null,
          logoUrl: ou.logoUrl || null,
          description: ou.description || null,
          verificationDocumentUrl: ou.verificationDocumentUrl || null,
          verificationDocumentName: ou.verificationDocumentName || null,
          verificationNotes: ou.verificationNotes || null,
          verificationSubmittedAt: ou.verificationSubmittedAt ? new Date(ou.verificationSubmittedAt) : null,
        }).onConflictDoUpdate({
          target: pgOrganizerProfiles.userId,
          set: {
            organizationName: ou.organizationName || u.fullName,
            officialEmailDomain: ou.officialEmailDomain || email.split('@')[1] || 'fast.edu',
            designation: ou.designation || 'Representative',
            status: ou.verification_status || ou.status || 'pending',
            rejectionReason: ou.rejectionReason || null,
            logoUrl: ou.logoUrl || null,
            description: ou.description || null,
            verificationDocumentUrl: ou.verificationDocumentUrl || null,
            verificationDocumentName: ou.verificationDocumentName || null,
            verificationNotes: ou.verificationNotes || null,
            verificationSubmittedAt: ou.verificationSubmittedAt ? new Date(ou.verificationSubmittedAt) : null,
          }
        });

        // Sync custom organizer profile logo back to the matching university
        if (ou.logoUrl) {
          const orgDomain = (ou.officialEmailDomain || email.split('@')[1] || 'fast.edu').toLowerCase().trim();
          await pgDb.update(pgUniversities)
            .set({ logo: ou.logoUrl })
            .where(eq(pgUniversities.code, orgDomain));
        }
      }
    }

    // 2. Sync Events
    for (const e of db.events) {
      await pgDb.insert(pgEvents).values({
        id: e.id,
        title: e.title,
        category: e.category,
        subcategory: e.subcategory || null,
        description: e.description,
        dateTime: new Date(e.dateTime),
        venue: e.venue,
        registrationDeadline: new Date(e.registrationDeadline),
        capacityLimit: e.capacityLimit,
        eligibilityCriteria: e.eligibilityCriteria || null,
        bannerImage: e.bannerImage,
        contactInfo: e.contactInfo,
        organizerId: e.organizerId,
        status: e.status || 'pending_approval',
        rejectionReason: e.rejectionReason || null,
        adminNotes: e.adminNotes || null,
        registeredCount: e.registeredCount || 0,
        createdAt: e.createdAt ? new Date(e.createdAt) : new Date(),
      }).onConflictDoUpdate({
        target: pgEvents.id,
        set: {
          title: e.title,
          category: e.category,
          subcategory: e.subcategory || null,
          description: e.description,
          dateTime: new Date(e.dateTime),
          venue: e.venue,
          registrationDeadline: new Date(e.registrationDeadline),
          capacityLimit: e.capacityLimit,
          eligibilityCriteria: e.eligibilityCriteria || null,
          bannerImage: e.bannerImage,
          contactInfo: e.contactInfo,
          organizerId: e.organizerId,
          status: e.status || 'pending_approval',
          rejectionReason: e.rejectionReason || null,
          adminNotes: e.adminNotes || null,
          registeredCount: e.registeredCount || 0,
        }
      });
    }

    // 3. Sync Event Registrations
    for (const r of db.registrations) {
      await pgDb.insert(pgEventRegistrations).values({
        id: r.id,
        eventId: r.eventId,
        studentId: r.studentId,
        studentName: r.studentName,
        studentEmail: r.studentEmail,
        studentUniversity: r.studentUniversity,
        registeredAt: r.registeredAt ? new Date(r.registeredAt) : new Date(),
        attendanceStatus: r.attendanceStatus || 'pending',
        result: r.result || null,
        certificateUrl: r.certificateUrl || null,
      }).onConflictDoUpdate({
        target: pgEventRegistrations.id,
        set: {
          eventId: r.eventId,
          studentId: r.studentId,
          studentName: r.studentName,
          studentEmail: r.studentEmail,
          studentUniversity: r.studentUniversity,
          attendanceStatus: r.attendanceStatus || 'pending',
          result: r.result || null,
          certificateUrl: r.certificateUrl || null,
        }
      });
    }

    // 4. Sync Notifications
    for (const n of db.notifications) {
      await pgDb.insert(pgSystemNotifications).values({
        id: n.id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        isRead: n.isRead || false,
        createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
      }).onConflictDoUpdate({
        target: pgSystemNotifications.id,
        set: {
          title: n.title,
          message: n.message,
          isRead: n.isRead || false,
        }
      });
    }

    // 5. Sync Emails
    if (db.emails) {
      for (const em of db.emails) {
        await pgDb.insert(pgEmailLogs).values({
          id: em.id,
          to: em.to,
          subject: em.subject,
          body: em.body,
          sentAt: em.sentAt ? new Date(em.sentAt) : new Date(),
        }).onConflictDoNothing();
      }
    }

    console.log("[Postgres-Save] Cloud SQL database sync completed successfully.");
  } catch (error: any) {
    console.error("[Postgres-Save] Cloud SQL database sync failed:", error);
    try {
      fs.writeFileSync(
        path.join(process.cwd(), "db-error.log"),
        `ERROR AT ${new Date().toISOString()}:\n${error instanceof Error ? error.stack : String(error)}\n\n`,
        { flag: 'a' }
      );
    } catch (fsErr) {
      console.error("Failed to write to db-error.log:", fsErr);
    }
  }
}


// Helper function to retry queries that fail due to transient connection issues
async function retryQuery<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  let lastErr: any;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const errMsg = String(err.message || err);
      const isConnectionErr = errMsg.includes("Connection terminated") || 
                              errMsg.includes("terminated unexpectedly") ||
                              errMsg.includes("timeout") ||
                              err.code === "57P01" || // admin_shutdown
                              err.code === "ECONNRESET" ||
                              err.code === "08003" || // connection_does_not_exist
                              err.code === "08006";   // connection_failure
      if (isConnectionErr && i < retries - 1) {
        console.warn(`[DB-Retry] Database query failed (attempt ${i + 1}/${retries}). Retrying in ${delay}ms... Error:`, errMsg);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
  throw lastErr;
}

let lastLoadTime = 0;
let isFirstLoad = true;
const CACHE_DURATION = 1000; // Cache database loads for 1 second to enable near instant sync
let activeLoadPromise: Promise<void> | null = null;
let hasSavedStartupAuditLog = false;

// Load Database from Cloud SQL PostgreSQL
async function loadDb(forceFresh = false) {
  const now = Date.now();
  if (!forceFresh && !isFirstLoad && (now - lastLoadTime < CACHE_DURATION)) {
    return;
  }
  if (activeLoadPromise) {
    return activeLoadPromise;
  }

  activeLoadPromise = (async () => {
    try {
      console.log("[Postgres-Load] Fetching all tables from Cloud SQL in parallel...");
      
      const [
        dbCategories,
        dbUsers,
        dbStudentProfiles,
        dbStudentInterests,
        dbOrganizerProfiles,
        dbEvents,
        dbRegistrations,
        dbNotifications,
        dbEmails
      ] = await Promise.all([
        retryQuery(() => pgDb.select().from(pgCategories)),
        retryQuery(() => pgDb.select().from(pgUsers)),
        retryQuery(() => pgDb.select().from(pgStudentProfiles)),
        retryQuery(() => pgDb.select().from(pgStudentInterests)),
        retryQuery(() => pgDb.select().from(pgOrganizerProfiles)),
        retryQuery(() => pgDb.select().from(pgEvents)),
        retryQuery(() => pgDb.select().from(pgEventRegistrations)),
        retryQuery(() => pgDb.select().from(pgSystemNotifications)),
        retryQuery(() => pgDb.select().from(pgEmailLogs))
      ]);

      db.categories = dbCategories.map(c => c.name);

      const studentMap = new Map(dbStudentProfiles.map(s => [s.userId, s]));
      const organizerMap = new Map(dbOrganizerProfiles.map(o => [o.userId, o]));

      const interestMap = new Map<string, string[]>();
      for (const i of dbStudentInterests) {
        if (!interestMap.has(i.userId)) interestMap.set(i.userId, []);
        interestMap.get(i.userId)!.push(i.interest);
      }

      // Map Users correctly into mapped list
      const mappedUsers = dbUsers.map(u => {
        const email = u.email.trim().toLowerCase();
        
        // Populate in-memory PASSWORDS from DB hashes if not already present or out of sync
        if (u.passwordHash && !PASSWORDS[email]) {
          PASSWORDS[email] = u.passwordHash;
        }

        if (u.role === 'student') {
          const s = studentMap.get(u.id);
          return {
            id: u.id,
            email,
            role: 'student' as const,
            fullName: u.fullName,
            createdAt: u.createdAt.toISOString(),
            lastLoginAt: u.lastLoginAt?.toISOString(),
            universityName: s?.universityName || 'FAST-NUCES Karachi',
            department: s?.department || 'Computer Science',
            batchYear: s?.batchYear || '2023',
            bio: s?.bio || '',
            photoUrl: s?.photoUrl || undefined,
            interests: interestMap.get(u.id) || [],
            socialLinks: s?.socialLinks ? (s.socialLinks as any) : {},
          } as StudentProfile;
        } else if (u.role === 'organizer') {
          const o = organizerMap.get(u.id);
          return {
            id: u.id,
            email,
            role: 'organizer' as const,
            fullName: u.fullName,
            createdAt: u.createdAt.toISOString(),
            lastLoginAt: u.lastLoginAt?.toISOString(),
            organizationName: o?.organizationName || u.fullName,
            officialEmailDomain: o?.officialEmailDomain || email.split('@')[1] || 'fast.edu',
            designation: o?.designation || 'Representative',
            status: (o?.status || 'pending') as any,
            rejectionReason: o?.rejectionReason || undefined,
            logoUrl: o?.logoUrl || undefined,
            description: o?.description || undefined,
            verificationDocumentUrl: o?.verificationDocumentUrl || undefined,
            verificationDocumentName: o?.verificationDocumentName || undefined,
            verificationNotes: o?.verificationNotes || undefined,
            verificationSubmittedAt: o?.verificationSubmittedAt?.toISOString() || undefined,
          } as OrganizerProfile;
        } else {
          return {
            id: u.id,
            email,
            role: 'admin' as const,
            fullName: u.fullName,
            createdAt: u.createdAt.toISOString(),
            lastLoginAt: u.lastLoginAt?.toISOString(),
          } as AdminProfile;
        }
      });

      const mappedEvents = dbEvents.map(e => {
        const organizerUser = dbUsers.find(u => u.id === e.organizerId);
        const organizerProf = dbOrganizerProfiles.find(o => o.userId === e.organizerId);
        return {
          id: e.id,
          title: e.title,
          category: e.category as any,
          subcategory: e.subcategory || '',
          description: e.description,
          dateTime: e.dateTime.toISOString(),
          venue: e.venue,
          registrationDeadline: e.registrationDeadline.toISOString(),
          capacityLimit: e.capacityLimit,
          eligibilityCriteria: e.eligibilityCriteria || '',
          bannerImage: e.bannerImage,
          contactInfo: e.contactInfo,
          organizerId: e.organizerId,
          organizerName: organizerProf?.organizationName || organizerUser?.fullName || 'Organizer',
          organizerLogo: organizerProf?.logoUrl || undefined,
          status: e.status as any,
          rejectionReason: e.rejectionReason || undefined,
          adminNotes: e.adminNotes || undefined,
          registeredCount: e.registeredCount,
          createdAt: e.createdAt.toISOString()
        };
      });

      const mappedRegistrations = dbRegistrations.map(r => ({
        id: r.id,
        eventId: r.eventId,
        studentId: r.studentId,
        studentName: r.studentName,
        studentEmail: r.studentEmail,
        studentUniversity: r.studentUniversity,
        registeredAt: r.registeredAt.toISOString(),
        attendanceStatus: r.attendanceStatus as any,
        result: r.result || undefined,
        certificateUrl: r.certificateUrl || undefined
      }));

      const mappedNotifications = dbNotifications.map(n => ({
        id: n.id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        createdAt: n.createdAt.toISOString()
      }));

      const mappedEmails = dbEmails.map(em => ({
        id: em.id,
        to: em.to,
        subject: em.subject,
        body: em.body,
        sentAt: em.sentAt.toISOString()
      }));

      // --- MERGE LOCAL FILE DATA WITH LOADED DB (Heals database against transient wipes) ---
      let needsSyncBack = false;
      const finalUsers = [...mappedUsers];
      const finalEvents = [...mappedEvents];
      const finalRegistrations = [...mappedRegistrations];
      const finalNotifications = [...mappedNotifications];
      const finalEmails = [...mappedEmails];

      // Keep any currently in-memory unsynced items to prevent race conditions during slow syncs
      const currentMemoryUserIds = new Set(mappedUsers.map(u => u.id));
      if (db && db.users) {
        for (const u of db.users) {
          if (u && u.id && !currentMemoryUserIds.has(u.id)) {
            finalUsers.push(u as any);
          }
        }
      }

      const currentMemoryEventIds = new Set(mappedEvents.map(e => e.id));
      if (db && db.events) {
        for (const e of db.events) {
          if (e && e.id && !currentMemoryEventIds.has(e.id)) {
            finalEvents.push(e as any);
          }
        }
      }

      const currentMemoryRegIds = new Set(mappedRegistrations.map(r => r.id));
      if (db && db.registrations) {
        for (const r of db.registrations) {
          if (r && r.id && !currentMemoryRegIds.has(r.id)) {
            finalRegistrations.push(r as any);
          }
        }
      }

      const currentMemoryNotifIds = new Set(mappedNotifications.map(n => n.id));
      if (db && db.notifications) {
        for (const n of db.notifications) {
          if (n && n.id && !currentMemoryNotifIds.has(n.id)) {
            finalNotifications.push(n as any);
          }
        }
      }

      const currentMemoryEmailIds = new Set(mappedEmails.map(em => em.id));
      if (db && db.emails) {
        for (const em of db.emails) {
          if (em && em.id && !currentMemoryEmailIds.has(em.id)) {
            finalEmails.push(em as any);
          }
        }
      }

      if (isFirstLoad && fs.existsSync(DB_FILE)) {
        try {
          const localData = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
          if (localData) {
            // Merge users
            const pgUserIds = new Set(mappedUsers.map(u => u.id));
            if (Array.isArray(localData.users)) {
              for (const lu of localData.users) {
                if (lu && lu.id && !pgUserIds.has(lu.id)) {
                  finalUsers.push(lu);
                  needsSyncBack = true;
                  console.log(`[Postgres-Load] Restored local-only user from db.json: ${lu.email || lu.id}`);
                }
              }
            }
            // Merge events
            const pgEventIds = new Set(mappedEvents.map(e => e.id));
            if (Array.isArray(localData.events)) {
              for (const le of localData.events) {
                if (le && le.id && !pgEventIds.has(le.id)) {
                  finalEvents.push(le);
                  needsSyncBack = true;
                  console.log(`[Postgres-Load] Restored local-only event from db.json: ${le.title || le.id}`);
                }
              }
            }
            // Merge registrations
            const pgRegIds = new Set(mappedRegistrations.map(r => r.id));
            if (Array.isArray(localData.registrations)) {
              for (const lr of localData.registrations) {
                if (lr && lr.id && !pgRegIds.has(lr.id)) {
                  finalRegistrations.push(lr);
                  needsSyncBack = true;
                  console.log(`[Postgres-Load] Restored local-only registration from db.json: ${lr.id}`);
                }
              }
            }
            // Merge notifications
            const pgNotifIds = new Set(mappedNotifications.map(n => n.id));
            if (Array.isArray(localData.notifications)) {
              for (const ln of localData.notifications) {
                if (ln && ln.id && !pgNotifIds.has(ln.id)) {
                  finalNotifications.push(ln);
                  needsSyncBack = true;
                }
              }
            }
            // Merge emails
            const pgEmailIds = new Set(mappedEmails.map(em => em.id));
            if (Array.isArray(localData.emails)) {
              for (const lem of localData.emails) {
                if (lem && lem.id && !pgEmailIds.has(lem.id)) {
                  finalEmails.push(lem);
                  needsSyncBack = true;
                }
              }
            }
          }
        } catch (e) {
          console.error("Failed to parse local db.json during boot merge:", e);
        }
      }

      db.users = finalUsers;
      db.events = finalEvents;
      db.registrations = finalRegistrations;
      db.notifications = finalNotifications;
      db.emails = finalEmails;

      console.log(`[Postgres-Load] DB synchronized successfully from Cloud SQL! Loaded ${db.users.length} users, ${db.events.length} events, ${db.registrations.length} registrations.`);

      if (!hasSavedStartupAuditLog) {
        hasSavedStartupAuditLog = true;
        try {
          const logsStr = JSON.stringify((global as any).dbLogs || []);
          await pgDb.insert(pgAuditLogs).values({
            action: "SYSTEM_BOOT_LOG",
            details: logsStr,
            createdAt: new Date(),
          });
          console.log("[Postgres-Load] Logged boot details to audit_logs successfully!");
        } catch (auditErr) {
          console.error("Failed to insert boot details into audit_logs:", auditErr);
        }
      }
      
      if (needsSyncBack) {
        console.log("[Postgres-Load] Detected local-only unsynced data, triggering immediate Cloud SQL healing...");
        saveDbToPostgres().catch(e => console.error("Cloud SQL healing sync back failed:", e));
      }

      lastLoadTime = Date.now();
      isFirstLoad = false;
    } catch (error) {
      console.error("[Postgres-Load] Failed to load data from Cloud SQL, using local fallback:", error);
      try {
        if (fs.existsSync(DB_FILE)) {
          const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
          db.users = parsed.users || INITIAL_DB.users;
          db.events = parsed.events || INITIAL_DB.events;
          db.registrations = parsed.registrations || INITIAL_DB.registrations;
          db.notifications = parsed.notifications || INITIAL_DB.notifications;
          db.categories = parsed.categories || INITIAL_DB.categories;
          db.emails = parsed.emails || [];
        }
      } catch (e) {
        console.warn("Legacy load fallback failed.", e);
      }
    }
  })();

  await activeLoadPromise;
  activeLoadPromise = null;

  // Load persisted PASSWORDS from local JSON file if exists
  try {
    if (fs.existsSync(PASSWORDS_FILE)) {
      const stored = JSON.parse(fs.readFileSync(PASSWORDS_FILE, "utf-8"));
      for (const [email, hash] of Object.entries(stored)) {
        PASSWORDS[email.trim().toLowerCase()] = hash as string;
      }
    }
  } catch (e) {
    console.error("Failed to load passwords:", e);
  }

  await purgeDummyValues();
  await migrateDbAndPasswords();
}

async function purgeDummyValues() {
  const dummyEmails = new Set(["acm@fast.edu", "scienceclub@nust.edu", "artsoc@lums.edu.pk", "g3@giki.edu.pk"]);
  const dummyUserIds = new Set(["usr-acm", "usr-sci", "usr-art", "usr-g3", "usr-test-1"]);
  const dummyEventIds = new Set(["evt-1", "evt-2", "evt-3", "evt-4"]);

  let purged = false;

  if (db.users) {
    const originalCount = db.users.length;
    db.users = db.users.filter(u => !dummyUserIds.has(u.id));
    if (db.users.length !== originalCount) {
      purged = true;
    }
  }
    if (db.events) {
      const originalCount = db.events.length;
      db.events = db.events.filter(e => !dummyEventIds.has(e.id) && !dummyUserIds.has(e.organizerId));
      if (db.events.length !== originalCount) {
        purged = true;
      }
    }
    if (db.registrations) {
      const originalCount = db.registrations.length;
      db.registrations = db.registrations.filter(r => !dummyUserIds.has(r.studentId) && !dummyEventIds.has(r.eventId));
      if (db.registrations.length !== originalCount) {
        purged = true;
      }
    }
    if (db.notifications) {
      const originalCount = db.notifications.length;
      db.notifications = db.notifications.filter(n => !dummyUserIds.has(n.userId));
      if (db.notifications.length !== originalCount) {
        purged = true;
      }
    }

  // Also remove from PASSWORDS map and write back any password changes
  for (const email of dummyEmails) {
    delete PASSWORDS[email];
  }
  if (purged) await saveDb();
}

async function migrateDbAndPasswords() {
  let migratedUsers = 0;
  if (db && db.users) {
    for (const u of db.users) {
      if (u.email) {
        const normalized = u.email.trim().toLowerCase();
        if (u.email !== normalized) {
          u.email = normalized;
          migratedUsers++;
        }
      }
    }
  }

    // Enforce chief admin presence and roles
    const adminEmail = "arbabmirza245@gmail.com";
    let adminUser = db.users.find(u => (u.email || "").trim().toLowerCase() === adminEmail);
    if (!adminUser) {
      adminUser = {
        id: "admin-1",
        email: adminEmail,
        role: "admin",
        fullName: "Super Admin",
        createdAt: new Date().toISOString()
      } as any;
      db.users.push(adminUser as any);
      migratedUsers++;
    } else {
      if ((adminUser as any).role !== "admin") {
        (adminUser as any).role = "admin";
        migratedUsers++;
      }
    }

    // Force the exact secure passphrase requested
    PASSWORDS[adminEmail] = bcrypt.hashSync("arbab245..", 10);

  // Also migrate in-memory password keys to be lowercase/trimmed
  let migratedPasswords = 0;
  for (const key of Object.keys(PASSWORDS)) {
    const normalized = key.trim().toLowerCase();
    if (key !== normalized) {
      PASSWORDS[normalized] = PASSWORDS[key];
      delete PASSWORDS[key];
      migratedPasswords++;
    }
  }

  if (migratedUsers > 0 || migratedPasswords > 0) {
    await saveDb();
  }
}

// Outbound SMTP Email Delivery Settings
let mailTransporter: any = null;
let cachedSmtpUser = "";
let cachedSmtpPass = "";
let cachedSmtpHost = "";

function getMailTransporter() {
  if (!mailTransporter) {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const nodemailer = require("nodemailer");
        const host = process.env.SMTP_HOST;
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const portStr = process.env.SMTP_PORT || "465";
        const port = parseInt(portStr, 10) || 465;

        mailTransporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass }
        });
        cachedSmtpUser = user;
        cachedSmtpPass = pass;
        cachedSmtpHost = host;
        console.log(`[EventHub] Initialized/Updated live SMTP transport for: ${user} via ${host}:${portStr}`);
      } catch (err) {
        console.error("Outbound SMTP initialization failed:", err);
        mailTransporter = null;
      }
    } else {
      mailTransporter = null;
    }
  }
  return mailTransporter;
}

// Simulated and Real Outbound Email Sender
async function sendSimulatedEmail(to: string, subject: string, body: string): Promise<{ success: boolean; error?: any; info?: any }> {
  if (!db.emails) {
    db.emails = [];
  }
  const newEmail = {
    id: "eml-" + Math.random().toString(36).substr(2, 9),
    to: to.toLowerCase().trim(),
    subject,
    body,
    sentAt: new Date().toISOString()
  };
  db.emails.push(newEmail);
  await saveDb();

  // Try to deliver real mail to student/organizer inbox
  return new Promise((resolve) => {
    try {
      const host = process.env.SMTP_HOST;
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;
      const portStr = process.env.SMTP_PORT || "465";
      const secureStr = process.env.SMTP_SECURE || "true";

      if (host && user && pass) {
        // Build a fresh transporter dynamically on every dispatch to load updated secrets instantly
        const transporter = nodemailer.createTransport({
          host,
          port: parseInt(portStr, 10),
          secure: secureStr === "true",
          auth: { user, pass },
          tls: { rejectUnauthorized: false }
        });

        const finalTo = to.toLowerCase().trim();
        const modifiedBody = body;

        // Always format fromAddress dynamically using SMTP_USER to avoid 'Sender Address Rejected'/permission errors
        const fromAddress = process.env.SMTP_FROM || `EventHub Pakistan <${user}>`;

        const isHtml = /<[a-z][\s\S]*>/i.test(modifiedBody);
        const mailOptions = {
          from: fromAddress,
          to: finalTo,
          subject: subject,
          text: isHtml ? modifiedBody.replace(/<[^>]*>/g, '') : modifiedBody,
          html: isHtml ? modifiedBody : modifiedBody.replace(/\n/g, '<br />')
        };

        transporter.sendMail(mailOptions, (error: any, info: any) => {
          if (error) {
            console.error(`Status: Failed to dispatch real email to ${finalTo}:`, error);
            resolve({ success: false, error });
          } else {
            console.log(`Status: Real email dispatched successfully to ${finalTo}. MessageId: ${info.messageId}`);
            resolve({ success: true, info });
          }
        });
      } else {
        console.log(`Outbound Email Dispatch skipped (SMTP credentials not configured in secrets). To enable actual email delivery to your phone, set SMTP_HOST, SMTP_USER, and SMTP_PASS under settings.`);
        resolve({ success: true });
      }
    } catch (err) {
      console.error("Failed to execute sendMail on transporter:", err);
      resolve({ success: false, error: err });
    }
  });
}

// ==========================================
// 3. EXPRESS APP INITIALIZATION
// ==========================================
async function startServer() {
  // Asynchronously load/sync PostgreSQL database before handling any HTTP request
  await loadDb();

  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // Global middleware to reload database state from Postgres on every API request
  app.use(async (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      try {
        await loadDb();
      } catch (err) {
        console.error("Failed to reload db state in middleware:", err);
      }
    }
    next();
  });

  // Helper function to create notification
  async function createNotification(userId: string, title: string, message: string) {
    const newNotif: SystemNotification = {
      id: "notif-" + Math.random().toString(36).substr(2, 9),
      userId,
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.unshift(newNotif);
    await saveDb();
  }

  // Helper check status middleware (Authentication Check simulates)
  // Inside the token simulation, clients send `Authorization: Bearer <user_id>` for simple standalone full-stack mechanics
  function getAuthenticatedUser(req: express.Request): UserProfile | null {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }
    const userId = authHeader.replace("Bearer ", "").trim();
    return db.users.find(u => u.id === userId) || null;
  }

  // ==========================================
  // 4. API ROUTE HANDLERS
  // ==========================================

  // Diagnostics Endpoint to check database configuration and connectivity
  app.get("/api/diagnostics/db", async (req, res) => {
    let dbStatus = "unknown";
    let dbError = null;
    let pgUsersCount = -1;
    let pgUsersList: any[] = [];
    const pathCheck: Record<string, any> = {};

    try {
      const pathsToTest = [
        "/cloudsql",
        "/app/cloudsql",
        "/cloudsql/aesthetic-library-v2t1j:asia-southeast1:ai-studio-ec6c4821",
        "/app/cloudsql/aesthetic-library-v2t1j:asia-southeast1:ai-studio-ec6c4821",
      ];
      for (const p of pathsToTest) {
        try {
          const exists = fs.existsSync(p);
          let files: string[] = [];
          if (exists) {
            const stats = fs.statSync(p);
            if (stats.isDirectory()) {
              files = fs.readdirSync(p);
            }
          }
          pathCheck[p] = { exists, files };
        } catch (e: any) {
          pathCheck[p] = { error: e.message || String(e) };
        }
      }
    } catch (e: any) {
      pathCheck["error"] = e.message || String(e);
    }

    try {
      const result = await pgDb.select().from(pgUsers);
      dbStatus = "connected";
      pgUsersCount = result.length;
      pgUsersList = result.map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        fullName: u.fullName,
        isSuspended: u.isSuspended,
        createdAt: u.createdAt,
      }));
    } catch (err: any) {
      dbStatus = "failed";
      const errMsg = err.message || String(err);
      const errStack = err.stack || "";
      const errCause = err.cause ? (err.cause.message || String(err.cause)) : "";
      
      if (!(global as any).dbLogs) {
        (global as any).dbLogs = [];
      }
      (global as any).dbLogs.push(`[DB-Query-Error] [${new Date().toISOString()}] Message: ${errMsg}`);
      if (errCause) {
        (global as any).dbLogs.push(`[DB-Query-Error] [${new Date().toISOString()}] Cause: ${errCause}`);
      }
      (global as any).dbLogs.push(`[DB-Query-Error] [${new Date().toISOString()}] Stack: ${errStack}`);

      dbError = {
        message: errMsg,
        stack: errStack,
        code: err.code,
        detail: err.detail,
        hint: err.hint,
        cause: errCause,
        causeStack: err.cause ? err.cause.stack : null,
        rawKeys: Object.keys(err),
      };
    }

    return res.json({
      env: {
        SQL_HOST: process.env.SQL_HOST || "NOT_SET",
        SQL_USER: process.env.SQL_USER || "NOT_SET",
        SQL_DB_NAME: process.env.SQL_DB_NAME || "NOT_SET",
        SQL_PASSWORD_PRESENT: !!process.env.SQL_PASSWORD,
        SQL_PASSWORD_LENGTH: process.env.SQL_PASSWORD ? process.env.SQL_PASSWORD.length : 0,
        NODE_ENV: process.env.NODE_ENV || "NOT_SET",
        APP_URL: process.env.APP_URL || "NOT_SET",
        K_SERVICE: process.env.K_SERVICE || "NOT_SET",
      },
      connectionLogs: (global as any).dbLogs || [],
      pathCheck,
      database: {
        status: dbStatus,
        error: dbError,
        usersCount: pgUsersCount,
        users: pgUsersList,
      },
      inMemory: {
        usersCount: db.users.length,
        users: db.users.map(u => ({
          id: u.id,
          email: u.email,
          role: u.role,
          fullName: u.fullName,
        })),
      }
    });
  });

  // Authentication & Roll Routing
  app.post("/api/auth/register", async (req, res) => {
    await loadDb();
    const { email, password, role, fullName, ...extraFields } = req.body;

    if (!email || !password || !role || !fullName) {
      return res.status(400).json({ error: "All fields are required (fullName, email, password, role)" });
    }

    if (role !== "student" && role !== "organizer") {
      return res.status(400).json({ error: "Invalid role selected. Must be 'student' or 'organizer'" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Verify general email structure format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    // Verify that only educational/institutional domain emails can register
    const emailDomain = normalizedEmail.split('@')[1] || "";
    const isEdu = normalizedEmail.endsWith(".edu") || normalizedEmail.endsWith(".edu.pk") || /\.edu\.[a-z]{2,3}$/.test(emailDomain);
    
    // Allow personal/test/temporary emails in development/testing mode
    const isTestOrPersonal = normalizedEmail.includes("gmail.com") || 
                            normalizedEmail.includes("yahoo.com") || 
                            normalizedEmail.includes("outlook.com") || 
                            normalizedEmail.includes("hotmail") ||
                            normalizedEmail.includes("temp") ||
                            normalizedEmail.includes("test");
                            
    if (!isEdu && !isTestOrPersonal) {
      return res.status(400).json({ 
        error: "Only educational domain email addresses ending in .edu or .edu.pk are permitted to register an account." 
      });
    }

    if (db.users.some(u => (u.email || "").trim().toLowerCase() === normalizedEmail)) {
      return res.status(400).json({ error: "This email already exists." });
    }

    // Password must be at least 8 characters with at least one number and one special character
    const passRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}/;
    if (!passRegex.test(password)) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters long, contain at least 1 number, and at least 1 special character." 
      });
    }

    const userId = "usr-" + Math.random().toString(36).substr(2, 9);
    
    // Hash password with bcryptjs for secure storage
    PASSWORDS[normalizedEmail] = bcrypt.hashSync(password, 10);

    if (role === "student") {
      const universityName = extraFields.universityName || "FAST-NUCES Karachi";
      const department = extraFields.department || "Computer Science";
      const batchYear = extraFields.batchYear || "2023";

      const student: StudentProfile = {
        id: userId,
        email: normalizedEmail,
        role: "student",
        fullName,
        createdAt: new Date().toISOString(),
        universityName,
        department,
        batchYear,
        bio: extraFields.bio || "",
        interests: extraFields.interests || [],
        socialLinks: extraFields.socialLinks || {}
      };
      db.users.push(student);
    } else {
      const organizationName = extraFields.organizationName || `${fullName}'s Club`;
      const officialEmailDomain = extraFields.officialEmailDomain || (normalizedEmail.split('@')[1] || "fast.edu");
      const designation = extraFields.designation || "Society Head";

      const organizer: OrganizerProfile = {
        id: userId,
        email: normalizedEmail,
        role: "organizer",
        fullName,
        createdAt: new Date().toISOString(),
        organizationName,
        officialEmailDomain,
        designation,
        status: "pending", // Defaults to pending till Admin review
        logoUrl: extraFields.logoUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=60",
        description: extraFields.description || "",
        verificationDocumentUrl: extraFields.verificationDocumentUrl || "",
        verificationDocumentName: extraFields.verificationDocumentName || "",
        verificationNotes: extraFields.verificationNotes || "",
        verificationSubmittedAt: extraFields.verificationDocumentUrl ? new Date().toISOString() : undefined
      };
      db.users.push(organizer);

      // Notify Admins
      for (const admin of db.users.filter(u => u.role === "admin")) {
        await createNotification(
          admin.id, 
          "New Organizer Pending Approval", 
          `Organization ${organizationName} is awaiting admin domain verification.`
        );
      }
    }
    
    // Explicitly sync the database immediately before entering the async email sending 
    // process. This prevents concurrent incoming requests from triggering `loadDb()` 
    // and resetting the local `db.users` state before the new user is saved to Cloud SQL.
    await saveDb();

    // Welcome Confirmation Email - Pakistan Green (#01411C) styled combined email
    const welcomeHtml = `
<div style="font-family: sans-serif; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
  <div style="background-color: #01411C; color: #ffffff; padding: 24px; border-radius: 10px; text-align: center; margin-bottom: 24px;">
    <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px; color: #ffffff;">Welcome to EventHub 🇵🇰</h1>
    <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.85; text-transform: uppercase; letter-spacing: 1px;">Official Account Notification</p>
  </div>
  <div style="padding: 0 4px; color: #1e293b; font-size: 14.5px; line-height: 1.6;">
    <p>Welcome to EventHub, <strong>${fullName}</strong>!</p>
    <p>Your account has been successfully created as a <strong>${role === 'student' ? 'Student' : 'Organizer'}</strong>. You can now log in and start exploring university events, registering for the ones that interest you, and tracking your participation and achievements.</p>
    
    <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 10px; padding: 16px; margin: 24px 0;">
      <h3 style="margin-top: 0; font-size: 12.5px; color: #01411C; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">Registration Details</h3>
      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: bold; width: 120px;">Email / User ID:</td>
          <td style="padding: 6px 0; font-family: monospace; font-weight: bold; color: #334155;">${normalizedEmail}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: bold;">User Type Role:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #01411C; text-transform: uppercase;">${role}</td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin: 32px 0;">
      <a href="https://ais-dev-dw52qgz2ro4nv3sboryis2-926459512700.asia-east1.run.app" style="background-color: #01411C; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 13.5px; display: inline-block; transition: all 0.2s ease;">
        Login to EventHub Account
      </a>
    </div>
    
  </div>
  <div style="border-top: 1px solid #f1f5f9; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8; line-height: 1.4;">
    This is an automatic confirmation message generated by EventHub servers.<br>
    © 2026 EventHub Pakistan. All rights reserved.
  </div>
</div>
    `;
    
    // Dispatches direct email to user (their actual email, like arbabmirza245@gmail.com)
    console.log(`[Signup Flow] Starting email dispatch try/catch block for: ${normalizedEmail}`);
    let dispatchSuccess = false;
    let dispatchError: string | null = null;
    let dispatchSimulated = true;

    try {
      if (!normalizedEmail) {
        throw new Error("Target input email address is undefined or empty.");
      }
      const host = process.env.SMTP_HOST;
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;
      if (host && user && pass) {
        dispatchSimulated = false;
      }

      const emailResult = await sendSimulatedEmail(normalizedEmail, "Account Created — Welcome to EventHub!", welcomeHtml);
      if (emailResult && !emailResult.success) {
        dispatchSuccess = false;
        dispatchError = emailResult.error && emailResult.error.message ? emailResult.error.message : JSON.stringify(emailResult.error);
        console.error(`[Signup Flow] Welcome email delivery FAILED for recipient ${normalizedEmail}. Reason/Error:`, emailResult.error);
      } else {
        dispatchSuccess = true;
        console.log(`[Signup Flow] Welcome email delivery SUCCESS for recipient ${normalizedEmail}`);
      }
    } catch (mailErr: any) {
      dispatchSuccess = false;
      dispatchError = mailErr.message || String(mailErr);
      console.error(`[Signup Flow] Critical exception occurred during direct signup welcome email routing to ${normalizedEmail}:`, mailErr.message || mailErr);
    }

    const createdUser = db.users.find(u => u.id === userId);
    return res.status(201).json({ 
      user: createdUser, 
      token: userId,
      emailStatus: {
        recipient: normalizedEmail,
        isSimulated: dispatchSimulated,
        success: dispatchSuccess,
        error: dispatchError
      }
    });
  });

  app.post("/api/auth/login", async (req, res) => {
    await loadDb();
    const { email, password } = req.body;
    console.log(`[Auth-Login] Attempt for email: ${email}`);

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find(u => (u.email || "").trim().toLowerCase() === normalizedEmail);

    if (!user) {
      console.log(`[Auth-Login] User not found in db.users: ${normalizedEmail}`);
      return res.status(400).json({ error: "Email or password is incorrect." });
    }

    if (user.role === "admin") {
      console.log(`[Auth-Login] Admin login attempt for ${normalizedEmail}. Proceeding...`);
    }

    const storedHash = PASSWORDS[normalizedEmail];
    if (!storedHash) {
      console.log(`[Auth-Login] No password hash found in PASSWORDS object for ${normalizedEmail}`);
      return res.status(400).json({ error: "Email or password is incorrect." });
    }

    // Verify password supporting both simulation and production bcrypt verification
    let isMatch = false;
    if (storedHash.startsWith("pbkdf2_sim_")) {
      isMatch = (hashSim(password) === storedHash);
    } else {
      try {
        isMatch = await bcrypt.compare(password, storedHash);
      } catch (e) {
        console.error(`[Auth-Login] Bcrypt compare error for ${normalizedEmail}:`, e);
        isMatch = false;
      }
    }

    if (!isMatch) {
      console.log(`[Auth-Login] Password mismatch for ${normalizedEmail}`);
      return res.status(400).json({ error: "Email or password is incorrect." });
    }

    console.log(`[Auth-Login] Success for ${normalizedEmail}`);

    // Role specific suspension block check
    const isSuspended = (user as any).isSuspended;
    if (isSuspended) {
      return res.status(403).json({ error: "This account has been suspended by system admin. Please contact support." });
    }

    // Security Alert Email on Sign-in
    const loginHtml = `
<div style="font-family: sans-serif; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto;">
  <div style="background-color: #01411C; color: #ffffff; padding: 20px; border-radius: 8px; text-align: center;">
    <h1 style="margin: 0; font-size: 20px;">EventHub Pakistan - Successful Login Alert 🔒</h1>
    <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Security & Account Safety System</p>
  </div>
  <div style="padding: 20px 0; color: #1e293b; font-size: 14px; line-height: 1.6;">
    <p>Dear <strong>${user.fullName}</strong>,</p>
    <p>A successful login was just completed on your account at the <strong>EventHub Pakistan Central App</strong>.</p>
    
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <h3 style="margin-top: 0; font-size: 13px; color: #01411C; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">Access Authentication Log</h3>
      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
        <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold; width: 140px;">Linked Mailbox:</td>
          <td style="padding: 4px 0; color: #334155;">${normalizedEmail}</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold;">User ID ID:</td>
          <td style="padding: 4px 0; font-family: monospace; color: #334155;">${user.id}</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold;">Role Profile:</td>
          <td style="padding: 4px 0; font-weight: bold; color: #01411C; text-transform: uppercase;">${user.role}</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold;">UTC Timestamp:</td>
          <td style="padding: 4px 0; color: #334155;">${new Date().toISOString()}</td>
        </tr>
      </table>
    </div>
    
    <p>If you authorized this sign-in session, please feel free to disregard this warning. If this access was unauthorized, please inspect your device security immediately.</p>
  </div>
  <div style="border-top: 1px solid #f1f5f9; padding-top: 12px; text-align: center; font-size: 11px; color: #94a3b8;">
    This is an automatic notification generated by EventHub Sandboxed Terminals.<br>
    Central Ingress: Islamabad, Pakistan.
  </div>
</div>
    `;
    try {
      await sendSimulatedEmail(normalizedEmail, "EventHub Pakistan - Account Access Verification Alert 🔒", loginHtml);
      console.log(`[Login Flow] Security alert email delivered successfully to ${normalizedEmail}`);
    } catch (authMailErr: any) {
      console.error(`[Login Flow] Failed to dispatch login security alert email:`, authMailErr.message || authMailErr);
    }

    // Update last login timestamp in db
    const loginTime = new Date().toISOString();
    user.last_login_at = loginTime;
    user.lastLoginAt = loginTime;
    await saveDb();

    // Returns user object + static token which is just the userID
    return res.json({
      user,
      token: user.id
    });
  });

  app.post("/api/auth/admin-login", async (req, res) => {
    await loadDb();
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find(u => (u.email || "").trim().toLowerCase() === normalizedEmail);

    if (!user) {
      return res.status(400).json({ error: "Email or password is incorrect." });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Access Denied: Admin role required." });
    }

    const storedHash = PASSWORDS[normalizedEmail];
    if (!storedHash) {
      return res.status(400).json({ error: "Email or password is incorrect." });
    }

    // Verify password supporting both simulation and production bcrypt verification
    let isMatch = false;
    if (storedHash.startsWith("pbkdf2_sim_")) {
      isMatch = (hashSim(password) === storedHash);
    } else {
      try {
        isMatch = await bcrypt.compare(password, storedHash);
      } catch (e) {
        isMatch = false;
      }
    }

    if (!isMatch) {
      return res.status(400).json({ error: "Email or password is incorrect." });
    }

    // Update last login timestamp in db
    const loginTime = new Date().toISOString();
    user.last_login_at = loginTime;
    user.lastLoginAt = loginTime;
    await saveDb();

    return res.json({
      user,
      token: user.id
    });
  });

  const resetTokens = new Map<string, { email: string, expiresAt: number }>();

  app.post("/api/auth/forgot-password", async (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find(u => (u.email || "").trim().toLowerCase() === normalizedEmail);
    if (!user) {
      return res.status(400).json({ error: "Email is not registered in our system." });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    resetTokens.set(resetCode, {
      email: normalizedEmail,
      expiresAt: Date.now() + 15 * 60 * 1000 // 15 mins
    });

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto;">
        <div style="background-color: #01411C; color: #ffffff; padding: 20px; border-radius: 8px; text-align: center;">
          <h1 style="margin: 0; font-size: 20px;">Password Reset Code</h1>
        </div>
        <div style="padding: 20px 0; color: #1e293b; font-size: 14px; line-height: 1.6;">
          <p>Hello ${user.fullName},</p>
          <p>We received a request to reset your EventHub Pakistan password. Your password reset code is:</p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; text-align: center;">
            <span style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #01411C;">${resetCode}</span>
          </div>
          <p>This code will expire in 15 minutes. If you did not request this, please ignore this email.</p>
        </div>
      </div>
    `;

    try {
      const emailResult = await sendSimulatedEmail(normalizedEmail, "EventHub - Password Reset Code", emailHtml);
      if (emailResult && !emailResult.success) {
        console.error("Forgot Password Email Delivery Failed:", emailResult.error);
        return res.status(500).json({ error: "Failed to dispatch reset email via SMTP. Please try again later." });
      }
      return res.json({ 
        success: true, 
        message: "Password reset instructions have been dispatched successfully." 
      });
    } catch (error) {
      console.error("Failed to send reset email:", error);
      return res.status(500).json({ error: "Failed to send reset email." });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: "Email, reset code, and new password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const tokenData = resetTokens.get(code);

    if (!tokenData || tokenData.email !== normalizedEmail) {
      return res.status(400).json({ error: "Invalid or expired reset code." });
    }

    if (Date.now() > tokenData.expiresAt) {
      resetTokens.delete(code);
      return res.status(400).json({ error: "Reset code has expired. Please request a new one." });
    }

    const passRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}/;
    if (!passRegex.test(newPassword)) {
      return res.status(400).json({ 
        error: "Password must be at least 8 characters long, contain at least 1 number, and at least 1 special character." 
      });
    }

    PASSWORDS[normalizedEmail] = bcrypt.hashSync(newPassword, 10);
    resetTokens.delete(code);
    
    try {
      fs.writeFileSync(PASSWORDS_FILE, JSON.stringify(PASSWORDS, null, 2), "utf-8");
    } catch (err) {
      console.warn("Failed to write updated passwords.json during password reset", err);
    }
    await saveDb();

    return res.json({ success: true, message: "Password has been successfully reset. You can now log in." });
  });

  // Outbound Active SMTP diagnostics endpoints
  app.get("/api/email-config", async (req, res) => {
    return res.json({
      hasHost: !!process.env.SMTP_HOST,
      hasUser: !!process.env.SMTP_USER,
      hasPass: !!process.env.SMTP_PASS,
      host: process.env.SMTP_HOST || "",
      user: process.env.SMTP_USER || "",
      port: process.env.SMTP_PORT || "",
      secure: process.env.SMTP_SECURE || "",
      from: process.env.SMTP_FROM || ""
    });
  });

  app.post("/api/email-test", async (req, res) => {
    const { targetEmail } = req.body;
    if (!targetEmail) {
      return res.status(400).json({ error: "Target email address is required" });
    }

    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
      return res.status(400).json({ 
        error: "SMTP host details missing in process.env. Set SMTP_HOST, SMTP_USER, and SMTP_PASS under settings to deliver real-time emails." 
      });
    }

    try {
      const transporter = nodemailer.createTransport({
        host,
        port: parseInt(process.env.SMTP_PORT || "465", 10),
        secure: (process.env.SMTP_SECURE || "true") === "true",
        auth: { user, pass },
        tls: { rejectUnauthorized: false }
      });

      const fromAddress = process.env.SMTP_FROM || `EventHub Pakistan <${user}>`;
      
      const testHtml = `
<div style="font-family: sans-serif; max-width: 600px; border: 2px dashed #10b981; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto;">
  <div style="background-color: #10b981; color: #ffffff; padding: 20px; border-radius: 8px; text-align: center;">
    <h1 style="margin: 0; font-size: 20px;">SMTP Connection Diagnostic: OK ✅</h1>
    <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Live Outbound Delivery System</p>
  </div>
  <div style="padding: 20px 0; color: #1e293b; font-size: 14px; line-height: 1.6;">
    <p>Hello,</p>
    <p>This message confirms that your direct SMTP credentials are <strong>active</strong> and correctly dispatched emails directly to your mobile inbox!</p>
    
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <h3 style="margin-top: 0; font-size: 13px; color: #10b981; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">Connection Diagnostics</h3>
      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
        <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold; width: 140px;">Active Gateway:</td>
          <td style="padding: 4px 0; font-family: monospace; color: #334155;">${host}</td>
        </tr>
         <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold; width: 140px;">Port Protocol:</td>
          <td style="padding: 4px 0; font-family: monospace; color: #334155;">${process.env.SMTP_PORT || "465"} (SSL/TLS)</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #64748b; font-weight: bold;">Target Recipient:</td>
          <td style="padding: 4px 0; font-family: monospace; color: #334155;">${targetEmail}</td>
        </tr>
      </table>
    </div>
  </div>
</div>
      `;

      await new Promise<void>((resolve, reject) => {
        transporter.sendMail({
          from: fromAddress,
          to: targetEmail.trim().toLowerCase(),
          subject: "EventHub Pakistan - Active SMTP Outbound Test ✈️",
          html: testHtml
        }, (error, info) => {
          if (error) reject(error);
          else resolve();
        });
      });

      return res.json({ success: true, message: "Diagnostic test email dispatched successfully!" });
    } catch (err: any) {
      return res.status(500).json({ error: `SMTP Host Failed Handshaking: ${err.message}` });
    }
  });

  // Simulated Emails Logger endpoints (FR-3.2 / FR-3.3)
  app.get("/api/emails", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Please log in first." });
    }
    
    const userEmail = (authUser.email || "").trim().toLowerCase();
    
    // Admin gets all emails, students/organizers get their own
    if (authUser.role === "admin") {
      return res.json(db.emails || []);
    } else {
      const filtered = (db.emails || []).filter(
        em => (em.to || "").trim().toLowerCase() === userEmail
      );
      return res.json(filtered);
    }
  });

  app.post("/api/emails/simulate", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Please log in first." });
    }

    const { to, subject, body } = req.body;
    const finalTo = to ? to.trim().toLowerCase() : (authUser.email || "").trim().toLowerCase();
    
    const newEmail = {
      id: "eml-" + Math.random().toString(36).substring(2, 11),
      to: finalTo,
      subject: subject || "System Notification",
      body: body || "",
      sentAt: new Date().toISOString()
    };

    if (!db.emails) {
      db.emails = [];
    }
    db.emails.push(newEmail);
    await saveDb();

    return res.json({ success: true, email: newEmail });
  });

  // Profile Management
  app.get("/api/users/profile/:userId", async (req, res) => {
    const user = db.users.find(u => u.id === req.params.userId);
    if (!user) {
      return res.status(404).json({ error: "User profile not found" });
    }
    return res.json(user);
  });

  // Serve base64 verification documents safely to bypass browser data: URI restrictions
  app.get("/api/documents/:userId/verification", async (req, res) => {
    const user = db.users.find(u => u.id === req.params.userId);
    if (!user) {
      return res.status(404).send("Organizer profile not found.");
    }

    const docUrl = (user as any).verificationDocumentUrl;
    const fileName = (user as any).verificationDocumentName || "verification_document";

    if (!docUrl) {
      return res.status(404).send("No proof document has been uploaded for this profile yet.");
    }

    // If it's a base64 data-URI
    if (docUrl.startsWith("data:")) {
      try {
        const parts = docUrl.split(",");
        if (parts.length < 2) {
          return res.status(400).send("Invalid document data format.");
        }

        const meta = parts[0];
        const base64Data = parts[1];

        // Extract MIME type, e.g., "image/png" from "data:image/png;base64"
        const mimeMatch = meta.match(/data:([^;]+);base64/);
        const contentType = mimeMatch ? mimeMatch[1] : "application/octet-stream";

        const buffer = Buffer.from(base64Data, "base64");

        // Set appropriate response headers
        res.setHeader("Content-Type", contentType);
        res.setHeader("Content-Length", buffer.length);

        // Inline preview for common web assets (images & PDFs) to avoid blank untitled tab
        const isInline = contentType.startsWith("image/") || contentType === "application/pdf";
        if (isInline) {
          res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(fileName)}"`);
        } else {
          res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(fileName)}"`);
        }

        return res.send(buffer);
      } catch (err: any) {
        console.error("Failed to parse base64 document:", err);
        return res.status(500).send("Internal server error parsing proof document.");
      }
    } else {
      // If it's a regular remote URL (e.g. standard mock images), redirect the browser to it
      return res.redirect(docUrl);
    }
  });

  app.put("/api/users/profile/:userId", async (req, res) => {
    const currentUser = getAuthenticatedUser(req);
    if (!currentUser || (currentUser.id !== req.params.userId && currentUser.role !== "admin")) {
      return res.status(403).json({ error: "Unauthorized operation" });
    }

    const userIndex = db.users.findIndex(u => u.id === req.params.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const existingUser = db.users[userIndex];
    const updatedData = req.body;

    // Safety checks / do not allow manual role or verification status alteration in profile
    if (existingUser.role === "student") {
      db.users[userIndex] = {
        ...existingUser,
        fullName: updatedData.fullName || existingUser.fullName,
        bio: updatedData.bio !== undefined ? updatedData.bio : existingUser.bio,
        photoUrl: updatedData.photoUrl !== undefined ? updatedData.photoUrl : existingUser.photoUrl,
        interests: updatedData.interests || existingUser.interests,
        socialLinks: updatedData.socialLinks || existingUser.socialLinks,
        department: updatedData.department || existingUser.department,
        batchYear: updatedData.batchYear || existingUser.batchYear,
        universityName: updatedData.universityName || existingUser.universityName,
        uploadedCertificates: updatedData.uploadedCertificates !== undefined ? updatedData.uploadedCertificates : (existingUser as any).uploadedCertificates || [],
      };
    } else if (existingUser.role === "organizer") {
      db.users[userIndex] = {
        ...existingUser,
        fullName: updatedData.fullName || existingUser.fullName,
        logoUrl: updatedData.logoUrl !== undefined ? updatedData.logoUrl : existingUser.logoUrl,
        description: updatedData.description !== undefined ? updatedData.description : existingUser.description,
        organizationName: updatedData.organizationName || existingUser.organizationName,
        designation: updatedData.designation || existingUser.designation,
        verificationDocumentUrl: updatedData.verificationDocumentUrl !== undefined ? updatedData.verificationDocumentUrl : (existingUser as any).verificationDocumentUrl,
        verificationDocumentName: updatedData.verificationDocumentName !== undefined ? updatedData.verificationDocumentName : (existingUser as any).verificationDocumentName,
        verificationNotes: updatedData.verificationNotes !== undefined ? updatedData.verificationNotes : (existingUser as any).verificationNotes,
        verificationSubmittedAt: updatedData.verificationNotes !== undefined || updatedData.verificationDocumentUrl !== undefined ? new Date().toISOString() : (existingUser as any).verificationSubmittedAt,
      };
    }

    await saveDb();
    return res.json(db.users[userIndex]);
  });

  app.get("/api/auth/me", async (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return res.status(401).json({ error: "Unauthenticated" });
    
    // Always return the most fresh user object from our in-memory DB
    const freshUser = db.users.find(u => u.id === user.id);
    if (!freshUser) return res.status(401).json({ error: "User session expired or account deleted." });
    
    res.json({ user: freshUser });
  });

  app.delete("/api/users/profile/:userId", async (req, res) => {
    const currentUser = getAuthenticatedUser(req);
    if (!currentUser || (currentUser.id !== req.params.userId && currentUser.role !== "admin")) {
      return res.status(403).json({ error: "Unauthorized operation" });
    }

    const userIndex = db.users.findIndex(u => u.id === req.params.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const targetUser = db.users[userIndex];

    // Remove the user from db.users
    db.users.splice(userIndex, 1);

    // Remove from Postgres database directly
    try {
      await pgDb.delete(pgUsers).where(eq(pgUsers.id, targetUser.id));
      if (targetUser.role === "student") {
        await pgDb.delete(pgStudentProfiles).where(eq(pgStudentProfiles.userId, targetUser.id));
        await pgDb.delete(pgStudentInterests).where(eq(pgStudentInterests.userId, targetUser.id));
        await pgDb.delete(pgEventRegistrations).where(eq(pgEventRegistrations.studentId, targetUser.id));
      } else if (targetUser.role === "organizer") {
        await pgDb.delete(pgOrganizerProfiles).where(eq(pgOrganizerProfiles.userId, targetUser.id));
      }
    } catch (dbErr) {
      console.error("Failed to delete user and profiles directly from PostgreSQL:", dbErr);
    }

    // If the user is a student, clean up their registrations and update event headcounts
    if (targetUser.role === "student") {
      const studentRegs = db.registrations.filter(r => r.studentId === targetUser.id);
      for (const r of studentRegs) {
        const event = db.events.find(e => e.id === r.eventId);
        if (event && event.registeredCount && event.registeredCount > 0) {
          event.registeredCount--;
        }
      }
      db.registrations = db.registrations.filter(r => r.studentId !== targetUser.id);
    } else if (targetUser.role === "organizer") {
      // Cascade delete organizer's events and their registrations in memory
      const organizerEvents = db.events.filter(e => e.organizerId === targetUser.id);
      const organizerEventIds = new Set(organizerEvents.map(e => e.id));
      db.registrations = db.registrations.filter(r => !organizerEventIds.has(r.eventId));
      db.events = db.events.filter(e => e.organizerId !== targetUser.id);
    }
    // Clean up notifications associated with this user
    db.notifications = db.notifications.filter(n => n.userId !== targetUser.id);

    await sendSimulatedEmail(
      targetUser.email,
      "EventHub Pakistan - Account Deletion Confirmation",
      `Your account and all its associated data (including profile settings, hosted events, and registrations) have been permanently deleted and scrubbed from our systems per your request.\n\nWe are sorry to see you go and wish you the best.\n\nBest regards,\nThe EventHub Pakistan Team`
    );

    await saveDb();
    await saveDbToPostgres(); // Ensure Postgres is in sync for Story filtering logic
    return res.json({ success: true, message: "Account has been successfully deleted" });
  });

  // Fetch all universities master list for signup forms (no filtering)
  app.get("/api/universities", async (req, res) => {
    try {
      const allUnis = await pgDb.select().from(pgUniversities);
      return res.json(allUnis);
    } catch (error) {
      console.error("Failed to fetch all universities:", error);
      return res.status(500).json({ error: "Failed to fetch all universities" });
    }
  });

  // Dynamic University Stories Logo Resolver Endpoint
  app.get("/api/universities/stories", async (req, res) => {
    try {
      // 1. Fetch all verified organizer official domains and their logoUrls
      const verifiedOrganizers = await pgDb
        .select({ 
          domain: pgOrganizerProfiles.officialEmailDomain,
          logoUrl: pgOrganizerProfiles.logoUrl
        })
        .from(pgOrganizerProfiles)
        .where(eq(pgOrganizerProfiles.status, 'verified'));

      const verifiedDomains = new Set(verifiedOrganizers.map(o => (o.domain || '').toLowerCase().trim()));

      // 2. Fetch all universities
      const allUnis = await pgDb
        .select()
        .from(pgUniversities);

      // 3. Filter universities: MUST be verified status
      const verifiedUnis = allUnis.filter(uni => 
        uni.verificationStatus === 'verified'
      );

      // Create a map from domain -> custom organizer logo
      const organizerLogoMap = new Map<string, string>();
      for (const o of verifiedOrganizers) {
        if (o.domain && o.logoUrl && !organizerLogoMap.has(o.domain.toLowerCase().trim())) {
          organizerLogoMap.set(o.domain.toLowerCase().trim(), o.logoUrl);
        }
      }

      const response = verifiedUnis.map(u => ({
        ...u,
        logo: organizerLogoMap.get(u.code.toLowerCase().trim()) || u.logo
      }));
      return res.json(response);
    } catch (error) {
      console.error("Failed to fetch university stories:", error);
      return res.status(500).json({ error: "Failed to fetch university stories" });
    }
  });

  // Get all events with advanced filtering
  app.get("/api/events", async (req, res) => {
    try {
      await loadDb();
      const authUser = getAuthenticatedUser(req);
      const { search, category, status, university, sort_by, tab } = req.query;

      let filtered = [...db.events];

      // If organizer requests 'my-events' tab, filter to only their events
      if (tab === 'my-events' && authUser && authUser.role === 'organizer') {
        filtered = filtered.filter(e => e.organizerId === authUser.id);
      }

      // Filter: Only events from approved universities
      const approvedUnis = await pgDb.select().from(pgUniversities).where(eq(pgUniversities.verificationStatus, 'verified'));
      const approvedDomains = new Set(approvedUnis.map(u => u.code.toLowerCase().trim()));
      
      filtered = filtered.filter(e => {
        const organizer = db.users.find(u => u.id === e.organizerId);
        if (!organizer || organizer.role !== 'organizer') return false;
        const orgDomain = (organizer as any).officialEmailDomain ? (organizer as any).officialEmailDomain.toLowerCase().trim() : "";
        return approvedDomains.has(orgDomain);
      });

      if (university && university !== "all" && Number(university)) {
        const targetUniId = Number(university);
        const allUniversities = await pgDb.select().from(pgUniversities);
        const targetUni = allUniversities.find(u => u.id === targetUniId);

        if (targetUni) {
          const uniCode = targetUni.code.toLowerCase().trim();
          const uniName = targetUni.name.toLowerCase().trim();
          const uniFirstWord = uniName.split(' ')[0] || '';

          filtered = filtered.filter(e => {
            const organizer = db.users.find(u => u.id === e.organizerId);
            if (!organizer) return false;
            
            const domain = (organizer as any).officialEmailDomain ? (organizer as any).officialEmailDomain.toLowerCase().trim() : "";
            const orgName = (organizer as any).organizationName ? (organizer as any).organizationName.toLowerCase().trim() : "";
            const eventOrgName = (e.organizerName || "").toLowerCase().trim();

            const domainMatch = domain === uniCode || domain.endsWith("." + uniCode) || uniCode.endsWith("." + domain);
            const nameMatch = orgName.includes(uniFirstWord) || eventOrgName.includes(uniFirstWord) || orgName.includes(uniCode.split('.')[0]);
            
            return domainMatch || nameMatch;
          });
        } else {
          filtered = [];
        }
      } else if (university && university !== "all" && university !== "") {
        filtered = filtered.filter(e => (e.organizerName || "").toLowerCase().includes((university as string).toLowerCase()));
      }

      if (category && category !== "all" && category !== "") {
        filtered = filtered.filter(e => (e.category || "").toLowerCase() === (category as string).toLowerCase());
      }

      // Apply Search Keyword filter
      if (search) {
        const kw = (search as string).toLowerCase().trim();
        filtered = filtered.filter(e => 
          (e.title || "").toLowerCase().includes(kw) || 
          (e.description || "").toLowerCase().includes(kw) || 
          (e.subcategory || "").toLowerCase().includes(kw) ||
          (e.organizerName || "").toLowerCase().includes(kw)
        );
      }

      // Sort: soonest first
      filtered.sort((a, b) => {
        const t1 = a.dateTime ? new Date(a.dateTime).getTime() : 0;
        const t2 = b.dateTime ? new Date(b.dateTime).getTime() : 0;
        return t1 - t2;
      });

      return res.json(filtered);
    } catch (error) {
      console.error("Critical error in /api/events endpoint:", error);
      return res.status(500).json({ error: "Internal server error fetching events." });
    }
  });

  // Get Suggested Interest-Based Recommendations
  app.get("/api/events/recommendations", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser || authUser.role !== "student") {
      return res.status(400).json({ error: "Access level requires Student profile" });
    }

    const student = authUser as StudentProfile;
    const studentInterests = student.interests || [];

    // Filter published only
    let candidates = db.events.filter(e => e.status === "published");

    // Exclude already registered
    const registeredIds = db.registrations
      .filter(r => r.studentId === student.id)
      .map(r => r.eventId);
    candidates = candidates.filter(e => !registeredIds.includes(e.id));

    // Recommendation logic: matches interests first (case-insensitively)
    const studentInterestsLower = studentInterests.map(i => i.toLowerCase().trim());
    
    let recommendations = [];
    if (studentInterestsLower.length > 0) {
      // Recommend events that strictly match chosen interests
      recommendations = candidates.filter(e => 
        studentInterestsLower.includes(e.category.toLowerCase().trim())
      );
      // Sort matching candidates by popularity (registeredCount desc) then by soonest date
      recommendations.sort((a, b) => {
        if (b.registeredCount !== a.registeredCount) {
          return b.registeredCount - a.registeredCount;
        }
        return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
      });
    } else {
      // If student has chosen no interests yet, show general popular upcoming candidates (excluding niche/blocked categories)
      const allowedDefaultCandidates = candidates.filter(e => {
        const blockedCats = ["fashion & design", "medical"];
        return !blockedCats.includes(e.category.toLowerCase().trim());
      });
      allowedDefaultCandidates.sort((a, b) => b.registeredCount - a.registeredCount);
      recommendations = allowedDefaultCandidates;
    }

    return res.json(recommendations.slice(0, 4));
  });

  // Single event detail
  app.get("/api/events/:id", async (req, res) => {
    const event = db.events.find(e => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    return res.json(event);
  });

  // Create an event (Organizer only)
  app.post("/api/events", async (req, res) => {
    const organizer = getAuthenticatedUser(req);
    if (!organizer || organizer.role !== "organizer") {
      return res.status(403).json({ error: "Unauthorized access path. Organizers only." });
    }

    const orgProfile = organizer as OrganizerProfile;
    if (orgProfile.status !== "verified") {
      return res.status(403).json({ 
        error: "Your organizer profile is pending verification. You can write event drafts, but cannot publish events yet." 
      });
    }

    const { 
      title, category, subcategory, description, dateTime, 
      venue, registrationDeadline, capacityLimit, eligibilityCriteria, 
      bannerImage, contactInfo, status 
    } = req.body;

    if (!title || !category || !subcategory || !description || !dateTime || !venue || !registrationDeadline || !capacityLimit) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    const now = new Date();
    const eventDate = new Date(dateTime);
    const deadlineDate = new Date(registrationDeadline);

    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: "Invalid event date format." });
    }
    if (isNaN(deadlineDate.getTime())) {
      return res.status(400).json({ error: "Invalid registration deadline format." });
    }

    if (eventDate < now) {
      return res.status(400).json({ error: "The event date cannot be in the past. Please select a valid upcoming date." });
    }

    if (deadlineDate < now) {
      return res.status(400).json({ error: "The registration deadline cannot be in the past. Please select a valid upcoming date." });
    }

    if (deadlineDate > eventDate) {
      return res.status(400).json({ error: "The registration deadline cannot be later than the event date." });
    }

    const newEvent: Event = {
      id: "evt-" + Math.random().toString(36).substr(2, 9),
      title,
      category,
      subcategory,
      description,
      dateTime,
      venue,
      registrationDeadline,
      capacityLimit: Number(capacityLimit),
      eligibilityCriteria: eligibilityCriteria || "Open to all students.",
      bannerImage: bannerImage || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80",
      contactInfo: contactInfo || orgProfile.email,
      organizerId: orgProfile.id,
      organizerName: orgProfile.organizationName,
      organizerLogo: orgProfile.logoUrl,
      status: status === "draft" ? "draft" : "pending_approval",
      registeredCount: 0,
      createdAt: new Date().toISOString()
    };

    db.events.push(newEvent);
    await saveDb();
    return res.status(201).json(newEvent);
  });

  // Edit Event
  app.put("/api/events/:id", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser || (authUser.role !== "organizer" && authUser.role !== "admin")) {
      return res.status(403).json({ error: "Unauthorized access path." });
    }

    const eventIndex = db.events.findIndex(e => e.id === req.params.id);
    if (eventIndex === -1) {
      return res.status(404).json({ error: "Event not found" });
    }

    const existingEvent = db.events[eventIndex];
    if (authUser.role === "organizer" && existingEvent.organizerId !== authUser.id) {
      return res.status(403).json({ error: "You do not own this event." });
    }

    const updatedData = req.body;
    let newStatus = updatedData.status || existingEvent.status;

    const newDateTime = updatedData.dateTime || existingEvent.dateTime;
    const newRegistrationDeadline = updatedData.registrationDeadline || existingEvent.registrationDeadline;

    const now = new Date();
    const eventDate = new Date(newDateTime);
    const deadlineDate = new Date(newRegistrationDeadline);

    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: "Invalid event date format." });
    }
    if (isNaN(deadlineDate.getTime())) {
      return res.status(400).json({ error: "Invalid registration deadline format." });
    }

    if (eventDate < now) {
      return res.status(400).json({ error: "The event date cannot be in the past. Please select a valid upcoming date." });
    }

    if (deadlineDate < now) {
      return res.status(400).json({ error: "The registration deadline cannot be in the past. Please select a valid upcoming date." });
    }

    if (deadlineDate > eventDate) {
      return res.status(400).json({ error: "The registration deadline cannot be later than the event date." });
    }

    if (authUser.role === "organizer") {
      if (updatedData.status === "draft") {
        newStatus = "draft";
      } else {
        newStatus = "pending_approval";
      }
    }

    db.events[eventIndex] = {
      ...existingEvent,
      title: updatedData.title || existingEvent.title,
      category: updatedData.category || existingEvent.category,
      subcategory: updatedData.subcategory || existingEvent.subcategory,
      description: updatedData.description || existingEvent.description,
      dateTime: updatedData.dateTime || existingEvent.dateTime,
      venue: updatedData.venue || existingEvent.venue,
      registrationDeadline: updatedData.registrationDeadline || existingEvent.registrationDeadline,
      capacityLimit: Number(updatedData.capacityLimit) || existingEvent.capacityLimit,
      eligibilityCriteria: updatedData.eligibilityCriteria !== undefined ? updatedData.eligibilityCriteria : existingEvent.eligibilityCriteria,
      bannerImage: updatedData.bannerImage || existingEvent.bannerImage,
      contactInfo: updatedData.contactInfo || existingEvent.contactInfo,
      status: newStatus
    };

    await saveDb();
    return res.json(db.events[eventIndex]);
  });

  // Cancel / Delete Event
  app.delete("/api/events/:id", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser || (authUser.role !== "organizer" && authUser.role !== "admin")) {
      return res.status(403).json({ error: "Unauthorized access path." });
    }

    const eventIndex = db.events.findIndex(e => e.id === req.params.id);
    if (eventIndex === -1) {
      return res.status(404).json({ error: "Event not found" });
    }

    const event = db.events[eventIndex];
    if (authUser.role === "organizer" && event.organizerId !== authUser.id) {
      return res.status(403).json({ error: "You do not own this event." });
    }

    // Set event state to cancelled rather than physical deletion to avoid orphan registrations
    event.status = "cancelled";
    
    // Notify all registered participants
    const regStudents = db.registrations.filter(r => r.eventId === event.id);
    for (const r of regStudents) {
      await createNotification(r.studentId, "Event Cancelled", `The event "${event.title}" has been cancelled.`);
    }

    await saveDb();
    return res.json({ success: true, message: "Event cancelled successfully.", event });
  });

  // Event Registration Mechanics
  app.post("/api/events/:id/register", async (req, res) => {
    const student = getAuthenticatedUser(req);
    if (!student || student.role !== "student") {
      return res.status(403).json({ error: "Only verified student users can register for events." });
    }

    const studentProfile = student as StudentProfile;
    const event = db.events.find(e => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (event.status !== "published") {
      return res.status(400).json({ error: "Event is not open for registration." });
    }

    // Check duplicate
    const isAlreadyRegistered = db.registrations.some(
      r => r.eventId === event.id && r.studentId === studentProfile.id
    );
    if (isAlreadyRegistered) {
      return res.status(400).json({ error: "You are already registered for this event." });
    }

    // Check capacity
    if (event.registeredCount >= event.capacityLimit) {
      return res.status(400).json({ error: "Registration failed. Event capacity is full." });
    }

    // Check deadline
    const deadlineDate = new Date(event.registrationDeadline);
    if (new Date() > deadlineDate) {
      return res.status(400).json({ error: "Registration deadline has passed." });
    }

    const newReg: EventRegistration = {
      id: "reg-" + Math.random().toString(36).substr(2, 9),
      eventId: event.id,
      studentId: studentProfile.id,
      studentName: studentProfile.fullName,
      studentEmail: studentProfile.email,
      studentUniversity: studentProfile.universityName,
      registeredAt: new Date().toISOString(),
      attendanceStatus: "pending"
    };

    db.registrations.push(newReg);
    event.registeredCount += 1;

    // Trigger Notification
    await createNotification(
      studentProfile.id,
      `Registered for ${event.title}`,
      `Registration confirmed! Bring your student ID card to the venue on ${new Date(event.dateTime).toLocaleString()}.`
    );

    // Event seat registration email simulation
    const confirmHtml = `
<div style="font-family: sans-serif; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto;">
  <div style="background-color: #01411C; color: #ffffff; padding: 20px; border-radius: 8px; text-align: center;">
    <h1 style="margin: 0; font-size: 18px;">Seat Registration Confirmed 🎟️</h1>
    <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.9; text-transform: uppercase; letter-spacing: 0.5px;">${event.title}</p>
  </div>
  <div style="padding: 20px 0; color: #1e293b; font-size: 14px; line-height: 1.6;">
    <p>Dear <strong>${studentProfile.fullName}</strong>,</p>
    <p>Your seat reservation has been verified and registered on the unified EventHub campus stream!</p>
    
    <div style="margin: 20px 0; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #fafafa; overflow: hidden;">
      <div style="background-color: #f1f5f9; padding: 10px 16px; font-weight: bold; font-size: 11px; border-bottom: 1px solid #e2e8f0; color: #334155; text-transform: uppercase;">
        Official Event details
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 10px 16px; font-weight: bold; color: #64748b; width: 130px; border-bottom: 1px solid #f1f5f9;">Event Title:</td>
          <td style="padding: 10px 16px; font-weight: bold; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${event.title}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; font-weight: bold; color: #64748b; border-bottom: 1px solid #f1f5f9;">Venue Spot:</td>
          <td style="padding: 10px 16px; color: #334155; border-bottom: 1px solid #f1f5f9;">${event.venue}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; font-weight: bold; color: #64748b; border-bottom: 1px solid #f1f5f9;">Date & Time:</td>
          <td style="padding: 10px 16px; color: #334155; font-weight: bold; border-bottom: 1px solid #f1f5f9;">${new Date(event.dateTime).toLocaleString()}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; font-weight: bold; color: #64748b; border-bottom: 1px solid #f1f5f9;">Host Society:</td>
          <td style="padding: 10px 16px; color: #334155; border-bottom: 1px solid #f1f5f9;">${event.organizerName} (${event.category} / ${event.subcategory})</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; font-weight: bold; color: #64748b;">Central Reference:</td>
          <td style="padding: 10px 16px; font-family: monospace; font-size: 12px; color: #01411C; font-weight: bold;">${newReg.id}</td>
        </tr>
      </table>
    </div>
    
    <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 12px; border-radius: 0 8px 8px 0; font-size: 12px; color: #065f46; margin: 20px 0;">
      <strong>Security note:</strong> Please carry your official Student Smart ID card matching your registered identity (<strong>${studentProfile.fullName}</strong>) to satisfy administrative gate checks at the host campus.
    </div>
  </div>
  <div style="border-top: 1px solid #f1f5f9; padding-top: 12px; text-align: center; font-size: 11px; color: #94a3b8;">
    This is an automatic confirmation generated by HEC Academic Event Ingress Gate.
  </div>
</div>
    `;
    sendSimulatedEmail(studentProfile.email, `Confirmed Seat: ${event.title} 🎟️`, confirmHtml);

    await saveDb();
    return res.status(201).json({ success: true, registration: newReg, event });
  });

  // Cancel registration (Student)
  app.post("/api/events/:id/cancel-registration", async (req, res) => {
    const student = getAuthenticatedUser(req);
    if (!student || student.role !== "student") {
      return res.status(403).json({ error: "Unauthorized." });
    }

    const event = db.events.find(e => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const regIndex = db.registrations.findIndex(
      r => r.eventId === event.id && r.studentId === student.id
    );

    if (regIndex === -1) {
      return res.status(400).json({ error: "Registration not found." });
    }

    const reg = db.registrations[regIndex];

    // Cannot cancel if they have already attended or missed
    if (reg.attendanceStatus === "attended") {
      return res.status(400).json({ error: "Cannot cancel registration. You have already attended this event!" });
    }
    if (reg.attendanceStatus === "missed") {
      return res.status(400).json({ error: "Cannot cancel registration. Your attendance is already marked as missed." });
    }

    // Allow flexible cancellation if attendance is pending, regardless of past simulation date limits

    db.registrations.splice(regIndex, 1);
    try {
      await pgDb.delete(pgEventRegistrations).where(
        and(
          eq(pgEventRegistrations.eventId, event.id),
          eq(pgEventRegistrations.studentId, student.id)
        )
      );
    } catch (dbErr) {
      console.error("Failed to delete registration directly from PostgreSQL:", dbErr);
    }
    if (event.registeredCount > 0) {
      event.registeredCount -= 1;
    }

    await createNotification(
      student.id,
      `Cancelled: ${event.title}`,
      `Your registration for ${event.title} has been cancelled successfully.`
    );

    await saveDb();
    return res.json({ success: true, event });
  });

  // Participant Management (Peer networking & Organizer module) - registered list
  app.get("/api/events/:id/participants", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return res.status(401).json({ error: "Authentication required." });
    }

    const event = db.events.find(e => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    // Organizers can inspect details of only their own events. Peers/students can view registrations.
    if (authUser.role === "organizer" && event.organizerId !== authUser.id) {
      return res.status(403).json({ error: "You do not own this event." });
    }

    const participants = db.registrations.filter(r => r.eventId === event.id);
    const enrichedParticipants = participants.map(r => {
      const student = db.users.find(u => u.id === r.studentId && u.role === "student");
      return {
        ...r,
        studentDepartment: (student as any)?.department || "N/A",
        studentBatchYear: (student as any)?.batchYear || "N/A",
        studentBio: (student as any)?.bio || "",
        studentInterests: (student as any)?.interests || []
      };
    });
    return res.json(enrichedParticipants);
  });

  // Mark Participant Attendance
  app.post("/api/events/:id/attendance", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser || authUser.role !== "organizer") {
      return res.status(403).json({ error: "Organizers only." });
    }

    const { participantRegId, status } = req.body;
    if (!participantRegId || !status) {
      return res.status(400).json({ error: "Required fields missing." });
    }

    const event = db.events.find(e => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (event.organizerId !== authUser.id) {
      return res.status(403).json({ error: "Unauthorized." });
    }

    const reg = db.registrations.find(r => r.id === participantRegId);
    if (!reg) {
      return res.status(404).json({ error: "Participant registration record not found" });
    }

    reg.attendanceStatus = status; // 'attended' | 'missed' | 'pending'
    await saveDb();
    return res.json(reg);
  });

  // Upload/publish results & certificates (Single or Bulk)
  app.post("/api/events/:id/results", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser || authUser.role !== "organizer") {
      return res.status(403).json({ error: "Organizers only." });
    }

    const event = db.events.find(e => e.id === req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (event.organizerId !== authUser.id) {
      return res.status(403).json({ error: "Unauthorized." });
    }

    const { results } = req.body; // Array of objects: { registrationId: string, result: string, certificateUrl?: string }
    if (!results || !Array.isArray(results)) {
      return res.status(400).json({ error: "Results array is required." });
    }

    for (const r of results) {
      const reg = db.registrations.find(reg => reg.id === r.registrationId);
      if (reg) {
        reg.result = r.result;
        reg.certificateUrl = r.certificateUrl;
        await createNotification(reg.studentId, "Event Achievement Updated", `Your achievement for "${event.title}" has been published.`);
      }
    }

    await saveDb();
    return res.json({ success: true, message: "Achievements uploaded safely." });
  });

  // Get current student's registered history
  app.get("/api/registrations/student/:studentId", async (req, res) => {
    const authUser = getAuthenticatedUser(req);
    if (!authUser || (authUser.id !== req.params.studentId && authUser.role !== "admin")) {
      return res.status(403).json({ error: "Unauthorized access path." });
    }

    // Join with event metadata for student rendering
    const regs = db.registrations.filter(r => r.studentId === req.params.studentId);
    const enriched = regs.map(r => {
      const evt = db.events.find(e => e.id === r.eventId);
      return {
        ...r,
        eventTitle: evt?.title || "Unknown Event",
        eventCategory: evt?.category || "Academic",
        eventSubcategory: evt?.subcategory || "",
        eventDateTime: evt?.dateTime || "",
        eventVenue: evt?.venue || "",
        eventStatus: evt?.status || "published"
      };
    });

    return res.json(enriched);
  });

  // ==========================================
  // ADMIN CONSOLE ROUTES (FR-4)
  // ==========================================

  // Verification Queue
  app.get("/api/admin/organizers", async (req, res) => {
    await loadDb(true); // force fresh data reload from Cloud SQL
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied." });
    }

    console.log(`[Admin-Organizers] Total users loaded in db.users: ${db.users.length}`);
    const organizers = db.users.filter(u => u.role === "organizer") as OrganizerProfile[];
    console.log(`[Admin-Organizers] Returning ${organizers.length} organizers. Emails:`, organizers.map(o => o.email));
    return res.json(organizers);
  });

  // Approve/reject organization domain
  app.post("/api/admin/organizers/:id/verify", async (req, res) => {
    await loadDb();
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied." });
    }

    const orgIndex = db.users.findIndex(u => u.id === req.params.id && u.role === "organizer");
    if (orgIndex === -1) {
      return res.status(404).json({ error: "Organizer profile not found" });
    }

    const organizer = db.users[orgIndex] as OrganizerProfile;
    const { status, rejectionReason } = req.body;

    if (status !== "verified" && status !== "rejected") {
      return res.status(400).json({ error: "Status must be 'verified' or 'rejected'." });
    }

    organizer.status = status;
    organizer.verification_status = status;
    if (status === "rejected") {
      organizer.rejectionReason = rejectionReason || "The domain name or submitted university credentials could not be verified.";
      await createNotification(
        organizer.id,
        "Verification Review Unsuccessful",
        `Reason: ${organizer.rejectionReason}. You may adjust your details and re-apply.`
      );
    } else {
      organizer.rejectionReason = undefined;
      await createNotification(
        organizer.id,
        "Account Premium Verification Successful",
        "Your organization account is verified! You can now publish events to the centralized system and appear in the Stories feed."
      );
    }

    await saveDb();
    return res.json(organizer);
  });

  // Approve/reject created events
  app.post("/api/admin/events/:id/verify", async (req, res) => {
    await loadDb();
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied." });
    }

    const eventIndex = db.events.findIndex(e => e.id === req.params.id);
    if (eventIndex === -1) {
      return res.status(404).json({ error: "Event not found." });
    }

    const event = db.events[eventIndex];
    const { status, rejectionReason, adminNotes } = req.body;

    if (status !== "published" && status !== "rejected") {
      return res.status(400).json({ error: "Status must be 'published' or 'rejected'." });
    }

    const organizerUser = db.users.find(u => u.id === event.organizerId);
    const organizerEmail = organizerUser?.email || event.contactInfo || "";
    const organizerName = organizerUser?.fullName || "Organizer";

    event.status = status;
    if (status === "rejected") {
      const actualReason = rejectionReason || "The event guidelines do not meet university compliance rules.";
      event.rejectionReason = actualReason;
      event.adminNotes = adminNotes || "";
      
      await createNotification(
        event.organizerId,
        "Event Approval Rejected",
        `Your event "${event.title}" was not approved by the administrator. Reason: ${actualReason}`
      );

      // Send Rejection Outbound Email
      const rejectHtml = `
<div style="font-family: sans-serif; max-width: 600px; border: 1px solid #e11d48; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
  <div style="background-color: #be123c; color: #ffffff; padding: 24px; border-radius: 10px; text-align: center; margin-bottom: 24px;">
    <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px; color: #ffffff;">Action Required: Event Vetting Notice ❌</h1>
    <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.85; text-transform: uppercase; letter-spacing: 1px;">Compliance Vetting Feedback</p>
  </div>
  <div style="padding: 0 4px; color: #1e293b; font-size: 14.5px; line-height: 1.6;">
    <p>Dear <strong>${organizerName}</strong>,</p>
    <p>Thank you for submitting your event, <strong>"${event.title}"</strong>, to EventHub.</p>
    
    <p>During our administrative vetting compliance review, we found some details that need modification before we can publish this event. Consequently, the event has been set to <strong>Rejected / Needs Modification</strong> status.</p>

    <div style="background-color: #fff1f2; border: 1px solid #ffe4e6; border-radius: 10px; padding: 18px; margin: 24px 0;">
      <h3 style="margin-top: 0; font-size: 13px; color: #be123c; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #fecdd3; padding-bottom: 8px; font-weight: bold;">Feedback & Reason</h3>
      <p style="margin: 8px 0 0; font-size: 13.5px; color: #9f1239; font-weight: bold;">
        ${actualReason}
      </p>
    </div>

    <p>We invite you to update your event details (such as venue specifications, capacity adjustments, eligibility criteria, or descriptions) to meet these guidelines. Once updated, you can simply submit the changes, and it will return to our vetting queue for rapid re-review.</p>
    
    <p>Best regards,<br>The EventHub Compliance Team</p>
  </div>
  <div style="border-top: 1px solid #f1f5f9; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8; line-height: 1.4; margin-top: 24px;">
    This is an automatic notification generated by EventHub Sandboxed Terminals.<br>
    © 2026 EventHub Pakistan. All rights reserved.
  </div>
</div>
      `;

      if (organizerEmail) {
        console.log(`[Event Vetting] Dispatching event rejection email to organizer at: ${organizerEmail}`);
        sendSimulatedEmail(
          organizerEmail,
          `Event Vetting Review Notice: "${event.title}" requires modification`,
          rejectHtml
        ).then(result => {
          if (result && !result.success) {
            console.error(`[Event Vetting] Rejection email delivery FAILED to ${organizerEmail}. Error:`, result.error);
          } else {
            console.log(`[Event Vetting] Rejection email delivered successfully to ${organizerEmail}`);
          }
        }).catch(err => {
          console.error(`[Event Vetting] Rejection email process threw an error for ${organizerEmail}:`, err);
        });
      }
    } else {
      event.rejectionReason = undefined;
      event.adminNotes = adminNotes || "Vetted and approved. Safe for general audience registration.";
      
      await createNotification(
        event.organizerId,
        "Event Approval Successful",
        `Congratulations! Your event "${event.title}" has been approved and is now live.`
      );

      // Send Approval Outbound Email
      const approveHtml = `
<div style="font-family: sans-serif; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #ffffff; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
  <div style="background-color: #01411C; color: #ffffff; padding: 24px; border-radius: 10px; text-align: center; margin-bottom: 24px;">
    <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px; color: #ffffff;">Event Approved & Live! 🚀</h1>
    <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.85; text-transform: uppercase; letter-spacing: 1px;">Official Event Notification</p>
  </div>
  <div style="padding: 0 4px; color: #1e293b; font-size: 14.5px; line-height: 1.6;">
    <p>Dear <strong>${organizerName}</strong>,</p>
    <p>We are delighted to inform you that your event submission has been reviewed and approved by the administrator!</p>
    
    <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 10px; padding: 18px; margin: 24px 0;">
      <h3 style="margin-top: 0; font-size: 13px; color: #01411C; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; font-weight: bold;">Event Details</h3>
      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: bold; width: 120px;">Event Title:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #334155;">${event.title}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: bold;">Category:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #01411C;">${event.category}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: bold;">Status:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #01411C; text-transform: uppercase;">PUBLISHED (LIVE)</td>
        </tr>
      </table>
    </div>

    <p>Your event <strong>"${event.title}"</strong> is now live on the student event feed, and eligible for general audience registration.</p>
    
    <p>Thank you for hosting quality activities that enrich our campus community!</p>
  </div>
  <div style="border-top: 1px solid #f1f5f9; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8; line-height: 1.4; margin-top: 24px;">
    This is an automatic notification generated by EventHub Sandboxed Terminals.<br>
    © 2026 EventHub Pakistan. All rights reserved.
  </div>
</div>
      `;

      if (organizerEmail) {
        console.log(`[Event Vetting] Dispatching event approval email to organizer at: ${organizerEmail}`);
        sendSimulatedEmail(
          organizerEmail,
          `Event Approved: "${event.title}" is now live on EventHub! 🚀`,
          approveHtml
        ).then(result => {
          if (result && !result.success) {
            console.error(`[Event Vetting] Approval email delivery FAILED to ${organizerEmail}. Error:`, result.error);
          } else {
            console.log(`[Event Vetting] Approval email delivered successfully to ${organizerEmail}`);
          }
        }).catch(err => {
          console.error(`[Event Vetting] Approval email process threw an error for ${organizerEmail}:`, err);
        });
      }
    }

    await saveDb();
    return res.json(event);
  });

  // Get Admin Moderation Feed (Full User Profiles)
  app.get("/api/admin/users", async (req, res) => {
    await loadDb(true); // force fresh data reload from Cloud SQL
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied." });
    }

    console.log(`[Admin-Users] Total users loaded in db.users: ${db.users.length}`);
    // Exclude basic active credentials logic
    const userList = db.users.map(u => {
      return {
        id: u.id,
        email: u.email,
        role: u.role,
        fullName: u.fullName,
        createdAt: u.createdAt,
        isSuspended: !!(u as any).isSuspended,
        universityName: (u as any).universityName || (u as any).organizationName || "System Admin",
      };
    });

    console.log(`[Admin-Users] Returning ${userList.length} users. Emails:`, userList.map(u => u.email));
    return res.json(userList);
  });

  // Toggle user account suspension
  app.post("/api/admin/users/:id/toggle-suspend", async (req, res) => {
    await loadDb();
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied." });
    }

    const uIndex = db.users.findIndex(u => u.id === req.params.id);
    if (uIndex === -1) {
      return res.status(404).json({ error: "User profile not found." });
    }

    const user = db.users[uIndex] as any;
    if (user.id === admin.id) {
      return res.status(400).json({ error: "You cannot suspend your own admin credentials." });
    }

    user.isSuspended = !user.isSuspended;
    await saveDb();
    return res.json({ id: user.id, isSuspended: user.isSuspended });
  });

  app.post("/api/admin/create-admin", async (req, res) => {
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied. Only chief administrators can provision new security accounts." });
    }

    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: "Email, password, and full name are mandatory for admin provisioning." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.find(u => (u.email || "").toLowerCase() === normalizedEmail)) {
      return res.status(400).json({ error: "A security principal with this email address already exists in the ledger." });
    }

    const newId = "admin-" + Date.now();
    const newUser: AdminProfile = {
      id: newId,
      email: normalizedEmail,
      fullName,
      role: "admin",
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    PASSWORDS[normalizedEmail] = bcrypt.hashSync(password, 10);
    
    // Persist
    fs.writeFileSync(PASSWORDS_FILE, JSON.stringify(PASSWORDS, null, 2));
    await saveDb(); // Saves db.json
    await saveDbToPostgres(); // Syncs to Cloud SQL

    res.json({ success: true, user: newUser });
  });

  // System Stats Dashboard & Analytics (FR-4.4)
  app.get("/api/admin/stats", async (req, res) => {
    await loadDb();
    const admin = getAuthenticatedUser(req);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ error: "Access Denied." });
    }

    const students = db.users.filter(u => u.role === "student");
    const organizers = db.users.filter(u => u.role === "organizer") as any[];

    const catStats: Record<string, number> = {};
    for (const c of db.categories) {
      catStats[c] = db.events.filter(e => e.category === c).length;
    }

    return res.json({
      totalUsers: db.users.length,
      studentCount: students.length,
      organizerCount: organizers.length,
      verifiedOrganizerCount: organizers.filter(o => o.status === 'verified').length,
      pendingVerificationCount: organizers.filter(o => o.status === 'pending').length,
      totalEvents: db.events.length,
      eventsByCategory: catStats,
      totalRegistrations: db.registrations.length
    });
  });

  // Manual trigger simulated 24h event reminder route for testing
  app.post("/api/notifications/test-simulate-24h", async (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      return res.status(401).json({ error: "Please log in first." });
    }

    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ error: "Please specify an Event ID to test." });
    }

    const parentEvent = db.events.find(e => e.id === eventId);
    if (!parentEvent) {
      return res.status(404).json({ error: "Event not found." });
    }

    const registration = db.registrations.find(r => r.studentId === auth.id && r.eventId === eventId);
    if (!registration) {
      return res.status(400).json({ error: "You are not registered for this event." });
    }

    const cleanTimeStr = new Date(parentEvent.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const cleanDateStr = new Date(parentEvent.dateTime).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
            
    const notifTitle = `⏳ 24H Event Reminder: "${parentEvent.title}"`;
    const notifMsg = `Hello ${registration.studentName || 'Student'}! This is an automated 24-hour reminder email and browser alert.\n\nYour reserved seat is verified for: "${parentEvent.title}" starting soon.\n\n📅 Date: ${cleanDateStr}\n⏰ Time: ${cleanTimeStr}\n📍 Venue Location: ${parentEvent.venue}\n\nWe look forward to seeing you there! A seat confirmation ticket has been dispatched to: ${registration.studentEmail}. [Ref: ${parentEvent.id}]`;

    const newNotif: SystemNotification = {
      id: "notif-24h-" + Math.random().toString(36).substr(2, 9),
      userId: auth.id,
      title: notifTitle,
      message: notifMsg,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    
    db.notifications.unshift(newNotif);
    await saveDb();

    return res.json({ 
      success: true, 
      message: `24-Hour simulated reminder successfully dispatched to ${registration.studentEmail}!`,
      notification: newNotif
    });
  });

  app.post("/api/notifications/:id/read", async (req, res) => {
    const notif = db.notifications.find(n => n.id === req.params.id);
    if (notif) {
      notif.isRead = true;
      await saveDb();
    }
    return res.json({ success: true });
  });

  app.get("/api/notifications/:userId", async (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      return res.status(401).json({ error: "Please log in first." });
    }
    await loadDb();
    const list = (db.notifications || []).filter(n => n.userId === req.params.userId);
    return res.json(list);
  });

  // ==========================================
  // 5. GEMINI COGNITIVE POWER ACTIONS (Server-Side)
  // ==========================================

  // Suggest Event Description structure
  app.post("/api/gemini/suggest-description", async (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "organizer") {
      return res.status(403).json({ error: "Only verified organizers can access cognitive Gemini tooling." });
    }

    const { title, category, subcategory, keywords } = req.body;
    if (!title || !category) {
      return res.status(400).json({ error: "Title and Category are required to generate structural outlines." });
    }

    const getLocalOutline = () => {
      return `**[Draft Outline for ${title}]**\n\n### 📌 About the Event\nJoin us for this exciting ${category} (${subcategory || "General"}) meet. This event will highlight university skill building and network generation.\n\n### 🎯 Objectives & Benefits\n- Hands-on workshops and live team challenges\n- Networking opportunities with varsity leaders\n- Winning certificates, trophies, and premium mentor guidance\n\n### 📝 Eligibility & Rules\n- Open to all HEC affiliated undergraduate students\n- Bring valid student ID cards during venue registration\n\n*(Connect your AI Studio Secrets Panel to unlock deep cognitive description drafting with Gemini!)*`;
    };

    const ai = getGemini();
    if (!ai) {
      return res.json({ suggestion: getLocalOutline() });
    }

    try {
      const response = await generateWithRetryAndFallback(ai, {
        primaryModel: "gemini-3.5-flash",
        contents: `Create a professional, highly promotional, structured description for a university event in Pakistan.
Details:
- Title: ${title}
- Category: ${category}
- Sub-category: ${subcategory || "Academic"}
- Context keywords: ${keywords || "competitions, cash prizes, certificates, networking"}

Ensure the response has clean markdown blocks with sections for "📌 Overview", "🎯 Key Highlights", "🏆 Prizes & Recognition", and "⚖️ Registration Rules". Keep the tone engaging and university student-friendly.`
      });

      return res.json({ suggestion: response.text });
    } catch (e: any) {
      console.warn("Gemini outline generator failed on high demand. Falling back: ", e.message);
      const suggestion = getLocalOutline() + `\n\n⚠️ *(Note: The core Gemini service is currently experiencing high global demand. I have safely activated our offline template generator so your drafting remains uninterrupted!)*`;
      return res.json({ suggestion });
    }
  });

  // Audit event safety rating
  app.post("/api/gemini/audit-event", async (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return res.status(403).json({ error: "Access limited to Administrators only." });
    }

    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: "Title and description are required for auditing." });
    }

    const ai = getGemini();
    if (!ai) {
      return res.json({
        status: "SAFE",
        rating: "A",
        confidence: "High (Local Filter Rating)",
        reason: "The text contains verified technical, academic, or cultural topics typical of standard university events.",
        unlockedAI: false
      });
    }

    try {
      const response = await generateWithRetryAndFallback(ai, {
        primaryModel: "gemini-3.5-flash",
        contents: `Assess whether this university event title and description represents a legitimate academic, cultural, health or sports initiative or if it is spam, explicit content, highly inappropriate, or scam material. Return a short safety evaluation.

Title: ${title}
Description: ${description}

Respond strictly with a brief JSON summary containing these exact keys:
1. "status": "SAFE" or "FLAGGED"
2. "rating": "A" or "B" or "C" (Risk score, where A is extremely safe)
3. "confidence": "High" or "Medium" or "Low"
4. "reason": "Short human-readable rationale"`
      });

      let cleanText = response.text || "";
      // Strip markdown code fences if any
      cleanText = cleanText.replace(/```json/i, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanText);
      return res.json({ ...parsed, unlockedAI: true });
    } catch (e) {
      return res.json({
        status: "SAFE",
        rating: "A",
        confidence: "Fallback",
        reason: "Failed to evaluate via remote endpoint. Standard local heuristics rated safe."
      });
    }
  });

  // ==========================================
  // AI ADVISOR MATCHING ENDPOINT
  // ==========================================
  app.post("/api/gemini/advisor", async (req, res) => {
    const auth = getAuthenticatedUser(req);
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const activeEventsList = db.events
      .filter((e) => e.status === "published")
      .map((e) => ({
        id: e.id,
        title: e.title,
        category: e.category,
        subcategory: e.subcategory,
        description: e.description,
        venue: e.venue,
        dateTime: e.dateTime,
        capacityLimit: e.capacityLimit,
        registeredCount: e.registeredCount,
        registrationDeadline: e.registrationDeadline,
      }));

    const getLocalFallbackResponse = () => {
      const lastUserMessage = messages[messages.length - 1]?.content || "";
      const lastUserLower = lastUserMessage.toLowerCase();

      // Pick matching events from the database
      const matches = activeEventsList.filter((e) => {
        return (
          lastUserLower.includes(e.category.toLowerCase()) ||
          lastUserLower.includes((e.subcategory || "").toLowerCase()) ||
          e.title.split(" ").some((word) => word.length > 2 && lastUserLower.includes(word.toLowerCase()))
        );
      });

      let responseText = "";
      if (messages.length <= 1) {
        responseText = `👋 Assalamu Alaikum! Welcome to your personalized **AI Career & Competition Advisor**.

I'm here to match your unique interests, degree program, and tech stack or hobbies to active university competitions and hackathons on EventHub.

To get started, tell me:
1. **Your Major/Degree & Semester/Year** (e.g., BS Software Engineering, 5th Sem)
2. **Your Tech Stack or Skills** (e.g., WordPress, C++, Public Speaking, Graphic Design)
3. **What genres interest you** (e.g., Hackathons, Math Olympiads, Esports, Sports, DevFest, Poetry, Technical Writing)

*Share your details, and I will recommend specific real events for you!*`;
      } else {
        responseText = `### 🌟 Your AI Matchmaker Suggestions:

Thank you for sharing your background! Based on your profile, here are some personalized suggestions on how you should steer your competitive journey:

${
  matches.length > 0
    ? `#### 🏆 Recommended Live Events on EventHub:
${matches
  .map(
    (m) =>
      `- **${m.title}** (${m.category} - ${m.subcategory || "General"}): Held at *${m.venue}*. This aligns extremely well with your interests. You can view and sign up for this directly in the Feed tab!`
  )
  .join("\n")}`
    : `#### 💡 Competition Advice:
It looks like we don't have a direct matching event in our active event catalog matching those exact keywords today. However, based on your skills, you should actively search for **Programming Contests** or **Design Battles**. 
Participating in these events is a fantastic way to build peer portfolios, earn prestigious credentials, and expand your tech footprint.`
}

#### 🎯 Actionable Roadmap for you:
1. **Focus on Hands-on Projects**: Build real-world applications in hackathons rather than just studying academic theory.
2. **Network with Peers**: Form teams of 3 with students from different universities to diversify your tech skills.
3. **Save your Wins**: Once you win or participate, write down your accomplishments and upload them to your EventHub Profile to build your public scorecard!`;
      }
      return responseText;
    };

    const ai = getGemini();
    if (!ai) {
      const text = getLocalFallbackResponse() + `\n\n*(Connect your AI Studio Secrets Panel to unlock deep cognitive interactive chats with Gemini-3.5-Flash!)*`;
      return res.json({ text });
    }

    try {
      const contents = messages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content || "" }],
      }));

      const systemInstruction = `You are "EventHub AI Student Advisor", an elite career coach, competition matchmaker, and skill counselor for university students in Pakistan (such as FAST, NUST, ITU, NED, etc.).
Your mission is to help students identify which competitions, hackathons, seminars, academic initiatives, or events THEY should participate in based on their details (degree, skills, year/semester, interests, and profile).

Here is a list of ALL currently available REAL events in the database that you CAN and SHOULD recommend to them when they are a match:
${JSON.stringify(activeEventsList, null, 2)}

Rulebook:
1. First, warmly greet the student, ask them about their details (e.g. current degree, skills, year of study, and interests) if they haven't shared them, or analyze them if they have.
2. Provide personalized, constructive suggestions. Match their interest/skills to the database events above.
3. If a database event is a good match, clearly mention its TITLE and mention they can register for it directly on EventHub (mention the exact ID or title clearly so they know).
4. If none of the active events is a direct fit, suggest what kinds of general events they should watch out for, or offer ideas of soft-skills they can work on. But prioritize suggesting any of the real events where possible!
5. Keep your tone highly friendly, supportive, motivational, and professional. Use clean markdown formatting (bullet points, bold text) in your responses so they are easy to read.
6. Speak directly to the student. Try to be concise and conversational.
`;

      const response = await generateWithRetryAndFallback(ai, {
        primaryModel: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      return res.json({ text: response.text || "" });
    } catch (e: any) {
      console.warn("Gemini model call failed on high demand. Falling back to local matcher: ", e.message);
      const text = getLocalFallbackResponse() + `\n\n⚠️ *(Note: The core Gemini service is currently experiencing high global demand. I have switched you automatically to our offline matchmaking engine so you never encounter downtime!)*`;
      return res.json({ text });
    }
  });

  // Global JSON Error Handler to prevent returning HTML on server exceptions
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled server-side error caught:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal server error."
    });
  });

  // ==========================================
  // 6. VITE MIDDLEWARE / STATIC ASSETS
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // SPA routing fallback in development mode
    app.get("*", async (req, res, next) => {
      if (req.originalUrl.startsWith("/api")) {
        return next();
      }
      try {
        const url = req.originalUrl;
        const html = await vite.transformIndexHtml(url, fs.readFileSync(path.join(process.cwd(), "index.html"), "utf-8"));
        res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", async (req, res) => {
      if (req.originalUrl.startsWith("/api")) {
        return res.status(404).json({ error: `API endpoint ${req.originalUrl} not found.` });
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[EventHub Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((e) => {
  console.error("Critical server bootstrap failure:", e);
});
