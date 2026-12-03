/* ---------- sources: import Fight Club 5e XML or 5etools JSON packs, turn them on and off ---------- */
var SRCS=null,SRCI={yr:'auto',msg:''};
function srcList(){if(!SRCS){try{SRCS=JSON.parse(localStorage.getItem(KEY+'.src')||'[]')}catch(x){SRCS=[]}if(!Array.isArray(SRCS))SRCS=[]}return SRCS}
function srcSave(){try{localStorage.setItem(KEY+'.src',JSON.stringify(SRCS||[]));return true}catch(x){return false}}
var SRC_KINDS=[['items','items'],['spells','spells'],['feats','feats'],['species','species'],['bgs','backgrounds'],['subs','subclasses']];
var SCH5={A:'Abjuration',C:'Conjuration',D:'Divination',E:'Enchantment',EN:'Enchantment',V:'Evocation',EV:'Evocation',I:'Illusion',N:'Necromancy',T:'Transmutation'};
var DMG5={A:'Acid',B:'Bludgeoning',C:'Cold',F:'Fire',O:'Force',L:'Lightning',N:'Necrotic',P:'Piercing',I:'Poison',Y:'Psychic',R:'Radiant',S:'Slashing',T:'Thunder'};
var WPR5={A:'Ammunition',AF:'Ammunition',F:'Finesse',H:'Heavy',L:'Light',LD:'Loading',R:'Reach',S:'Special',T:'Thrown','2H':'Two-Handed',V:'Versatile',RLD:'Reload',BF:'Burst Fire'};
var ITY5={W:'Wondrous Item',RD:'Rod',ST:'Staff',WD:'Wand',RG:'Ring',P:'Potion',SC:'Scroll',A:'Ammunition',G:'Adventuring Gear',$:'Treasure',GS:'Gaming Set',AT:"Artisan's Tools",T:'Tool',INS:'Instrument',SCF:'Spellcasting Focus',TG:'Trade Good',FD:'Food and Drink',MNT:'Mount',VEH:'Vehicle',TAH:'Tack and Harness',OTH:'Other'};
var ABW={strength:'str',dexterity:'dex',constitution:'con',intelligence:'int',wisdom:'wis',charisma:'cha',str:'str',dex:'dex',con:'con',int:'int',wis:'wis',cha:'cha'};
function srcSlug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function gpText(gp){gp=+gp||0;if(!gp)return '';if(gp>=1)return (Math.round(gp*100)/100)+' gp';if(gp>=0.1)return Math.round(gp*10)+' sp';return Math.round(gp*100)+' cp'}
function srcFromText(t){var m=String(t||'').match(/Source:\s*([^\n]+)/);return m?m[1].replace(/\s*p\.\s*\d+.*$/,'').trim():''}
function cutSource(t){return String(t||'').replace(/\n*\s*Source:\s*[^\n]*\s*$/,'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
function abilFrom(s){var o={};String(s||'').split(/[,;]/).forEach(function(p){var m=p.trim().match(/^([A-Za-z]+)\s*\+?(-?\d+)/);if(m&&ABW[m[1].toLowerCase()])o[ABW[m[1].toLowerCase()]]=+m[2]});return o}
function clsFromList(s){var out=[];String(s||'').split(',').forEach(function(p){p=p.trim();if(!p||/^school\s*:/i.test(p))return;var m=p.match(/^([A-Za-z ]+?)\s*\(([^)]+)\)$/);
  if(m){var sub=srcSlug(m[2]);if(sub==='eldritch-knight'||sub==='arcane-trickster')out.push(sub);return}var c=srcSlug(p);if(c&&out.indexOf(c)<0)out.push(c)});return out}
/* one item, either format, into the same shape the gear data uses */
function srcItem(o){var it={n:o.n,w:+o.w||0,c:o.c||'',t:o.t||'',src:o.src||''},ty=String(o.ty||'').split('|')[0].toUpperCase(),mag=o.mag||(o.r&&!/^none$/i.test(o.r));
  if(o.r&&!/^none$/i.test(o.r))it.r=o.r.charAt(0).toUpperCase()+o.r.slice(1);if(o.at)it.at=o.at;
  if(o.d1&&(ty==='M'||ty==='R'||!ty)){it.k='w';it.d=o.d1;it.dt=DMG5[String(o.dt||'').toUpperCase()]||o.dt||'';it.wc=/martial/i.test(o.wc||'')||/(^|,)M(,|$)/.test(o.pr||'')?'Martial':'Simple';it.rg=ty==='R'?'Ranged':'Melee';
    it.p=String(o.pr||'').split(/\s*,\s*/).map(function(x){return WPR5[x.split('|')[0].toUpperCase()]||''}).filter(Boolean);if(o.d2)it.th=o.d2;if(o.rn)it.rn=String(o.rn)}
  else if(o.ac&&/^(LA|MA|HA|S)$/.test(ty)){it.k='a';it.ac=+o.ac;it.ar=ty==='S'?'Shield':ty==='LA'?'Light':ty==='MA'?'Medium':'Heavy';it.dx=(ty==='LA'||ty==='MA')?1:0;it.st=+o.st||0;it.sd=o.sd?1:0}
  else if(mag){it.k='m';it.mt=o.mt||ITY5[ty]||'Wondrous Item'}
  else it.k='g';
  if(mag&&it.k!=='m'){it.mt=it.mt||(it.k==='w'?'Weapon':'Armor')}
  return it}
/* Fight Club 5e compendium XML */
function parseFC(txt){var doc=new DOMParser().parseFromString(String(txt),'text/xml');var pe=doc.getElementsByTagName('parsererror');if(pe.length)throw new Error('This XML has an error in it: '+String(pe[0].textContent||'').slice(0,160));
  var root=doc.documentElement;if(!root||root.nodeName!=='compendium')throw new Error('Not a Fight Club 5e compendium file.');
  var P={items:[],spells:[],feats:[],species:[],bgs:[],subs:[]},src={};
  function kids(el,tag){var r=[];for(var i=0;i<el.childNodes.length;i++){var c=el.childNodes[i];if(c.nodeType===1&&c.nodeName===tag)r.push(c)}return r}
  function v(el,tag){var k=kids(el,tag);return k.length?k[0].textContent.trim():''}
  function tx(el){return kids(el,'text').map(function(x){return x.textContent}).join('\n')}
  function tick(s){if(s)src[s]=(src[s]||0)+1;return s}
  kids(root,'item').forEach(function(el){var t=tx(el),det=v(el,'detail'),s=tick(srcFromText(t));
    P.items.push(srcItem({n:v(el,'name'),w:v(el,'weight'),c:gpText(v(el,'value')),t:cutSource(t),src:s,ty:v(el,'type'),mag:/^(yes|1)$/i.test(v(el,'magic')),r:det?det.replace(/\(.*$/,'').trim():'',at:(det.match(/requires attunement[^)]*/i)||[''])[0].replace(/^r/,'R'),
      d1:v(el,'dmg1'),d2:v(el,'dmg2'),dt:v(el,'dmgType'),pr:v(el,'property'),rn:v(el,'range'),ac:v(el,'ac'),st:v(el,'strength'),sd:/yes/i.test(v(el,'stealth'))}))});
  kids(root,'spell').forEach(function(el){var t=tx(el),s=tick(srcFromText(t)),body=cutSource(t),hl='',m=body.match(/\n\s*(?:At Higher Levels|Using a Higher-Level Spell Slot|Cantrip Upgrade)[.:]\s*([\s\S]*)$/i);if(m){hl=m[1].trim();body=body.slice(0,m.index).trim()}
    P.spells.push({n:v(el,'name'),lv:+v(el,'level')||0,sc:SCH5[v(el,'school').toUpperCase()]||v(el,'school'),ct:v(el,'time'),rg:v(el,'range'),cp:v(el,'components'),du:v(el,'duration'),rit:/yes/i.test(v(el,'ritual'))?1:0,cl:clsFromList(v(el,'classes')),d:body,hl:hl,src:s})});
  kids(root,'feat').forEach(function(el){var t=tx(el),s=tick(srcFromText(t)),pre=v(el,'prerequisite'),ab=[];
    kids(el,'modifier').forEach(function(mo){if(/ability/i.test(mo.getAttribute('category')||'')){var m2=mo.textContent.match(/^([A-Za-z]+)/);if(m2&&ABW[m2[1].toLowerCase()])ab.push(ABW[m2[1].toLowerCase()])}});
    P.feats.push({n:v(el,'name'),d:(pre?'Prerequisite: '+pre+'\n':'')+cutSource(t),ab:ab,src:s})});
  kids(root,'race').forEach(function(el){var tr=[],lang='',s='';kids(el,'trait').forEach(function(t){var n=v(t,'name'),x=tx(t);s=s||srcFromText(x);x=cutSource(x);
      if(/^(age|alignment|size|speed|ability score increases?|creature type)$/i.test(n))return;if(/^languages?$/i.test(n)){lang=x;return}tr.push([n,x])});tick(s);
    P.species.push({n:v(el,'displayname')||v(el,'name'),sz:({T:'Tiny',S:'Small',M:'Medium',L:'Large'})[v(el,'size')]||'Medium',sp:+v(el,'speed')||30,asi:abilFrom(v(el,'ability')),tr:tr,lang:lang,src:s})});
  kids(root,'background').forEach(function(el){var ft=null,s='',ab=[],feat='';kids(el,'trait').forEach(function(t){var n=v(t,'name'),x=tx(t);s=s||srcFromText(x);x=cutSource(x);
      var am=x.match(/Ability Scores?:\s*([^\n]+)/i);if(am)am[1].split(/,|\bor\b|\band\b/).forEach(function(w){var k=ABW[w.trim().toLowerCase()];if(k&&ab.indexOf(k)<0)ab.push(k)});
      var fm=x.match(/(?:Origin )?Feat:\s*([^\n]+)/i);if(fm)feat=fm[1].trim();
      if(/^feature/i.test(n)&&!ft)ft=[n.replace(/^Feature:\s*/i,''),x]});tick(s);
    P.bgs.push({n:v(el,'name'),sk:v(el,'proficiency').split(/\s*,\s*/).filter(Boolean),ft:ft,ab:ab,feat:feat,src:s})});
  kids(root,'class').forEach(function(el){var cls=srcSlug(v(el,'name')),subs={},order=[];
    kids(el,'autolevel').forEach(function(al){var L=+al.getAttribute('level')||1;kids(al,'feature').forEach(function(f){var n=v(f,'name'),x=cutSource(tx(f)),m=n.match(/^[^:()]+:\s*(.+)$/);
      if(m&&!/\(/.test(n)){var sn=m[1].trim();if(!subs[sn]){subs[sn]={cls:cls,n:sn,d:x,f:[],lv:L};order.push(sn)}}})});
    kids(el,'autolevel').forEach(function(al){var L=+al.getAttribute('level')||1;kids(al,'feature').forEach(function(f){var n=v(f,'name'),m=n.match(/^(.+?)\s*\(([^)]+)\)$/);if(m&&subs[m[2].trim()])subs[m[2].trim()].f.push([L,m[1].trim(),cutSource(tx(f))])})});
    order.forEach(function(sn){var S1=subs[sn];if(S1.f.length)P.subs.push(S1)})});
  var top=Object.keys(src).sort(function(a,b){return src[b]-src[a]})[0]||'';P.name=top;return P}
/* 5etools JSON (data files and homebrew) */
function e5txt(e){return entText(e).replace(/\{@\w+\s*([^}|]*)[^}]*\}/g,'$1')}
function parse5e(o){var P={items:[],spells:[],feats:[],species:[],bgs:[],subs:[]},src={};
  function tick(s){if(s)src[s]=(src[s]||0)+1;return s||''}
  var meta=o._meta&&o._meta.sources&&o._meta.sources[0];
  (o.item||[]).concat(o.baseitem||[]).forEach(function(x){if(!x||!x.name)return;var ra=x.reqAttune;
    P.items.push(srcItem({n:x.name,w:x.weight,c:x.value?gpText(x.value/100):'',t:e5txt(x.entries||[]),src:tick(x.source),ty:x.type,mag:!!x.wondrous||(x.rarity&&!/^(none|unknown)$/.test(x.rarity)),r:x.rarity&&!/^(none|unknown)/.test(x.rarity)?x.rarity:'',
      at:ra?('Requires attunement'+(typeof ra==='string'?' '+ra:'')):'',mt:x.wondrous?'Wondrous Item':'',d1:x.dmg1,d2:x.dmg2,dt:x.dmgType,pr:(x.property||[]).map(function(p){return typeof p==='string'?p:p.uid||''}).join(','),rn:x.range,ac:x.ac,st:x.strength,sd:x.stealth,wc:x.weaponCategory}))});
  (o.spell||[]).forEach(function(x){if(!x||!x.name)return;var t=(x.time||[])[0]||{},r=x.range||{},dist=r.distance||{},c=x.components||{},du=(x.duration||[])[0]||{};
    var rg=r.type==='special'?'Special':dist.type==='self'?'Self':dist.type==='touch'?'Touch':dist.type==='sight'?'Sight':dist.type==='unlimited'?'Unlimited':dist.amount!=null?dist.amount+' '+dist.type:'';if(r.type&&/radius|cone|line|cube|sphere|emanation/.test(r.type))rg='Self ('+(dist.amount||'')+'-'+String(dist.type||'').replace(/s$/,'')+' '+r.type+')';
    var dur=du.type==='instant'?'Instantaneous':du.type==='permanent'?'Until dispelled':du.type==='special'?'Special':du.duration?(du.concentration?'Concentration, up to ':'')+du.duration.amount+' '+du.duration.type+(du.duration.amount>1?'s':''):'';
    var cl=[];((x.classes&&x.classes.fromClassList)||[]).forEach(function(k){var s1=srcSlug(k.name);if(cl.indexOf(s1)<0)cl.push(s1)});
    P.spells.push({n:x.name,lv:+x.level||0,sc:SCH5[x.school]||x.school||'',ct:t.number?t.number+' '+t.unit+(t.number>1?'s':'')+(t.condition?', '+t.condition:''):'',rg:rg,
      cp:[c.v?'V':'',c.s?'S':'',c.m?'M ('+e5txt(typeof c.m==='string'?c.m:c.m.text||'')+')':''].filter(Boolean).join(', '),du:dur,rit:x.meta&&x.meta.ritual?1:0,cl:cl,d:e5txt(x.entries||[]),hl:e5txt(x.entriesHigherLevel||[]),src:tick(x.source)})});
  (o.feat||[]).forEach(function(x){if(!x||!x.name)return;var pre=(x.prerequisite||[]).map(function(p){var out=[];if(p.level)out.push('Level '+(p.level.level||p.level)+'+');(p.ability||[]).forEach(function(a){Object.keys(a).forEach(function(k){out.push(k.toUpperCase()+' '+a[k]+'+')})});if(p.spellcasting||p.spellcasting2020)out.push('Spellcasting');if(p.other)out.push(p.other);return out.join(', ')}).filter(Boolean).join('; ');
    var ab=[];(x.ability||[]).forEach(function(a){Object.keys(a).forEach(function(k){if(ABW[k]&&ab.indexOf(ABW[k])<0)ab.push(ABW[k])});if(a.choose&&a.choose.from)a.choose.from.forEach(function(k){if(ABW[k]&&ab.indexOf(ABW[k])<0)ab.push(ABW[k])})});
    P.feats.push({n:x.name,d:(pre?'Prerequisite: '+pre+'\n':'')+e5txt(x.entries||[]),ab:ab,cat:({O:'origin',G:'general',FS:'fighting-style',EB:'epic-boon'})[x.category]||'',src:tick(x.source)})});
  (o.race||[]).forEach(function(x){if(!x||!x.name)return;var tr=[],lang='';(x.entries||[]).forEach(function(e){if(!e||!e.name)return;if(/^(age|alignment|size|speed|ability score increases?|creature type)$/i.test(e.name))return;if(/^languages?$/i.test(e.name)){lang=e5txt(e.entries);return}tr.push([e.name,e5txt(e.entries||[])])});
    var asi={};((x.ability||[])[0]&&Object.keys(x.ability[0]).forEach(function(k){if(ABW[k])asi[ABW[k]]=x.ability[0][k]}));
    P.species.push({n:x.name,sz:({T:'Tiny',S:'Small',M:'Medium',L:'Large'})[(x.size||['M'])[0]]||'Medium',sp:typeof x.speed==='number'?x.speed:(x.speed&&x.speed.walk)||30,asi:asi,tr:tr,lang:lang,src:tick(x.source)})});
  (o.background||[]).forEach(function(x){if(!x||!x.name)return;var sk=[];((x.skillProficiencies||[])[0]&&Object.keys(x.skillProficiencies[0]).forEach(function(k){if(x.skillProficiencies[0][k]===true)sk.push(k.replace(/\b\w/g,function(c){return c.toUpperCase()}))}));
    var ab=[];((x.ability||[])[0]&&x.ability[0].choose&&((x.ability[0].choose.weighted||x.ability[0].choose).from||[]).forEach(function(k){if(ABW[k])ab.push(ABW[k])}));
    var feat='';((x.feats||[])[0]&&(feat=Object.keys(x.feats[0])[0].split('|')[0].replace(/;\s*/,' (').replace(/\(([^)]*)$/,'($1)')));
    var ft=null;(x.entries||[]).forEach(function(e){if(!ft&&e&&e.name&&/^feature/i.test(e.name))ft=[e.name.replace(/^Feature:\s*/i,''),e5txt(e.entries||[])]});
    P.bgs.push({n:x.name,sk:sk,ab:ab,feat:feat,ft:ft,src:tick(x.source)})});
  var sf=o.subclassFeature||[];
  (o.subclass||[]).forEach(function(x){if(!x||!x.name||!x.className)return;var sh=x.shortName||x.name,f=sf.filter(function(q){return q.className===x.className&&(q.subclassShortName===sh)}).sort(function(a,b){return a.level-b.level});
    var d=f.length?e5txt(f[0].entries||[]):'';P.subs.push({cls:srcSlug(x.className),n:x.name,d:d.slice(0,600),f:f.map(function(q){return[+q.level||1,q.name,e5txt(q.entries||[])]}),src:tick(x.source)})});
  P.name=(meta&&(meta.full||meta.abbreviation))||Object.keys(src).sort(function(a,b){return src[b]-src[a]})[0]||'';return P}
/* read any supported text: Fight Club XML, 5etools JSON, or a pack shared from Pocket Sheet */
function srcParse(txt,fname){txt=String(txt||'').replace(/^﻿/,'').trim();if(!txt)throw new Error('Nothing to import.');
  if(txt.charAt(0)==='<')return parseFC(txt);
  var o=JSON.parse(txt);if(o&&o.pocketSheetSource&&o.pack){var p=o.pack;delete p.id;return p}
  if(o&&o.pocketSheetCustom)throw new Error('That is custom content. Import it under Custom content.');
  var P=parse5e(o);return P}
function srcGuessYear(txt,P){var t=String(txt).slice(0,200000);if(/XPHB|XDMG|5\.5e|2024|SRD 5\.2|SRD 5\.2\.1|EFA\b/.test(t)&&!/PHB 2014|2014 Player/.test(t))return '2024';return '2014'}
function srcImport(txt,fname){var P=srcParse(txt,fname),tot=0;SRC_KINDS.forEach(function(k){var seen={},L0=(P[k[0]]||[]).filter(function(x){return x&&x.n}),L1=[];L0.forEach(function(x){var key=(x.cls||'')+'|'+x.n.toLowerCase();if(seen[key]!=null)L1[seen[key]]=x;else{seen[key]=L1.length;L1.push(x)}});P[k[0]]=L1;tot+=L1.length});
  if(!tot)throw new Error('Found nothing Pocket Sheet can use (items, spells, feats, species, backgrounds or subclasses).');
  P.yr=SRCI.yr==='2014'||SRCI.yr==='2024'?SRCI.yr:(P.yr||srcGuessYear(txt,P));P.name=String(P.name||fname||'Imported pack').replace(/\.(xml|json|txt)$/i,'');P.id=uid();P.on=1;P.at=Date.now();
  var B=srcBuiltinNames(P.yr),skip=0;['items','spells','feats','species','bgs'].forEach(function(k){P[k]=P[k].filter(function(x){if(B[k][x.n.toLowerCase()]){skip++;return false}return true})});P.skip=skip;
  var L=srcList(),ex=L.filter(function(x){return x.name===P.name&&x.yr===P.yr})[0],bak=ex?JSON.stringify(ex):null;
  if(ex){SRC_KINDS.forEach(function(k){var cur=ex[k[0]]=ex[k[0]]||[];P[k[0]].forEach(function(x){var i=-1;cur.forEach(function(y,j){if(y.n===x.n&&(y.cls||'')===(x.cls||''))i=j});if(i>=0)cur[i]=x;else cur.push(x)})});ex.at=Date.now();ex.on=1;P.merged=1;P.id=ex.id}else L.push(P);
  if(!srcSave()){if(ex)L.splice(L.indexOf(ex),1,JSON.parse(bak));else L.splice(L.indexOf(P),1);srcSave();throw new Error('This pack is too big for the phone\'s storage. Import one book at a time.')}
  ccRefresh();return P}
function srcBuiltinNames(y){var el=document.getElementById('srd'+y),R={items:{},spells:{},feats:{},species:{},bgs:{}};if(!el)return R;var D=JSON.parse(el.textContent);
  Object.keys(D.E).forEach(function(k){R.items[String(D.E[k].n).toLowerCase()]=1});D.spells.forEach(function(x){R.spells[x.n.toLowerCase()]=1});Object.keys(D.FT).forEach(function(k){R.feats[String(D.FT[k].n).toLowerCase()]=1});
  D.species.forEach(function(x){R.species[x.name.toLowerCase()]=1});D.backgrounds.forEach(function(x){R.bgs[x.name.toLowerCase()]=1});return R}
/* apply every switched-on pack to that year's data; duplicates of what is already there are skipped */
function applySources(ed,D){srcList().forEach(function(P){if(!P.on)return;var pre='s'+String(P.id).slice(-5)+'-';
  if(P.yr===ed){
    var en={};Object.keys(D.E).forEach(function(k){en[String(D.E[k].n).toLowerCase()]=1});
    (P.items||[]).forEach(function(x){if(en[x.n.toLowerCase()])return;var e={};for(var q in x)e[q]=x[q];e.g=['source'];e.src=x.src||P.name;D.E[pre+srcSlug(x.n)]=e});
    var sn={};D.spells.forEach(function(s){sn[s.n.toLowerCase()]=1});
    (P.spells||[]).forEach(function(x){if(sn[x.n.toLowerCase()])return;sn[x.n.toLowerCase()]=1;D.spells.push({n:x.n,lv:N(x.lv),sc:x.sc||'',ct:x.ct||'',rg:x.rg||'',co:x.cp||'',du:x.du||'',cc:/concentration/i.test(x.du||'')?1:0,ri:x.rit?1:0,cl:x.cl||[],d:x.d||'',hl:x.hl||'',src:x.src||P.name})});
    var fn={};Object.keys(D.FT).forEach(function(k){fn[String(D.FT[k].n).toLowerCase()]=1});
    (P.feats||[]).forEach(function(x){if(fn[x.n.toLowerCase()])return;var f={n:x.n,d:x.d||'',t:x.cat||'',pre:ed==='2024'?{}:[],src:x.src||P.name};if(x.ab&&x.ab.length)f.ab=x.ab.slice();D.FT[pre+srcSlug(x.n)]=f});
    var spn={};D.species.forEach(function(s){spn[s.name.toLowerCase()]=1});
    (P.species||[]).forEach(function(x){if(spn[x.n.toLowerCase()])return;var id=pre+srcSlug(x.n),tr=[];(x.tr||[]).forEach(function(t,i){var tid=id+'-t'+i;D.T[tid]=[t[0],t[1]];tr.push(tid)});
      var s={id:id,name:x.n+' ★',sz:x.sz||'Medium',sp:N(x.sp)||30,tr:tr,subs:[],src:x.src||P.name};if(ed==='2014'){s.asi=x.asi||{}}if(x.lang)s.lang=x.lang;D.species.push(s)});
    var bn={};D.backgrounds.forEach(function(b){bn[b.name.toLowerCase()]=1});
    (P.bgs||[]).forEach(function(x){if(bn[x.n.toLowerCase()])return;var b={id:pre+srcSlug(x.n),name:x.n+' ★',sk:x.sk||[],tools:[],eq:[],eqf:[],src:x.src||P.name};if(x.ft)b.ft=x.ft;
      if(ed==='2024'){b.ab=(x.ab&&x.ab.length===3)?x.ab:['str','dex','con'];var fm=String(x.feat||'').match(/^([^(]+?)\s*(?:\(([^)]*)\))?$/);if(fm){var fid=Object.keys(D.FT).filter(function(k){return String(D.FT[k].n).toLowerCase()===fm[1].trim().toLowerCase()})[0];if(fid)b.feat={id:fid,n:D.FT[fid].n,note:fm[2]||''}}}
      else b.lang=0;D.backgrounds.push(b)})}
  (P.subs||[]).forEach(function(x){var cd=null;D.classes.forEach(function(c){if(c.id===x.cls)cd=c});if(!cd)return;
    if(cd.subs.some(function(s){return subNorm(s.name)===subNorm(x.n)&&(s.ye||ed)===P.yr}))return;
    var id=pre+srcSlug(x.n),sl=N(cd.sublvl)||1,lv={},first=99;(x.f||[]).forEach(function(f,i){var L=String(Math.max(N(f[0])||1,sl)),fid=id+'-f'+i;D.F[fid]=[f[1],f[2]];(lv[L]=lv[L]||[]).push(fid);first=Math.min(first,+L)});
    cd.subs.push({id:id,name:x.n+' ('+P.yr+') ★',d:x.d||'',first:first===99?sl:first,lv:lv,ye:P.yr,src:x.src||P.name});cd.subs.sort(function(a,b){return a.name.localeCompare(b.name)})})})}
function srcNoun(k,n){return n===1?({items:'item',spells:'spell',feats:'feat',species:'species',bgs:'background',subs:'subclass'})[k[0]]:k[1]}
function srcCounts(P){return SRC_KINDS.map(function(k){var n=(P[k[0]]||[]).length;return n?n+' '+srcNoun(k,n):''}).filter(Boolean).join(' · ')||'empty'}
function srcHTML(){var L=srcList(),C=customData(),cn=C.items.length+C.spells.length+C.feats.length;
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Manage sources"><div class="sh-h"><h3>Manage sources</h3><button class="btn" data-act="close">Done</button></div>'
    +'<p class="hint">Sources feed the gear, spell, feat, species, background and subclass lists for every character. Switch a pack off to hide it without deleting it. Entries from packs show a ★.</p>'
    +'<div class="srcl"><div class="srcc"><div><b>SRD 5.1 (2014 rules)</b><small>Built in · free rules (CC BY 4.0)</small></div><span class="tag auto">Always on</span></div>'
    +'<div class="srcc"><div><b>SRD 5.2.1 (2024 rules)</b><small>Built in · free rules (CC BY 4.0)</small></div><span class="tag auto">Always on</span></div>'
    +'<div class="srcc"><div><b>Custom content</b><small>Typed in by your group · '+cn+' entries</small></div><button class="btn" data-act="ccopenm">Open</button></div>'
    +L.map(function(P,i){return '<div class="srcc'+(P.on?'':' off')+'"><div><b>'+esc(P.name)+' <span class="hint">('+P.yr+')</span></b><small>'+esc(srcCounts(P))+'</small></div>'
      +'<button class="rsw'+(P.on?' on':'')+'" data-act="srctog" data-i="'+i+'" role="switch" aria-checked="'+(!!P.on)+'" aria-label="'+esc(P.name)+'">'+(P.on?'On':'Off')+'</button>'
      +'<div class="btns srcb"><button class="btn" data-act="srcyr" data-i="'+i+'">Use as '+(P.yr==='2014'?'2024':'2014')+'</button><button class="btn" data-act="srcshare" data-i="'+i+'">Share</button><button class="btn dng" data-act="srcdel" data-i="'+i+'" data-confirm="1">Delete</button></div></div>'}).join('')+'</div>'
    +'<h4>Add a pack</h4><p class="hint">Works with Fight Club 5e compendium files (.xml), 5etools data or homebrew files (.json), and packs shared from Pocket Sheet. Only import books your group owns.</p>'
    +'<label class="fld"><span>Rules year for the new pack</span><select id="srcyrsel">'+[['auto','Guess from the file'],['2014','2014 rules'],['2024','2024 rules']].map(function(o){return '<option value="'+o[0]+'"'+(SRCI.yr===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'
    +'<div class="btns"><button class="btn pri" data-act="srcfile">Import file</button></div>'
    +'<label class="fld wide"><span>Or paste the file\'s text</span><textarea id="srcpaste" rows="4" spellcheck="false" placeholder="&lt;compendium&gt;… or {&quot;spell&quot;:[…]}"></textarea></label>'
    +'<div class="btns"><button class="btn" data-act="srcpaste">Import pasted</button></div>'
    +(SRCI.msg?'<p class="note" role="status">'+esc(SRCI.msg)+'</p>':'')+'</div>';
  return h}
function srcDone(P){var a=SRC_KINDS.map(function(k){var n=(P[k[0]]||[]).length;return n?n+' '+srcNoun(k,n):''}).filter(Boolean).join(', ')||'nothing new';SRCI.msg=(P.merged?'Added to ':'Imported ')+P.name+' ('+P.yr+'): '+a+'.'+(P.skip?' Skipped '+P.skip+' already built in.':'');paintModal();show(P.name,'Imported',a,'')}
function srcFail(e){SRCI.msg='Import failed: '+(e&&e.message?e.message:'that file is not a pack Pocket Sheet can read.');paintModal()}
