const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');

test('no app text is smaller than 10px',()=>{
 for(const file of fs.readdirSync(path.join(__dirname,'../css'))){
  if(!file.endsWith('.css')||file==='fonts.css'||file==='landing.css')continue; // landing has its own pass (overnight branch)
  for(const m of read('css/'+file).matchAll(/font-size:\s*(\d+)px/g))assert.ok(+m[1]>=10,`${file}: ${m[0]}`);
 }
});
test('form fields are 16px on phones so iOS does not zoom in',()=>{
 assert.match(read('css/styles.css'),/@media\(max-width:767px\)\{input:not\(\[type=checkbox\]\)[^{]*,select,textarea\{font-size:16px!important\}\}/);
});
test('the dashboard has no fixed date or fixed good-morning',()=>{
 const app=read('app.html');
 assert.doesNotMatch(app,/23 TEMMUZ 2026/);assert.doesNotMatch(app,/6 Eylül 2026/);
 assert.doesNotMatch(app,/<h1>Günaydın,/);
 assert.match(app,/id="dashboardToday"/);
});
function helpers(){
 const main=require('./helpers/main-source.cjs').compact();
 const pick=name=>{const start=main.indexOf(`function ${name}(`);let depth=0,i=main.indexOf('{',start);for(;i<main.length;i++){if(main[i]==='{')depth++;if(main[i]==='}'&&--depth===0)break}return main.slice(start,i+1)};
 return new Function(`${pick('greetingFor')}\n${pick('dashboardSummaryFor')}\nreturn {greetingFor,dashboardSummaryFor}`)();
}
test('greeting follows the time of day',()=>{
 const {greetingFor}=helpers();
 assert.deepEqual([6,13,19,23,2].map(greetingFor),['Günaydın','İyi günler','İyi akşamlar','İyi geceler','İyi geceler']);
});
test('summary does not pretend the day has come without a date',()=>{
 const {dashboardSummaryFor}=helpers();const now=new Date(2026,11,6,10);
 assert.match(dashboardSummaryFor(false,0,now),/tarihini/);
 assert.match(dashboardSummaryFor(true,12,now,new Date(2026,11,18)),/12 gün kaldı/);
 assert.match(dashboardSummaryFor(true,0,now,new Date(2026,11,6,20)),/Bugün büyük gün/);
 assert.match(dashboardSummaryFor(true,0,now,new Date(2026,10,1)),/geride kaldı/);
 assert.match(require('./helpers/main-source.cjs').compact(),/if\(!dated\)\{document\.getElementById\('daysRemaining'\)\.textContent='Tarih henüz seçilmedi'/);
});
