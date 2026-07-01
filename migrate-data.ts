import { db } from './src/db/index.ts';
import { users, studentProfiles, studentInterests, organizerProfiles, universities, categories, events, eventRegistrations, systemNotifications, emailLogs } from './src/db/schema.ts';
import fs from 'fs';
import path from 'path';

const UNIVERSITIES = [
  { name: "FAST-NUCES Karachi", code: "fast.edu", logo: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=100&auto=format&fit=crop&q=60" },
  { name: "FAST-NUCES Lahore", code: "lhr.fast.edu", logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60" },
  { name: "FAST-NUCES Islamabad", code: "isb.fast.edu", logo: "https://images.unsplash.com/photo-1562774053-701939374585?w=100&auto=format&fit=crop&q=60" },
  { name: "FAST-NUCES Sialkot", code: "skt.fast.edu", logo: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=100&auto=format&fit=crop&q=60" },
  { name: "FAST-NUCES Peshawar", code: "pwr.fast.edu", logo: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?w=100&auto=format&fit=crop&q=60" },
  { name: "NUST Islamabad", code: "nust.edu", logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60" },
  { name: "LUMS Lahore", code: "lums.edu.pk", logo: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=100&auto=format&fit=crop&q=60" },
  { name: "GIKI Topi", code: "giki.edu.pk", logo: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=100&auto=format&fit=crop&q=60" },
  { name: "University of Management and Technology (UMT)", code: "umt.edu.pk", logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60" },
  { name: "University of Sialkot (USKT)", code: "uskt.edu.pk", logo: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&auto=format&fit=crop&q=60" },
  { name: "Grand Asian University Sialkot (GAUS)", code: "gaus.edu.pk", logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60" },
  { name: "University of Central Punjab (UCP)", code: "ucp.edu.pk", logo: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?w=100&auto=format&fit=crop&q=60" },
  { name: "Punjab University (PU) Lahore", code: "pu.edu.pk", logo: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=100&auto=format&fit=crop&q=60" },
  { name: "NED University Karachi", code: "neduet.edu.pk", logo: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=100&auto=format&fit=crop&q=60" },
  { name: "UET Lahore", code: "uet.edu.pk", logo: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=100&auto=format&fit=crop&q=60" },
  { name: "IBA Karachi", code: "iba.edu.pk", logo: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=100&auto=format&fit=crop&q=60" },
  { name: "COMSATS Islamabad", code: "comsats.edu.pk", logo: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=100&auto=format&fit=crop&q=60" },
  { name: "Quaid-e-Azam University", code: "qau.edu.pk", logo: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=100&auto=format&fit=crop&q=60" },
  { name: "SZABIST Karachi", code: "szabist.edu.pk", logo: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=100&auto=format&fit=crop&q=60" },
  { name: "Bahria University", code: "bahria.edu.pk", logo: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=100&auto=format&fit=crop&q=60" },
  { name: "Air University Islamabad", code: "au.edu.pk", logo: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?w=100&auto=format&fit=crop&q=60" },
  { name: "Habib University", code: "habib.edu.pk", logo: "https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?w=100&auto=format&fit=crop&q=60" },
  { name: "Lahore School of Economics", code: "lse.edu.pk", logo: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=100&auto=format&fit=crop&q=60" },
  { name: "UAF Faisalabad", code: "uaf.edu.pk", logo: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=100&auto=format&fit=crop&q=60" },
  { name: "IMSciences Peshawar", code: "imsciences.edu.pk", logo: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=100&auto=format&fit=crop&q=60" },
  { name: "BUITEMS Quetta", code: "buitms.edu.pk", logo: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?w=100&auto=format&fit=crop&q=60" },
  { name: "King Edward Medical University", code: "kemu.edu.pk", logo: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=100&auto=format&fit=crop&q=60" },
  { name: "Information Technology University", code: "itu.edu.pk", logo: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&auto=format&fit=crop&q=60" },
  { name: "Government College University", code: "gcu.edu.pk", logo: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=100&auto=format&fit=crop&q=60" },
  { name: "University of Lahore (UOL)", code: "uol.edu.pk", logo: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=100&auto=format&fit=crop&q=60" },
  { name: "University of Gujrat (UOG)", code: "uog.edu.pk", logo: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=100&auto=format&fit=crop&q=60" },
  { name: "Virtual University of Pakistan", code: "vu.edu.pk", logo: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?w=100&auto=format&fit=crop&q=60" },
  { name: "University of Peshawar", code: "uop.edu.pk", logo: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=100&auto=format&fit=crop&q=60" }
];

async function run() {
  console.log('--- DATA MIGRATION STARTED ---');

  // 1. Seed Categories
  const categoriesList = ["Academic", "Medical", "Arts & Culture", "Sports", "Entertainment", "Fashion & Design"];
  for (const cat of categoriesList) {
    try {
      await db.insert(categories).values({ name: cat }).onConflictDoNothing();
      console.log(`Seeded category: ${cat}`);
    } catch (e: any) {
      console.error(`Error seeding category ${cat}:`, e.message);
    }
  }

  // 2. Seed Universities
  for (const uni of UNIVERSITIES) {
    try {
      await db.insert(universities).values({
        name: uni.name,
        code: uni.code,
        logo: uni.logo,
        verificationStatus: 'verified'
      }).onConflictDoNothing();
      console.log(`Seeded university: ${uni.name} (verified)`);
    } catch (e: any) {
      console.error(`Error seeding university ${uni.name}:`, e.message);
    }
  }

  // 3. Read db.json & passwords.json
  const dbPath = path.join(process.cwd(), 'db.json');
  const pwdPath = path.join(process.cwd(), 'passwords.json');

  if (!fs.existsSync(dbPath)) {
    console.log('No db.json found to migrate.');
    return;
  }

  const legacyDb = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  const pwdDb = fs.existsSync(pwdPath) ? JSON.parse(fs.readFileSync(pwdPath, 'utf-8')) : {};

  // 4. Migrate Users
  const legacyUsers = legacyDb.users || [];
  console.log(`Found ${legacyUsers.length} users to migrate.`);

  for (const lu of legacyUsers) {
    const email = (lu.email || '').trim().toLowerCase();
    const passwordHash = pwdDb[email] || null;

    try {
      // Insert User
      await db.insert(users).values({
        id: lu.id,
        email,
        role: lu.role,
        fullName: lu.fullName,
        passwordHash,
        isSuspended: lu.isSuspended || false,
        createdAt: lu.createdAt ? new Date(lu.createdAt) : new Date(),
        lastLoginAt: lu.lastLoginAt ? new Date(lu.lastLoginAt) : (lu.last_login_at ? new Date(lu.last_login_at) : null),
      }).onConflictDoUpdate({
        target: users.id,
        set: {
          email,
          role: lu.role,
          fullName: lu.fullName,
          passwordHash,
          isSuspended: lu.isSuspended || false,
        }
      });

      console.log(`Migrated user: ${email} (${lu.role})`);

      // Student Profile
      if (lu.role === 'student') {
        await db.insert(studentProfiles).values({
          userId: lu.id,
          universityName: lu.universityName || 'FAST-NUCES Karachi',
          department: lu.department || 'Computer Science',
          batchYear: lu.batchYear || '2023',
          bio: lu.bio || '',
          photoUrl: lu.photoUrl || null,
          socialLinks: lu.socialLinks || {},
        }).onConflictDoUpdate({
          target: studentProfiles.userId,
          set: {
            universityName: lu.universityName || 'FAST-NUCES Karachi',
            department: lu.department || 'Computer Science',
            batchYear: lu.batchYear || '2023',
            bio: lu.bio || '',
            photoUrl: lu.photoUrl || null,
            socialLinks: lu.socialLinks || {},
          }
        });

        // Student Interests
        const interests = lu.interests || [];
        for (const interest of interests) {
          try {
            await db.insert(studentInterests).values({
              userId: lu.id,
              interest
            }).onConflictDoNothing();
          } catch (err) {}
        }
      }

      // Organizer Profile
      if (lu.role === 'organizer') {
        await db.insert(organizerProfiles).values({
          userId: lu.id,
          organizationName: lu.organizationName || lu.fullName,
          officialEmailDomain: lu.officialEmailDomain || email.split('@')[1] || 'edu.pk',
          designation: lu.designation || 'Representative',
          status: lu.verification_status || lu.status || 'pending',
          rejectionReason: lu.rejectionReason || null,
          logoUrl: lu.logoUrl || null,
          description: lu.description || null,
          verificationDocumentUrl: lu.verificationDocumentUrl || null,
          verificationDocumentName: lu.verificationDocumentName || null,
          verificationNotes: lu.verificationNotes || null,
          verificationSubmittedAt: lu.verificationSubmittedAt ? new Date(lu.verificationSubmittedAt) : null,
        }).onConflictDoUpdate({
          target: organizerProfiles.userId,
          set: {
            organizationName: lu.organizationName || lu.fullName,
            officialEmailDomain: lu.officialEmailDomain || email.split('@')[1] || 'edu.pk',
            designation: lu.designation || 'Representative',
            status: lu.verification_status || lu.status || 'pending',
            rejectionReason: lu.rejectionReason || null,
            logoUrl: lu.logoUrl || null,
            description: lu.description || null,
            verificationDocumentUrl: lu.verificationDocumentUrl || null,
            verificationDocumentName: lu.verificationDocumentName || null,
            verificationNotes: lu.verificationNotes || null,
            verificationSubmittedAt: lu.verificationSubmittedAt ? new Date(lu.verificationSubmittedAt) : null,
          }
        });
      }

    } catch (e: any) {
      console.error(`Error migrating user ${email}:`, e.message);
    }
  }

  // 5. Migrate Events
  const legacyEvents = legacyDb.events || [];
  console.log(`Found ${legacyEvents.length} events to migrate.`);
  for (const le of legacyEvents) {
    try {
      await db.insert(events).values({
        id: le.id,
        title: le.title,
        category: le.category,
        subcategory: le.subcategory || null,
        description: le.description,
        dateTime: new Date(le.dateTime),
        venue: le.venue,
        registrationDeadline: new Date(le.registrationDeadline),
        capacityLimit: le.capacityLimit || 100,
        eligibilityCriteria: le.eligibilityCriteria || null,
        bannerImage: le.bannerImage,
        contactInfo: le.contactInfo,
        organizerId: le.organizerId,
        status: le.status || 'published',
        rejectionReason: le.rejectionReason || null,
        adminNotes: le.adminNotes || null,
        registeredCount: le.registeredCount || 0,
        createdAt: le.createdAt ? new Date(le.createdAt) : new Date(),
      }).onConflictDoNothing();
      console.log(`Migrated event: ${le.title}`);
    } catch (e: any) {
      console.error(`Error migrating event ${le.title}:`, e.message);
    }
  }

  // 6. Migrate Registrations
  const legacyRegs = legacyDb.registrations || [];
  console.log(`Found ${legacyRegs.length} registrations to migrate.`);
  for (const lr of legacyRegs) {
    try {
      await db.insert(eventRegistrations).values({
        id: lr.id,
        eventId: lr.eventId,
        studentId: lr.studentId,
        studentName: lr.studentName,
        studentEmail: lr.studentEmail,
        studentUniversity: lr.studentUniversity,
        registeredAt: lr.registeredAt ? new Date(lr.registeredAt) : new Date(),
        attendanceStatus: lr.attendanceStatus || 'pending',
        result: lr.result || null,
        certificateUrl: lr.certificateUrl || null,
      }).onConflictDoNothing();
      console.log(`Migrated registration: ${lr.id}`);
    } catch (e: any) {
      console.error(`Error migrating registration ${lr.id}:`, e.message);
    }
  }

  // 7. Migrate Notifications
  const legacyNotifs = legacyDb.notifications || [];
  console.log(`Found ${legacyNotifs.length} notifications to migrate.`);
  for (const ln of legacyNotifs) {
    try {
      await db.insert(systemNotifications).values({
        id: ln.id,
        userId: ln.userId,
        title: ln.title,
        message: ln.message,
        isRead: ln.isRead || false,
        createdAt: ln.createdAt ? new Date(ln.createdAt) : new Date(),
      }).onConflictDoNothing();
    } catch (e: any) {
      console.error(`Error migrating notification ${ln.id}:`, e.message);
    }
  }

  // 8. Migrate Emails
  const legacyEmails = legacyDb.emails || [];
  console.log(`Found ${legacyEmails.length} email logs to migrate.`);
  for (const lem of legacyEmails) {
    try {
      await db.insert(emailLogs).values({
        id: lem.id,
        to: lem.to,
        subject: lem.subject,
        body: lem.body,
        sentAt: lem.sentAt ? new Date(lem.sentAt) : new Date(),
      }).onConflictDoNothing();
    } catch (e: any) {
      console.error(`Error migrating email ${lem.id}:`, e.message);
    }
  }

  console.log('--- DATA MIGRATION COMPLETED SUCCESSFULLY ---');
  process.exit(0);
}

run().catch((e) => {
  console.error('Migration crashed:', e);
  process.exit(1);
});
