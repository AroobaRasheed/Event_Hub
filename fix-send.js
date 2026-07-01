import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

content = content.replace('function sendSimulatedEmail(to: string', 'async function sendSimulatedEmail(to: string');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed sendSimulatedEmail!");
