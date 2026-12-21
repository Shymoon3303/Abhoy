import { readFileSync, writeFileSync } from 'node:fs';
const path = new URL('../src/App.jsx', import.meta.url);
const source = readFileSync(path, 'utf8');
const nl = source.includes('\r\n') ? '\r\n' : '\n';
const marker = '/* ABHOY_ADMIN_PREVIEW */';
const imported = 'import AdminWorkspace from "./layouts/AdminWorkspace.jsx";';
const anchor = /(^[ \t]*import PublicLayout from [^\r\n]+;)/m;
const route = /(^[ \t]*<Routes>)[ \t]*(?=\r?$)/gm;
if (source.includes(marker) && source.includes(imported)) {
  console.log('Admin preview route already installed. No changes.');
} else {
  if (source.includes(marker) || /\bAdminWorkspace\b|path\s*=\s*["']\/?admin(?:\/\*)?["']/.test(source) || !anchor.test(source) || [...source.matchAll(route)].length !== 1 || !source.includes('onLanguageChange={setLanguage}')) {
    throw new Error('App.jsx differs from expected routing. No changes made; inspect before installing.');
  }
  const next = source.replace(anchor, `$1${nl}${imported}`).replace(route, `$1${nl}        {${marker}}${nl}        {import.meta.env.DEV && <Route path="/admin/*" element={<AdminWorkspace language={language} onLanguageChange={setLanguage} />} />}`);
  writeFileSync(path, next, 'utf8');
  console.log('Admin preview route installed (development only). Public routes preserved.');
}
