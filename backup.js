import fs from 'fs';
fs.copyFileSync('server.ts', 'server.ts.bak');
console.log('Backed up');
