import fs from 'fs';

const file = 'server.ts';
let content = fs.readFileSync(file, 'utf8');

// Replace all app.post("...", (req, res) => { with async
content = content.replace(/app\.(get|post|put|delete|patch)\(([^,]+),\s*\(\s*req,\s*res\s*\)\s*=>\s*\{/g, 'app.$1($2, async (req, res) => {');

// Also app.post("...", (req: any, res: any) => {
content = content.replace(/app\.(get|post|put|delete|patch)\(([^,]+),\s*\(\s*req:\s*any,\s*res:\s*any\s*\)\s*=>\s*\{/g, 'app.$1($2, async (req: any, res: any) => {');

// Fix notifications map
content = content.replace(/notifications\.map\(\(notif[^)]*\)\s*=>\s*\{([\s\S]*?await[\s\S]*?)\}\)/g, 'notifications.map(async (notif) => {$1})');

// Fix map/forEach containing await
content = content.replace(/\.forEach\(([^=]*)=> \{([\s\S]*?await[\s\S]*?)\}\)/g, '/* MANUAL FIX NEEDED FOR FOREACH */');

fs.writeFileSync(file, content, 'utf8');
console.log("Fixed routes!");
