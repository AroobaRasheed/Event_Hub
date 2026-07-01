import { db as pgDb } from "./src/db/index";
import { 
  users as pgUsers, 
  organizerProfiles as pgOrganizerProfiles, 
  universities as pgUniversities, 
  events as pgEvents 
} from "./src/db/schema";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";

const baseUrl = "http://localhost:3000";
const DB_FILE = path.join(process.cwd(), "db.json");

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
  console.log("=== RUNNING AUTOMATED STAGE-2 INTEGRATION TESTS ===\n");

  // Backup db.json
  const dbBackup = fs.readFileSync(DB_FILE, "utf-8");
  const parsedDb = JSON.parse(dbBackup);

  const testUniCode = "testuni-" + Date.now() + ".edu";
  const testUniName = "Integration Test University " + Date.now();
  const testOrgId = "test-org-" + Date.now();
  const testEvtId = "test-evt-" + Date.now();

  try {
    console.log("1. Seeding test records in PostgreSQL database...");

    // Insert user
    await pgDb.insert(pgUsers).values({
      id: testOrgId,
      email: "organizer@" + testUniCode,
      role: "organizer",
      fullName: "Test Organizer Account",
    });

    // Insert organizer profile
    await pgDb.insert(pgOrganizerProfiles).values({
      userId: testOrgId,
      organizationName: "Test Org Group",
      officialEmailDomain: testUniCode,
      designation: "Manager",
      status: "verified",
      logoUrl: "http://example.com/initial-organizer-logo.png",
    });

    // Insert university
    const [insertedUni] = await pgDb.insert(pgUniversities).values({
      name: testUniName,
      code: testUniCode,
      logo: "http://example.com/default-university-logo.png",
      verificationStatus: "verified",
    }).returning();

    console.log(`   - Seeded University in PostgreSQL with ID: ${insertedUni.id}`);

    // Insert event
    await pgDb.insert(pgEvents).values({
      id: testEvtId,
      title: "Exclusive Hackathon under " + testUniName,
      category: "Academic",
      description: "A wonderful testing event",
      dateTime: new Date(),
      venue: "Main Hall",
      registrationDeadline: new Date(),
      capacityLimit: 50,
      bannerImage: "http://example.com/banner.png",
      contactInfo: "test@example.com",
      organizerId: testOrgId,
      status: "published",
    });

    console.log("2. Seeding in-memory fallback JSON database (db.json)...");
    
    // Add organizer user
    parsedDb.users.push({
      id: testOrgId,
      email: "organizer@" + testUniCode,
      role: "organizer",
      fullName: "Test Organizer Account",
      organizationName: "Test Org Group",
      officialEmailDomain: testUniCode,
      designation: "Manager",
      status: "verified",
      verification_status: "verified",
      logoUrl: "http://example.com/initial-organizer-logo.png"
    });

    // Add event
    parsedDb.events.push({
      id: testEvtId,
      title: "Exclusive Hackathon under " + testUniName,
      category: "Academic",
      description: "A wonderful testing event",
      dateTime: new Date().toISOString(),
      venue: "Main Hall",
      registrationDeadline: new Date().toISOString(),
      capacityLimit: 50,
      bannerImage: "http://example.com/banner.png",
      contactInfo: "test@example.com",
      organizerId: testOrgId,
      organizerName: "Test Org Group",
      organizerLogo: "http://example.com/initial-organizer-logo.png",
      status: "published"
    });

    fs.writeFileSync(DB_FILE, JSON.stringify(parsedDb, null, 2), "utf-8");

    console.log("3. Pausing briefly to allow DB to synchronize...");
    await sleep(2000);

    // Verify stories endpoint
    console.log("4. Fetching stories from /api/universities/stories...");
    const storiesRes = await fetch(`${baseUrl}/api/universities/stories?t=${Date.now()}`);
    const storiesData: any = await storiesRes.json();

    console.log("   - Response payload stories:", JSON.stringify(storiesData.stories));

    if (!storiesData.stories || !Array.isArray(storiesData.stories)) {
      throw new Error("Stories endpoint returned invalid format!");
    }

    const testStory = storiesData.stories.find((s: any) => s.code === testUniCode);
    if (!testStory) {
      throw new Error(`Could not find seeded story for code: ${testUniCode}`);
    }

    console.log("   - Seeded story payload fetched:", JSON.stringify(testStory));

    if (testStory.id === insertedUni.id) {
      console.log(`   ✅ SUCCESS: Stories endpoint correctly returned university's database id (${testStory.id})!`);
    } else {
      throw new Error(`Stories endpoint returned incorrect university ID! Expected: ${insertedUni.id}, Got: ${testStory.id}`);
    }

    if (testStory.logo === "http://example.com/initial-organizer-logo.png") {
      console.log(`   ✅ SUCCESS: Stories endpoint resolved the custom organizer profile logo fallback successfully!`);
    } else {
      throw new Error(`Dynamic logo resolution failed! Got: ${testStory.logo}`);
    }

    // Verify events endpoint with university_id filter
    console.log(`5. Filtering events via /api/events?university_id=${insertedUni.id}...`);
    const eventsRes = await fetch(`${baseUrl}/api/events?university_id=${insertedUni.id}`);
    const eventsData: any = await eventsRes.json();

    if (!Array.isArray(eventsData)) {
      throw new Error("Events endpoint did not return an array!");
    }

    console.log(`   - Filtered events count: ${eventsData.length}`);
    const matchingEvent = eventsData.find((e: any) => e.id === testEvtId);

    if (matchingEvent && eventsData.length === 1) {
      console.log(`   ✅ SUCCESS: Events endpoint filtered correctly with university_id, showing ONLY the target university's events!`);
    } else {
      throw new Error(`Events filtering mismatch! Expected single event with ID ${testEvtId}, got: ${JSON.stringify(eventsData)}`);
    }

    // Verify dynamic logo updates of existing universities
    console.log("6. Simulating organizer profile logo update...");
    // Let's call the profile update endpoint
    const updateRes = await fetch(`${baseUrl}/api/users/profile/${testOrgId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logoUrl: "http://example.com/UPDATED-organizer-logo.png" })
    });

    if (updateRes.status !== 200) {
      throw new Error(`Profile update failed with status ${updateRes.status}`);
    }

    console.log("   - Waiting briefly for changes to propagate...");
    await sleep(2000);

    const reFetchStoriesRes = await fetch(`${baseUrl}/api/universities/stories?t=${Date.now()}`);
    const reFetchStoriesData: any = await reFetchStoriesRes.json();
    const updatedStory = reFetchStoriesData.stories.find((s: any) => s.code === testUniCode);

    if (updatedStory && updatedStory.logo === "http://example.com/UPDATED-organizer-logo.png") {
      console.log(`   ✅ SUCCESS: Logo successfully updated immediately on university story circle after organizer uploaded a new logo!`);
    } else {
      throw new Error(`Logo did not update immediately on the stories carousel! Got: ${updatedStory?.logo}`);
    }

  } catch (err: any) {
    console.error("\n❌ TEST INTEGRITY FAULT:", err.message);
    process.exitCode = 1;
  } finally {
    console.log("\n7. Reverting test database changes & restoring database backup...");
    try {
      await pgDb.delete(pgEvents).where(eq(pgEvents.id, testEvtId));
      await pgDb.delete(pgUniversities).where(eq(pgUniversities.code, testUniCode));
      await pgDb.delete(pgOrganizerProfiles).where(eq(pgOrganizerProfiles.userId, testOrgId));
      await pgDb.delete(pgUsers).where(eq(pgUsers.id, testOrgId));
      fs.writeFileSync(DB_FILE, dbBackup, "utf-8");
      console.log("   - System database state fully restored.");
    } catch (cleanupErr: any) {
      console.error("   - Cleanup failed:", cleanupErr.message);
    }
  }

  console.log("\n=== COMPLETED UNIVERSITY STORIES FIXES INTEGRATION TESTS ===");
}

runTests().catch(err => {
  console.error("Unexpected failure in script execution:", err);
  process.exit(1);
});
