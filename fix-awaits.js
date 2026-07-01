import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// fix double awaits
content = content.replace(/await await saveDb\(\);/g, 'await saveDb();');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed double awaits!");
