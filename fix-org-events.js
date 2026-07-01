import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  /organizerEvents\.forEach\(event => \{([\s\S]*?)\}\);/g,
  'for (const event of organizerEvents) {$1}'
);

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed organizerEvents!");
