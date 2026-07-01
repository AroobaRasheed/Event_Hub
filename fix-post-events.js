import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// replace POST /api/events with async
content = content.replace('app.post("/api/events", (req, res) => {', 'app.post("/api/events", async (req, res) => {');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed post /api/events!");
