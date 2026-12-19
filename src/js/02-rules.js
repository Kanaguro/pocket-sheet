/* ---------- rules ---------- */
function saveB(a){return mod(abv(a))+(N(S.saves[a])?pb():0)+itemB('sv')+ftSvB(a)}
function skillB(i){var s=SKILLS[i],p=Math.max(N(S.skills[s[0]]),ftSkP(s[0])),b=mod(abv(s[1]))+itemB('ck')+itemSkB(s[0])+itemAbCk(s[1]);
  if(p===2)b+=2*pb();else if(p===1)b+=pb();else if(N(S.jack)||ftSkH(s[0]))b+=Math.floor(pb()/2);return b}
function modHit(){return(S.mods||[]).reduce(function(a,m){return a+(N(m.on)?N(m.hit):0)},0)+itemB('atk')}
function modDmg(){return(S.mods||[]).filter(function(m){return N(m.on)&&m.dmg}).map(function(m){return '+'+m.dmg}).join('')+itemDmgStr()}
function atkB(i){var t=S.attacks[i];return mod(abv(atkAb(t)))+(N(t.pro)?pb():0)+N(t.misc)+modHit()+itemAtkB(t)}
function spMod(){return S.sp.ab?mod(abv(S.sp.ab)):0}
function slotMax(lv){var t=S.sp.type,L=lvl(),e;
  if(t==='manual')return N(S.sp.man[lv-1]);
  if(t==='auto')return autoSlots().slots[lv-1]||0;
  if(t==='full')return FULL[L][lv-1]||0;
  if(t==='half'){e=L<2?0:Math.ceil(L/2);return FULL[e][lv-1]||0}
  if(t==='art'){e=Math.ceil(L/2);return FULL[e][lv-1]||0}
  if(t==='third'){e=L<3?0:Math.ceil(L/3);return FULL[e][lv-1]||0}
  if(t==='pact'){var p=PACT[L];return lv===p[1]?p[0]:0}
  return 0}
function totalW(){var w=S.items.reduce(function(a,t){return a+N(t.q)*N(t.w)+itInnerW(t)},0);
  var c=S.coins;return w+(N(c.cp)+N(c.sp)+N(c.ep)+N(c.gp)+N(c.pp))/50}
function encText(){var w=totalW(),s=abv('str');
  return w>s*15?'Over carrying capacity':w>s*10?'Heavily encumbered (variant rule)':w>s*5?'Encumbered (variant rule)':''}

