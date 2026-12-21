const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
// Every script the pages load must at least parse; most tests only read slices of the js/app/ scripts.
const dir=path.join(__dirname,'../js');
for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){
 test(`js/${file} parses`,()=>{assert.doesNotThrow(()=>new vm.Script(fs.readFileSync(path.join(dir,file),'utf8'),{filename:file}))});
}
const appDir=path.join(dir,'app');
for(const file of fs.readdirSync(appDir).filter(f=>f.endsWith('.js'))){
 test(`js/app/${file} parses`,()=>{assert.doesNotThrow(()=>new vm.Script(fs.readFileSync(path.join(appDir,file),'utf8'),{filename:file}))});
}
test('app.html loads every js/app/ script once, in file order',()=>{
 const loaded=require('./helpers/main-source.cjs').mainScriptFiles();
 const onDisk=fs.readdirSync(appDir).filter(f=>f.endsWith('.js')).sort().map(f=>`js/app/${f}`);
 assert.deepEqual(loaded,onDisk);
});
