const test=require('node:test');const assert=require('node:assert/strict');
const {buildDeck}=require('./cards');const {CHARACTERS}=require('./characters');const {createGame,viewFor,dist}=require('./engine');
test('balíček obsahuje přesně 80 karet',()=>assert.equal(buildDeck().length,80));
test('základní hra má 16 postav',()=>assert.equal(CHARACTERS.length,16));
for(const n of [4,5,6,7])test(`hra pro ${n} hráčů`,()=>{const s=createGame(Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i})));assert.equal(s.players.length,n);assert.equal(s.players.filter(p=>p.role==='sheriff').length,1);assert.equal(s.players.reduce((x,p)=>x+p.hand.length,0),s.players.reduce((x,p)=>x+p.maxHp-(p.role==='sheriff'?1:0),0));});
test('pohled hráče skrývá cizí role a karty',()=>{const s=createGame(['a','b','c','d'].map((id)=>({id,name:id})));const v=viewFor(s,'a');assert.ok(v.players.every(p=>p.role===null||p.id==='a'||p.role==='sheriff'));assert.ok(v.players.every(p=>!('hand' in p)));});

const {playCard,respond,endTurn}=require('./engine');
function fixture(){const s=createGame([{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'},{id:'d',name:'D'}]);s.players.forEach(p=>{p.hand=[];p.inPlay=[]});const sheriff=s.players.find(p=>p.role==='sheriff');s.currentPlayerIndex=s.players.indexOf(sheriff);return s}
test('distance skips eliminated players',()=>{const s=fixture();const ps=s.players;assert.equal(dist(s,ps[0].id,ps[2].id),2);ps[1].alive=false;assert.equal(dist(s,ps[0].id,ps[2].id),1)});
test('Mustang and Scope distance modifiers stack',()=>{const s=fixture(),a=s.players[0],b=s.players[1];b.inPlay.push({id:'m',type:'mustang'});a.inPlay.push({id:'sc',type:'scope'});assert.equal(dist(s,a.id,b.id),1)});
test('Bang starts a reaction and can be dodged',()=>{const s=fixture(),a=s.players[s.currentPlayerIndex],b=s.players.find(x=>x.id!==a.id);a.hand=[{id:'bang1',type:'bang'}];b.hand=[{id:'miss1',type:'missed'}];playCard(s,a.id,'bang1',b.id);assert.equal(s.pending.type,'bang');respond(s,b.id,'missed','miss1');assert.equal(b.hp,b.maxHp);assert.equal(s.phase,'play')});
test('Volcanic allows repeated Bang cards',()=>{const s=fixture(),a=s.players[s.currentPlayerIndex],b=s.players[(s.currentPlayerIndex+1)%s.players.length];a.inPlay=[{id:'v',type:'volcanic'}];a.hand=[{id:'b1',type:'bang'},{id:'b2',type:'bang'}];playCard(s,a.id,'b1',b.id);respond(s,b.id,'accept');assert.equal(s.phase,'play');assert.doesNotThrow(()=>playCard(s,a.id,'b2',b.id))});
test('playing Beer heals only outside two-player endgame',()=>{const s=fixture(),a=s.players[s.currentPlayerIndex];a.hp=a.maxHp-1;a.hand=[{id:'beer1',type:'beer'}];playCard(s,a.id,'beer1');assert.equal(a.hp,a.maxHp)});
test('role information is hidden from other players',()=>{const s=fixture(),p=s.players[0],v=viewFor(s,p.id);for(const x of v.players){if(x.id!==p.id&&x.role!=='sheriff')assert.equal(x.role,null)}});
