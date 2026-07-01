import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// We want to replace non-awaited saveDb(); with await saveDb();
// but we need to be careful not to replace the function definition or already awaited ones
content = content.replace(/([^\w])saveDb\(\);/g, '$1await saveDb();');

fs.writeFileSync(file, content, 'utf8');
console.log("Replaced successfully!");
