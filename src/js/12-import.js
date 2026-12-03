/* ---------- import from the original 5e sheet app ---------- */
var ALIGN={LG:'Lawful Good',NG:'Neutral Good',CG:'Chaotic Good',LN:'Lawful Neutral',N:'True Neutral',TN:'True Neutral',CN:'Chaotic Neutral',LE:'Lawful Evil',NE:'Neutral Evil',CE:'Chaotic Evil'};
function tcase(t){return String(t||'').replace(/(^|[\s(\-])([a-z])/g,function(m,a,b){return a+b.toUpperCase()})}
function slug(t){return String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,'')}
function stripTags(t){return String(t==null?'':t).replace(/\{@\w+\s+([^}|]*)[^}]*\}/g,'$1')}
function entText(e){if(e==null)return '';if(typeof e==='string')return stripTags(e);if(Array.isArray(e))return e.map(entText).filter(Boolean).join('\n');
  var o=(e.name&&e.type!=='entries'?'':'')+entText(e.entries||e.items||e.entry||'');return (e.name&&e.entries?e.name+': ':'')+o}
function importOriginal(o){
  var out=[];
  (o.characters||[]).forEach(function(r){
    var c=blank(),ed=r.rulesetProfile==='core_2024'?'2024':'2014';c.ed=ed;
    c.name=r.name||'Imported';c.align=ALIGN[String(r.alignment||'').toUpperCase()]||'';
    c.level=Math.min(20,Math.max(1,N(r.level)||1));c.xp=N(r.xp);c.insp=r.inspiration?1:0;
    ABILS.forEach(function(a){var q=r[a]||{};c.ab[a]=N(q.base)+N(q.custom)||10});
    var bgn=r.backgroundName||r.background;c.bg=String(bgn||'');
    var sn=r.raceName||'';c.race=(r.subraceName?r.subraceName+' ':'')+sn;
    var cn=r.className||'';c.cls=cn;c.sub=r.subclassName||'';
    var D=srd(ed),cd=D.classes.filter(function(k){return slug(k.name)===slug(cn)})[0];
    if(cd){var sb=cd.subs.filter(function(x){return slug(x.name)===slug(c.sub+' ('+ed+')')})[0]||cd.subs.filter(function(x){return slug(x.name.replace(/\s\((?:2014|2024)\)$/,''))===slug(c.sub)})[0];c.classes=[{id:cd.id,lvl:c.level,sub:sb?sb.id:'',ed:ed}]}
    var die=N(String(r.hd||'d8').replace('d',''))||8,cur=N((r.hitDice&&r.hitDice.currentByDie&&r.hitDice.currentByDie[r.hd])!=null?r.hitDice.currentByDie[r.hd]:r.currentHD);
    c.hd={die:die,total:c.level,used:Math.max(0,c.level-(isNaN(cur)?c.level:cur))};
    var mx=N(r.maxHp&&r.maxHp.base)+N(r.maxHp&&r.maxHp.bonus),mxc=N(r.maxHp&&r.maxHp.base)+mod(c.ab.con)*c.level;if(N(r.hp)>mx&&mxc>=N(r.hp))mx=mxc;c.hp={cur:Math.min(N(r.hp),mx),max:mx,temp:Math.max(0,N(r.hp)-mx)};
    c.hpb=0;c.speed=N(r.speed&&r.speed.walk)||30;c.initMisc=N(r.initiative&&r.initiative.base);
    var acv=r.ac||{};c.acm='manual';c.ac=N(acv.value)+(acv.bonusS&&c.ab[acv.bonusS]!=null?mod(c.ab[acv.bonusS]):0)+N(acv.bonus);
    Object.keys(r.save||{}).forEach(function(a){if(r.save[a])c.saves[a]=1});
    Object.keys(r.skills||{}).forEach(function(k){var sk=SKILLS.filter(function(x){return slug(x[0])===slug(k)})[0];if(sk)c.skills[sk[0]]=N(r.skills[k])>=2?2:1});
    c.langs=Object.keys(r.langs||{}).filter(function(k){return r.langs[k]}).map(tcase);
    var pr=[];if((r.armor||[]).length)pr.push('Armor: '+r.armor.map(tcase).join(', '));if((r.weapons||[]).length)pr.push('Weapons: '+r.weapons.map(tcase).join(', '));
    var tl=Object.keys(r.tools||{});if(tl.length)pr.push('Tools: '+tl.map(tcase).join(', '));c.prof=pr.join('\n');
    var eqk=Object.keys((r.basicCombat&&r.basicCombat.equippedItems)||{}).filter(function(k){return r.basicCombat.equippedItems[k]}).map(function(k){return slug(k.replace(/^item_\d+_/,'').replace(/_(xphb|phb|xdmg|dmg)$/,''))});
    c.items=(r.items||[]).map(function(t){t=String(t).split('|')[0].trim();var q=1,m;
      if((m=t.match(/^(\d+)\s*x\s+(.+)$/i))){q=+m[1];t=m[2]}else if((m=t.match(/^(.+?)\s+x\s*(\d+)$/i))){t=m[1];q=+m[2]}else if((m=t.match(/^(\d+)\s+(.+)$/))){q=+m[1];t=m[2]}
      return{n:t.charAt(0).toUpperCase()+t.slice(1),q:q,w:0,eq:eqk.indexOf(slug(t))>=0?1:0}});
    (function(){var E=D.E,hit=0;c.items.forEach(function(it){var s=String(it.n).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),id=E[s]&&E[s].k==='a'?s:'';
        if(!id){Object.keys(E).forEach(function(k){if(!id&&E[k].k==='a'&&(s.indexOf(k+'-of-')===0||s.indexOf(k+'-')===0))id=k})}
        if(id){it.ref=id;if(N(it.eq))hit=1}});
      if(hit){var bs=c.items.filter(function(i){return i.ref&&N(i.eq)});c.acm='auto';c.acb=0;var cur=S;S=c;try{c.ac=calcAC()}catch(x){}S=cur}})();
    c.coins={cp:0,sp:0,ep:0,gp:N(r.gold),pp:0};
    c.attacks=(r.attacks||[]).map(function(a){var d=a.damage||[1,6,0];return{n:a.name||'Attack',ab:a.bonus&&c.ab[a.bonus]!=null?a.bonus:'str',pro:a.proficient?1:0,misc:0,dmg:d[0]+'d'+d[1]+(N(d[2])?(d[2]>0?'+':'')+d[2]:''),type:a.type||''}});
    var sps=r.spells||{},list=[];
    (r.spellList||[]).forEach(function(arr,lv){(arr||[]).forEach(function(s){
      var cc=(s.duration||[]).some(function(d){return d.concentration});
      list.push({n:s.name,lv:lv,prep:s.checked===false?0:1,conc:cc?1:0,note:'',srd:0})})});
    c.sp.list=list;
    var full=['bard','cleric','druid','sorcerer','wizard'].indexOf(slug(cn))>=0,tot=0;for(var i=1;i<=9;i++)tot+=N(r.slots&&r.slots['max'+i]);
    if(list.length||tot){c.sp.ab=sps.ability||(cd&&cd.sc?cd.sc.ab:'int');c.sp.type='manual';
      for(i=1;i<=9;i++){var m2=N(r.slots&&r.slots['max'+i]);c.sp.man[i-1]=m2;c.sp.used[i-1]=Math.max(0,m2-N(r.slots&&r.slots[i]))}
      if(cd&&cd.sc&&cd.sc.kind!=='pact'&&c.classes.length){try{var au=autoSlotsFor(c.classes,ed).slots;if(au.join()===c.sp.man.join())c.sp.type='auto'}catch(x){}}}
    var ft=[],seen={};function addf(n,d,cat){n=stripTags(n||'');if(!n||seen[n])return;seen[n]=1;ft.push({n:n,d:entText(d).slice(0,1500),cat:cat||'other',by:'auto'})}
    (r.classFeatures||[]).forEach(function(lvl,li){if(li+1>c.level)return;(lvl||[]).forEach(function(f){var fl=N(f.level!=null?f.level:f.lvl);if(fl>c.level)return;addf(f.name,f.entries,'class')})});
    (r.raceFeats||[]).forEach(function(f){addf(f.name,f.entries,'species')});(r.feats||[]).forEach(function(f){addf(f.name,f.entries,'feat')});
    if(r.bgFeatureTitle)addf(r.bgFeatureTitle,r.bgFeature,'bg');
    c.feats=ft;
    c.res=((r.basicCombat&&r.basicCombat.customResources)||[]).map(function(q){
      if(q.kind==='info'||!N(q.max))return{n:q.title||'Resource',v:String(q.value!=null&&q.value!==''?q.value:N(q.current)),custom:1};
      return{n:q.title||'Resource',max:N(q.max),used:Math.max(0,N(q.max)-N(q.current)),rest:(q.resetRule==='short_rest'?'short':q.resetRule==='long_rest'?'long':'none'),custom:1}});
    c.traits=r.trait||'';c.ideals=r.ideal||'';c.bonds=r.bond||'';c.flaws=r.flaw||'';
    c.notes=[r.backText].concat((r.infoNotes||[]).map(function(n){return n.title+'\n'+n.content})).filter(Boolean).join('\n\n');
    c.id=uid();out.push(c)});
  return out}

