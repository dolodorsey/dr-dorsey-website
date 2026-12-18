import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const allow=JSON.parse(read('docs/dorsey-personal-photo-allowlist.json'));
const routes=['src/app/page.tsx','src/app/author/dr-dorsey/page.tsx','src/app/press/page.tsx','src/app/dolodorsey/page.tsx','src/app/atlanta-hospitality/page.tsx'];
test('Exactly eleven original photos; each file checksum matches original allowlist',()=>{
 const dir=new URL('public/dorsey/approved-portraits/',root);
 assert.equal(allow.assets.length,11);
 assert.deepEqual(readdirSync(dir).sort(),allow.assets.map(a=>a.file).sort());
 for(const a of allow.assets){const bytes=readFileSync(new URL(a.file,dir));assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);}
});
test('All image references in personal pages are approved; no background films or other visual assets',()=>{
 const all=routes.map(read).join('\n');
 for(const a of allow.assets)assert.ok(all.includes(a.file),a.file);
 for(const route of routes){const content=read(route);assert.doesNotMatch(content,/<video|MotionCover|FilmBackdrop/);for(const match of content.matchAll(/['"]([\w./-]+\.webp)['"]/g)){assert.ok(allow.assets.some(a=>match[1].endsWith(a.file)),match[1]);}}
 assert.match(read(routes[3]),/Prince Williams \/ ATLpics\.net/);
 assert.match(read(routes[3]),/fullCredit/);
 assert.match(read('src/app/personal.module.css'),/fullCredit img\{object-fit:contain/);
});
test('Original business conversion and navigation paths are retained',()=>{
 const content=read(routes[0])+read('src/components/PersonalNavigation.tsx');
 for(const path of ['/companies','/directory','/events','/app?install=1','/network','/links','/forms/speaking','/consult','/forms/sponsor','/forms/book_club','/forms/bulk_orders','/kollective','/access','/forms/media','BOOK_URL']) assert.ok(content.includes(path),path);
});

test('New Atlanta editorial route has only approved photo assets and no unsolicited app image overlay',()=>{
 assert.ok(allow.scope.includes('/atlanta-hospitality'));
 const prompt=read('src/components/AppDownloadPrompt.tsx');
 assert.match(prompt, /\['\/', '\/author\/dr-dorsey', '\/press', '\/dolodorsey', '\/atlanta-hospitality'\]\.includes\(path\)/);
 assert.match(prompt, /!sharedHosts\.has\(window\.location\.hostname\)/);
 assert.ok(read(routes[4]).includes('/dorsey/approved-portraits/IMG_9439.webp'));
});
