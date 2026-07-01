import fs from 'fs';

let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace standard light backgrounds
code = code.replace(/bg-white([^/])/g, 'bg-white dark:bg-slate-900$1');
code = code.replace(/bg-slate-50([^/])/g, 'bg-slate-50 dark:bg-slate-800$1');
code = code.replace(/bg-slate-100([^/])/g, 'bg-slate-100 dark:bg-slate-800$1');

// Text colors
code = code.replace(/text-slate-900/g, 'text-slate-900 dark:text-white');
code = code.replace(/text-slate-800/g, 'text-slate-800 dark:text-slate-100');
code = code.replace(/text-slate-700/g, 'text-slate-700 dark:text-slate-200');
code = code.replace(/text-slate-600/g, 'text-slate-600 dark:text-slate-300');
code = code.replace(/text-slate-500/g, 'text-slate-500 dark:text-slate-400');

// Borders
code = code.replace(/border-slate-200/g, 'border-slate-200 dark:border-slate-700');
code = code.replace(/border-slate-150/g, 'border-slate-150 dark:border-slate-700');
code = code.replace(/border-slate-100/g, 'border-slate-100 dark:border-slate-800');

// Remove preserve-color
code = code.replace(/ preserve-color/g, '');

fs.writeFileSync('src/App.tsx', code);
console.log("App.tsx transformed for dark mode.");
