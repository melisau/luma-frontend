const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const {tokenExpiry,decide}=require('../js/admin-session.js');
const app=fs.readFileSync(path.join(__dirname,'../app.html'),'utf8');

function jwt(payload){const b=s=>Buffer.from(JSON.stringify(s)).toString('base64url');return `${b({alg:'HS256'})}.${b(payload)}.sig`;}

test('reads exp from a JWT and tolerates junk',()=>{
 assert.equal(tokenExpiry(jwt({sub:'1',exp:1800000000})),1800000000);
 assert.equal(tokenExpiry('not-a-token'),null);
 assert.equal(tokenExpiry(jwt({sub:'1'})),null);
});
test('active owner is renewed quietly, idle owner is warned, then told it ended',()=>{
 assert.equal(decide(25*60,5),'none');
 assert.equal(decide(4*60,60),'renew');
 assert.equal(decide(4*60,20*60),'none');
 assert.equal(decide(90,20*60),'warn');
 assert.equal(decide(0,5),'expired');
 assert.equal(decide(null,5),'none');
});
test('panel loads the session keeper before the app scripts',()=>{
 const i=app.indexOf('/js/admin-session.js'),m=app.indexOf('/js/app/');
 assert.ok(i>0&&i<m);
});
