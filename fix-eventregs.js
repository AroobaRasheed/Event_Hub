import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// replace the eventRegs.forEach with a for loop
content = content.replace(
  /eventRegs\.forEach\(reg => \{([\s\S]*?)\}\);/g,
  'for (const reg of eventRegs) {$1}'
);

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed eventRegs!");
