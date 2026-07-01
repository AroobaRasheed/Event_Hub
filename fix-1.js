import fs from 'fs';
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(
  /dbStudentInterests\/\* MANUAL FIX NEEDED FOR FOREACH \*\/\);/g,
  `dbStudentInterests.forEach(i => { const arr = interestMap.get(i.userId) || []; arr.push(i.interest); interestMap.set(i.userId, arr); });`
);

fs.writeFileSync('server.ts', content);
console.log('Fixed 1');
