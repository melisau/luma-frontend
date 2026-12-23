const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const readMainSource=require('./helpers/main-source.cjs');
const ceremony=()=>{const context={window:{}};vm.runInNewContext(read('js/ceremony-opening.js'),context);return context.window.LumaCeremony};
// Pulls one top-level `function name(){...}` out of a script so it can run on its own.
function extract(source,name){const start=source.indexOf(`function ${name}(`);assert.ok(start>=0,name);let depth=0,i=source.indexOf('{',start);for(;i<source.length;i++){if(source[i]==='{')depth++;else if(source[i]==='}'&&--depth===0)break}return source.slice(start,i+1)}

test('a personal link greets the guest by first name on the envelope',()=>{
 const api=ceremony();
 assert.equal(api.guestGreeting('Ayşe Yılmaz'),'Sevgili Ayşe,');
 assert.equal(api.guestGreeting('  Ömer ','en'),'Dear Ömer,');
 assert.equal(api.guestGreeting(''),'');assert.equal(api.guestGreeting(undefined),'');
});
test('the opening speaks Turkish and English with the same set of texts',()=>{
 const {labels}=ceremony();
 assert.deepEqual(Object.keys(labels.en).sort(),Object.keys(labels.tr).sort());
 for(const lang of ['tr','en'])for(const [key,value] of Object.entries(labels[lang]))assert.ok(value&&!/[<>"]/.test(value),`${lang}.${key}`);
});
test('one tap plays the whole opening; a second tap does not restart it and Escape skips ahead',()=>{
 const src=read('js/ceremony-opening.js');
 assert.match(src,/const advance=\(\{skip=false\}=\{\}\)=>\{if\(finished\|\|\(advancing&&!skip\)\)return;/);
 assert.match(src,/scrollTop:range\(\)/);
 assert.doesNotMatch(src,/range\(\)\*gateProgress/);
 assert.match(src,/s1\.addEventListener\('click',\(\)=>advance\(\),options\)/);
 assert.match(src,/event\.key==='Escape'\)\{event\.preventDefault\(\);advance\(\{skip:true\}\)/);
});
test('the card rises out of the envelope before the hands take the ribbon',()=>{
 const src=read('js/ceremony-opening.js');
 assert.match(src,/\.fromTo\(q\('\.gatefold-card'\),\{y:hidden,scale:small\},\{y:0,scale:1,/);
 const at=text=>{const line=src.split('\n').find(item=>item.includes(text));return Number(line.match(/([\d.]+)\)[;]?$/)[1])};
 assert.ok(at("{y:hidden,scale:small}")<at("{'--away':1}"));
 assert.ok(at("{'--away':1}")<at('.to(bow,{t:1'));
 assert.match(src,/gsap\.set\(layer\.querySelectorAll\('\.ribbon-pull'\),\{autoAlpha:0\}\)/);
});
test('gold dust honours reduced motion, pauses in a hidden tab and stops with the envelope',()=>{
 const src=read('js/ceremony-opening.js');
 assert.match(src,/if\(!reduced\)this\.stopSparkles=this\.sparkles\(/);
 assert.match(src,/addEventListener\('visibilitychange',visibility\)/);
 assert.match(src,/if\(stage===2\)\{this\.stopSparkles\?\.\(\);this\.stopSparkles=null\}/);
 assert.match(src,/this\.stopSparkles\?\.\(\);this\.stopSparkles=null;\n/);
 const css=read('css/ceremony-opening.css');
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.luxury-opening \.s1-glow\{animation:none/);
});
test('a new invitation starts with the sealed envelope; a saved one keeps its own opening',()=>{
 const fn=vm.runInNewContext(`(${extract(readMainSource(),'defaultOpeningStyle')})`);
 assert.equal(fn(null),'envelope');
 assert.equal(fn({presentation:{}}),'envelope');
 assert.equal(fn({name:'Parti',opening_style:'classic'}),'classic');
 assert.equal(fn({name:'Parti'}),'classic');
 assert.equal(fn({presentation:{editor_saved:true},opening_style:'envelope'}),'envelope');
 assert.match(read('app.html'),/<option value="envelope" selected>/);
});
test('keeping the default opening is not counted as an appearance choice',()=>{
 const select={value:'envelope',dataset:{}};
 const sandbox={window:{},document:{getElementById:id=>id==='openingStyle'?select:null}};
 vm.runInNewContext(read('js/invitation-progress.js'),sandbox);
 const progress=sandbox.window.LumaInvitationProgress;
 assert.equal(progress.openingChanged(),false);
 select.value='classic';assert.equal(progress.openingChanged(),true);
 select.dataset.loaded='classic';assert.equal(progress.openingChanged(),false);
 select.value='envelope';assert.equal(progress.openingChanged(),true);
});
test('the envelope shows the picked date, and no date on a draft without one',()=>{
 const make=(value,draft)=>vm.runInNewContext(`(${extract(readMainSource(),'openingDate')})`,{document:{getElementById:()=>({value})},isGuestDraft:()=>draft,eventDate:new Date('2030-01-01T00:00:00Z')});
 assert.equal(make('2027-06-20T19:00',true)().getFullYear(),2027);
 assert.equal(make('',true)(),null);
 assert.equal(make('',false)().getUTCFullYear(),2030);
});
test('the landing page opens sample invitations in the look the visitor picked',()=>{
 const index=read('index.html'),editor=read('js/sample-invitation.js');
 const samples=[...index.matchAll(/href="\/app\.html\?ornek=(\w+)"/g)].map(match=>match[1]);
 assert.ok(samples.length>=3);
 assert.doesNotMatch(index,/gsap|ceremony-opening/);
 const context={window:{}};vm.runInNewContext(read('js/looks.js'),context);
 const known=vm.runInNewContext('('+editor.match(/const SAMPLE_LOOKS = (\{[^}]*\});/)[1]+')');
 for(const sample of samples)assert.ok(context.window.LumaLooks.find(known[sample]),sample);
 assert.ok(known[1],'links shared before keep working');
 const main=readMainSource();
 assert.match(readMainSource.compact(),/if\(isGuestDraft\(\)&&isSampleRequest\(\)\)openSampleInvitation\(\)\}/);
 assert.match(extract(main,'openSampleInvitation'),/previewEditorInvitation\(\)/);
});
test('closing a sample leads back to the home page, and only the button for it leads to the editor',()=>{
 const main=readMainSource(),leave=extract(main,'leaveSampleInvitation'),close=extract(main,'closeInvitation');
 assert.match(close,/if \(sampleOpen\) \{\s+leaveSampleInvitation\(\);\s+return;/);
 const visit=(referrer,depth,steps)=>{
  const went=[],context={URL,document:{referrer},location:{origin:'https://liora.test',replace:url=>went.push(url)},
   history:{length:depth+steps,go:by=>went.push(by)},sampleDepth:depth,invitationAudio:null,setTimeout:()=>1,clearTimeout(){},addEventListener(){}};
  vm.runInNewContext(`(${leave})()`,context);return went[0];
 };
 assert.equal(visit('https://liora.test/',3,0),-1);
 assert.equal(visit('https://liora.test/',3,2),-3,'links inside the invitation are skipped');
 assert.equal(visit('',1,0),'/#invitations','a shared link goes to the home page');
 assert.equal(visit('https://elsewhere.test/',4,0),'/#invitations');
 const app=read('app.html');
 assert.match(app,/id="sampleClose"/);assert.match(app,/id="sampleUse"/);
});
test('every picture of the envelope and the bow is there, and the hands start and end on the ribbon',()=>{
 const {art}=ceremony(),has=name=>assert.ok(fs.existsSync(path.join(__dirname,'..','assets/images/opening/letter',`${name}.webp`)),name);
 for(let i=0;i<art.FLAP;i++){has(art.name('flap',i));if(i>1)has(art.name('lining',i))}
 for(let i=0;i<art.BOW;i++)has(art.name('bow',i));
 has('front');has('band');
 const start=art.ribbonEnd(0),end=art.ribbonEnd(1);
 assert.ok(Math.abs(start.x)<.5&&start.y>.5,'tied: both ends hang below the knot, over the card');
 assert.ok(end.x<-1&&end.y<start.y,'untied: pulled out past the edge of the card');
 assert.deepEqual([...art.tint('#FFFFFF',1.2)],[255,255,255]);
});
test('the seal stays in one piece and rides up on the flap until the flap turns over',()=>{
 const {art}=ceremony();
 assert.doesNotMatch(read('js/ceremony-opening.js'),/seal-half|kır/);
 assert.deepEqual([...art.SEAL[0]],[0,1,1]);
 for(let i=1;i<art.SEAL.length;i++){assert.ok(art.SEAL[i][0]>art.SEAL[i-1][0],'goes up');assert.ok(art.SEAL[i][1]<art.SEAL[i-1][1],'turns away')}
 assert.ok(art.SEAL.length<art.FLAP);
});
