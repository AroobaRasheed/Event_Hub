import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk7 = `for (const r of regStudents) {
      await createNotification(r.studentId, "Event Cancelled", \`The event "\${event.title}" has been cancelled.\`);
    }`;

content = content.replace(
  /regStudents\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;/g,
  missingChunk7
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 7');
