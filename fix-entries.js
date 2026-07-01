import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');
content = content.replace('.forEach(([email, hash]) => {', 'Object.entries(stored).forEach(([email, hash]) => {');
fs.writeFileSync('server.ts', content);
