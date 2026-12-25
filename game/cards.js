const definitions = {
  bang:{name:'BANG!',border:'brown',faces:['A♠','2♦','3♦','4♦','5♦','6♦','7♦','8♦','9♦','10♦','J♦','Q♦','K♦','A♦','2♣','3♣','4♣','5♣','6♣','7♣','8♣','9♣','Q♥','K♥','A♥']},
  missed:{name:'Vedle!',border:'brown',faces:['10♣','J♣','Q♣','K♣','A♣','2♠','3♠','4♠','5♠','6♠','7♠','8♠']},
  beer:{name:'Pivo',border:'brown',faces:['6♥','7♥','8♥','9♥','10♥','J♥']},
  saloon:{name:'Saloon',border:'brown',faces:['5♥']},
  stagecoach:{name:'Dostavník',border:'brown',faces:['9♠','9♠']},
  wellsFargo:{name:'Wells Fargo',border:'brown',faces:['3♥']},
  generalStore:{name:'Hokynářství',border:'brown',faces:['9♣','Q♠']},
  panic:{name:'Panika!',border:'brown',faces:['J♥','Q♥','A♥','8♦']},
  catBalou:{name:'Cat Balou',border:'brown',faces:['K♥','9♦','10♦','J♦']},
  duel:{name:'Duel',border:'brown',faces:['Q♦','J♠','8♣']},
  gatling:{name:'Kulomet',border:'brown',faces:['10♥']},
  indians:{name:'Indiáni!',border:'brown',faces:['K♦','A♦']},
  barrel:{name:'Barel',border:'blue',faces:['Q♠','K♠']},
  mustang:{name:'Mustang',border:'blue',faces:['8♥','9♥']},
  scope:{name:'Hledí',border:'blue',faces:['A♠']},
  jail:{name:'Vězení',border:'blue',faces:['J♠','10♠','4♥']},
  dynamite:{name:'Dynamit',border:'blue',faces:['2♥']},
  volcanic:{name:'Volcanic',border:'blue',weapon:true,range:1,faces:['10♠','10♣']},
  schofield:{name:'Schofield',border:'blue',weapon:true,range:2,faces:['J♣','Q♣','K♠']},
  remington:{name:'Remington',border:'blue',weapon:true,range:3,faces:['K♣']},
  revCarabine:{name:'Rev. Carabine',border:'blue',weapon:true,range:4,faces:['A♣']},
  winchester:{name:'Winchester',border:'blue',weapon:true,range:5,faces:['8♠']}
};
function buildDeck(random=Math.random){
 const deck=[]; let n=0;
 for(const [type,d] of Object.entries(definitions)) for(const face of d.faces) {
  const m=face.match(/^(10|[2-9JQKA])([♥♦♠♣])$/);
  deck.push({id:`c${++n}`,type,rank:m[1],suit:m[2]});
 }
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck;
}
module.exports={CARD_TYPES:definitions,buildDeck};
