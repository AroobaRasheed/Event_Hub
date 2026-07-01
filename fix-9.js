import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk9 = `.forEach(c => {
      catStats[c] = db.events.filter(e => e.category === c).length;
    });

    return res.json({
      totalUsers: db.users.length,
      totalStudents: students.length,
      totalOrganizers: organizers.length,
      totalEvents: db.events.length,
      totalRegistrations: db.registrations.length,
      categories: catStats
    });
  });

  // Manual trigger simulated 24h event reminder route for testing
  app.post("/api/notifications/test-simulate-24h", async (req, res) => {`;

content = content.replace(
  /db\.categories\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;\s*\}\s*\}\);\s*\/\/\s*Manual trigger simulated 24h event reminder route for testing\s*app\.post\("\/api\/notifications\/test-simulate-24h", async \(req, res\) => \{/g,
  missingChunk9
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 9');
