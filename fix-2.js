import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk = `.forEach(([email, hash]) => {
        PASSWORDS[email.trim().toLowerCase()] = hash as string;
      });
    }
  } catch (e) {
    console.warn("Passwords load failed.", e);
  }

  await migrateDbAndPasswords();
  await purgeDummyValues();
}

async function purgeDummyValues() {
  const dummyEmails = new Set([
    "acm@fast.edu",
    "scienceclub@nust.edu",
    "artsoc@lums.edu.pk",
    "g3@giki.edu.pk"
  ]);
  const dummyUserIds = new Set([
    "usr-acm",
    "usr-sci",
    "usr-art",
    "usr-g3",
    "usr-test-1"
  ]);
  const dummyEventIds = new Set([
    "evt-1", "evt-2", "evt-3", "evt-4"
  ]);

  let purged = false;

  if (db.users) {
    const originalCount = db.users.length;
    db.users = db.users.filter(u => !dummyUserIds.has(u.id));`;

content = content.replace(
  /Object\.entries\(stored\)\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;\s*if \(db\.users\.length !== originalCount\)/g,
  missingChunk + '\n    if (db.users.length !== originalCount)'
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 2');
