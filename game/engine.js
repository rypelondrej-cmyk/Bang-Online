const {buildDeck,CARD_TYPES}=require('./cards');
const {CHARACTERS}=require('./characters');
const ROLE_COUNTS={4:['sheriff','renegade','outlaw','outlaw'],5:['sheriff','renegade','outlaw','outlaw','deputy'],6:['sheriff','renegade','outlaw','outlaw','outlaw','deputy'],7:['sheriff','renegade','outlaw','outlaw','outlaw','deputy','deputy']};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const alive=s=>s.players.filter(p=>p.alive);
const get=(s,id)=>s.players.find(p=>p.id===id);
const has=(p,t)=>p.inPlay.some(c=>c.type===t);
function draw(s,n=1){const out=[];while(n--){if(!s.deck.length){if(!s.discard.length)break;s.deck=shuffle(s.discard);s.discard=[];}const c=s.deck.pop();if(c)out.push(c)}return out}
function dist(s,a,b){const ps=alive(s),i=ps.findIndex(p=>p.id===a),j=ps.findIndex(p=>p.id===b);if(i<0||j<0)return 99;let d=Math.min(Math.abs(i-j),ps.length-Math.abs(i-j));const x=ps[i],y=ps[j];if(has(y,'mustang')||y.character==='paul-regret')d++;if(has(x,'scope')||x.character==='rose-doolan')d--;return Math.max(1,d)}
function range(p){const w=p.inPlay.find(c=>CARD_TYPES[c.type].weapon);return w?CARD_TYPES[w.type].range:1}
function log(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,80)}
function createGame(names){
 if(names.length<4||names.length>7)throw Error('Hra vyžaduje 4 až 7 hráčů.');
 const roles=shuffle(ROLE_COUNTS[names.length]), chars=shuffle(CHARACTERS);
 const players=names.map((x,i)=>{const ch=chars[i],role=roles[i],hp=ch.hp+(role==='sheriff'?1:0);return{id:x.id||`p${i+1}`,name:x.name||`Hráč ${i+1}`,isBot:!!x.isBot,role,character:ch.id,maxHp:hp,hp,hand:[],inPlay:[],alive:true,connected:true}});
 const s={phase:'play',players,deck:buildDeck(),discard:[],currentPlayerIndex:roles.indexOf('sheriff'),bangPlayedThisTurn:false,pending:null,log:[],winner:null,turn:0};
 for(const p of players)p.hand=draw(s,p.maxHp-(p.role==='sheriff'?1:0));
 log(s,'Hra začala. Začíná Šerif.');
 return s;
}
function character(p){return CHARACTERS.find(c=>c.id===p.character)}
function removeHand(p,id){const i=p.hand.findIndex(c=>c.id===id);if(i<0)throw Error('Karta není v ruce.');return p.hand.splice(i,1)[0]}
function eliminate(s,p,killerId){
 if(!p.alive)return;p.alive=false;const killer=get(s,killerId);
 const sams=s.players.filter(x=>x.alive&&x.character==='vulture-sam');
 if(sams.length){sams[0].hand.push(...p.hand,...p.inPlay);log(s,`${sams[0].name} získává karty vyřazeného hráče.`)}
 else s.discard.push(...p.hand,...p.inPlay);
 p.hand=[];p.inPlay=[];log(s,`${p.name} byl vyřazen (role: ${p.role}).`);
 if(killer&&p.role==='outlaw'){killer.hand.push(...draw(s,3));log(s,`${killer.name} získává 3 karty za Banditu.`)}
 if(killer&&killer.role==='sheriff'&&p.role==='deputy'){s.discard.push(...killer.hand,...killer.inPlay);killer.hand=[];killer.inPlay=[];log(s,'Šerif za vyřazení Pomocníka odhodil všechny karty.')}
 checkWinner(s);
}
function checkWinner(s){
 const sh=s.players.find(p=>p.role==='sheriff'), live=alive(s);
 if(sh&&!sh.alive){const ren=live.find(p=>p.role==='renegade');s.winner=ren&&live.length===1?'renegade':'outlaw';}
 else if(sh&&sh.alive&&!s.players.some(p=>p.alive&&(p.role==='outlaw'||p.role==='renegade')))s.winner='sheriff';
 if(s.winner){s.phase='gameOver';log(s,`Konec hry. Vítězí ${s.winner==='sheriff'?'Šerif a Pomocníci':s.winner==='outlaw'?'Bandité':'Odpadlík'}.`)}
}
function damage(s,targetId,n=1,sourceId=null){
 const p=get(s,targetId);if(!p||!p.alive)return;
 for(let k=0;k<n&&p.alive;k++){
  if(p.hp>1){p.hp--;if(p.character==='bart-cassidy')p.hand.push(...draw(s,1));}
  else {s.pending={type:'save',targetId,sourceId,remaining:n-k,needed:1};s.phase='reaction';log(s,`${p.name} je na posledním životě. Může použít Pivo nebo schopnost Sida Ketchuma.`);return;}
 }
}
function nextTurn(s){if(s.winner)return;const ps=s.players;let i=s.currentPlayerIndex;for(let k=0;k<ps.length;k++){i=(i+1)%ps.length;if(ps[i].alive)break;}s.currentPlayerIndex=i;s.bangPlayedThisTurn=false;s.turn++;startTurn(s)}
function startTurn(s){
 const p=s.players[s.currentPlayerIndex];if(!p||!p.alive)return;
 if(has(p,'dynamite')){const c=draw(s,1)[0];if(c){s.discard.push(c);const boom=c.suit==='♠'&&['2','3','4','5','6','7','8','9'].includes(c.rank);if(boom){p.inPlay=p.inPlay.filter(x=>x.type!=='dynamite');s.discard.push(...p.inPlay.filter(x=>x.type==='dynamite'));log(s,'Dynamit explodoval!');damage(s,p.id,3,null);if(s.phase==='reaction')return;}else{const next=alive(s).find(x=>x.id!==p.id&&!has(x,'dynamite'));if(next){p.inPlay=p.inPlay.filter(x=>x.type!=='dynamite');next.inPlay.push({id:`dyn-${s.turn}`,type:'dynamite'});log(s,`Dynamit putuje k hráči ${next.name}.`)}else p.inPlay=p.inPlay.filter(x=>x.type!=='dynamite')}}}
 if(has(p,'jail')){const c=draw(s,1)[0];if(c)s.discard.push(c);p.inPlay=p.inPlay.filter(x=>x.type!=='jail');if(!c||c.suit!=='♥'){log(s,`${p.name} zůstává ve vězení a vynechává tah.`);nextTurn(s);return;}log(s,`${p.name} uniká z vězení.`)}
 let cards=[];
 if(p.character==='kit-carlson'){const three=draw(s,3);cards=three.slice(0,2);s.deck.unshift(...three.slice(2));}
 else if(p.character==='jesse-jones'){cards=draw(s,2)}
 else if(p.character==='pedro-ramirez'){cards=draw(s,2)}
 else {cards=draw(s,2);if(p.character==='black-jack'&&cards[1]&&['♥','♦'].includes(cards[1].suit))cards.push(...draw(s,1))}
 p.hand.push(...cards);log(s,`${p.name} si dobral karty.`);
}
function canPlay(s,p,c,target){
 const t=c.type,others=alive(s).filter(x=>x.id!==p.id);
 if(t==='bang')return !!target&&others.some(x=>x.id===target)&&dist(s,p.id,target)<=range(p)&&(!s.bangPlayedThisTurn||p.character==='willy-the-kid'||has(p,'volcanic'));
 if(t==='panic')return !!target&&dist(s,p.id,target)===1&&(get(s,target).hand.length+get(s,target).inPlay.length>0);
 if(t==='catBalou')return !!target&&get(s,target).alive&&(get(s,target).hand.length+get(s,target).inPlay.length>0);
 if(t==='duel')return !!target&&others.some(x=>x.id===target);
 if(t==='jail')return !!target&&get(s,target).alive&&get(s,target).role!=='sheriff'&&!has(get(s,target),'jail');
 if(CARD_TYPES[t].weapon)return !p.inPlay.some(x=>CARD_TYPES[x.type]?.weapon)&&!has(p,t);
 if(CARD_TYPES[t].border==='blue')return !has(p,t);
 return true;
}
function playCard(s,pid,cid,targetId,selectedId){
 const p=get(s,pid);if(!p||!p.alive||s.phase!=='play'||s.players[s.currentPlayerIndex].id!==pid)throw Error('Teď nemůžeš hrát.');
 const c=p.hand.find(x=>x.id===cid);if(!c)throw Error('Kartu nemáš v ruce.');
 if(!canPlay(s,p,c,targetId))throw Error('Tuto kartu teď nelze zahrát.');
 removeHand(p,cid);
 if(c.type==='bang'){s.discard.push(c);s.bangPlayedThisTurn=true;s.pending={type:'bang',sourceId:pid,targetId,needed:p.character==='slab-the-killer'?2:1,used:0};s.phase='reaction';log(s,`${p.name} zahrál BANG! na ${get(s,targetId).name}.`)}
 else if(c.type==='beer'){if(alive(s).length>2)p.hp=Math.min(p.maxHp,p.hp+1);s.discard.push(c)}
 else if(c.type==='saloon'){for(const x of alive(s))x.hp=Math.min(x.maxHp,x.hp+1);s.discard.push(c)}
 else if(c.type==='stagecoach'||c.type==='wellsFargo'){p.hand.push(...draw(s,c.type==='stagecoach'?2:3));s.discard.push(c)}
 else if(c.type==='panic'||c.type==='catBalou'){const t=get(s,targetId);let stolen;if(selectedId){const i=t.inPlay.findIndex(x=>x.id===selectedId);if(i>=0)stolen=t.inPlay.splice(i,1)[0]}else if(t.hand.length){const i=Math.floor(Math.random()*t.hand.length);stolen=t.hand.splice(i,1)[0]}if(stolen){if(c.type==='panic')p.hand.push(stolen);else s.discard.push(stolen)}s.discard.push(c)}
 else if(c.type==='duel'){s.discard.push(c);s.pending={type:'duel',sourceId:pid,targetId,turnId:targetId};s.phase='reaction'}
 else if(c.type==='gatling'||c.type==='indians'){s.discard.push(c);const q=alive(s).filter(x=>x.id!==pid);s.pending={type:c.type,sourceId:pid,queue:q.map(x=>x.id),index:0};s.phase='reaction'}
 else if(c.type==='generalStore'){s.discard.push(c);const q=draw(s,alive(s).length);s.pending={type:'store',sourceId:pid,queue:alive(s).map(x=>x.id),cards:q};s.phase='reaction'}
 else if(CARD_TYPES[c.type].border==='blue'){if(CARD_TYPES[c.type].weapon){p.inPlay=p.inPlay.filter(x=>!CARD_TYPES[x.type]?.weapon).concat(c)}else p.inPlay.push(c)}
 else s.discard.push(c);
 if(p.character==='suzy-lafayette'&&!p.hand.length&&s.phase!=='reaction')p.hand.push(...draw(s,1));
 return s;
}
function respond(s,pid,action,cid){
 const p=get(s,pid),q=s.pending;if(!q||s.phase!=='reaction'||!p||!p.alive)throw Error('Není aktivní reakce.');
 if(q.type==='bang'&&q.targetId===pid){
  if(action==='missed'){const c=removeHand(p,cid);if(c.type!=='missed'&&!(p.character==='calamity-janet'&&c.type==='bang'))throw Error('Potřebuješ Vedle!.');s.discard.push(c);q.used++;q.needed--;if(q.needed<=0){s.pending=null;s.phase='play';log(s,`${p.name} se ubránil.`)}return}
  if(action==='draw'&&has(p,'barrel')){const c=draw(s,1)[0];if(c)s.discard.push(c);if(c&&c.suit==='♥'){q.needed--;if(q.needed<=0){s.pending=null;s.phase='play'}log(s,`${p.name} se ubránil Barelem.`);return}}
  if(action==='accept'){damage(s,pid,1,q.sourceId);if(s.pending===q){s.pending=null;s.phase='play'}return}
 }
 if(q.type==='save'&&q.targetId===pid){
  if(action==='beer'){const c=removeHand(p,cid);if(c.type!=='beer')throw Error('Potřebuješ Pivo.');s.discard.push(c);p.hp=Math.min(p.maxHp,p.hp+1);q.remaining--;if(p.hp>0){if(q.remaining>0)damage(s,pid,q.remaining,q.sourceId);else{s.pending=null;s.phase='play'}}return}
  if(action==='sid'&&p.character==='sid-ketchum'&&p.hand.length>=2){s.discard.push(...p.hand.splice(0,2));p.hp=Math.min(p.maxHp,p.hp+1);if(p.hp>0){s.pending=null;s.phase='play'}return}
  if(action==='accept'){eliminate(s,p,q.sourceId);s.pending=null;s.phase=s.winner?'gameOver':'play';return}
 }
 if(q.type==='duel'&&(pid===q.turnId)){if(action==='bang'){const c=removeHand(p,cid);if(c.type!=='bang'&&!(p.character==='calamity-janet'&&c.type==='missed'))throw Error('Potřebuješ BANG!.');s.discard.push(c);q.turnId=q.turnId===q.sourceId?q.targetId:q.sourceId;return;}if(action==='pass'){damage(s,pid,1,q.sourceId);s.pending=null;s.phase='play';return}}
 if(q.type==='indians'&&q.queue[q.index]===pid){if(action==='bang'){const c=removeHand(p,cid);if(c.type!=='bang'&&!(p.character==='calamity-janet'&&c.type==='missed'))throw Error('Potřebuješ BANG!.');s.discard.push(c)}else damage(s,pid,1,q.sourceId);q.index++;if(q.index>=q.queue.length){s.pending=null;s.phase='play'}return}
 if(q.type==='gatling'&&q.queue[q.index]===pid){if(action==='missed'){const c=removeHand(p,cid);if(c.type!=='missed'&&!(p.character==='calamity-janet'&&c.type==='bang'))throw Error('Potřebuješ Vedle!.');s.discard.push(c)}else damage(s,pid,1,q.sourceId);q.index++;if(q.index>=q.queue.length){s.pending=null;s.phase='play'}return}
 if(q.type==='store'&&q.queue[q.index]===pid){const i=Number(action);if(!Number.isInteger(i)||!q.cards[i])throw Error('Vyber kartu z nabídky.');p.hand.push(q.cards.splice(i,1)[0]);q.index++;if(q.index>=q.queue.length){s.discard.push(...q.cards);s.pending=null;s.phase='play'}return}
 throw Error('Tato reakce není pro tebe dostupná.');
}
function endTurn(s,pid,discardIds=[]){
 const p=get(s,pid);if(!p||s.phase!=='play'||s.players[s.currentPlayerIndex].id!==pid)throw Error('Není tvůj tah.');
 const excess=p.hand.length-p.hp;if(excess>0){if(discardIds.length!==excess)throw Error(`Odhodit musíš přesně ${excess} karet.`);for(const id of discardIds)s.discard.push(removeHand(p,id))}
 else if(discardIds.length)throw Error('Nemusíš odhazovat.');
 nextTurn(s);return s;
}
function useAbility(s,pid,ids=[]){const p=get(s,pid);if(!p||!p.alive)throw Error('Hráč není aktivní.');if(p.character==='sid-ketchum'&&ids.length===2&&p.hp<p.maxHp){for(const id of ids)s.discard.push(removeHand(p,id));p.hp++;return s;}throw Error('Schopnost teď nelze použít.')}
function viewFor(s,pid){const me=get(s,pid);return{phase:s.phase,me:me?{...me,hand:[...me.hand]}:null,players:s.players.map(p=>({id:p.id,name:p.name,isBot:p.isBot,role:p.id===pid||p.role==='sheriff'||!p.alive?p.role:null,character:p.character,hp:p.hp,maxHp:p.maxHp,handCount:p.hand.length,inPlay:p.inPlay.map(c=>({...c})),alive:p.alive,connected:p.connected})),deckCount:s.deck.length,discardTop:s.discard.at(-1)||null,pending:s.pending?{...s.pending}:null,log:[...s.log],winner:s.winner,currentPlayerId:s.players[s.currentPlayerIndex]?.id,bangPlayedThisTurn:s.bangPlayedThisTurn};}
module.exports={createGame,viewFor,playCard,respond,endTurn,useAbility,dist,range,draw};
