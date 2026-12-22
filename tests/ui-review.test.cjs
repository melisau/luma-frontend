const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function monogram(){
 const main=require('./helpers/main-source.cjs')();const start=main.indexOf('function inviteMonogram(');let depth=0,i=main.indexOf('{',start);
 for(;i<main.length;i++){if(main[i]==='{')depth++;if(main[i]==='}'&&--depth===0)break}
 return new Function(`${main.slice(start,i+1)}\nreturn inviteMonogram`)();
}
test('the guest invitation shows the couple, not the product name',()=>{
 const m=monogram();
 assert.equal(m('Ayşe & Mehmet'),'A & M');
 assert.equal(m('irem ve ömer'),'İ & Ö');
 assert.equal(m('Deniz'),'Deniz');
 assert.equal(m(''),'');
 assert.match(require('./helpers/main-source.cjs').compact(),/#invitation \.invite-brand'\)\.forEach\(el=>\(el\.textContent=monogram\|\|'Liora'\)\)/);
});
test('phones get two stat cards and two looks per row, and a 44px step link',()=>{
 const css=read('css/styles.css');
 assert.match(css,/@media\(max-width:700px\)\{\.stats-grid\{grid-template-columns:1fr 1fr/);
 assert.match(read('css/looks.css'),/\.looks-panel \.look-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
 assert.match(read('css/invitation-progress.css'),/\.invitation-progress-step button\{min-height:44px/);
});
test('landing sample invitations use plain, natural copy',()=>{
 const i18n=read('js/landing-i18n.js');
 assert.doesNotMatch(i18n,/Müzik için gel, anılarla kal/);
 assert.match(i18n,/party: \{[^}]*message: 'Bu yaz akşamını birlikte kutlayalım\.'/);
});
test('the text above the envelope has its own colour, picked next to the envelope colour',()=>{
 const p=read('js/presentation.js'),c=read('js/ceremony-opening.js');
 assert.match(p,/data-presentation="opening_text_color"/);
 assert.match(p,/getElementById\('envelope_color'\)\?\.closest\('\.editor-field'\)\?\.after\(openingText\.closest/);
 assert.match(c,/opening_text_color[\s\S]*\.s1-stage"\)\.style\.color=textColor/);
});
test('the first hint follows the chosen opening text colour from the start',()=>{
 assert.match(read('css/ceremony-opening.css'),/\.opening-instruction\{[^}]*color:var\(--opening-text,#E0C998\)/);
});
test('the seal shows one initial per person, also with surnames',()=>{
 const src=read('js/envelope.js');const start=src.indexOf('function sealInitials(');let depth=0,i=src.indexOf('{',start);
 for(;i<src.length;i++){if(src[i]==='{')depth++;if(src[i]==='}'&&--depth===0)break}
 const f=new Function(`${src.slice(start,i+1)}\nreturn sealInitials`)();
 assert.equal(f('Ayşe & Mehmet'),'AM');
 assert.equal(f('Selin Kaya & Emre Yılmaz'),'SE');
 assert.equal(f('irem ve ömer'),'İÖ');
 assert.equal(f('Elif ile Can'),'EC');
 assert.equal(f('Merve & Evren'),'ME');
 assert.equal(f('Melisa Uyar'),'MU');
 assert.equal(f('Deniz'),'D');
 assert.equal(f(''),'');
 assert.match(src,/seal_motif==='monogram'\?sealInitials\(name\)/);
});
