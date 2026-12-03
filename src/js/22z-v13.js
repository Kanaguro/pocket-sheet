/* ---------- v1.3: note lists, item tags, attunement, feature categories, feat picker, spell tags, custom content ---------- */

/* older saves: one big notes string becomes the first entry of a note list */
function notesOf(o,k){var L=o[k+'L'];if(!Array.isArray(L)){L=[];var s=String(o[k]||'').trim();if(s)L.push({t:k==='notes'?'Notes':'Note',b:s});o[k+'L']=L;o[k]=''}return L}
function migChar(c){if(!c)return c;notesOf(c,'notes');(c.items||[]).forEach(function(t){notesOf(t,'note');if(!Array.isArray(t.tags))t.tags=[]});
  (c.sp&&c.sp.list||[]).forEach(function(s){if(!Array.isArray(s.tags))s.tags=[]});return c}
function noteListHTML(base,k){var o=base?getp(S,base):S;if(!o)return '';var L=notesOf(o,k);
  return '<div class="nlist">'+(L.length?L.map(function(n,i){var pv=String(n.b||'').replace(/\s+/g,' ').trim();
    return '<button class="nrow" data-act="nopen" data-b="'+base+'" data-k="'+k+'" data-i="'+i+'"><b>'+esc(n.t||'Untitled note')+'</b><small>'+esc(pv.slice(0,80)||'Empty')+(pv.length>80?'…':'')+'</small></button>'}).join(''):'<p class="empty">No notes yet.</p>')
    +'<button class="btn" data-act="nadd" data-b="'+base+'" data-k="'+k+'">+ Add note</button></div>'}
var NT=null;
function noteHTML(){var o=NT.b?getp(S,NT.b):S,L=o?notesOf(o,NT.k):[],n=L[NT.i];if(!n){NT=null;return ''}
  var p=(NT.b?NT.b+'.':'')+NT.k+'L.'+NT.i;
  return '<div class="sheet tall note-ed" role="dialog" aria-modal="true" aria-label="Edit note"><div class="sh-h"><h3>Note</h3><button class="btn" data-act="nclose">Done</button></div>'
    +fld(p+'.t','Title',{c:'wide',ph:'Untitled note'})
    +'<label class="fld wide grow-ta"><span>Note</span><textarea data-p="'+p+'.b" data-t="text" placeholder="Write anything...">'+esc(n.b||'')+'</textarea></label>'
    +'<div class="sh-f"><button class="btn" data-act="nmove" data-d="-1"'+(NT.i===0?' disabled':'')+'>Move up</button><button class="btn" data-act="nmove" data-d="1"'+(NT.i>=L.length-1?' disabled':'')+'>Move down</button><button class="btn dng" data-act="ndel" data-confirm="1">Delete</button></div></div>'}

/* ---------- item tags and attunement ---------- */
var BASE_TAGS=['Weapon','Armor','Shield','Ring','Potion','Scroll','Wand','Rod','Staff','Wondrous','Ammo','Tool','Pack','Focus','Clothing','Consumable','Magic'];
function itemAutoTags(t){var e=eGet(S,itemRefOf(t)),r=[],n=String(t.n||'').toLowerCase();
  if(e){if(e.k==='w')r.push('Weapon');if(e.k==='a')r.push(e.ar==='Shield'?'Shield':'Armor');
    if(e.k==='m'){r.push('Magic');var mt=String(e.mt||'').toLowerCase();
      if(/ring/.test(mt))r.push('Ring');else if(/potion/.test(mt))r.push('Potion');else if(/scroll/.test(mt))r.push('Scroll');else if(/wand/.test(mt))r.push('Wand');
      else if(/rod/.test(mt))r.push('Rod');else if(/staff/.test(mt))r.push('Staff');else if(/wondrous/.test(mt))r.push('Wondrous');else if(/armor/.test(mt))r.push('Armor');else if(/weapon/.test(mt))r.push('Weapon');else if(/ammunition/.test(mt))r.push('Ammo')}
    var g=(e.g||[]).join(' ');if(/tool|instrument|gaming/.test(g))r.push('Tool');if(e.ct)r.push('Pack');if(/ammunition/.test(g))r.push('Ammo');if(/foci|focus|holy-symbol|druidic/.test(g))r.push('Focus');
    if(e.r&&e.k!=='m')r.push('Magic')}
  if(!e||r.length===0){if(/potion|elixir|philter|oil of/.test(n))r.push('Potion');else if(/scroll/.test(n))r.push('Scroll');else if(/\bring\b/.test(n))r.push('Ring');
    else if(/arrow|bolt|bullet|needle/.test(n))r.push('Ammo');else if(/clothes|robe|cloak|boots|gloves|hat/.test(n))r.push('Clothing')}
  if(r.indexOf('Potion')>=0||r.indexOf('Scroll')>=0||r.indexOf('Ammo')>=0||/ration|torch|oil|candle/.test(n))r.push('Consumable');
  return uniq(r)}
function itemTagsAll(t){return uniq(itemAutoTags(t).concat(t.tags||[]))}
function itemNeedsAtt(t){var e=eGet(S,itemRefOf(t));return !!(e&&e.at)}
function attMax(){var a=0;(S.classes||[]).forEach(function(k){if(k.id==='artificer'){var L=N(k.lvl);a=L>=18?3:L>=14?2:L>=10?1:0}});return 3+a}
function attCount(){return S.items.filter(function(t){return N(t.att)}).length}
function attStrip(){var n=attCount(),m=attMax();return '<div class="attn'+(n>m?' over':'')+'"><b>Attuned '+n+' / '+m+'</b>'+(n>m?'<span>Over the limit: unattune something.</span>':'<span>Tap an item, then Attune.</span>')+'</div>'}

var IF={q:'',f:'all'};
function itemFilterChips(){var cust=[];S.items.forEach(function(t){(t.tags||[]).forEach(function(x){if(cust.indexOf(x)<0)cust.push(x)})});
  var f=[['all','All'],['eq','Equipped'],['att','Attuned'],['Weapon','Weapons'],['Armor','Armor'],['Magic','Magic'],['Consumable','Consumables']].concat(cust.sort().map(function(x){return[x,'#'+x]}));
  return '<div class="chips ichips">'+f.map(function(c){return '<button class="chip'+(IF.f===c[0]?' on':'')+'" data-act="ifil" data-v="'+esc(c[0])+'" aria-pressed="'+(IF.f===c[0])+'">'+esc(c[1])+'</button>'}).join('')+'</div>'}
function itemShown(t){var q=IF.q.trim().toLowerCase(),tags=itemTagsAll(t);
  if(q&&String(t.n||'').toLowerCase().indexOf(q)<0&&!tags.some(function(x){return x.toLowerCase().indexOf(q)>=0}))return false;
  if(IF.f==='all')return true;if(IF.f==='eq')return !!N(t.eq);if(IF.f==='att')return !!N(t.att);return tags.indexOf(IF.f)>=0}
function itemRows(){if(!S.items.length)return '<p class="empty">Nothing carried. Tap Browse gear to add items.</p>';
  var out=S.items.map(function(t,i){if(!itemShown(t))return '';var tags=itemTagsAll(t).slice(0,3),st=itemStat(t);
    return '<div class="irow'+(N(t.att)?' att':'')+'">'+dot('items.'+i+'.eq',N(t.eq),'Equipped')
      +'<button class="iname" data-act="ginfo" data-lp="i'+i+'" data-id="'+itemRefOf(t)+'" data-i="'+i+'"><b>'+esc(t.n||'New item')+(N(t.att)?' <span class="tag att">attuned</span>':'')+'</b><small>'+(N(t.q)!==1?'×'+N(t.q)+' · ':'')+(st?st.replace(/^ · /,''):'')+(tags.length?(st?' · ':'')+esc(tags.join(', ')):'')+'</small></button>'
      +'<div class="qmini"><button class="bn" data-act="step" data-p="items.'+i+'.q" data-d="-1" data-min="0" data-max="9999" aria-label="Less '+esc(t.n||'item')+'">−</button><b>'+N(t.q)+'</b><button class="bn" data-act="step" data-p="items.'+i+'.q" data-d="1" data-min="0" data-max="9999" aria-label="More '+esc(t.n||'item')+'">+</button></div></div>'
      +delBar('i'+i,'items',i,t.n||'this item')}).join('');
  return out||'<p class="empty">No items match.</p>'}
function itemSheetMine(i){var t=S.items[i],ib='items.'+i+'.',auto=itemAutoTags(t),need=itemNeedsAtt(t);
  return '<h4>On your sheet</h4><div class="line">'+fld(ib+'n','Name',{c:'grow'})+fld(ib+'q','Qty',{t:'num',c:'s'})+fld(ib+'w','Weight (lb)',{t:'num',c:'s'})+'</div>'
    +'<div class="chips" style="margin-top:8px"><button class="chip'+(N(t.eq)?' on':'')+'" data-act="tog" data-p="'+ib+'eq" aria-pressed="'+(!!N(t.eq))+'">Equipped</button><button class="chip'+(N(t.att)?' on':'')+'" data-act="tog" data-p="'+ib+'att" aria-pressed="'+(!!N(t.att))+'">'+(N(t.att)?'Attuned':'Attune')+'</button></div>'
    +'<p class="hint">'+(need?'This item needs attunement. ':'')+'Attuned: '+attCount()+' of '+attMax()+'.'+(attCount()>attMax()?' You are over the limit.':'')+'</p>'
    +'<h4>Tags</h4><div class="chips">'+auto.map(function(x){return '<span class="tag">'+esc(x)+'</span>'}).join('')
    +(t.tags||[]).map(function(x,j){return '<button class="chip on" data-act="itagdel" data-i="'+i+'" data-j="'+j+'" aria-label="Remove tag '+esc(x)+'">#'+esc(x)+' ×</button>'}).join('')+'</div>'
    +'<div class="line" style="margin-top:6px"><label class="fld grow"><span>Add your own tag</span><input id="itag" type="text" placeholder="e.g. loot, quest, sell" autocomplete="off" list="itaglist"></label><button class="btn" data-act="itagadd" data-i="'+i+'">Add tag</button></div>'
    +'<datalist id="itaglist">'+BASE_TAGS.map(function(x){return '<option value="'+x+'">'}).join('')+'</datalist>'
    +'<h4>Notes</h4>'+noteListHTML('items.'+i,'note')}

/* ---------- feature categories ---------- */
var FCATS=[['class','Class features'],['species','Species traits'],['feat','Feats'],['bg','Background'],['other','Other']];
var SPT=null;
function speciesTraitNames(){if(SPT)return SPT;SPT={};['2014','2024'].forEach(function(y){var T=srd(y).T||{};Object.keys(T).forEach(function(k){var t=T[k];if(t&&t[0])SPT[String(t[0]).toLowerCase()]=1})});return SPT}
function featCat(f){if(f.cat)return f.cat;var n=String(f.n||'');
  if(/^feat:/i.test(n)||/\bfeat\b.*\(background\)/i.test(n))return 'feat';
  if(/\(background( feature)?\)\s*$/i.test(n))return 'bg';
  if(/^(Fighting Style|Weapon Mastery|Metamagic|Invocation|Eldritch Invocation|Maneuver|Subclass|Expertise|Pact Boon):/i.test(n))return 'class';
  if(/\([^()]*(?:\([^()]*\))?[^()]*\s\d{1,2}\)\s*$/.test(n))return 'class';
  if(speciesTraitNames()[n.toLowerCase()])return 'species';
  return 'other'}
function featRow(t,i){var o=isOpen('f'+i),first=clean(t.d||'').replace(/\s+/g,' ').slice(0,70);
  return '<div class="item"><button class="who2" data-act="opn" data-lp="f'+i+'" data-id="f'+i+'" aria-expanded="'+o+'"><b>'+esc(t.n||'New feature')+'</b>'+featTag(t.n)+(o?'':'<small>'+esc(first)+(t.d&&t.d.length>70?'…':'')+'</small>')+'</button>'
    +delBar('f'+i,'feats',i,t.n||'this feature')+(o?'<div class="line">'+fld('feats.'+i+'.n','Feature or feat',{c:'grow'})+sel('feats.'+i+'.cat','Section',FCATS,{c:'s2'})+'</div>'+area('feats.'+i+'.d','Details (hold to edit)',6,1):'')+'</div>'}
function featSec(cat,title){var idx=[];S.feats.forEach(function(f,i){if(featCat(f)===cat)idx.push(i)});
  var extra='<span class="btns"><span class="note">'+idx.length+'</span>'+(cat==='feat'?'<button class="btn" data-act="fpick">Pick a feat</button>':'')+'<button class="btn pri" data-act="fadd" data-c="'+cat+'">Add</button></span>';
  return sec(title,extra,'<div class="list" id="L-feats-'+cat+'">'+idx.map(function(i){return featRow(S.feats[i],i)}).join('')+'</div>')}

/* ---------- feat picker ---------- */
var FP={q:'',sel:'',ab:''};
function fpList(){var q=FP.q.trim().toLowerCase(),r=[];
  ['2014','2024'].forEach(function(y){var FT=srd(y).FT;Object.keys(FT).forEach(function(id){var f=FT[id];if(q&&f.n.toLowerCase().indexOf(q)<0)return;r.push([y+':'+id,f,y])})});
  r.sort(function(a,b){return a[1].n.localeCompare(b[1].n)||a[2].localeCompare(b[2])});return r}
function featAbOpts(f){if(Array.isArray(f.ab)&&f.ab.length)return f.ab.slice();var d=String(f.d||''),m=d.match(/Increase (?:your |one )?(?:ability score of your choice|([A-Z][a-z]+(?:,? (?:or )?[A-Z][a-z]+)*)) (?:score )?by 1/),o=[];
  if(/Choose one ability score|one ability (?:score )?of your choice|Choose one ability in which/i.test(d))o=ABILS.slice();
  else if(m&&m[1])m[1].split(/,\s*|\s+or\s+/).forEach(function(w){var k=w.slice(0,3).toLowerCase();if(ABILS.indexOf(k)>=0)o.push(k)});
  return uniq(o)}
function fpHTML(){var L=fpList(),sel=FP.sel?featById(S.ed,FP.sel):null;
  if(sel){var y=edSplit(FP.sel)[0],ao=featAbOpts(sel),pre=sel.pre;var preT=Array.isArray(pre)?pre.map(function(p){return p[0].toUpperCase()+' '+p[1]+'+'}).join(', '):(pre&&pre.minimum_level?'Level '+pre.minimum_level+'+':'');
    return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="'+esc(sel.n)+'"><div class="sh-h"><h3>'+esc(sel.n)+' <span class="hint">('+y+')</span></h3><button class="btn" data-act="fpback">Back</button></div>'
      +(preT?'<p class="note">Prerequisite: '+esc(preT)+'</p>':'')+(sel.t?'<p class="note">Category: '+esc(sel.t)+'</p>':'')
      +'<p class="txt">'+esc(clean(sel.d))+'</p>'
      +(ao.length?'<label class="fld"><span>Ability score +1</span><select data-fp="ab"><option value="">Do not change my scores</option>'+ao.map(function(a){return '<option value="'+a+'"'+(FP.ab===a?' selected':'')+'>'+AN[a]+' ('+N(S.ab[a])+' → '+Math.min(20,N(S.ab[a])+1)+')</option>'}).join('')+'</select></label>':'')
      +(function(){var fs=featSpells(sel);FP.sp=FP.sp||{};return fs.length?'<h4>Spells this feat gives</h4><div class="chips">'+fs.map(function(n){var on=FP.sp[n]!==0;return '<button class="chip'+(on?' on':'')+'" data-act="fpsp" data-n="'+esc(n)+'" aria-pressed="'+on+'">'+esc(n)+'</button>'}).join('')+'</div><p class="hint">Selected spells are added to your Spells, tagged Granted and marked as from this feat.</p>':''})()
      +'<p class="hint">Adds the feat to your Feats with its full text'+(ao.length?' and raises the score you pick (max 20)':'')+'. Other choices in the text (skills, spells) are yours to note down.</p>'
      +'<div class="sh-f"><button class="btn pri" data-act="fpadd">Add feat</button></div></div>'}
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Pick a feat"><div class="sh-h"><h3>Pick a feat</h3><button class="btn" data-act="close">Done</button></div>'
    +'<label class="fld"><span>Search</span><input data-fp="q" type="text" value="'+esc(FP.q)+'" placeholder="Feat name" autocomplete="off"></label>'
    +'<div id="fpres">'+fpRows(L)+'</div></div>'}
function fpRows(L){L=L||fpList();return L.length?'<div class="list">'+L.slice(0,200).map(function(x){return '<div class="srow"><button class="who2" data-act="fpsel" data-id="'+x[0]+'"><b>'+esc(x[1].n)+' <span class="hint">('+x[2]+')</span></b><small>'+esc((x[1].t?x[1].t+' · ':'')+clean(x[1].d).replace(/\s+/g,' ').slice(0,80))+'…</small></button></div>'}).join('')+'</div>'+(L.length>200?'<p class="hint">Showing 200 of '+L.length+'. Search to narrow it down.</p>':''):'<p class="empty">No feats match.</p>'}

/* ---------- spell tags ---------- */
var SP_TAGS=['Innate','Granted','Racial','Item','Ritual','Always prepared'];
function spTagsOf(s){return Array.isArray(s.tags)?s.tags:(s.tags=[])}
var SF={f:'all'};
function spellFilterChips(){var have=[];S.sp.list.forEach(function(s){spTagsOf(s).forEach(function(x){if(have.indexOf(x)<0)have.push(x)})});if(!have.length)return '';
  var f=[['all','All']].concat(have.sort().map(function(x){return[x,x]}));
  return '<div class="chips" style="margin-bottom:8px">'+f.map(function(c){return '<button class="chip'+(SF.f===c[0]?' on':'')+'" data-act="sfil" data-v="'+esc(c[0])+'" aria-pressed="'+(SF.f===c[0])+'">'+esc(c[1])+'</button>'}).join('')+'</div>'}
function spellTagEditor(i){var s=S.sp.list[i];if(!s)return '';var tg=spTagsOf(s),p='sp.list.'+i+'.';
  return '<h4>Your tags</h4><div class="chips">'+SP_TAGS.concat(tg.filter(function(x){return SP_TAGS.indexOf(x)<0})).map(function(x){var on=tg.indexOf(x)>=0;return '<button class="chip'+(on?' on':'')+'" data-act="stag" data-i="'+i+'" data-v="'+esc(x)+'" aria-pressed="'+on+'">'+esc(x)+'</button>'}).join('')+'</div>'
    +'<div class="line" style="margin-top:6px"><label class="fld grow"><span>Add your own tag</span><input id="stagin" type="text" placeholder="e.g. Fey Touched, Boon" autocomplete="off"></label><button class="btn" data-act="stagadd" data-i="'+i+'">Add</button></div>'
    +((tg.indexOf('Innate')>=0||tg.indexOf('Granted')>=0||tg.indexOf('Item')>=0||tg.indexOf('Racial')>=0)?'<div class="line">'+fld(p+'uses','Uses',{t:'num',c:'s'})+fld(p+'used','Used',{t:'num',c:'s'})+fld(p+'rech','Recharge',{c:'grow',ph:'Long rest, dawn, 1/day...'})+'</div>':'')
    +fld(p+'from','Granted by',{c:'wide',ph:'Feat, species, item... e.g. Fey Touched'})
    +fld(p+'note','Your note',{c:'wide',ph:'Anything to remember about this spell'})}
/* spells named in a feat's text (e.g. Fey Touched -> Misty Step) */
function featSpells(f){var d=' '+String(f.d||'').replace(/[*_]/g,'')+' ',dl=d.toLowerCase(),out=[],seen={};
  allSpells().forEach(function(s){var n=s.bn,nl=n.toLowerCase();if(seen[nl]||n.length<4)return;var at=0,ok=false;
    while(!ok){var k=dl.indexOf(nl,at);if(k<0)break;at=k+1;var pre=d.charAt(k-1),post=d.charAt(k+n.length);if(/[A-Za-z]/.test(pre)||/[A-Za-z]/.test(post))continue;
      var cap=/[A-Z]/.test(d.charAt(k)),sp=/^\s+(spell|cantrip)/i.test(d.slice(k+n.length,k+n.length+9)),sch=/^[^.]{0,30}\bschool/i.test(d.slice(k+n.length,k+n.length+40));if((cap||sp)&&!sch)ok=true}
    if(ok){seen[nl]=1;out.push(n)}});return out}

/* ---------- custom content (items, spells, feats) shared as a file ---------- */
function customData(){DB.custom=DB.custom||{items:[],spells:[],feats:[]};['items','spells','feats'].forEach(function(k){if(!Array.isArray(DB.custom[k]))DB.custom[k]=[]});return DB.custom}
function applyCustom(ed,D){var C=(DB&&DB.custom)||null;if(!C||ed!=='2024')return;
  (C.items||[]).forEach(function(x){if(!x||!x.n)return;var id='cu-'+slugd(x.n);D.E[id]={n:x.n,w:N(x.w),c:x.c||'',k:x.mt?'m':'g',r:x.r||'',mt:x.mt||'',at:x.at||'',t:x.t||'',g:['custom'],src:x.src||'Custom'}});
  (C.feats||[]).forEach(function(x){if(!x||!x.n)return;D.FT['cu-'+slugd(x.n)]={n:x.n,d:x.d||'',t:x.cat||'custom',pre:ed==='2024'?{}:[]}});
  (C.spells||[]).forEach(function(x){if(!x||!x.n)return;if(D.spells.some(function(s){return s.n===x.n}))return;
    D.spells.push({n:x.n,lv:N(x.lv),sc:x.sc||'',ct:x.ct||'',rg:x.rg||'',co:x.cp||'',du:x.du||'',cc:/concentration/i.test(x.du||'')?1:0,ri:x.rit?1:0,cl:(x.cl||[]).map(function(c){return String(c).toLowerCase().trim()}),d:x.d||'',hl:x.hl||'',src:x.src||'Custom'})})}
function slugd(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
var CC={k:'items',i:-1};
function ccHTML(){var C=customData(),k=CC.k,L=C[k];
  var tabs=[['items','Items'],['spells','Spells'],['feats','Feats']];
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Custom content"><div class="sh-h"><h3>Custom content</h3><button class="btn" data-act="ccdone">Done</button></div>'
    +'<p class="hint">Add items, spells and feats from books your group owns. They show up in the gear, spell and feat lists for every character. Export them as a file to share with your group, and they import it once.</p>'
    +'<div class="chips">'+tabs.map(function(t){return '<button class="chip'+(k===t[0]?' on':'')+'" data-act="cctab" data-v="'+t[0]+'" aria-pressed="'+(k===t[0])+'">'+t[1]+' ('+C[t[0]].length+')</button>'}).join('')+'</div>';
  if(CC.i>=0&&L[CC.i]){var x=L[CC.i],p='custom.'+k+'.'+CC.i+'.';
    h+='<div class="card">'+ccFld(p+'n','Name')+(k==='items'?'<div class="line">'+ccFld(p+'mt','Type (Ring, Wondrous Item…, blank = gear)')+ccFld(p+'r','Rarity')+'</div><div class="line">'+ccFld(p+'at','Attunement (e.g. Requires attunement)')+ccFld(p+'w','Weight (lb)')+ccFld(p+'c','Cost')+'</div>'
      :k==='spells'?'<div class="line">'+ccFld(p+'lv','Level (0 = cantrip)')+ccFld(p+'sc','School')+'</div><div class="line">'+ccFld(p+'ct','Casting time')+ccFld(p+'rg','Range')+'</div><div class="line">'+ccFld(p+'cp','Components')+ccFld(p+'du','Duration')+'</div>'+ccFld(p+'clt','Classes (comma separated)')
      :ccFld(p+'cat','Category (origin, general, fighting style…)'))
      +ccFld(p+'src','Source book')+'<label class="fld wide"><span>Rules text</span><textarea data-cc="'+p+(k==='feats'?'d':k==='spells'?'d':'t')+'" rows="8">'+esc(k==='items'?x.t||'':x.d||'')+'</textarea></label>'
      +'<div class="btns"><button class="btn" data-act="ccback">Back to list</button><button class="btn dng" data-act="ccdel" data-confirm="1">Delete</button></div></div>'}
  else h+='<div class="list">'+(L.length?L.map(function(x,i){return '<div class="srow"><button class="who2" data-act="ccopen" data-i="'+i+'"><b>'+esc(x.n||'Untitled')+'</b><small>'+esc(x.src||'Custom')+'</small></button></div>'}).join(''):'<p class="empty">Nothing yet.</p>')+'</div>'
    +'<div class="btns"><button class="btn pri" data-act="ccnew">Add '+(k==='items'?'item':k==='spells'?'spell':'feat')+'</button></div>';
  return h+'<h4>Share with your group</h4><p class="hint">Copy this text and send it to your group. They paste it here and tap Import pasted.</p><textarea id="ccjson" rows="4" spellcheck="false" aria-label="Custom content as text">'+esc(JSON.stringify({pocketSheetCustom:1,data:C}))+'</textarea>'
    +'<div class="btns"><button class="btn" data-act="cccopy">Copy</button><button class="btn pri" data-act="ccpaste">Import pasted</button><button class="btn" data-act="ccimp">Import file</button></div></div>'}
function ccMerge(txt){var co=JSON.parse(String(txt)),cdat=co.data||co,cur=customData(),nadd=0;
  ['items','spells','feats'].forEach(function(k){(cdat[k]||[]).forEach(function(x){if(!x||!x.n)return;var ex=cur[k].filter(function(y){return y.n===x.n})[0];if(ex)Object.assign(ex,x);else{cur[k].push(x);nadd++}})});
  ccRefresh();touch();return nadd}
function ccFld(p,l){var v=getp(DB,p);if(p.slice(-4)==='.clt'){var it=getp(DB,p.slice(0,-4));v=(it&&it.cl||[]).join(', ')}return '<label class="fld grow"><span>'+l+'</span><input type="text" data-cc="'+p+'" value="'+esc(v==null?'':v)+'" autocomplete="off"></label>'}
function ccRefresh(){SRDC={};ALLSP=null;SPT=null}

/* rules text with markdown tables (magic items) rendered as real tables */
function mdTxt(t){var lines=clean(t).split('\n'),out='',tb=[];
  function flush(){if(!tb.length)return;var rows=tb.filter(function(r){return !/^\|?\s*:?-{2,}/.test(r)}).map(function(r){return r.replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim()})});
    out+='<div class="tbl"><table>'+rows.map(function(r,i){return '<tr>'+r.map(function(c){return(i?'<td>':'<th>')+esc(c)+(i?'</td>':'</th>')}).join('')+'</tr>'}).join('')+'</table></div>';tb=[]}
  lines.forEach(function(l){if(/^\s*\|/.test(l))tb.push(l.trim());else{flush();if(/\(table\)\s*$/i.test(l)){out+='<h4>'+esc(l.replace(/\s*\(table\)\s*$/i,''))+'</h4>';return}if(l.trim())out+='<p class="txt">'+esc(l).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')+'</p>'}});flush();return out}
