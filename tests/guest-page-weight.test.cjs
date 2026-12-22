const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');

function gallery(fetchImpl){
 const context={window:{location:{origin:'http://localhost'}},URL,fetch:fetchImpl,Date,Map,Promise,
  LumaConfig:{apiBase:'',photosUrl:t=>`/api/events/${t}/photos`,adminPhotosUrl:t=>`/api/admin/events/${t}/photos`,adminAuthHeaders:()=>({})}};
 vm.runInNewContext(read('js/gallery.js'),context);
 return context.window.LumaGallery;
}
const ok=()=>({ok:true,status:200,json:async()=>[]});

test('opening the invitation asks for the photo list once',async()=>{
 let calls=0;const g=gallery(async()=>{calls++;return ok()});
 await Promise.all([g.fetchPhotos('ev'),g.fetchPhotos('ev')]);await g.fetchPhotos('ev');
 assert.equal(calls,1);
 g.forgetPhotos();await g.fetchPhotos('ev');
 assert.equal(calls,2);
});
test('the owner always gets a fresh list and failures are not kept',async()=>{
 let calls=0;const g=gallery(async()=>{calls++;return ok()});
 await g.fetchPhotos('ev',{admin:true});await g.fetchPhotos('ev',{admin:true});
 assert.equal(calls,2);
 let fail=true;const h=gallery(async()=>fail?{ok:false,status:500}:ok());
 await assert.rejects(h.fetchPhotos('ev'));fail=false;
 await new Promise(r=>setTimeout(r,0));
 assert.deepEqual([...await h.fetchPhotos('ev')],[]);
});
test('the list is refreshed after uploads and owner changes',()=>{
 assert.match(read('js/upload.js'),/forgetPhotos\?\.\(\);\r?\n\s*await onComplete/);
 const main=require('./helpers/main-source.cjs').compact();
 assert.match(main,/onGalleryPhotoDeleted=async\(\)=>\{LumaGallery\.forgetPhotos\(\)/);
 assert.match(main,/onGalleryPhotoUpdated=async\(\)=>\{LumaGallery\.forgetPhotos\(\)/);
});
test('sticker previews are not downloaded until the list is opened',()=>{
 const editor=read('js/visual-editor.js');
 assert.doesNotMatch(editor,/<img src="\/assets\/images\/stickers/);
 assert.match(editor,/data-src="\/assets\/images\/stickers/);
 assert.match(editor,/addEventListener\('toggle'/);
});
test('editor preset images are not downloaded on guest invitation links',()=>{
 const app=read('app.html');
 assert.doesNotMatch(app,/<img src="\/assets\/images\/memory-presets/);
 assert.equal((app.match(/data-src="\/assets\/images\/memory-presets\//g)||[]).length,4);
 assert.match(require('./helpers/main-source.cjs').compact(),/if\(!LumaConfig\.publicEventToken\(\)\)document\.querySelectorAll\('\.memory-preset-grid img\[data-src\]'\)/);
});
