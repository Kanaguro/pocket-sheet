/* ---------- layout customization (Basic tab) ---------- */
var BASIC_DEF=['Overview','Resources','Experience and rest','Attack modifiers','Actions','Bonus actions','Reactions','Attacks','Status'];
var INFO_DEF=['Identity','Equipment','Attunement','Coins','Class features','Species traits','Feats','Background','Other features','Proficiencies and languages','Personality','Notes'];
var LAYT='basic';
function layDef(t){return t==='info'?INFO_DEF:BASIC_DEF}
function layoutOrder(t){t=t||LAYT;var DEFS=layDef(t),l=(DB.layout&&DB.layout[t])||{},o=(l.order||[]).filter(function(n){return DEFS.indexOf(n)>=0});DEFS.forEach(function(n){if(o.indexOf(n)<0)o.splice(Math.min(DEFS.indexOf(n),o.length),0,n)});if(t==='basic'){o=o.filter(function(n){return n!=='Overview'});o.unshift('Overview')}return o}
function layoutHidden(n,t){t=t||LAYT;var l=(DB.layout&&DB.layout[t])||{};return !!(l.hide&&l.hide[n])}
function layoutSave(o,h,t){t=t||LAYT;DB.layout=DB.layout||{};DB.layout[t]={order:o,hide:h||((DB.layout[t]||{}).hide)||{}};touch()}
function layHTML(){
  var o=layoutOrder();
  return '<div class="sheet" role="dialog" aria-modal="true" aria-label="Customize layout"><div class="sh-h"><h3>Customize '+(LAYT==='info'?'Info':'Basic')+' tab</h3><button class="btn" data-act="close">Done</button></div>'
    +'<p class="hint">Move sections up or down and tap the eye to show or hide them. Hidden sections keep their data.</p>'
    +o.map(function(n,i){var hid=layoutHidden(n);return '<div class="lay'+(hid?' off':'')+'" data-n="'+esc(n)+'"><button class="drag" aria-label="Drag to reorder '+esc(n)+'">&#9776;</button><button class="eye" data-act="layeye" data-n="'+esc(n)+'" aria-pressed="'+(!hid)+'" aria-label="'+(hid?'Show ':'Hide ')+esc(n)+'">'+(hid?'&#9675;':'&#9679;')+'</button><span class="grow">'+esc(n)+'</span><button class="bn" data-act="laymv" data-i="'+i+'" data-d="-1" '+(i===0?'disabled':'')+' aria-label="Move up">&uarr;</button><button class="bn" data-act="laymv" data-i="'+i+'" data-d="1" '+(i===o.length-1?'disabled':'')+' aria-label="Move down">&darr;</button></div>'}).join('')
    +'<div class="sh-f"><button class="btn" data-act="layreset">Reset to default</button><button class="btn pri" data-act="close">Done</button></div></div>'}

function slotPips(lv){var max=slotMax(lv),used=Math.min(max,N(S.sp.used[lv-1])),av=max-used,p='';
  for(var j=0;j<max;j++)p+='<button class="pip sq '+(j<av?'av':'')+'" data-act="pip" data-lv="'+lv+'" data-i="'+j+'" aria-pressed="'+(j<av)+'" aria-label="'+ORD[lv-1]+' level slot '+(j+1)+(j<av?', available':', spent')+'"></button>';return p}
function slotTotals(){var a=0,m=0;for(var l=1;l<=9;l++){var mx=slotMax(l);m+=mx;a+=mx-Math.min(mx,N(S.sp.used[l-1]))}return[a,m]}
function vSpells(){
  var t=S.sp.type,man=t==='manual',auto=t==='auto',rows='',as=auto?autoSlots():null;
  for(var lv=1;lv<=9;lv++){var max=slotMax(lv);if(!max&&!man)continue;
    var used=Math.min(max,N(S.sp.used[lv-1])),av=max-used,pips='';
    for(var j=0;j<max;j++)pips+='<button class="pip sq '+(j<av?'av':'')+'" data-act="pip" data-lv="'+lv+'" data-i="'+j+'" aria-pressed="'+(j<av)+'" aria-label="'+ORD[lv-1]+' level slot '+(j+1)+(j<av?', available':', spent')+'"></button>';
    rows+='<div class="slot"><span>'+ORD[lv-1]+'</span><div class="pips">'+pips+'</div>'+(man?'<div class="stepper"><button class="bn" data-act="step" data-p="sp.man.'+(lv-1)+'" data-d="-1" data-min="0" data-max="9" aria-label="Fewer '+ORD[lv-1]+' slots">−</button><b class="cnt">'+max+'</b><button class="bn" data-act="step" data-p="sp.man.'+(lv-1)+'" data-d="1" data-min="0" data-max="9" aria-label="More '+ORD[lv-1]+' slots">+</button></div>':'')+'</div>'}
  var pactN=auto&&as.pact?as.pact:(t==='pact'?{n:PACT[lvl()][0],lvl:PACT[lvl()][1]}:null);
  if(auto&&as.pact){var pu=Math.min(as.pact.n,N(S.sp.pact.used)),pp='';
    for(var q=0;q<as.pact.n;q++)pp+='<button class="pip sq '+(q<as.pact.n-pu?'av':'')+'" data-act="ppip" data-i="'+q+'" aria-pressed="'+(q<as.pact.n-pu)+'" aria-label="Pact slot '+(q+1)+'"></button>';
    rows+='<div class="slot"><span>Pact</span><div class="pips">'+pp+'</div><span class="note" style="width:auto">'+ORD[as.pact.lvl-1]+' level</span></div>'}
  if(!rows)rows='<p class="empty">'+(t==='none'?'Pick a caster type to set your slots.':'No spell slots at this level.')+'</p>';
  var pact=t==='pact'?'<p class="hint">Pact slots are '+ORD[PACT[lvl()][1]-1]+' level and come back on a short rest.</p>':(auto&&as.pact?'<p class="hint">Pact slots come back on a short rest. Other slots come back on a long rest.</p>':'');
  var abOpts=[['','None']].concat(ABILS.map(function(a){return[a,AN[a]]}));
  var head='<div class="line">'+sel('sp.type','Caster type',CASTERS,{c:'grow',r:1})+sel('sp.ab','Spellcasting ability',abOpts,{c:'s2',r:1})+'</div>'
    +'<div class="stat3" style="margin-top:12px"><div><small>Save DC</small><b data-c="dc"></b></div><div><small>Spell attack</small><b data-c="satk"></b></div><div><small>Prepared</small><b data-c="prepn"></b></div></div>';
  var lim=S.classes.length?spellLimits():[];
  var limH=lim.length?'<div class="card" style="margin-top:12px"><b>Limits by class</b>'+lim.map(function(x){return '<p class="hint" style="margin:4px 0 0">'+esc(x)+'</p>'}).join('')+'</div>':'';
  var groups='';
  for(var g=0;g<=9;g++){var idx=[];S.sp.list.forEach(function(s,i){if(N(s.lv)===g&&(SF.f==='all'||spTagsOf(s).indexOf(SF.f)>=0))idx.push(i)});if(!idx.length&&!(g>0&&slotMax(g)>0))continue;
    var gOpen=!isOpen('gc'+g);
    groups+='<div class="group"><div class="gh"><button class="gtog" data-act="opn" data-id="gc'+g+'" aria-expanded="'+gOpen+'"><i class="chev"></i>'+(g?ORD[g-1]+' level':'Cantrips')+'</button>'+(g&&slotMax(g)?'<div class="ghp">'+slotPips(g)+'</div>':'')+'</div>'+(gOpen?(idx.length?'':'<p class="hint" style="margin:8px 0 0">No spells at this level yet.</p>')+'<div class="list">'+idx.map(function(i){var s=S.sp.list[i],has=findSpell(s.n,S.ed);
      if(has)return '<div class="item sp"><div class="line"><button class="who2 grow" data-act="sinfo"'+(s.ap?'':' data-lp="s'+i+'"')+' data-n="'+esc(s.n)+'" aria-label="Details for '+esc(s.n)+'"><b>'+esc(s.n)+'</b><small>'+esc(spellBrief(has))+'</small></button>'
        +(s.ap?'':(g?'<button class="chip '+(N(s.prep)?'on':'')+'" data-act="tog" data-p="sp.list.'+i+'.prep" aria-pressed="'+(!!N(s.prep))+'">Prep</button>':''))+(g?'<button class="btn" data-act="cast" data-lv="'+g+'">Cast</button>':'')+'</div>'
        +'<div class="line tags">'+(s.ap?'<span class="tag ap">Always prepared</span>':'')+spTagsOf(s).map(function(t){return '<span class="tag mine">'+esc(t)+'</span>'}).join('')+(s.from?'<span class="tag">From '+esc(s.from)+'</span>':'')+(N(s.uses)?'<span class="tag">'+Math.max(0,N(s.uses)-N(s.used))+'/'+N(s.uses)+' uses</span>':'')+spellTags(has).map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join('')+'</div>'+(s.ap?'':delBar('s'+i,'sp.list',i))+'</div>';
      return '<div class="item"><div class="line" data-lp="s'+i+'">'+fld('sp.list.'+i+'.n','Spell',{c:'grow'})+'</div>'+delBar('s'+i,'sp.list',i)+fld('sp.list.'+i+'.note','Notes',{ph:'Range, duration, components...'})
        +'<div class="line">'+(g?'<button class="chip '+(N(s.prep)?'on':'')+'" data-act="tog" data-p="sp.list.'+i+'.prep" aria-pressed="'+(!!N(s.prep))+'">Prepared</button>':'')+'<button class="chip '+(N(s.conc)?'on':'')+'" data-act="tog" data-p="sp.list.'+i+'.conc" aria-pressed="'+(!!N(s.conc))+'">Concentration</button>'+(g?'<button class="btn" data-act="cast" data-lv="'+g+'" style="margin-left:auto">Cast</button>':'')+'</div></div>'}).join('')+'</div>':'')+'</div>'}
  if(!groups)groups='<p class="empty">No spells yet. Use Browse spells, or pick a level and tap Add spell.</p>';
  var add='<div class="btns" style="margin-bottom:12px"><button class="btn pri" data-act="browse">Browse spells</button></div>';
  var tt=slotTotals(),stats='<div class="stat3"><div><small>Ability</small><b>'+(S.sp.ab?S.sp.ab.toUpperCase():'—')+'</b></div><div><small>Spell attack</small><b data-c="satk"></b></div><div><small>Save DC</small><b data-c="dc"></b></div></div><div class="stat3 two"><div><small>Spell slots</small><b>'+tt[0]+' / '+tt[1]+'</b></div><div><small>Prepared</small><b data-c="prepn"></b></div></div>';
  var needSec=man||pactN||t==='none';
  return '<div style="margin-top:14px">'+stats+'</div>'
    +(needSec?sec('Spell slots','<span class="note">Filled = available</span>',pact+'<div class="list">'+rows+'</div>'):'')
    +sec('Spells','',add+spellFilterChips()+'<div id="L-spells">'+groups+'</div>')
    +sec('Caster setup','',(t==='none'?'<p class="hint">Pick a caster type so slots fill in. Choose Automatic if you built the character here.</p>':'')+head.slice(0,head.indexOf('<div class="stat3"'))+limH)}

function vGear(){var P=infoParts();return ''}
function infoParts(){
  var coins='<div class="grid5">'+['cp','sp','ep','gp','pp'].map(function(c){return fld('coins.'+c,c.toUpperCase(),{t:'num'})}).join('')+'</div>';
  var load='<div class="stat3"><div><small>Carried</small><b data-c="wt"></b></div><div><small>Capacity (STR × 15)</small><b data-c="cap"></b></div><div><small>Coins</small><b data-c="coinw"></b></div></div><div class="wbar" aria-hidden="true"><i id="wfill"></i></div><div class="note" data-c="enc"></div>';
  var id='<div class="grid2">'+fld('name','Character name',{c:'wide'})+fld('player','Player')+fld('align','Alignment')+(S.classes.length?ro('Class',S.cls)+ro('Subclass',S.sub||'None yet')+ro('Level',lvl()):fld('cls','Class')+fld('sub','Subclass')+fld('level','Level',{t:'num'}))+sel('ed','Default year (classes without their own year, older spells and gear)',[['2014','2014 (SRD 5.1)'],['2024','2024 (SRD 5.2.1)']],{c:'wide',r:1})+fld('race','Species / race')+fld('bg','Background')+fld('xp','Experience points',{t:'num'})+'</div><div class="note" data-c="xpn" style="margin-top:6px"></div>';
  var att=S.items.filter(function(t){return N(t.att)});
  return {
    'Identity':sec('Identity','',id),
    'Class features':featSec('class','Class features'),'Species traits':featSec('species','Species traits'),'Feats':featSec('feat','Feats'),'Background':featSec('bg','Background'),'Other features':featSec('other','Other features'),
    'Proficiencies and languages':sec('Proficiencies and languages','',profTiles()+'<details class="mini" style="margin-top:12px"><summary>Edit proficiency text</summary>'+area('prof','Armor, weapons, tools, languages',4)+'</details>'),
    'Personality':sec('Personality','','<div class="grid2">'+area('traits','Personality traits',3)+area('ideals','Ideals',3)+area('bonds','Bonds',3)+area('flaws','Flaws',3)+'</div>'),
    'Notes':sec('Notes','',noteListHTML('','notes')),
    'Coins':sec('Coins','',coins+'<div class="line" style="margin-top:10px;align-items:flex-end"><label class="fld s"><span>Coin</span><select id="cgc">'+['cp','sp','ep','gp','pp'].map(function(c){return '<option value="'+c+'"'+(c==='gp'?' selected':'')+'>'+c.toUpperCase()+'</option>'}).join('')+'</select></label><label class="fld grow"><span>Amount</span><input id="cga" type="number" inputmode="numeric" min="0" placeholder="0"></label><button class="btn dng" data-act="coin" data-a="-">Lost</button><button class="btn pri" data-act="coin" data-a="+">Got</button></div>'),
    'Attunement':sec('Attunement','',attStrip()+(att.length?'<div class="list">'+att.map(function(t){var i=S.items.indexOf(t);return '<div class="irow att"><button class="iname" data-act="ginfo" data-id="'+itemRefOf(t)+'" data-i="'+i+'"><b>'+esc(t.n)+'</b><small>'+esc(itemTagsAll(t).join(', '))+'</small></button><button class="btn" data-act="tog" data-p="items.'+i+'.att">Unattune</button></div>'}).join('')+'</div>':'<p class="empty">Nothing attuned. Open an item and tap Attune.</p>')),
    'Equipment':sec('Equipment','<span class="btns"><button class="btn" data-act="gear">Browse gear</button><button class="btn pri" data-act="add" data-k="items">Add</button></span>','<label class="fld isearch"><span>Search your items</span><input data-iq="1" type="search" value="'+esc(IF.q)+'" placeholder="Name or tag" autocomplete="off"></label>'+itemFilterChips()+'<div class="list ilist" id="L-items">'+itemRows()+'</div><p class="hint">Tap an item for its info, notes and tags. Tap the circle to equip, hold to delete.</p>'+load)}}

function ro(l,v){return '<div class="fld"><span>'+l+'</span><div class="rov">'+esc(v)+'</div></div>'}
function featTag(n){n=String(n||'');var m=n.match(/\(([^)]{2,30})\)\s*$/),q=n.match(/^(Fighting Style|Guild|Weapon Mastery|Optional Rule|Metamagic|Invocation|Maneuver):/i);
  var t=q?q[1]:(m?m[1]:'');return t?'<span class="tag">'+esc(t)+'</span>':''}
function profTiles(){var g={},ord=['Armor','Weapons','Tools'];
  String(S.prof||'').split('\n').forEach(function(l){var m=l.match(/^\s*([A-Za-z][A-Za-z ]{1,24}):\s*(.+?)\.?\s*$/);if(m){var k=m[1].trim();g[k]=(g[k]?g[k]+', ':'')+m[2]}});
  if((S.langs||[]).length)g.Languages=S.langs.join(', ');
  var keys=ord.concat(Object.keys(g).filter(function(k){return ord.indexOf(k)<0&&k!=='Languages'&&k.indexOf('gained')<0}),['Languages']);
  return '<div class="ptl">'+keys.map(function(k){return '<div class="otile pt"><small>'+esc(k)+'</small><b>'+esc(g[k]||'None')+'</b></div>'}).join('')+'</div>'}
function vStory(){
  var id='<div class="grid2">'+fld('name','Character name',{c:'wide'})+fld('player','Player')+fld('align','Alignment')+(S.classes.length?ro('Class',S.cls)+ro('Subclass',S.sub||'None yet')+ro('Level',lvl()):fld('cls','Class')+fld('sub','Subclass')+fld('level','Level',{t:'num'}))+sel('ed','Default year (classes without their own year, older spells and gear)',[['2014','2014 (SRD 5.1)'],['2024','2024 (SRD 5.2.1)']],{c:'wide',r:1})+fld('race','Species / race')+fld('bg','Background')+fld('xp','Experience points',{t:'num'})+'</div><div class="note" data-c="xpn" style="margin-top:6px"></div>';
  var feats=S.feats.length?S.feats.map(function(t,i){var o=isOpen('f'+i),first=clean(t.d||'').replace(/\s+/g,' ').slice(0,70);
    return '<div class="item"><button class="who2" data-act="opn" data-lp="f'+i+'" data-id="f'+i+'" aria-expanded="'+o+'"><b>'+esc(t.n||'New feature')+'</b>'+featTag(t.n)+(o?'':'<small>'+esc(first)+(t.d&&t.d.length>70?'…':'')+'</small>')+'</button>'
      +delBar('f'+i,'feats',i)+(o?'<div class="line">'+fld('feats.'+i+'.n','Feature or feat',{c:'grow'})+'</div>'+area('feats.'+i+'.d','Details (hold to edit)',6,1):'')+'</div>'}).join(''):'<p class="empty">No features yet.</p>';
  return sec('Identity','',id)
    +sec('Features and traits','<span class="btns"><span class="note">'+S.feats.length+' total</span><button class="btn pri" data-act="add" data-k="feats">Add</button></span>','<p class="hint">Tap a feature to read or edit it, hold it to delete.</p><div class="list" id="L-feats">'+feats+'</div>')
    +sec('Proficiencies and languages','',profTiles()+'<details class="mini" style="margin-top:12px"><summary>Edit proficiency text</summary>'+area('prof','Armor, weapons, tools, languages',4)+'</details>')
    +sec('Personality','','<div class="grid2">'+area('traits','Personality traits',3)+area('ideals','Ideals',3)+area('bonds','Bonds',3)+area('flaws','Flaws',3)+'</div>')
    +sec('Notes','',area('notes','Backstory, allies, session notes',8))
    +'<p class="hint" style="margin-top:24px">'+ATTR+'</p>'}

var ATTR='Rules text from the System Reference Document 5.1 and 5.2.1 by Wizards of the Coast LLC, used under the Creative Commons Attribution 4.0 license (creativecommons.org/licenses/by/4.0). Fighting style, invocation and metamagic lists for the 2024 rules also use Open5e data of SRD 5.2 (CC BY 4.0). This app is unofficial and not affiliated with Wizards of the Coast.';
var VIEWS={stats:vStats,combat:vCombat,spells:vSpells,info:vInfo};
function vInfo(){var P=infoParts();return layoutOrder('info').filter(function(n){return !layoutHidden(n,'info')}).map(function(n){return P[n]||''}).join('')+'<div class="btns" style="margin-top:18px"><button class="btn" data-act="layopen" data-a="info">Customize this tab</button></div>'}
var TABS=[['combat','Basic'],['stats','Attributes'],['spells','Spells'],['info','Info']];

