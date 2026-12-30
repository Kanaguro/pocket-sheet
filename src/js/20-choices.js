/* ---------- feature choices, languages, spell picks ---------- */
function proficientMap(o){
  var m={};SKILLS.forEach(function(s){m[s[0]]=0});
  if(o==='w'){var bg=wBg();W.sk.concat(bg?bg.sk||[]:[],W.spk,W.ksk?[W.ksk]:[]).forEach(function(s){m[s]=Math.max(m[s],1)})}
  else{SKILLS.forEach(function(s){m[s[0]]=N(S.skills[s[0]])});U.mk.forEach(function(s){m[s]=Math.max(m[s],1)})}
  return m}
function classChoices(ed,cd,L,subId,o){
  var D=srd(ed),out=[],row=cd.lv[L]||{},ids=(row.f||[]).slice(),sb=subId?cd.subs.filter(function(x){return x.id===subId})[0]:null;
  if(sb&&sb.lv[L])ids=ids.concat(sb.lv[L]);
  var invId=Object.keys(D.CH).filter(function(k){return D.CH[k].k==='inv'})[0];
  if(invId&&cd.id==='warlock'&&ids.indexOf(invId)<0&&(D.IK[L]||0)>(D.IK[L-1]||0)){
    var gained=false;for(var q=1;q<L;q++){if(((cd.lv[q]||{}).f||[]).indexOf(invId)>=0)gained=true}
    if(gained)ids.push(invId)}
  var haveN=o==='u'?S.feats.map(function(f){return String(f.n).toLowerCase()}):[];
  function fresh(op){var n=op.n.toLowerCase(),lm=op.n.match(/\(Level (\d+)\)\s*$/);if(lm&&+lm[1]>L)return false;return haveN.indexOf(n)<0&&haveN.indexOf('eldritch invocation: '+n)<0}
  ids.forEach(function(fid){
    var ch=D.CH[fid];if(!ch)return;
    var f=D.F[fid]||[fid,''],key=cd.id+':'+L+':'+fid,t=f[0]+' · '+cd.name+' '+L;
    var c={key:key,title:t,k:ch.k,n:ch.n||1,info:f[1],from:ch.from,meta:ch};
    if(ch.k==='opt'){c.opts=ch.o.map(function(id){var x=D.F[id]||[id,''];return{id:id,n:x[0],d:x[1]}}).filter(fresh)}
    else if(ch.k==='inv'){
      var n=(D.IK[L]||0)-(D.IK[L-1]||0);if(n<=0)return;c.n=n;
      c.opts=ch.o.filter(function(id){var x=D.F[id];return!x||!(x[3]>L)}).map(function(id){var x=D.F[id]||[id,''];return{id:id,n:x[0].replace(/^Eldritch Invocation: /,''),d:x[1],pre:x[2]||''}}).filter(fresh)}
    else if(ch.k==='fs'){c.k='opt';c.opts=Object.keys(D.FT).filter(function(id){return D.FT[id].t==='fighting-style'}).map(function(id){return{id:'ft:'+id,n:'Fighting Style: '+D.FT[id].n,d:D.FT[id].d}})}
    else if(ch.k==='wm'){c.k='opt';c.opts=Object.keys(D.E).filter(function(id){var e=D.E[id];return e.k==='w'&&e.ms&&!/^shop-/.test(id)&&!e.shop&&(cd.id!=='barbarian'||e.rg==='Melee')}).map(function(id){var e=D.E[id];return{id:id,n:e.n+' ('+e.ms+')',d:e.wc+' '+e.rg.toLowerCase()+', '+e.d+' '+String(e.dt).toLowerCase()}}).sort(function(a,b){return a.n.localeCompare(b.n)})}
    else if(ch.k==='skl'||ch.k==='skx'){c.from=ch.from||(cd.skills?cd.skills.from:null)}
    else if(ch.k==='lang'){c.pool=ch.pool||'std'}
    out.push(c);
    if(ch.lang)out.push({key:key+':lang',title:t+' (languages)',k:'lang',n:ch.lang,info:'',pool:'all'})});
  if(ed==='2024'&&cd.id==='sorcerer'&&(L===10||L===17)){var mm=D.CH['sorcerer-metamagic'];
    out.push({key:cd.id+':'+L+':mmx',title:'Metamagic · Sorcerer '+L,k:'opt',n:2,info:'You gain two more Metamagic options.',opts:mm.o.map(function(id){var x=D.F[id];return{id:id,n:x[0],d:x[1]}})})}
  return out}
function chPool(ch,known,taken){
  if(ch.k==='exp'){return(ch.from||SKILLS.map(function(s){return s[0]})).filter(function(s){return known[s]>=1&&known[s]<2&&taken.indexOf(s)<0})}
  if(ch.k==='skl'){return(ch.from||[]).filter(function(s){return!known[s]&&taken.indexOf(s)<0})}
  if(ch.k==='skx'){return(ch.from||[]).filter(function(s){return!(known[s]>=2)&&taken.indexOf(s)<0})}
  return null}
function chNeed(ch,known,taken,langs,ed){
  if(ch.k==='exp'||ch.k==='skl'||ch.k==='skx')return Math.min(ch.n,chPool(ch,known,taken).length);
  if(ch.k==='lang')return Math.min(ch.n,langPool(ed,langs,ch.pool).length);
  return Math.min(ch.n,availOpts(ch,taken,[]).length)}
function availOpts(ch,taken,cur){return(ch.opts||[]).filter(function(op){return taken.indexOf(op.id)<0||cur.indexOf(op.id)>=0})}
function langPool(ed,have,kind){var L=srd(ed).LG,all=L.std.concat(kind==='all'&&L.rare?L.rare:[]);return all.filter(function(x){return have.indexOf(x)<0})}
var UNLK={};
function optRows(o,path,opts,n,cur){
  return opts.map(function(op){var on=cur.indexOf(op.id)>=0,lk=op.lock&&!on&&!UNLK[op.id];
    if(lk)return '<div class="srow lockd"><details><summary>'+esc(op.n)+' <small>Locked · '+esc(op.lock)+'</small></summary><p class="txt">'+esc(clean(op.d))+'</p></details><button class="btn" data-act="cultunl" data-v="'+esc(op.id)+'">My DM unlocked this</button></div>';
    return '<div class="srow"><details><summary>'+esc(op.n)+(op.pre?' <small>'+esc(op.pre)+'</small>':'')+(op.lock?' <small>Unlocked by your DM</small>':'')+'</summary><p class="txt">'+esc(clean(op.d))+'</p></details><button class="btn'+(on?' pri':'')+'" data-act="mpick" data-o="'+o+'" data-p="'+path+'" data-v="'+esc(op.id)+'" data-max="'+n+'" aria-pressed="'+on+'">'+(on?'Picked':'Pick')+'</button></div>'}).join('')}
function choiceCards(o,obj,list,known,langHave){
  var taken=[],h='',lh=langHave.slice(),ed=srdEd(o);
  list.forEach(function(ch){
    var cur=obj.ch[ch.key]||(obj.ch[ch.key]=[]);
    var need=chNeed(ch,known,taken,lh,ed);
    h+='<div class="card"><b>'+esc(ch.title)+'</b>'+(ch.info?(ch.k==='lang'?'<p class="hint" style="margin:0">'+esc(ch.info)+'</p>':'<details><summary>About this feature</summary><p class="txt">'+esc(clean(ch.info))+'</p></details>'):'')
      +'<p class="hint" style="margin:0">Pick '+need+' · '+cur.length+' chosen</p>';
    if(ch.k==='exp'||ch.k==='skl'||ch.k==='skx'){var pool=chPool(ch,known,taken);h+=pool.length?chipsPick(o,'ch.'+ch.key,pool.map(function(s){return[s,s]}),ch.n):'<p class="hint">No eligible skills yet.</p>';
      cur.forEach(function(s){taken.push(s)})}
    else if(ch.k==='lang'){var lp=langPool(ed,lh,ch.pool);h+=chipsPick(o,'ch.'+ch.key,lp.map(function(s){return[s,s]}).concat(cur.filter(function(s){return lp.indexOf(s)<0}).map(function(s){return[s,s]})),ch.n);cur.forEach(function(s){lh.push(s)})}
    else{h+=optRows(o,'ch.'+ch.key,availOpts(ch,taken,cur),ch.n,cur);cur.forEach(function(s){taken.push(s)})}
    h+='</div>'});
  return h}
function choicesDone(obj,list,known,langHave,ed){
  var taken=[],lh=langHave.slice(),bad=[];
  list.forEach(function(ch){var cur=obj.ch[ch.key]||[],need=chNeed(ch,known,taken,lh,ed);
    if(cur.length!==need)bad.push(ch.title);
    if(ch.k==='exp'||ch.k==='skl'||ch.k==='skx'||ch.opts)cur.forEach(function(s){taken.push(s)});if(ch.k==='lang')cur.forEach(function(s){lh.push(s)})});
  return bad}
function applyChoices(c,ed,list,sel){
  var D=srd(ed),langs=[];
  list.forEach(function(ch){var v=sel[ch.key]||[];
    if(ch.k==='exp')v.forEach(function(s){c.skills[s]=2});
    else if(ch.k==='skl')v.forEach(function(s){c.skills[s]=Math.max(1,N(c.skills[s]))});
    else if(ch.k==='skx')v.forEach(function(s){c.skills[s]=2});
    else if(ch.k==='lang')v.forEach(function(s){langs.push(s)});
    else if(ch.k==='opt'||ch.k==='inv'){
      var wmNames=[];
      v.forEach(function(id){
        if(id.indexOf('ft:')===0){var f=D.FT[id.slice(3)];if(f){c.feats.push({n:'Fighting Style: '+f.n,d:f.d});if(/Defense/i.test(f.n))c.acb=N(c.acb)+1}}
        else if(D.E[id]){wmNames.push(D.E[id].n+' ('+D.E[id].ms+')')}
        else{var x=D.F[id]||[id,''];c.feats.push({n:x[0],d:x[1]});if(/Defense$/i.test(x[0])&&/fighting/i.test(x[0]))c.acb=N(c.acb)+1}});
      if(wmNames.length)c.feats.push({n:'Weapon Mastery: '+wmNames.join(', '),d:'You can use the mastery property of these weapons. Change them after a Long Rest as your class allows.'})}});
  if(langs.length){c.langs=(c.langs||[]).concat(langs)}}

/* spell planning */
function planFor(ed,cd,L,m){
  var row=cd.lv[L]||{},p={cn:row.cn||0,known:0,book:0,prep:0,maxLvl:0};
  if(!cd.sc)return p;
  (row.sl||[]).forEach(function(v,i){if(v)p.maxLvl=i+1});
  if(cd.id==='wizard'){p.book=L>=1?6+2*(L-1):0;p.prep=ed==='2024'?(row.pr||0):(L>=1?Math.max(1,m+L):0)}
  else if(ed==='2024')p.prep=row.pr||0;
  else if(cd.sc.prep==='full')p.prep=L>=1?Math.max(1,m+L):0;
  else if(cd.sc.prep==='half')p.prep=L>=2?Math.max(1,m+Math.floor(L/2)):0;
  else if(cd.sc.prep==='arthalf')p.prep=L>=1?Math.max(1,m+Math.floor(L/2)):0;
  else p.known=row.kn||0;
  return p}
function spellPool(ed,clsId,maxLvl,cantrip,have){
  return allSpells().filter(function(s){return s.cl.indexOf(clsId)>=0&&(cantrip?s.lv===0:(s.lv>=1&&s.lv<=maxLvl))&&have.indexOf(s.n)<0}).sort(function(a,b){return a.lv-b.lv||a.n.localeCompare(b.n)})}
function spellPickRows(o,path,pool,max,cur){
  var h='',lastLv=-1;
  pool.forEach(function(s){
    if(s.lv!==lastLv){lastLv=s.lv;h+='<div class="group"><h3><span>'+(s.lv?ORD[s.lv-1]+' level':'Cantrips')+'</span></h3></div>'}
    var on=cur.indexOf(s.n)>=0,full=cur.length>=max&&!on&&max!==1;
    h+='<div class="srow"><details><summary>'+esc(s.n)+' <small>'+esc(s.sc+(s.cc?' · conc.':'')+(s.ri?' · ritual':''))+'</small></summary>'+spellFull(s)+'</details><button class="btn'+(on?' pri':'')+'" data-act="mpick" data-o="'+o+'" data-p="'+path+'" data-v="'+esc(s.n)+'" data-max="'+max+'" aria-pressed="'+on+'"'+(full?' disabled':'')+'>'+(on?'Picked':'Pick')+'</button></div>'});
  return h}
function spellBlock(o,path,title,need,pool,cur){
  if(need<=0)return'';
  return '<div class="card"><b>'+esc(title)+'</b><p class="hint" style="margin:0">Pick '+Math.min(need,pool.length)+' · '+cur.length+' chosen</p>'+spellPickRows(o,path,pool,need,cur)+'</div>'}
function spellEntryFor(ed,name,prep){
  var s=findSpell(name,ed);if(!s)return{n:name,lv:0,prep:0,conc:0,note:'',srd:0};
  return{n:name,lv:s.lv,prep:s.lv>0?prep:0,conc:s.cc?1:0,note:[s.ct,s.rg,s.co,s.du].join(' · '),srd:1}}
function addSpellTo(c,name,prep){if(c.sp.list.some(function(x){return x.n===name})){if(prep)c.sp.list.forEach(function(x){if(x.n===name&&x.lv>0)x.prep=1});return}c.sp.list.push(spellEntryFor(c.ed,name,prep))}

