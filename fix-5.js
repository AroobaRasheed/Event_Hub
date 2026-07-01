import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk5 = `.forEach(r => {
        const event = db.events.find(e => e.id === r.eventId);
        if (event && event.currentRegistrations > 0) {
          event.currentRegistrations--;
        }
      });
      db.registrations = db.registrations.filter(r => r.studentId !== targetUser.id);
    }

    await sendSimulatedEmail(
      targetUser.email,
      "EventHub Pakistan - Account Deletion Confirmation",
      \`Your account`;

content = content.replace(
  /studentRegs\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s+and all its associated/g,
  missingChunk5 + ' and all its associated'
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 5');
