import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk8 = `for (const r of results) {
      const reg = db.registrations.find(reg => reg.id === r.registrationId);
      if (reg) {
        reg.result = r.result;
        reg.certificateUrl = r.certificateUrl;
        await createNotification(reg.studentId, "Event Achievement Updated", \`Your achievement for "\${event.title}" has been published.\`);
      }
    }`;

content = content.replace(
  /results\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;/g,
  missingChunk8
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 8');
