import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/async function await createNotification\(/g, 'async function createNotification(');

// what if it's not awaited? Let's check server.ts
fs.writeFileSync(file, content, 'utf8');
console.log("Fixed createNotification name!");
