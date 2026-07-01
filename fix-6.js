import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

const missingChunk6 = `.forEach(o => {
        if (o.domain && o.logoUrl && !organizerLogoMap.has(o.domain.toLowerCase().trim())) {
          organizerLogoMap.set(o.domain.toLowerCase().trim(), o.logoUrl);
        }
      });

      const response = verifiedUnis.map(u => ({
        ...u,
        logoUrl: organizerLogoMap.get(u.code.toLowerCase().trim()) || u.logoUrl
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
      const { search, category, status, university, sort_by } = req.query;

      // Handle dual-stack for Cloud SQL pgEvents query if requested, or filter in-memory db.events
      let filtered = [...db.events];

      if (university && university !== "all" && Number(university)) {
        const targetUniId = Number(university);
        const allUniversities = await pgDb.select().from(pgUniversities);`;

content = content.replace(
  /verifiedOrganizers\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\s*;\s*filtered = filtered\.filter\(e => \{/g,
  missingChunk6 + '\n        filtered = filtered.filter(e => {'
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 6');
