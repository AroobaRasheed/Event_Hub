import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk3 = `.forEach(email => delete PASSWORDS[email]);

  if (purged) {
    await saveDb();
  }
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
  }`;

content = content.replace(
  /dummyEmails\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;\s*\/\/\s*Enforce chief admin presence/g,
  missingChunk3 + '\n\n  // Enforce chief admin presence'
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 3');
