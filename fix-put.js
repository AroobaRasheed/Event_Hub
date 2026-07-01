import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// replace the PUT route to be async
content = content.replace('app.put("/api/users/profile/:userId", (req, res) => {', 'app.put("/api/users/profile/:userId", async (req, res) => {');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed users profile PUT!");
