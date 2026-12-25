const {playCard,respond,endTurn}=require('./engine');
function botTurn(state,pid){
 const p=state.players.find(x=>x.id===pid);if(!p||!p.alive)return;
 if(state.phase==='reaction'&&state.pending){
  const q=state.pending;
  if(q.targetId===pid){
   if(q.type==='bang'){const c=p.hand.find(x=>x.type==='missed'||(p.character==='calamity-janet'&&x.type==='bang'));if(c)return respond(state,pid,'missed',c.id);return respond(state,pid,'accept')}
   if(q.type==='save'){const beer=p.hand.find(x=>x.type==='beer');if(beer)return respond(state,pid,'beer',beer.id);if(p.character==='sid-ketchum'&&p.hand.length>=2)return require('./engine').useAbility(state,pid,p.hand.slice(0,2).map(c=>c.id));return respond(state,pid,'accept')}
  }
  if(q.queue&&q.queue[q.index]===pid){if(q.type==='indians'){const c=p.hand.find(x=>x.type==='bang');return c?respond(state,pid,'bang',c.id):respond(state,pid,'pass')}if(q.type==='gatling'){const c=p.hand.find(x=>x.type==='missed');return c?respond(state,pid,'missed',c.id):respond(state,pid,'pass')}if(q.type==='store')return respond(state,pid,'0')}
 }
 if(state.phase!=='play'||state.players[state.currentPlayerIndex]?.id!==pid)return;
 const targets=state.players.filter(x=>x.alive&&x.id!==pid);
 const sheriff=state.players.find(x=>x.role==='sheriff');
 const target=targets.find(x=>x.id===sheriff?.id)||targets[0];
 for(const c of [...p.hand]){
  try{
   if(c.type==='beer'&&p.hp<p.maxHp){playCard(state,pid,c.id);continue}
   if(['volcanic','schofield','remington','revCarabine','winchester','barrel','mustang','scope'].includes(c.type)){playCard(state,pid,c.id);continue}
   if(c.type==='bang'&&target){playCard(state,pid,c.id,target.id);return}
   if(c.type==='stagecoach'||c.type==='wellsFargo'||c.type==='saloon'||c.type==='gatling'||c.type==='indians'){playCard(state,pid,c.id);if(state.phase==='reaction')return}
  }catch{}
 }
 try{endTurn(state,pid, p.hand.slice(p.hp).map(c=>c.id))}catch{}
}
module.exports={botTurn};
