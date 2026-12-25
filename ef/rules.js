'use strict';
const rules = (() => {
  const count=6;
  function shuffle(items){
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  function make(game,hard){
    if(game==='train'){
      const sizes=hard?[3,3,3,4,4,4]:[2,2,2,2,3,3];
      const deck=[];
      for(const n of sizes){
        const group=shuffle([0,1,2,3]).slice(0,n);
        if(group[0]===deck.at(-1)?.[0])group.push(group.shift());
        deck.push(group);
      }
      return deck;
    }
    if(game==='mail'){
      // A conflicting pair straddles the first rule change. The very same
      // envelope must go to the other box, so the rule really matters.
      const first=Math.random()<.5?0:1;
      const types=hard?shuffle([[0,1,1,0,1,0],[0,1,0,1,1,0],[0,1,0,0,1,0]])[0]:[0,0,1,1,0,0];
      const sides=hard?[first,first,1-first]:[first,1-first,1-first];
      const tail=hard?shuffle([0,1,1-first]):shuffle([first,first,1-first]);
      sides.push(...tail);
      return types.map((rule,i)=>{
        const color=sides[i], stamp=(!hard&&i===0)?color:1-color;
        return {rule,color,stamp};
      });
    }
    return Array.from({length:count},(_,i)=>
      Math.round((hard?1550:1200)+Math.random()*(hard?2200:1150)+i*90));
  }
  function valid(game,s){
    if(!s||typeof s.hard!=='boolean'||!Number.isInteger(s.round)||s.round<0||s.round>=count||
        !Array.isArray(s.deck)||s.deck.length!==count)return false;
    return s.deck.every(v=>game==='train'?Array.isArray(v)&&[2,3,4].includes(v.length)&&new Set(v).size===v.length&&v.every(n=>[0,1,2,3].includes(n)):
      game==='mail'?v&&[v.color,v.stamp,v.rule].every(n=>n===0||n===1):
      Number.isInteger(v)&&v>=1000&&v<=5000);
  }
  const answer=card=>card.rule===0?card.color:card.stamp;
  return {make,valid,count,answer};
})();
