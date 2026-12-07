/* ---------- modal plumbing ---------- */
function helpHTML(){
  function d(t,b){return '<details><summary>'+t+'</summary><p class="txt">'+b+'</p></details>'}
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Quick guide"><div class="sh-h"><h3>Quick guide</h3><button class="btn" data-act="close">Close</button></div>'
    +'<p class="hint">Everything saves on its own. Tap a heading to fold or unfold a section.</p>'
    +d('Make a character','On the Stats tab tap Build a character (or the name at the top, then New builder). Pick species, class, background and scores, then make your choices, gear and spells. The sheet fills itself in.')
        +d('Fight','Combat tab: use Damage and Heal for HP. Under Attacks, Hit and Damage show your bonuses. Tap an attack name to edit it.')
    +d('Delete things','Press and hold an attack, item, feature or spell for about half a second. A red Delete bar appears. Tap Delete twice to confirm, or Keep to cancel.')
    +d('Rest','Combat tab, Rest: Long rest refills HP and spell slots and gives back half your hit dice. Short rest refills Pact slots; spend hit dice under Hit dice to heal.')
    +d('Spells','Spells tab: tap a spell to read it. Tap Cast to use a slot (you get a warning if none are left). Prep marks a spell as prepared. Browse spells adds more.')
    +d('Gear and armor class','Gear tab: Browse gear to add or buy items. Tap the circle to equip armor and shield, and your AC updates by itself. Tap an item name to change quantity or weight.')
    +d('Level up','Stats tab, Level up. Choose the class that gains the level, then make the picks it asks for (hit points, features, spells). A new class means multiclassing.')
    +d('Several characters and backup','Tap the name at the top. You can switch, duplicate, delete, and Export a character as text to keep safe.')
    +'</div>'}
var SUM=null;
function sumHTML(){
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="'+esc(SUM.title)+'"><div class="sh-h"><h3>'+esc(SUM.title)+'</h3><button class="btn" data-act="close">Done</button></div>';
  if(SUM.sub)h+='<p class="hint">'+esc(SUM.sub)+'</p>';
  SUM.rows.forEach(function(r){h+='<div class="sumrow"><b>'+esc(r[0])+'</b><div>'+r[1].map(function(x){
    var t=typeof x==='string'?{t:x}:x;return '<p class="'+(t.c||'')+'">'+esc(t.t)+(t.d?'<small>'+esc(t.d)+'</small>':'')+'</p>'}).join('')+'</div></div>'});
  return h+'<div class="sh-f"><button class="btn pri" data-act="close">Done</button></div></div>'}
function snap(){var hd=0;if(Object.keys(S.hdp||{}).length){Object.keys(S.hdp).forEach(function(k){hd+=N(S.hdp[k].u)})}else hd=N(S.hd.used);
  return{hp:N(S.hp.cur),tmp:N(S.hp.temp),hd:hd,exh:N(S.exh),used:S.sp.used.slice(),pact:N(S.sp.pact&&S.sp.pact.used),ds:(S.ds&&(N(S.ds.s)+N(S.ds.f)))||0,
    res:(S.res||[]).map(function(r){return{n:r.n,u:N(r.used),m:N(r.max),t:r.t,rec:r.rec}})}}
function restSum(k,a,b){
  var rows=[],lg=k==='long',nm={1:'1st',2:'2nd',3:'3rd'};
  var hp=b.hp-a.hp;
  if(lg)rows.push(['Hit points',[hp>0?{t:'+'+hp+' HP, now '+b.hp+' / '+hpMax(),c:'up'}:{t:'Already at full HP ('+b.hp+' / '+hpMax()+')',c:'no'}].concat(a.tmp?[{t:'Temporary HP lost ('+a.tmp+')'}]:[])]);
  else rows.push(['Hit points',[{t:'No automatic healing. Spend hit dice to heal (now '+b.hp+' / '+hpMax()+').',c:'no'}]]);
  var hdr=a.hd-b.hd;
  if(lg)rows.push(['Hit dice',[hdr>0?{t:'+'+hdr+' hit di'+(hdr===1?'e':'ce')+' back (half your total, minimum 1)',c:'up'}:{t:'None to recover',c:'no'}]]);
  var sl=[];
  for(var i=0;i<9;i++){var rec=N(a.used[i])-N(b.used[i]);if(rec>0)sl.push({t:'+'+rec+' '+(nm[i+1]||(i+1)+'th')+'-level slot'+(rec===1?'':'s'),c:'up'})}
  var pr=a.pact-b.pact;if(pr>0)sl.push({t:'+'+pr+' pact slot'+(pr===1?'':'s'),c:'up'});
  if(sl.length||lg||S.sp.type!=='none')rows.push(['Spell slots',sl.length?sl:[{t:lg?'All slots were already available':(S.sp.type==='pact'||b.pact!==a.pact?'Nothing to restore':'Short rests do not restore spell slots'),c:'no'}]]);
  var rl=[];b.res.forEach(function(r,i){var o=a.res[i];if(o&&o.u>r.u){var g=o.u-r.u;rl.push({t:r.n+(r.t==='counter'||r.m>1?': +'+g+' back':' ready again'),c:'up'})}});
  if(rl.length||(S.res||[]).length)rows.push(['Features',rl.length?rl:[{t:'Nothing to reset',c:'no'}]]);
  if(lg){if(a.exh>b.exh)rows.push(['Exhaustion',[{t:'Level '+a.exh+' → '+b.exh,c:'up'}]]);if(a.ds)rows.push(['Death saves',[{t:'Cleared'}]])}
  SUM={title:lg?'Long rest':'Short rest',sub:lg?'Everything below was just applied to your sheet.':'Short rest applied. Spend hit dice on the Combat tab to heal.',rows:rows}}
function paintModal(){
  if(MOD==='wiz')saveDraft();var m=$('#modal'),sh=m.querySelector('.sheet'),y=sh?sh.scrollTop:0;
  var ae=document.activeElement;if(ae&&ae!==document.body&&m.contains(ae)){try{ae.blur()}catch(e){}}
  var h=MOD==='mgr'?mgrHTML():MOD==='wiz'?wizHTML():MOD==='lvl'?lvlHTML():MOD==='sum'?sumHTML():MOD==='spl'?splHTML():MOD==='spd'?spdHTML():MOD==='help'?helpHTML():MOD==='gear'?gearHTML():MOD==='gd'?gdetHTML():MOD==='ed'?edHTML():MOD==='lay'?layHTML():MOD==='note'?noteHTML():MOD==='fp'?fpHTML():MOD==='cc'?ccHTML():MOD==='dm'?dmHTML():MOD==='src'?srcHTML():MOD==='pic'?picHTML():MOD==='spc'?spcHTML():MOD==='ie'?ieHTML():MOD==='pre'?'':'';
  m.innerHTML=h;m.hidden=!MOD;document.documentElement.classList.toggle('mlock',!!MOD);var s2=m.querySelector('.sheet');if(s2)s2.scrollTop=y;navSync()}
function openMgr(){MOD='mgr';paintModal()}
function closeModal(){MOD=null;paintModal();render()}

