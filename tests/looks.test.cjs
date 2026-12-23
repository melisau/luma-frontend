const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function load(file,name,extra={}){const context={window:{},...extra};vm.runInNewContext(read(file),context);return context.window[name]}
const looks=load('js/looks.js','LumaLooks');
const PALETTE_KEYS=['background','text','heading','hero_text','details_background','memory_background','memory_text','badge_background','badge_text','button_background','button_text','countdown_background','countdown_text'];
const hex=/^#[0-9A-F]{6}$/i;

test('every look sets a full, valid palette, envelope and a known font',()=>{
 const ids=new Set();
 for(const look of looks.LOOKS){
  assert.ok(!ids.has(look.id),look.id);ids.add(look.id);
  assert.ok(look.id.length<=40);
  for(const key of PALETTE_KEYS)assert.match(look.palette[key],hex,`${look.id}.${key}`);
  assert.deepEqual(Object.keys(look.palette).sort(),[...PALETTE_KEYS].sort());
  for(const key of ['envelope_color','paper_color','ribbon_color'])assert.match(look.envelope[key],hex,`${look.id}.${key}`);
  assert.ok(Object.hasOwn(looks.FONTS,look.font),look.id);
  for(const type of look.types)assert.ok(Object.hasOwn(looks.EVENT_TYPES,type),`${look.id}:${type}`);
 }
});
const NEW_TYPES={new_year:2,halloween:2,party:4,concert:2,travel:5,greeting:4};
test('every event type lists only the looks made for it, and enough of them',()=>{
 for(const type of Object.keys(looks.EVENT_TYPES)){
  const listed=looks.forType(type);
  // The party, trip and card kinds have looks drawn for them alone; every look they list belongs there.
  assert.ok(listed.length>=(NEW_TYPES[type]||5),`${type}: ${listed.length}`);
  assert.ok(listed.every(look=>look.fits&&look.types.includes(type)),type);
 }
});
test('birthday and company looks stay out of every other kind of event',()=>{
 for(const type of Object.keys(looks.EVENT_TYPES)){
  for(const look of looks.forType(type))assert.ok(!look.opening||looks.suits(look.opening,type),`${type}:${look.id}`);
  assert.equal(looks.forType(type).some(look=>look.id==='kurumsal'),type==='corporate',type);
 }
 assert.ok(looks.suits('arch_doors','birthday')&&looks.suits('envelope','corporate'));
 assert.ok(!looks.suits('event_badge','birthday')&&!looks.suits('race_track','corporate'));
});
test('company events and birthdays see pictures without a couple on them',()=>{
 const folder=path.join(__dirname,'../assets/images/looks');
 for(const type of Object.keys(looks.EVENT_TYPES))for(const look of looks.forType(type)){
  const picture=looks.pictureOf(look,type);
  assert.ok(fs.existsSync(path.join(folder,`${picture}.webp`)),picture);
  if(look.types.length>1&&!look.solo)assert.equal(picture,['corporate','birthday'].includes(type)?`${look.id}-${type}`:look.id);
 }
});
test('looks made for one kind of event come first, and each kind of trip has its own',()=>{
 for(const [type,least] of Object.entries(NEW_TYPES)){
  const own=looks.forType(type).slice(0,least);
  assert.ok(own.every(look=>look.solo),`${type}: ${own.map(look=>look.id)}`);
 }
 assert.deepEqual([...looks.LOOKS.filter(look=>look.opening==='travel').map(look=>look.trip)].sort(),['bus','history','seaside','ship','winter']);
 for(const look of looks.LOOKS)assert.equal(Boolean(look.trip),look.opening==='travel',look.id);
});
test('every kind of event with its own default cover has that picture and says what it shows',()=>{
 const window={fetch(){}};
 vm.runInNewContext(read('js/config.js'),{window,location:{port:'',pathname:'/',search:''},document:{},URLSearchParams});
 const config=window.LumaConfig;
 for(const name of Object.keys(config.coverAlts))assert.ok(fs.existsSync(path.join(__dirname,`../assets/images/covers/${name}.webp`)),name);
 assert.ok(Object.keys(config.coverAlts).length>=9);
});
test('a look chosen earlier stays visible, last, after the event type changes',()=>{
 const listed=looks.forType('corporate','yaris-kirmizi');
 assert.equal(listed.at(-1).id,'yaris-kirmizi');assert.equal(listed.at(-1).fits,false);
 assert.equal(listed.filter(look=>!look.fits).length,1);
 assert.deepEqual(looks.forType('corporate','kart-kobalt').map(look=>look.id),looks.forType('corporate').map(look=>look.id));
});
test('event types and fonts match what the server accepts',t=>{
 // Only when the backend checkout sits next to this one (local work); CI checks out one repo.
 const file=path.join(__dirname,'../../luma-backend/app/schemas/invitation.py');
 if(!fs.existsSync(file))return t.skip('backend checkout not found');
 const schema=fs.readFileSync(file,'utf8');
 // The Literal may span several lines once the backend is formatted.
 const literal=name=>{const match=schema.match(new RegExp(`^${name} = Literal\\[([^\\]]*)\\]`,'m'));assert.ok(match,name);return [...match[1].matchAll(/"([^"]+)"/g)].map(m=>m[1])};
 assert.deepEqual(Object.keys(looks.EVENT_TYPES).sort(),literal('EventType').sort());
 assert.deepEqual(Object.keys(looks.FONTS).sort(),literal('FontPair').sort());
});
test('ready-made wording exists for every event type',()=>{
 const wording=load('js/wording.js','LumaWording');
 for(const type of Object.keys(looks.EVENT_TYPES)){
  const entries=wording.forType(type);
  assert.ok(entries.length>=2,type);
  for(const entry of entries){assert.ok(entry.tagline&&entry.title&&entry.story,type);assert.ok(entry.title.length<=120)}
 }
 assert.equal(wording.forType('unknown'),wording.TEXTS.other);
});
test('wording asks before replacing what the owner wrote',()=>{
 const inputs={contentTagline:{value:'Benim sloganım',dispatchEvent(){}},contentStoryTitle:{value:'',dispatchEvent(){}},contentStoryText:{value:'',dispatchEvent(){}}};
 const wording=load('js/wording.js','LumaWording',{document:{getElementById:id=>inputs[id]},Event:class{constructor(t){this.type=t}}});
 const entry={tagline:'A',title:'B',story:'C'};
 assert.equal(wording.fill(entry,{confirmFn:()=>false}),false);
 assert.equal(inputs.contentTagline.value,'Benim sloganım');
 assert.equal(wording.fill(entry,{confirmFn:()=>true}),true);
 assert.deepEqual([inputs.contentTagline.value,inputs.contentStoryTitle.value,inputs.contentStoryText.value],['A','B','C']);
});
test('fonts, looks and colour scheme are wired into the pages',()=>{
 const app=read('app.html'),css=read('css/looks.css'),fonts=read('css/fonts.css');
 for(const family of ['Playfair Display','Great Vibes'])assert.match(fonts,new RegExp(`font-family:'${family}'`));
 assert.match(css,/\.invitation\[data-font=modern\]/);assert.match(css,/\.invitation\[data-font=script\]/);
 assert.ok(app.indexOf('/js/looks.js')<app.indexOf('/js/app/')&&app.indexOf('/js/wording.js')<app.indexOf('/js/app/'));
 assert.match(app,/name="color-scheme" content="light only"/);
 assert.match(require('./helpers/main-source.cjs')(),/LumaLooks\.init\(\);\r?\nLumaWording\.init\(\);/);
});
