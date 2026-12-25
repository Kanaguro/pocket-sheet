/* ---------- class resources ---------- */
var CLSIDS=['barbarian','bard','cleric','druid','fighter','monk','paladin','ranger','rogue','sorcerer','warlock','wizard','artificer'];
function resClasses(c){
  var out=[];if(c.classes&&c.classes.length){c.classes.forEach(function(k){out.push([k.id,k.lvl,kEd(c,k)])});return out}
  var t=String(c.cls||'').toLowerCase();CLSIDS.forEach(function(id){if(t.indexOf(id)>=0)out.push([id,Math.max(1,Math.floor(N(c.level))||1)])});return out}

/* limited-use features found in the text of the features on the sheet (species, feats, class, subclass) */
var RNUM={once:1,one:1,twice:2,two:2,three:3,four:4,five:5,six:6},RAB={strength:'str',dexterity:'dex',constitution:'con',intelligence:'int',wisdom:'wis',charisma:'cha'};
var RHARD=['rage','bardic inspiration','channel divinity','wild shape','second wind','action surge','indomitable','ki','focus points','martial arts','lay on hands','divine sense','favored enemy','sneak attack','sorcery points','font of magic','arcane recovery','magical tinkering','flash of genius','unarmored','extra attack','spellcasting','ability score improvement','hit points','proficiencies','equipment'];
function resBase(n){return String(n||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/^Feat:\s*/i,'').replace(/\s+/g,' ').trim()}
function resRest(t){var m=t.match(/(short or long rest|short rest or a long rest|long or short rest|short or a long rest|finish a short rest|finish a long rest|long rest|short rest|at dawn|each dawn)/i);if(!m)return null;var x=m[1].toLowerCase();if(/short.*long|long.*short/.test(x))return'sl';if(/dawn|long/.test(x))return'l';return's'}
var RPOOL=[
  {re:/combat superiority/i,own:'fighter',n:'Superiority Dice',max:'t:3=4,7=5,15=6',rest:'s'},
  {re:/psionic power/i,own:'*',n:'Psionic Energy Dice',e14:'pb2',e24:'t:3=4,5=6,9=8,13=10,17=12',rest:'l'}];
function resCalc(spec,c,L,tot){
  if(spec==='L')return L;if(spec==='L1')return L+1;
  if(spec==='pb')return Math.ceil(tot/4)+1;if(spec==='pb2')return 2*(Math.ceil(tot/4)+1);
  if(spec.indexOf('mod:')===0)return Math.max(1,mod(resAb(c,spec.slice(4))));
  if(spec.indexOf('t:')===0){var v=0;spec.slice(2).split(',').forEach(function(p){var q=p.split('=');if(L>=+q[0])v=+q[1]});return v}
  return +spec||1}
var RMAN=[
  {re:/^Armor Model/,e:'2014',n:'Defensive Field',m:'pb',r:'l'},
  {re:/^Divine Intervention$/,e:'2014',n:'Divine Intervention',m:'1',r:'l'},
  {re:/^Balm of the Summer Court/,n:'Balm of the Summer Court (dice)',m:'L',r:'l'},
  {re:/^Arcane Shot/,e:'2014',n:'Arcane Shot',m:'2',r:'s'},
  {re:/^Wholeness of Body/,e:'2014',n:'Wholeness of Body',m:'1',r:'l'},
  {re:/^Tides of Chaos/,n:'Tides of Chaos',m:'1',r:'l'},
  {re:/^Eldritch Master/,n:'Eldritch Master',m:'1',r:'l'},
  {re:/^Dark Delirium/,n:'Dark Delirium',m:'1',r:'s'},
  {re:/^Healing Light/,n:'Healing Light (dice)',m:'L1',r:'l'},
  {re:/^Accursed Specter/,n:'Accursed Specter',m:'1',r:'l'},
  {re:/^(Fey Reinforcements|Grasping Tentacles|Dragon Companion|Dread Lord|Aspect of the Wyrm|Master Transmuter|Paladin's Smite|Faithful Steed|Contact Patron|Splintered Summons|Undead Thralls|Wondrous Alteration|Power of Shadow|Dragon Wings|Telekinetic Master)\b/,n:'$1',m:'1',r:'l'},
  {re:/^Experimental Elixir/,e:'2014',n:'Experimental Elixir',m:'t:3=1,6=2,15=3',r:'l'},
  {re:/^Portent/,e:'2014',n:'Portent dice',m:'t:2=2,14=3',r:'l'},
  {re:/^Portent/,e:'2024',n:'Portent dice',m:'t:3=2,14=3',r:'l'},
  {re:/^Signature Spells?/,e:'2024',n:'Signature Spells',m:'2',r:'s'},
  {re:/^Phantasmal Creatures/,e:'2024',n:'Phantasmal Creatures',m:'2',r:'l'},
  {re:/^Warrior of the Gods/,e:'2024',n:'Warrior of the Gods (dice)',m:'t:3=4,6=5,12=6,17=7',r:'l'},
  {re:/^Mystic Arcanum$/,e:'2024',n:'Mystic Arcanum',m:'t:11=1,13=2,15=3,17=4',r:'l'},
  {re:/^Mystic Arcanum \((\d)(?:st|nd|rd|th) level\)/,e:'2014',n:'Mystic Arcanum ($1th)',m:'1',r:'l'}];
function resFromFeat(f,ed){
  var name=String(f.n||''),t=String(f.d||'').replace(/\*\*/g,'').replace(/\s+/g,' ');if(!t)return null;
  var base=resBase(name),lb=base.toLowerCase(),i,mm;
  for(i=0;i<RMAN.length;i++){var R=RMAN[i];if(R.e&&R.e!==ed)continue;mm=name.match(R.re);if(mm)return{n:R.n.replace('$1',mm[1]||''),m:R.m,r:R.r}}
  for(i=0;i<RPOOL.length;i++)if(RPOOL[i].re.test(base))return{pool:RPOOL[i],n:RPOOL[i].n};
  if(/^(?:Metamagic|Maneuver|Eldritch Invocation|Fighting Style)\b[: ]/i.test(name))return null;
  if(/^Channel Divinity:/i.test(name))return{ref:'Spends one Channel Divinity use',n:base};
  for(i=0;i<RHARD.length;i++){var h=RHARD[i];if(lb===h||lb.indexOf(h+' ')===0&&h.length>4)return null}
  var cons=t.match(/(?:expend|spend|use)s? (?:one|a|an|1) (?:use )?(?:of )?(?:your )?(Bardic Inspiration|Channel Divinity|Sorcery Point|Ki Point|Focus Point|Superiority Di)/i);
  var m=null,x,at=0;
  if(!m){x=t.match(/once you cast (.{0,90}?) with this trait, you can't cast that spell with it again until you finish a (long|short) rest/i);if(x){at=x.index;m=/either|\bor\b|\band\b|both/i.test(x[1])?(/any of/i.test(x[1])?'3':'2'):'1';return{n:base,m:m,r:x[2]==='short'?'s':'l'}}}
  x=t.match(/(?:number of times|number of uses|times|uses?|dice|points|charges) equal to (twice |half )?(?:your )?(proficiency bonus|(strength|dexterity|constitution|intelligence|wisdom|charisma) modifier)/i);
  if(x){at=x.index;m=/proficiency/i.test(x[2])?(x[1]&&/twice/i.test(x[1])?'pb2':'pb'):'mod:'+RAB[x[3].toLowerCase()]}
  if(!m){x=t.match(/(?:can't|cannot|can not)[^.]{0,80}?again until you (?:finish|complete|take) (?:a|an) (short or long|long or short|short|long) rest/i);if(x){at=x.index;m='1'}}
  if(!m){x=t.match(/(?:must|have to) (?:finish|complete|take) (?:a|an) (short or long|long or short|short|long) rest before you can (?:use|do|cast|rage|activate)/i);if(x){at=x.index;m='1'}}
  if(!m){x=t.match(/once you (?:use|have used|do so)[^.]{0,60}?(?:you )?(?:can't|cannot)[^.]{0,60}?until you (?:finish|complete|take) (?:a|an) (short or long|long or short|short|long) rest/i);if(x){at=x.index;m='1'}}
  if(!m){x=t.match(/once (?:per|between) (short|long|short or long) rest/i);if(x){at=x.index;m='1'}}
  if(!m){x=t.match(/you (?:can|may) use (?:this feature|this ability|this trait|it|this power)[^.]{0,30}?\b(once|twice|two times|three times|four times|five times|six times)\b/i);if(x){at=x.index;m=String(RNUM[x[1].split(' ')[0].toLowerCase()])}}
  if(!m){x=t.match(/you have (one|two|three|four|five|six) uses? of (?:this|that|the) /i);if(x){at=x.index;m=String(RNUM[x[1].toLowerCase()])}}
  if(!m){x=t.match(/(?:can|may) (?:use|expend|do|cast|activate)[^.]{0,80}?\b(once|twice|two times|three times|four times|five times|six times)\b[^.]{0,60}?(?:regain|finish|until|per)/i);if(x){at=x.index;m=String(RNUM[x[1].split(' ')[0].toLowerCase()])}}
  if(!m){x=t.match(/you can (?:also )?cast (?:it|them|that spell|the spell|[a-z' ,/]+?) (once|twice) without (?:expending )?a spell slot,? and you regain[^.]{0,50}?(short|long|short or long) rest/i);if(x){at=x.index;m=String(RNUM[x[1].toLowerCase()]);return{n:base,m:m,r:x[2]==='long'?'l':'s'}}}
  if(m){var r=resRest(t.slice(at,at+280))||resRest(t);if(r)return{n:base,m:m,r:r}}
  if(cons&&!/^(Bardic Inspiration|Channel Divinity)/i.test(name))return{ref:/Point$/i.test(cons[1])?'Spends '+cons[1].toLowerCase()+'s':'Spends one '+cons[1].replace(/ Di$/,' Die')+(/Die$|Di$/i.test(cons[1])?'':' use'),n:base};
  if(/Bardic Inspiration die/i.test(t)&&!/^Bardic Inspiration/i.test(name))return{ref:'Uses your Bardic Inspiration die',n:base};
  return null}
/* ability score with item and feature increases (Headband of Intellect, +2 CHA items...) for the open character */
function resAb(c,a){return c===S?abv(a):N(c.ab[a])}
function resDefs(c){
  var d=[],e=c.ed==='2024',M=function(a){return mod(resAb(c,a))};
  resClasses(c).forEach(function(k){var id=k[0],L=k[1],e=(k[2]||c.ed)==='2024';
    if(id==='barbarian'){if(!e&&L>=20)d.push({k:'rage',n:'Rage',v:'Unlimited'});else d.push({k:'rage',n:'Rage',max:L>=20?6:[2,2,3,3,3,4,4,4,4,4,4,5,5,5,5,5,6,6,6][L-1],rest:'long',sr:e?1:0});d.push({k:'ragedmg',n:'Rage damage',v:'+'+(L<9?2:L<16?3:4)})}
    if(id==='bard'){d.push({k:'bi',n:'Bardic Inspiration',max:Math.max(1,M('cha')),rest:L>=5?'short':'long'});d.push({k:'bidie',n:'Inspiration Dice',v:'d'+(L<5?6:L<10?8:L<15?10:12)})}
    if(id==='cleric'&&L>=2)d.push({k:'cd',n:'Channel Divinity',max:e?(L>=18?4:L>=6?3:2):(L>=18?3:L>=6?2:1),rest:e?'long':'short',sr:e?1:0});
    if(id==='druid'&&L>=2)d.push({k:'ws',n:'Wild Shape',max:e?(L>=17?4:L>=6?3:2):2,rest:e?'long':'short',sr:e?1:0});
    if(id==='fighter'){d.push({k:'sw',n:'Second Wind',max:e?(L>=10?4:L>=4?3:2):1,rest:e?'long':'short',sr:e?1:0});
      if(L>=2)d.push({k:'as',n:'Action Surge',max:L>=17?2:1,rest:'short'});if(L>=9)d.push({k:'ind',n:'Indomitable',max:L>=17?3:L>=13?2:1,rest:'long'})}
    if(id==='monk'){if(L>=2)d.push({k:'ki',n:e?'Focus Points':'Ki Points',max:L,rest:'short'});
      d.push({k:'ma',n:'Martial Arts',v:'d'+(e?(L<5?6:L<11?8:L<17?10:12):(L<5?4:L<11?6:L<17?8:10))})}
    if(id==='paladin'){d.push({k:'loh',n:'Lay on Hands',max:5*L,rest:'long'});
      if(L>=3)d.push({k:'cd',n:'Channel Divinity',max:e?(L>=11?3:2):1,rest:e?'long':'short',sr:e?1:0});
      if(!e)d.push({k:'ds',n:'Divine Sense',max:Math.max(1,1+M('cha')),rest:'long'})}
    if(id==='ranger'&&e)d.push({k:'fe',n:'Favored Enemy',max:L>=17?6:L>=13?5:L>=9?4:L>=5?3:2,rest:'long'});
    if(id==='rogue')d.push({k:'sa',n:'Sneak Attack',v:Math.ceil(L/2)+'d6'});
    if(id==='sorcerer'&&L>=2)d.push({k:'sp',n:'Sorcery Points',max:L,rest:'long'});
    if(id==='wizard'){d.push({k:'ar',n:'Arcane Recovery',max:1,rest:'long'});d.push({k:'arl',n:'Recover slots',v:'Up to level '+Math.ceil(L/2)})}
    if(id==='artificer'){d.push({k:'mt',n:'Magical Tinkering',max:Math.max(1,M('int')),rest:'long'});if(L>=7)d.push({k:'fg',n:'Flash of Genius',max:Math.max(1,M('int')),rest:'long'})}});
  var tot=Math.max(1,Math.floor(N(c.level))||0),lv={};if(c.classes&&c.classes.length){tot=0;c.classes.forEach(function(k){tot+=k.lvl;lv[k.id]=k.lvl})}
  var have={};d.forEach(function(x){have[x.n.toLowerCase()]=1});
  var Lmax=tot;if(c.classes&&c.classes.length){Lmax=0;c.classes.forEach(function(k){Lmax=Math.max(Lmax,k.lvl)})}
  (c.feats||[]).forEach(function(f){var r=resFromFeat(f,c.ed);if(!r)return;var key='f:'+String(r.n).toLowerCase().replace(/[^a-z0-9]+/g,'-');
    if(have[String(r.n).toLowerCase()])return;have[String(r.n).toLowerCase()]=1;
    if(r.pool){var P=r.pool,own=P.own==='*'?Math.max(lv.fighter||0,lv.rogue||0,tot):(lv[P.own]||0);
      if(P.own!=='*'&&!own&&c.classes&&c.classes.length)return;
      var oe=c.ed;(c.classes||[]).forEach(function(k){if(k.id===P.own)oe=kEd(c,k)});var spec=oe==='2024'&&P.e24?P.e24:P.e14||P.max;d.push({k:key,n:P.n,max:resCalc(spec,c,own||tot,tot),rest:P.rest==='s'?'short':'long'});return}
    if(r.ref){d.push({k:key,n:r.n,ref:r.ref});return}
    d.push({k:key,n:r.n,max:resCalc(r.m,c,Lmax,tot),rest:r.r==='l'?'long':'short'})});
  return d}
function syncRes(c){
  var old={},cust=[];(c.res||[]).forEach(function(r){if(r.k&&!r.custom)old[r.k]=r;else{
    if(!r.t){if(r.v!==undefined){r.t='ref';r.text=r.v;delete r.v}else r.t=N(r.max)<=1?'counter':'counter'}
    if(!r.rec)r.rec={s:r.rest==='short'?1:0,l:r.rest==='none'?0:1};r.custom=1;cust.push(r)}});
  var seen={},out=[];resDefs(c).forEach(function(df){if(seen[df.k])return;seen[df.k]=1;if(c.rhide&&c.rhide[df.k])return;var o=old[df.k]||{};
    var r={k:df.k,n:df.n,auto:1};if(df.ref){r.t='ref';r.text=df.ref}else if(df.v!==undefined){r.t='ref';r.text=df.v}else{r.t='counter';r.max=df.max;r.sr=df.sr||0;r.rec={s:df.rest==='short'?1:0,l:1};r.used=Math.max(0,Math.min(df.max,N(o.used)))}out.push(r)});
  c.res=out.concat(cust)}
function recLabel(r){var rc=r.rec||{};return rc.s&&rc.l?'Short or Long Rest':rc.s?'Short Rest':rc.l?'Long Rest':'Manual'}
function resCard(r,i){
  var t=r.t||'counter',av=Math.max(0,N(r.max)-N(r.used)),body='',foot='';
  if(t==='ref')body='<div class="rval">'+esc(r.text||'')+'</div>';
  else if(t==='list'||t==='creat')body='<ul class="rlist">'+String(r.text||'').split('\n').filter(function(x){return x.trim()}).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  else if(t==='toggle')body='<button class="rsw'+(N(r.used)?'':' on')+'" data-act="rtog" data-i="'+i+'" aria-pressed="'+(!N(r.used))+'">'+(N(r.used)?'Used':'Ready')+'</button>';
  else if(N(r.max)>6)body='<div class="rcnt"><button class="bn" data-act="rstep" data-i="'+i+'" data-d="-1" aria-label="Use one">−</button><b>'+av+'/'+N(r.max)+'</b><button class="bn" data-act="rstep" data-i="'+i+'" data-d="1" aria-label="Regain one">+</button></div>';
  else{var pips='';for(var j=0;j<N(r.max);j++)pips+='<button class="rpip'+(j<av?' on':'')+'" data-act="rpip" data-i="'+i+'" data-j="'+j+'" aria-pressed="'+(j<av)+'" aria-label="'+esc(r.n)+' use '+(j+1)+'">'+(j<av?'&times;':'')+'</button>';body='<div class="rpips">'+pips+'</div>'}
  if(t==='counter'||t==='toggle')foot='<small>'+recLabel(r)+'</small>';
  var sm=String(r.n||'').split(/\s+/).some(function(w){return w.length>=10})?' sm':'';
  var head='<button class="rt'+sm+'" data-act="edres" data-i="'+i+'">'+esc(r.n||'Resource')+'</button>';
  return '<div class="rcard'+(isOpen('xrs'+i)?' pend':'')+'" data-lp="rs'+i+'">'+head+body+foot+'</div>'+delBar('rs'+i,'res',i,r.n||'this resource')}
function resourcesHTML(){
  syncRes(S);var cards=S.res.map(function(r,i){var c=resCard(r,i);var m=c.indexOf('<div class="line delbar">');return m<0?[c,'']:[c.slice(0,m),c.slice(m)]});
  return sec('Resources','<button class="lnk" data-act="resnew">+ New</button>',cards.length?'<div class="rgrid">'+cards.map(function(c){return c[0]}).join('')+'</div>'+cards.map(function(c){return c[1]}).join('')+'<p class="hint" style="margin-top:8px">Tap a circle to use it. Short and Long rest refill them. Tap a card name to edit it, hold it to delete.'+(Object.keys(S.rhide||{}).length?' <button class="lnk" data-act="resrestore">Restore removed cards</button>':'')+'</p>':'<p class="empty">No class resources yet. Tap + New to add your own.</p>')}

