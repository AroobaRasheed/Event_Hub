import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// first add await to calls
content = content.replace(/([^\w])createNotification\(/g, '$1await createNotification(');

// now change the function definition back, and make it async
content = content.replace(/function await createNotification\(/g, 'async function createNotification(');

// handle any double awaits
content = content.replace(/await await createNotification\(/g, 'await createNotification(');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed createNotification!");
