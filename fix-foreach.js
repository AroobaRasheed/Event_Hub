import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// replace the forEach with a for loop
content = content.replace(
  /db\.users\.filter\(u => u\.role === "admin"\)\.forEach\(admin => \{([\s\S]*?)\}\);/g,
  'for (const admin of db.users.filter(u => u.role === "admin")) {$1}'
);

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed forEach!");
