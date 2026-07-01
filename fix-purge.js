import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

content = content.replace('function purgeDummyValues()', 'async function purgeDummyValues()');
content = content.replace('purgeDummyValues();', 'await purgeDummyValues();');

// check what calls purgeDummyValues
// it might be initializeData(). Let's make initializeData async.
content = content.replace('function initializeData()', 'async function initializeData()');
content = content.replace('initializeData();', 'await initializeData();');

// also migrateDbAndPasswords
content = content.replace('function migrateDbAndPasswords()', 'async function migrateDbAndPasswords()');
content = content.replace('migrateDbAndPasswords();', 'await migrateDbAndPasswords();');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed purge!");
