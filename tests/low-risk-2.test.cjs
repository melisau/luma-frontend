const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {wrapIndex}=require('../js/modal-focus.js');
test('Tab wraps inside an open window and Shift+Tab wraps back',()=>{
 assert.equal(wrapIndex(2,3,false),0);   // last -> first
 assert.equal(wrapIndex(0,3,true),2);    // first -> last
 assert.equal(wrapIndex(1,3,false),-1);  // middle: browser moves on
 assert.equal(wrapIndex(-1,3,false),0);  // focus on the window itself -> first control
 assert.equal(wrapIndex(-1,3,true),2);
 assert.equal(wrapIndex(-1,0,false),-1);
 assert.match(read('app.html'),/<script src="\/js\/modal-focus\.js\?v=\d+"><\/script>/);
});
test('Halloween stickers and witch hands are no longer offered, old saves still load',()=>{
 assert.match(read('js/visual-editor.js'),/<details class="visual-preset-library" hidden>/);
 assert.match(read('js/visual-layers.js'),/<div class="sticker-library" hidden>/);
 assert.doesNotMatch(read('js/visual-layers.js'),/<img src="\/assets\/images\/stickers\/halloween/);
 assert.match(read('js/presentation.js'),/<option value="witch" hidden>/);
});
test('phones get a full-screen preview in the sticky editor bar',()=>{
 assert.match(read('app.html'),/class="editor-actions">.*id="editorFullPreview"/);
 assert.match(read('css/styles.css'),/\.editor-fullscreen-preview\{display:none\}@media\(max-width:1050px\)\{\.editor-fullscreen-preview\{display:inline-flex\}\}/);
 assert.match(require('./helpers/main-source.cjs').compact(),/editorFullPreview'\)\?\.addEventListener\('click',\(\)=>\{applyInvitationContent\(invitationContentFromForm\(\)\);openInvitation\(\)\}\)/);
});
