/* ---------- v1.7: detailed items (editor, effects from items, magic item presets, extra items) ---------- */
var IE=null,IEOPEN={};
var ITYPES=['Weapon','Armor','Shield','Ammunition','Potion','Scroll','Ring','Rod','Staff','Wand','Wondrous item','Tool','Adventuring gear','Container','Others'];
var IWP=['Ammunition','Finesse','Heavy','Light','Loading','Thrown','Two-Handed','Versatile'];
var ISLOTS=['Head','Neck','Chest','Back','Bracers','Gloves','Belt','Feet','Weapon','Ring'];
var IDMG=['Acid','Bludgeoning','Cold','Fire','Force','Lightning','Necrotic','Piercing','Poison','Psychic','Radiant','Slashing','Thunder'];
var IACT=[['action','Action'],['bonus','Bonus Action'],['reaction','Reaction'],['none','None'],['custom','Custom']];
var ICB=[['init','Initiative'],['speed','Speed (ft)'],['fly','Fly speed (ft)'],['swim','Swim speed (ft)'],['climb','Climb speed (ft)'],['hp','Max HP'],['spa','Spell attack'],['spd','Spell save DC'],['pp','Passive Perception'],['atk','Attack rolls (all attacks)'],['dmg','Damage (all attacks)']];
var ITGK=[['ac','AC'],['atk','To hit'],['dmg','Damage (e.g. 2 or 1d6 fire)'],['sv','Saves'],['ck','Checks'],['speed','Speed'],['init','Initiative']];
var IRC=[['none','No automatic recharge'],['dawn','At dawn'],['long','Long rest'],['short','Short rest'],['sl','Short or long rest']];

function itId(t){if(t&&!t.id)t.id='i'+uid();return t?t.id:''}
function itNeedsAtt(t){return t.ra!=null&&t.ra!==''?!!N(t.ra):itemNeedsAtt0(t)}
function itActive(t){if(!t)return false;return itNeedsAtt(t)?!!N(t.att):!!N(t.eq)}
function itTogs(t){return(t.tg||[]).filter(function(x){return x&&N(x.on)})}
/* numeric bonus from every active item: k = ac, sv, ck (magic bonuses), init, speed, hp, spa, spd, pp, atk, dmg (character bonuses), toggles */
function ftActive(f){if(!f)return false;if(f.needres){var r=(S.res||[]).filter(function(x){return x.n===f.needres&&(x.t||'counter')==='counter'})[0];if(r&&N(r.max)&&N(r.used)>=N(r.max))return false}return true}
/* everything that adds effects right now: active items plus features made or edited in the feature editor */
function fxSrc(){var o=[];(S.items||[]).forEach(function(t){if(itActive(t))o.push(t)});(S.feats||[]).forEach(function(f){if(f&&N(f.cx)&&ftActive(f))o.push(f)});return o}
/* fly / swim / climb speed: the highest one from active items and features (they set the speed, they don't stack) */
/* items read their own text too ("flying speed of 50 feet", "flying speed equal to your walking speed", "properties of a broom of flying");
   features only count when they say "you have a flying speed" (species like Aarakocra). A number typed in Character bonuses always wins. */
var SPDW={fly:'fly(?:ing)?',swim:'swim(?:ming)?',climb:'climb(?:ing)?'},SPDC={};
function spdTxtOf(t,isItem){var x=String(t.dsc||t.d||'');if(isItem&&!x.trim()){var r=itemRefOf(t),e=r&&eGet(S,r);x=e&&e.t||''}return x}
function spdTxt(t,k,isItem){var x=spdTxtOf(t,isItem),key=k+'|'+(isItem?1:0)+'|'+x;if(SPDC[key]!=null)return SPDC[key]==='walk'?N(S.speed)+itemB('speed'):SPDC[key];var w=SPDW[k],v=0;
  if(x&&(isItem||new RegExp('you have an? '+w+' speed','i').test(x))){var m=x.match(new RegExp(w+' speed(?:\\s*(?:of|:|is|=))?\\s*(\\d+)\\s*(?:ft|feet|foot)','i'));
    if(m)v=N(m[1]);else if(new RegExp(w+' speed equal to (?:your|its|the wearer.s|their)?\\s*(?:walking\\s*)?speed','i').test(x))v='walk';else if(k==='fly'&&isItem&&/broom of flying/i.test(x))v=50}
  SPDC[key]=v;return v==='walk'?N(S.speed)+itemB('speed'):v}
function itemSpd(k){var m=0;fxSrc().forEach(function(t){if(t.cb&&t.cb[k]!=null)m=Math.max(m,N(t.cb[k]));else if((S.items||[]).indexOf(t)>=0)m=Math.max(m,spdTxt(t,k,1))});
  (S.feats||[]).forEach(function(f){if(!f.hid&&!(f.cb&&f.cb[k]!=null))m=Math.max(m,spdTxt(f,k,0))});return m}
function itemB(k){var s=0;fxSrc().forEach(function(t){
  if(t.mb&&(k==='ac'||k==='sv'||k==='ck'))s+=N(t.mb[k]);
  if(t.cb&&t.cb[k]!=null)s+=N(t.cb[k]);
  var wpn=itIsWeapon(t);itTogs(t).forEach(function(x){if(k==='dmg'||(k==='atk'&&wpn))return;if(x[k]!=null)s+=N(x[k])})});return s}
function itemDmgStr(){var o='';fxSrc().forEach(function(t){if(t.cb&&N(t.cb.dmg))o+='+'+N(t.cb.dmg);if(t.dmgm){var dv=t.dmgm==='pb'?pb():mod(abv(t.dmgm));if(dv)o+=(dv<0?'':'+')+dv}
  if(itIsWeapon(t))return;itTogs(t).forEach(function(x){var v=String(x.dmg||'').trim();if(v&&v!=='0')o+='+'+v.replace(/^\+/,'')})});return o}
function itOwnDmg(a){var t=atkItem(a);if(!t||!itIsWeapon(t))return '';var o='';itTogs(t).forEach(function(x){var v=String(x.dmg||'').trim();if(v&&v!=='0')o+='+'+v.replace(/^\+/,'')});return o}
/* effective ability score after items (Add N, or Set to N like Gauntlets of Ogre Power) */
function abv(a){var b=N(S.ab[a]),add=0,set=0,allb=0;fxSrc().forEach(function(t){itTogs(t).forEach(function(x){if(N(x.abl))allb=Math.max(allb,N(x.abl))});(t.asi||[]).forEach(function(x){if(!x||x.a!==a)return;
    if(x.m==='set')set=Math.max(set,N(x.v));else{var v=N(x.v);if(x.cap)v=Math.max(0,Math.min(v,N(x.cap)-b-add));add+=v}})});
  var v=b+add;if(allb&&v<20)v=Math.min(20,v+allb);return set>v?set:v}
function itemSkB(n){var s=0;fxSrc().forEach(function(t){(t.skb||[]).forEach(function(x){if(x&&x.s===n)s+=N(x.v)});itTogs(t).forEach(function(x){if((x.sks||[]).indexOf(n)>=0)s+=N(x.skv)})});return s}
function itemAbCk(a){return itemSkB(a)}
function ftSkP(n){var p=0;fxSrc().forEach(function(t){if((t.ske||[]).indexOf(n)>=0)p=2;else if(p<1&&(t.skp||[]).indexOf(n)>=0)p=1});return p}
function ftSkH(n){return fxSrc().some(function(t){return(t.skh||[]).indexOf(n)>=0})}
function ftSvB(a){var s=0;fxSrc().forEach(function(t){if(t.svb)s+=N(t.svb[a])});return s}
function ftAdv(n){var ab=(SKILLS.filter(function(k){return k[0]===n})[0]||[])[1];return fxSrc().some(function(t){return(t.skadv||[]).indexOf(n)>=0||(ab&&(t.skadv||[]).indexOf(ab)>=0)||itTogs(t).some(function(x){return N(x.adv)&&(x.sks||[]).indexOf(n)>=0})})}
function ftInitAdv(){var a=0,d=0;fxSrc().forEach(function(t){if(t.inadv==='adv')a=1;if(t.inadv==='dis')d=1});return a&&!d?' adv':d&&!a?' dis':''}
function ftAcx(){var s=0;fxSrc().forEach(function(t){(t.acx||[]).forEach(function(a){s+=mod(abv(a))})});return s}
function hpMax(){return N(S.hp.max)+itemB('hp')}
function atkAb(t){if(N(t.fin))return mod(abv('dex'))>mod(abv('str'))?'dex':'str';return t.ab||'str'}
function dmgAb(t){return N(t.fin)?atkAb(t):(t.dab||atkAb(t))}
function atkItem(t){if(!t||!t.iid)return null;for(var i=0;i<S.items.length;i++)if(S.items[i].id===t.iid)return S.items[i];return null}
function itemAtkB(t){var it=atkItem(t);if(!it)return 0;var s=N(it.hitb)+(it.mb?N(it.mb.w):0);if(itIsWeapon(it))itTogs(it).forEach(function(x){s+=N(x.atk)});return s}
function itemDmgB(t){var it=atkItem(t);return it&&it.mb?N(it.mb.w):0}

/* ---------- resources from items (charges and custom resources) ---------- */
function itRec(rc){return rc==='short'?{s:1,l:0}:rc==='sl'?{s:1,l:1}:rc==='long'||rc==='dawn'?{s:0,l:1}:{s:0,l:0}}
function itPartial(ch){var a=String(ch&&ch.rca||'').trim();return !!a&&!/^all$/i.test(a)}
(function(){
  var _rd=resDefs;resDefs=function(c){var d=_rd(c);(c.items||[]).forEach(function(t){itId(t);
      if(t.ch&&N(t.ch.mx)>0)d.push({k:'it:'+t.id+':ch',n:(t.n||'Item')+' charges',max:N(t.ch.mx),rest:'long'});
      (t.crs||[]).forEach(function(r,j){if(r&&String(r.n||'').trim()&&N(r.mx)>0)d.push({k:'it:'+t.id+':r'+j,n:r.n,max:N(r.mx),rest:'long'})})});
    (c.feats||[]).forEach(function(f){if(!N(f.cx))return;itId(f);(f.crs||[]).forEach(function(r,j){if(r&&String(r.n||'').trim()&&N(r.mx)>0)d.push({k:'ft:'+f.id+':r'+j,n:r.n,max:N(r.mx),rest:'long'})})});return d};
  var _sr=syncRes;syncRes=function(c){_sr(c);(c.res||[]).forEach(function(r){var fm=/^ft:([^:]+):r(\d+)$/.exec(r.k||'');if(fm){var ff=(c.feats||[]).filter(function(x){return x.id===fm[1]})[0],fr=ff&&ff.crs&&ff.crs[+fm[2]];if(fr){r.rec=itRec(fr.rc||'long');r.rl='';r.item=ff.n}return}var m=/^it:([^:]+):(ch|r(\d+))$/.exec(r.k||'');if(!m)return;
      var t=(c.items||[]).filter(function(x){return x.id===m[1]})[0];if(!t)return;
      if(m[2]==='ch'){var rc=(t.ch&&t.ch.rc)||'none';r.rec=itPartial(t.ch)?{s:0,l:0}:itRec(rc);r.rl=(IRC.filter(function(x){return x[0]===rc})[0]||['',''])[1]+(itPartial(t.ch)?' (regain '+t.ch.rca+')':'');r.item=t.n}
      else{var cr=t.crs[+m[3]]||{};r.rec=itRec(cr.rc||'long');r.rl='';r.item=t.n}})};
  var _rl=recLabel;recLabel=function(r){return r&&r.rl?r.rl:_rl(r)};
  var _rest=rest;rest=function(k){(S.items||[]).forEach(function(t){if(!t.ch||!N(t.ch.mx)||!itPartial(t.ch))return;var rc=t.ch.rc||'none';
      if(!(k==='long'&&/dawn|long|sl/.test(rc)||k!=='long'&&/short|sl/.test(rc)))return;
      var r=(S.res||[]).filter(function(x){return x.k==='it:'+t.id+':ch'})[0];if(!r)return;var g=rollExpr(t.ch.rca);var n=g?g.total:N(t.ch.rca);r.used=Math.max(0,N(r.used)-Math.max(0,n))});
    return _rest(k)};
})();
function itResFor(t,suffix){return(S.res||[]).filter(function(x){return x.k==='it:'+itId(t)+':'+suffix})[0]||null}

/* ---------- attacks and spells linked to items ---------- */
function itIsWeapon(t){return !!((t.dm||[]).some(function(x){return x&&String(x.f||'').trim()}))}
function itProf(t){var L=proList();if(L.indexOf(norm(t.n||''))>=0)return 1;return L.indexOf(norm(N(t.mar)?'martial weapons':'simple weapons'))>=0?1:0}
function itSyncAtk(t){itId(t);var a=null,ai=-1;S.attacks.forEach(function(x,i){if(ai<0&&x.iid===t.id){a=x;ai=i}});
  if(ai<0)S.attacks.forEach(function(x,i){if(ai<0&&!x.iid&&((t.ref&&x.ref===t.ref)||(t.n&&String(x.n||'').toLowerCase()===String(t.n).toLowerCase()))){a=x;ai=i}});
  if(!itIsWeapon(t)){if(ai>=0&&a.iid===t.id)S.attacks.splice(ai,1);return}
  if(!a){a={n:'',ab:'str',pro:itProf(t),misc:0,dmgb:0,dmg:'',type:'',auto:1,by:'item'};S.attacks.push(a)}
  var rows=(t.dm||[]).filter(function(x){return x&&String(x.f||'').trim()}),r0=rows[0];
  a.iid=t.id;a.auto=1;a.n=t.n||'Weapon';a.ab=t.hab||'str';a.dab=t.dab||'';a.fin=N(t.fin)?1:0;a.dice=String(r0.f).trim();a.nomod=r0.m===0||r0.m==='0'?1:0;
  a.type=String(r0.t||'').toLowerCase()+(t.vd?' · versatile '+t.vd:'')+(t.rng?' · range '+t.rng:'')+(t.rch?' · reach '+t.rch:'');
  a.xd=rows.slice(1).map(function(x){return '+'+String(x.f).trim()+(x.t?' '+String(x.t).toLowerCase():'')}).join('')}
function itSpellName(n){n=String(n||'').trim();if(!n)return '';var hit=(allSpells()||[]).filter(function(s){return s.bn.toLowerCase()===n.replace(/\s*\((2014|2024)\)$/,'').toLowerCase()});
  if(!hit.length)return n;if(/\((2014|2024)\)$/.test(n))return n;var pick=hit.filter(function(s){return s.ye===S.ed})[0]||hit[0];return pick.n}
function itSpells(t){itId(t);var want=(t.spl||[]).map(function(x){return itSpellName(x&&x.n)}).filter(Boolean);
  S.sp.list=S.sp.list.filter(function(s){return !(s.iid===t.id&&want.indexOf(s.n)<0)});
  want.forEach(function(n,j){addSpellTo(S,n,1);S.sp.list.forEach(function(x){if(x.n===n){x.tags=uniq((x.tags||[]).concat(['Item']));x.from=t.n||'Item';x.iid=t.id;x.by=x.by||'auto';
    var c=(t.spl[j]||{}).c;if(c!=null&&c!=='')x.inote=N(c)+' charge'+(N(c)===1?'':'s')}})})}
function itCleanup(){if(!S||!S.items)return;var ids={};S.items.forEach(function(t){if(t.id)ids[t.id]=1});(S.feats||[]).forEach(function(f){if(f&&f.id)ids[f.id]=1});
  var a0=S.attacks.length;S.attacks=S.attacks.filter(function(a){return !a.iid||ids[a.iid]});
  if(S.sp&&S.sp.list)S.sp.list=S.sp.list.filter(function(s){return !s.iid||ids[s.iid]});return a0!==S.attacks.length}
(function(){var _r=render;render=function(){try{itCleanup()}catch(x){}return _r.apply(this,arguments)}})();

/* ---------- warnings, stats, tags, summary for detailed items ---------- */
(function(){
  var _w=itemWarn;itemWarn=function(t){var s=N(t.cx)&&!t.ref?'':_w(t),w=[];
    (t.req||[]).forEach(function(r){if(r&&r.a&&N(r.v)&&abv(r.a)<N(r.v))w.push('Needs '+r.a.charAt(0).toUpperCase()+r.a.slice(1)+' '+N(r.v))});
    if(N(t.eq)&&(t.slots||[]).length){(t.slots||[]).forEach(function(sl){var lim=sl==='Ring'||sl==='Weapon'?2:1,n=0;S.items.forEach(function(o){if(N(o.eq)&&(o.slots||[]).indexOf(sl)>=0)n++});if(n>lim)w.push(sl+' slot full')})}
    if(N(t.cur))w.push('Cursed');
    return s+w.map(function(x){return ' <span class="tag cust">'+esc(x)+'</span>'}).join('')};
  var _st=itemStat;itemStat=function(t){if(!N(t.cx))return _st(t);var x=[];var r0=(t.dm||[]).filter(function(d){return d&&String(d.f||'').trim()})[0];
    if(r0)x.push(String(r0.f).trim()+' '+String(r0.t||'').toLowerCase()+(t.mb&&N(t.mb.w)?' (+'+N(t.mb.w)+')':''));
    if(t.iac!=null&&t.iac!==''){x.push((N(t.iacb)||t.ty==='Shield'?'+'+N(t.iac)+' AC':'AC '+N(t.iac)+((t.acab||[]).length?' + '+t.acab.map(function(a){return a.charAt(0).toUpperCase()+a.slice(1)}).join(' + ')+(t.acmx!==''&&t.acmx!=null?' (max '+N(t.acmx)+')':''):'')))}
    var r=t.ch&&N(t.ch.mx)?itResFor(t,'ch'):null;if(r)x.push(Math.max(0,N(r.max)-N(r.used))+'/'+N(r.max)+' charges');
    var fx=itFxText(t);if(fx)x.push(fx);
    var nl=Array.isArray(t.noteL)?t.noteL.length:0;if(nl)x.push(nl+(nl===1?' note':' notes'));
    return x.length?' · '+esc(x.join(' · ')):''};
  var _tg=itemAutoTags;itemAutoTags=function(t){var r=_tg(t).slice();var ty=t.ty||'';
    if(N(t.cx)){var M={Weapon:'Weapon',Armor:'Armor',Shield:'Armor',Ammunition:'Ammo',Potion:'Potion',Scroll:'Scroll',Ring:'Ring',Rod:'Rod',Staff:'Staff',Wand:'Wand','Wondrous item':'Wondrous',Tool:'Tool',Container:'Container'};if(M[ty])r.push(M[ty]);
      if(/Potion|Scroll|Ammunition/.test(ty))r.push('Consumable');if(N(t.ra)||t.mb&&(N(t.mb.w)||N(t.mb.ac)||N(t.mb.sv)||N(t.mb.ck))||(t.ch&&N(t.ch.mx)))r.push('Magic')}
    if(N(t.ctn))r.push('Container');if(N(t.uq))r.push('Unique');return uniq(r)};
})();
var itemNeedsAtt0=itemNeedsAtt;itemNeedsAtt=function(t){return itNeedsAtt(t)};
function itTgText(x){var o=ITGK.filter(function(k){return k[0]==='dmg'?String(x.dmg||'').trim():N(x[k[0]])}).map(function(k){return k[0]==='dmg'?'+'+String(x.dmg).replace(/^\+/,'')+' damage':fmt(N(x[k[0]]))+' '+k[1].toLowerCase()});
  if((x.sks||[]).length)o.push((N(x.skv)?fmt(N(x.skv))+' ':'')+(N(x.adv)?'advantage on ':'')+x.sks.join(', '));if(N(x.abl))o.push(fmt(N(x.abl))+' to all ability scores (max 20)');return o.join(' · ')}
function itFxText(t){var o=[];if(t.mb){if(N(t.mb.ac))o.push(fmt(N(t.mb.ac))+' AC');if(N(t.mb.sv))o.push(fmt(N(t.mb.sv))+' saves');if(N(t.mb.ck))o.push(fmt(N(t.mb.ck))+' checks')}
  ICB.forEach(function(k){if(t.cb&&N(t.cb[k[0]]))o.push(fmt(N(t.cb[k[0]]))+' '+k[1].replace(/ \(.*\)$/,'').replace(/^[A-Z][a-z]/,function(c){return c.toLowerCase()}))});
  (t.skb||[]).forEach(function(x){if(x&&x.s&&N(x.v))o.push(fmt(N(x.v))+' '+x.s)});
  (t.asi||[]).forEach(function(x){if(x&&x.a&&N(x.v))o.push(x.m==='set'?x.a.toUpperCase()+' '+N(x.v):x.a.toUpperCase()+' '+fmt(N(x.v)))});
  return o.join(', ')}
function itPriceCp(t){var p=t.pr||{};return N(p.cp)+N(p.sp)*10+N(p.ep)*50+N(p.gp)*100+N(p.pp)*1000}
itemsSummary=function(){var n=0,cp=0;S.items.forEach(function(t){var q=N(t.q);n+=q;var c=itPriceCp(t);if(!c){var e=eGet(S,itemRefOf(t))||(itemByName(t.n)?eGet(S,itemByName(t.n)):null);if(e)c=costCp(e.c)}cp+=c*q});
  return S.items.length?'<p class="note isum">'+S.items.length+' entr'+(S.items.length===1?'y':'ies')+' · '+n+' item'+(n===1?'':'s')+(cp?' · worth about '+(cp>=100?Math.round(cp/100)+' gp':cp+' cp'):'')+'</p>':''};
function itInnerW(t){return(t.inn||[]).reduce(function(a,x){return a+N(x&&x.q)*N(x&&x.w)},0)}

/* items that take an action show up in Actions, Bonus actions and Reactions */
(function(){var _al=actList;actList=function(kind){var out=_al(kind),H=S.hid||{};(S.items||[]).forEach(function(t,i){if(t.act!==kind||!t.n)return;var key='i:'+itId(t);if(H[key])return;
  out.push({key:key,n:t.n,tag:'Item',text:clean(t.dsc||itFxText(t)||'').replace(/\s+/g,' ').slice(0,400),linked:1})});
  (S.feats||[]).forEach(function(f){if(!N(f.cx)||f.act!==kind||!f.n||f.hid)return;var key='fa:'+itId(f);if(H[key]||out.some(function(o){return o.n===f.n}))return;out.push({key:key,n:f.n,tag:'Feature',text:clean(f.d||'').replace(/\s+/g,' ').slice(0,400),linked:1})});return out}})();

/* attack rows for items that use ammo, charges or a resource get a Use button */
function itUseBtn(a,i){var t=atkItem(a);if(!t)return '';if(!(N(t.cqa)||(t.ch&&N(t.ch.cca)&&N(t.ch.mx))||t.lres))return '';
  return '<button class="btn sm" data-act="iuse" data-i="'+i+'" aria-label="Use '+esc(t.n)+'">Use</button>'}
function itUse(i){var a=S.attacks[i],t=atkItem(a);if(!t)return;var msg=[];
  if(N(t.cqa)){if(N(t.q)<=0){toastErr((t.n||'Item')+': none left');return}t.q=N(t.q)-1;msg.push(N(t.q)+' left')}
  if(t.ch&&N(t.ch.cca)&&N(t.ch.mx)){var r=itResFor(t,'ch');if(r){if(N(r.used)>=N(r.max)){toastErr((t.n||'Item')+': no charges left');return}r.used=N(r.used)+1;msg.push((N(r.max)-N(r.used))+' charges left')}}
  if(t.lres){var lr=(S.res||[]).filter(function(x){return x.n===t.lres})[0];if(lr&&N(lr.max)){if(N(lr.used)>=N(lr.max)){toastErr(lr.n+': none left');return}lr.used=N(lr.used)+1;msg.push(lr.n+' '+(N(lr.max)-N(lr.used))+' left')}}
  show(t.n||'Item','Used',msg.join(', '));touch();render()}

/* ---------- the detailed item editor (Add item, Edit details) ---------- */
function ieBlank(){return{n:'',q:1,w:0,eq:0,cx:1,ty:'Others',dsc:'',prp:'',wp:[],rng:'',rch:'',cqa:0,slots:[],iac:'',iacb:0,acab:['dex'],acmx:'',sd:0,
  dab:'str',hab:'str',fin:0,hitb:0,vd:'',dm:[],mar:0,req:[],pr:{pp:0,gp:0,ep:0,sp:0,cp:0},act:'none',actc:'',mb:{w:0,ac:0,sv:0,ck:0},cb:{},tg:[],asi:[],
  skb:[],rvi:{res:[],vul:[],imm:[],cim:[]},ra:0,att:0,cur:0,uq:0,ctn:0,ch:{mx:0,rc:'none',rct:'',rca:'',cca:0},lres:'',spl:[],inn:[],crs:[],by:'user'}}
function ieFill(t){var b=ieBlank();Object.keys(b).forEach(function(k){if(t[k]==null)t[k]=b[k]});['mb','pr','rvi','ch'].forEach(function(k){Object.keys(b[k]).forEach(function(q){if(t[k][q]==null)t[k][q]=b[k][q]})});return t}
function iePrice(c){var m=String(c||'').replace(/,/g,'').match(/([\d.]+)\s*(cp|sp|ep|gp|pp)/i),p={pp:0,gp:0,ep:0,sp:0,cp:0};if(m)p[m[2].toLowerCase()]=+m[1];return p}
/* first time a book item is opened in the editor: copy its book stats in so the editor shows them */
function ieFromBook(t){var e=eGet(S,itemRefOf(t));if(!e)return t;
  var mt=String(e.mt||'').toLowerCase();
  t.ty=e.k==='w'?'Weapon':e.k==='a'?(e.ar==='Shield'?'Shield':'Armor'):/ring/.test(mt)?'Ring':/rod/.test(mt)?'Rod':/staff/.test(mt)?'Staff':/wand/.test(mt)?'Wand':/potion/.test(mt)?'Potion':/scroll/.test(mt)?'Scroll':/armor/.test(mt)?'Armor':/weapon/.test(mt)?'Weapon':/wondrous/.test(mt)?'Wondrous item':(e.g||[]).some(function(g){return /tool|instrument|gaming/.test(g)})?'Tool':(e.g||[]).some(function(g){return /ammunition/.test(g)})?'Ammunition':'Adventuring gear';
  if(e.k==='w'){t.wp=(e.p||[]).map(function(p){return String(p).replace(/\s*\(.*$/,'')}).map(function(p){var h=IWP.filter(function(x){return x.toLowerCase()===p.toLowerCase()})[0];return h||''}).filter(Boolean);
    var rm=(e.p||[]).join(' ').match(/range\s*([\d/]+)/i);t.rng=rm?rm[1]:(e.rg==='Ranged'&&e.rn?String(e.rn):'');t.rch=(e.p||[]).some(function(p){return /reach/i.test(p)})?'10 ft.':'';
    t.dm=[{f:e.d,m:1,t:e.dt}];t.vd=e.th||'';t.mar=e.wc==='Martial'?1:0;t.fin=e.rg==='Ranged'||(e.p||[]).indexOf('Finesse')>=0?1:0;t.hab=t.dab=e.rg==='Ranged'?'dex':'str';t.slots=['Weapon']}
  if(e.k==='a'){if(e.ar==='Shield'){t.iac=e.ac;t.iacb=1;t.acab=[]}else{t.iac=e.ac;t.acab=e.dx?['dex']:[];t.acmx=e.dx?(e.mx!=null?e.mx:(e.ar==='Medium'?2:'')):''}t.sd=e.sd?1:0;if(N(e.st))t.req=[{a:'str',v:N(e.st)}];if(e.ar!=='Shield')t.slots=['Chest']}
  if(e.at)t.ra=1;if(e.c)t.pr=iePrice(e.c);if(N(e.w)&&!N(t.w))t.w=e.w;
  itPreset(t,e.n,e.fx);return t}
function ieOpen(i){var t;if(i==null||i<0){t=ieBlank();IE={i:-1,it:t}}
  else{var src=S.items[i];if(!src)return;t=JSON.parse(JSON.stringify(src));if(!N(t.cx)){ieFill(t);ieFromBook(t);t.cx=1}else ieFill(t);IE={i:i,it:t}}
  IEOPEN={basic:1,adv:i==null||i<0?0:1};MOD='ie';paintModal()}
function xin(p,l,o){o=o||{};var v=getp(IE.it,p);return '<label class="fld'+(o.c?' '+o.c:'')+'"><span>'+l+'</span><input data-x="'+p+'"'+(o.num?' data-t="num" type="number" inputmode="numeric"':o.nm?' type="text" inputmode="numeric"':' type="text"')+' value="'+esc(v==null?'':v)+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.max?' maxlength="'+o.max+'"':'')+' autocomplete="off"></label>'}
function xsel(p,l,opts,o){o=o||{};var v=getp(IE.it,p);return '<label class="fld'+(o.c?' '+o.c:'')+'"><span>'+l+'</span><select data-x="'+p+'" data-r="1">'+opts.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select></label>'}
function xtog(p,l,h){var on=!!N(getp(IE.it,p));return '<div class="xrow"><span><b>'+l+'</b>'+(h?'<small>'+h+'</small>':'')+'</span><button class="xchk'+(on?' on':'')+'" data-act="iet" data-p="'+p+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(l)+'"></button></div>'}
function xchips(p,list,one){var cur=getp(IE.it,p);return '<div class="chips">'+list.map(function(x){var v=Array.isArray(x)?x[0]:x,lb=Array.isArray(x)?x[1]:x,on=one?String(cur)===String(v):(cur||[]).indexOf(v)>=0;
  return '<button class="chip'+(on?' on':'')+'" data-act="'+(one?'ie1':'iea')+'" data-p="'+p+'" data-v="'+esc(v)+'" aria-pressed="'+on+'">'+esc(lb)+'</button>'}).join('')+'</div>'}
function xgrp(k,title,sub,body){var o=!!IEOPEN[k];return '<details class="xg" data-ieg="'+k+'"'+(o?' open':'')+'><summary><b>'+title+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</summary><div class="xgb">'+body+'</div></details>'}
var IEAB=ABILS.map(function(a){return[a,AN[a]]});
function ieHitAuto(){var t=IE.it,ab=N(t.fin)?(mod(abv('dex'))>mod(abv('str'))?'dex':'str'):(t.hab||'str');return mod(abv(ab))+(itProf(t)?pb():0)+N(t.hitb)+N(t.mb.w)}
function ieHTML(){var t=IE.it,isNew=IE.i<0,h='';
  if(IE.lty!==t.ty){if(t.ty==='Weapon'){if(!t.dm.length)t.dm.push({f:'',m:1,t:'Slashing'});IEOPEN.wpn=1;if(!(t.slots||[]).length)t.slots=['Weapon']}
    if(t.ty==='Armor'||t.ty==='Shield'){IEOPEN.arm=1;if(t.ty==='Shield'&&(t.iac===''||t.iac==null)){t.iac=2;t.iacb=1}}
    if(/Ring|Rod|Staff|Wand|Wondrous/.test(t.ty))IEOPEN.mb=1;IE.lty=t.ty}
  h+='<div class="sheet tall iesheet" role="dialog" aria-modal="true" aria-label="'+(isNew?'New item':'Edit item')+'"><div class="sh-h"><h3>'+(isNew?'New item':'Edit item')+'</h3><button class="btn" data-act="iecancel">Cancel</button></div>';
  h+=xin('n','Name',{c:'wide',ph:'e.g. Staff of Healing'})+'<label class="fld wide"><span>Description</span><textarea data-x="dsc" rows="5" maxlength="5000" placeholder="What the item does">'+esc(t.dsc||'')+'</textarea></label>';
  /* basics */
  var b='<div class="line">'+xsel('ty','Type',ITYPES.map(function(x){return[x,x]}),{c:'grow'})+xin('q','Quantity',{num:1,c:'s'})+xin('w','Weight (lb)',{num:1,c:'s'})+'</div>'
    +xtog('eq','Equipped','Bonuses from this item count while it\'s equipped'+(itNeedsAtt(t)?' and attuned':''))
    +'<div class="fld"><span>Equippable slots</span></div><p class="hint" style="margin:0 0 4px">Pick where it\'s worn. Two items in the same slot get a warning (rings and weapons allow two).</p>'+xchips('slots',ISLOTS)
    +'<div class="fld" style="margin-top:8px"><span>Activation</span></div>'+xchips('act',IACT,1)+(t.act==='custom'?xin('actc','Custom activation',{c:'wide',ph:'e.g. 1 minute, when you take damage'}):'')
    +'<p class="hint" style="margin:4px 0 0">Action, Bonus Action and Reaction items show up in those lists on the Basic tab.</p>'
    +xin('prp','Properties',{c:'wide',max:100,ph:'e.g. silvered, glows in dim light'})
    +'<div class="fld" style="margin-top:8px"><span>Price</span></div><div class="ieprice">'+['pp','gp','ep','sp','cp'].map(function(c){return xin('pr.'+c,c.toUpperCase(),{num:1})}).join('')+'</div>';
  h+=xgrp('basic','Basics',t.ty,b);
  /* weapon */
  var wsum=itIsWeapon(t)?(t.dm.filter(function(d){return String(d.f||'').trim()}).map(function(d){return d.f+' '+String(d.t||'').toLowerCase()}).join(' + ')):'not a weapon';
  var w='<div class="fld"><span>Weapon properties</span></div>'+xchips('wp',IWP)+'<div class="line">'+xin('rng','Range',{ph:'e.g. 30/120',c:'grow'})+xin('rch','Reach',{ph:'e.g. 10 ft.',c:'grow'})+'</div>'
    +xtog('cqa','Consume quantity on attack','Each Use on the attack takes 1 off the quantity (arrows, darts)')
    +'<div class="fld" style="margin-top:8px"><span>Damage attribute</span></div>'+xchips('dab',IEAB,1)
    +'<div class="fld" style="margin-top:8px"><span>Hit bonus attribute</span></div>'+xchips('hab',IEAB,1)
    +xtog('fin','Uses Dexterity','For finesse or ranged weapons: uses the higher of Str or Dex')
    +'<div class="line" style="align-items:flex-end"><div class="fld s2"><span>Hit bonus (auto)</span><div class="rov">'+fmt(ieHitAuto())+'</div></div>'+xin('hitb','Extra hit bonus',{num:1,c:'s2'})+'</div>'
    +xin('vd','Versatile damage',{c:'wide',ph:'Damage when used two-handed (e.g. 1d10)'})
    +'<div class="line" style="justify-content:space-between;margin-top:10px"><b>Damage</b><button class="btn sm" data-act="ierow" data-l="dm">+ Add damage</button></div>'
    +(t.dm.length?t.dm.map(function(d,j){return '<div class="iedmg">'+xin('dm.'+j+'.f','Formula',{ph:'e.g. 1d8, 2d6',c:'grow'})+xsel('dm.'+j+'.t','Damage type',IDMG.map(function(x){return[x,x]}),{c:'s2'})
      +'<button class="btn dng sm" data-act="iedel" data-l="dm" data-j="'+j+'" aria-label="Remove damage">−</button>'+xtog('dm.'+j+'.m','Use attribute modifier','Add the damage attribute\'s modifier'+(j?' (usually only on the first)':''))+'</div>'}).join(''):'<p class="hint">No damage yet. Add damage to make this item an attack on the Basic tab.</p>')
    +xtog('mar','Martial weapon','Off means simple weapon (used to check proficiency)');
  h+=xgrp('wpn','Weapon',wsum,w);
  /* armor */
  var a='<div class="line" style="align-items:flex-end">'+xin('iac','Armor class (AC)',{nm:1,ph:'Enter AC value',c:'grow'})+'</div>'+xtog('iacb','+Bonus','Adds the number to your AC instead of setting it (like a ring or shield)')
    +(N(t.iacb)||t.ty==='Shield'?'':'<div class="fld" style="margin-top:8px"><span>Attributes adding to AC</span></div>'+xchips('acab',IEAB)+xin('acmx','Max from attributes',{nm:1,ph:'blank = no max (medium armor: 2)'}))
    +xtog('sd','Stealth disadvantage');
  h+=xgrp('arm','Armor',t.iac!==''&&t.iac!=null?(t.ty==='Shield'||N(t.iacb)?'+'+t.iac+' AC':'AC '+t.iac):'no AC',a);
  /* requirements */
  var rq=(t.req||[]).map(function(r,j){return '<div class="line" style="align-items:flex-end">'+xsel('req.'+j+'.a','Ability',IEAB,{c:'grow'})+xin('req.'+j+'.v','Minimum',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="req" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">No ability requirements set.</p>';
  h+=xgrp('req','Requirements',(t.req||[]).length?(t.req.length+' set'):'none',rq+'<button class="btn" data-act="ierow" data-l="req">+ Add requirement</button>');
  /* magic bonuses */
  var mb='<div class="grid2">'+xin('mb.w','Weapon magic bonus (+1, +2...)',{num:1})+xin('mb.ac','Armor class bonus',{num:1})+xin('mb.sv','Saving throw bonus',{num:1})+xin('mb.ck','Ability check bonus',{num:1})+'</div><p class="hint">The weapon bonus adds to this item\'s attack and damage. The rest apply to your whole sheet while the item is active. If you typed your AC by hand (Auto AC off), the AC bonus isn\'t added for you.</p>';
  h+=xgrp('mb','Magic bonuses',itFxText({mb:t.mb})||'none',mb);
  /* skill bonuses */
  var skb=(t.skb||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xsel('skb.'+j+'.s','Skill',SKILLS.map(function(k){return[k[0],k[0]+' ('+k[1].toUpperCase()+')']}),{c:'grow'})+xin('skb.'+j+'.v','Bonus',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="skb" data-j="'+j+'" aria-label="Remove skill bonus">−</button></div>'}).join('')||'<p class="hint">A bonus to one skill, like +1 Performance from a costume or +5 Sleight of Hand from Gloves of Thievery. It also counts toward Passive Perception.</p>';
  h+=xgrp('skb','Skill bonuses',(t.skb||[]).length?(t.skb.filter(function(x){return x&&x.s}).map(function(x){return fmt(N(x.v))+' '+x.s}).join(', ')):'none',skb+'<button class="btn" data-act="ierow" data-l="skb">+ Add skill bonus</button>');
  /* character bonuses */
  var cbk=Object.keys(t.cb||{}).filter(function(k){return t.cb[k]!=null});
  var cbb=xchips('_cbsel',ICB.map(function(k){return[k[0],k[1]]}))+cbk.map(function(k){var lb=(ICB.filter(function(x){return x[0]===k})[0]||[k,k])[1];return '<div class="line" style="align-items:flex-end">'+xin('cb.'+k,lb,{num:1,c:'grow'})+'</div>'}).join('');
  h+=xgrp('cb','Character bonuses',cbk.length?cbk.map(function(k){return (ICB.filter(function(x){return x[0]===k})[0]||[k,k])[1].replace(/ \(.*\)$/,'')}).join(', '):'None selected',cbb);
  /* toggleable effects */
  var tg=(t.tg||[]).map(function(x,j){return '<div class="iecard"><div class="line" style="align-items:flex-end">'+xin('tg.'+j+'.n','Effect name',{c:'grow',ph:'e.g. Flame Tongue lit'})+'<button class="btn dng sm" data-act="iedel" data-l="tg" data-j="'+j+'">−</button></div>'+xtog('tg.'+j+'.on','On right now')
    +'<div class="grid3">'+ITGK.map(function(k){return xin('tg.'+j+'.'+k[0],k[1],k[0]==='dmg'?{ph:'1d6 fire'}:{num:1})}).join('')+'</div></div>'}).join('')||'<p class="hint">Effects you can switch on and off, like a sword\'s flames or a rage bonus. Toggle them here or in Attack modifiers.</p>';
  h+=xgrp('tg','Toggleable effects',(t.tg||[]).length?t.tg.length+' effect'+(t.tg.length===1?'':'s'):'',tg+'<button class="btn" data-act="ierow" data-l="tg">+ Add effect</button>');
  /* ability score increases */
  var asi=(t.asi||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xsel('asi.'+j+'.a','Ability',IEAB,{c:'grow'})+xsel('asi.'+j+'.m','How',[['add','Add'],['set','Set to']],{c:'s2'})+xin('asi.'+j+'.v','Value',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="asi" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">Add for Ioun stones and tomes (+2 Wisdom). Set to for Gauntlets of Ogre Power or Belts of Giant Strength (Strength 19). Set to never lowers your score.</p>';
  h+=xgrp('asi','Ability score increases',(t.asi||[]).length?itFxText({asi:t.asi}):'',asi+'<button class="btn" data-act="ierow" data-l="asi">+ Add increase</button>');
  /* resistances */
  var rv=[['res','Resistances'],['vul','Vulnerabilities'],['imm','Immunities']].map(function(k){return '<div class="fld"><span>'+k[1]+'</span></div>'+xchips('rvi.'+k[0],IDMG)}).join('')+'<div class="fld"><span>Condition immunities</span></div>'+xchips('rvi.cim',CONDS);
  var rvn=['res','vul','imm','cim'].reduce(function(a,k){return a+(t.rvi[k]||[]).length},0);
  h+=xgrp('rvi','Resistances / Vulnerabilities / Immunities',rvn?rvn+' selected':'None selected',rv);
  /* flags */
  h+=xgrp('flags','Attunement and flags',[N(t.ra)?'needs attunement':'',N(t.att)?'attuned':'',N(t.cur)?'cursed':'',N(t.uq)?'unique':'',N(t.ctn)?'container':''].filter(Boolean).join(', '),
    xtog('ra','Requires attunement')+xtog('att','Attuned','Attuned '+attCount()+' of '+attMax())+xtog('cur','Cursed')+xtog('uq','Unique')+xtog('ctn','Container','Lets you list the items inside it'));
  /* charges */
  var rs=(S.res||[]).filter(function(r){return(r.t||'counter')==='counter'&&!/^it:/.test(r.k||'')}).map(function(r){return[r.n,r.n]});
  var ch='<div class="line">'+xin('ch.mx','Total charges',{num:1,c:'s2'})+xsel('ch.rc','Recharge condition',IRC,{c:'grow'})+'</div>'+xin('ch.rct','Recharge note',{c:'wide',ph:'e.g. d6, short rest, per day'})+xin('ch.rca','Recharge amount or range',{c:'wide',ph:'e.g. ALL, 1d6+4 (blank = all)'})
    +xtog('ch.cca','Consume charges on attack','Each Use on the attack spends 1 charge')
    +xsel('lres','Consume resource on attack',[['','Not linked']].concat(rs))
    +'<p class="hint">Charges show up as a counter under Resources on the Basic tab and refill on the rest you pick. A partial amount like 1d6+4 is rolled for you.</p>';
  h+=xgrp('ch','Magic item charges',N(t.ch.mx)?N(t.ch.mx)+' charges':'none',ch);
  /* spells */
  var spn=uniq((allSpells()||[]).map(function(s){return s.bn})).sort();
  var sp=(t.spl||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xin('spl.'+j+'.n','Spell',{c:'grow',ph:'Start typing a spell'}).replace('autocomplete="off"','autocomplete="off" list="iespl"')+xin('spl.'+j+'.c','Charges',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="spl" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">No spells attached to this item.</p>';
  h+=xgrp('spl','Attached spells',(t.spl||[]).length?t.spl.map(function(x){return x.n}).filter(Boolean).join(', '):'none',sp+'<datalist id="iespl">'+spn.map(function(n){return '<option value="'+esc(n)+'">'}).join('')+'</datalist><button class="btn" data-act="ierow" data-l="spl">+ Add spell</button><p class="hint">Attached spells go on your Spells tab tagged Item and don\'t count against your prepared spells.</p>');
  /* items inside */
  if(N(t.ctn)){var inn=(t.inn||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xin('inn.'+j+'.n','Item',{c:'grow'})+xin('inn.'+j+'.q','Qty',{num:1,c:'s'})+xin('inn.'+j+'.w','Lb',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="inn" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">Empty.</p>';
    h+=xgrp('inn','Items inside',(t.inn||[]).length+' items',inn+'<button class="btn" data-act="ierow" data-l="inn">+ Add item inside</button><p class="hint">Their weight counts toward what you carry. For a Bag of Holding, leave the weight at 0.</p>')}
  /* custom resources */
  var cr=(t.crs||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xin('crs.'+j+'.n','Resource',{c:'grow',ph:'e.g. Free Channel Divinity'})+xin('crs.'+j+'.mx','Uses',{num:1,c:'s'})+xsel('crs.'+j+'.rc','Refills',IRC,{c:'s2'})+'<button class="btn dng sm" data-act="iedel" data-l="crs" data-j="'+j+'">−</button></div>'}).join('');
  h+=xgrp('crs','Custom resources',(t.crs||[]).length?t.crs.map(function(x){return x.n}).filter(Boolean).join(', '):'',cr+'<p class="hint">Uses that get spent and recovered, like Bardic Inspiration or a free Channel Divinity. They show under Resources.</p><button class="btn" data-act="ierow" data-l="crs">+ New resource</button>');
  h+='<div class="sh-f">'+(isNew?'':'<button class="btn dng" data-act="iedelit" data-confirm="1">Delete item</button>')+'<button class="btn pri" data-act="iesave">'+(isNew?'Add item':'Save')+'</button></div></div>';
  return h}
function ieRowNew(l){return l==='dm'?{f:'',m:IE.it.dm.length?0:1,t:'Bludgeoning'}:l==='req'?{a:'str',v:13}:l==='tg'?{n:'',on:0}:l==='asi'?{a:'str',m:'add',v:2}:l==='spl'?{n:'',c:''}:l==='inn'?{n:'',q:1,w:0}:l==='crs'?{n:'',mx:1,rc:'long'}:l==='skb'?{s:'Perception',v:1}:{}}
function ieSave(){var t=IE.it;t.n=String(t.n||'').trim();if(!t.n){toastErr('Give the item a name first');return}
  t.cx=1;itId(t);
  ['dm','req','tg','asi','spl','inn','crs','skb'].forEach(function(l){t[l]=(t[l]||[]).filter(function(x){return x&&(l==='dm'?String(x.f||'').trim():l==='req'||l==='asi'?1:l==='skb'?x.s&&N(x.v):String(x.n||'').trim())})});
  (t.dm||[]).forEach(function(d){if(d.m!==0&&d.m!=='0'&&d.m!==1)d.m=N(d.m)?1:0});
  if(N(t.uq)&&N(t.q)>1)t.q=1;
  if(IE.i<0){S.items.push(t);IE.i=S.items.length-1}else S.items[IE.i]=t;
  itSyncAtk(t);itSpells(t);var nm=t.n;IE=null;MOD=null;touch();paintModal();render();show(nm,'Saved','Check the Gear tab')}
function ieDelete(){if(IE.i>=0){var t=S.items[IE.i];S.items.splice(IE.i,1);if(t&&t.id){S.attacks=S.attacks.filter(function(a){return a.iid!==t.id});S.sp.list=S.sp.list.filter(function(s){return s.iid!==t.id})}}
  IE=null;MOD=null;touch();paintModal();render()}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.ieg)IEOPEN[d.dataset.ieg]=d.open?1:0},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(LPK&&e.target.closest('[data-lp]'))return;
  if(a==='add'&&b.dataset.k==='items'){e.stopPropagation();e.preventDefault();ieOpen(-1);return}
  if(a==='ieopen'){e.stopPropagation();ieOpen(+b.dataset.i);return}
  if(a==='iuse'){e.stopPropagation();itUse(+b.dataset.i);return}
  if(!IE||a.indexOf('ie')!==0)return;e.stopPropagation();var t=IE.it,p=b.dataset.p;
  if(a==='iecancel'){IE=null;MOD=null;paintModal();render();return}
  if(a==='iesave'){if(IE.kind!=='feat')ieSave();return}
  if(a==='iedelit'){if(IE.kind==='feat')return;if(b.hasAttribute('data-confirm')&&!armed(b))return;ieDelete();return}
  if(a==='iet'){setp(t,p,N(getp(t,p))?0:1);if(p==='ctn'&&N(t.ctn))IEOPEN.inn=1}
  else if(a==='ie1'){setp(t,p,b.dataset.v)}
  else if(a==='iea'){if(p==='_cbsel'){var k=b.dataset.v;t.cb=t.cb||{};if(t.cb[k]!=null)delete t.cb[k];else t.cb[k]=k==='spd'||k==='spa'?1:k==='speed'?10:k==='fly'?50:k==='swim'||k==='climb'?30:1}
    else{var arr=getp(t,p);if(!Array.isArray(arr)){setp(t,p,[]);arr=getp(t,p)}var v=b.dataset.v,ix=arr.indexOf(v);if(ix>=0)arr.splice(ix,1);else arr.push(v)}}
  else if(a==='ierow'){var l=b.dataset.l;t[l]=t[l]||[];t[l].push(ieRowNew(l));IEOPEN[l==='dm'?'wpn':l]=1}
  else if(a==='iedel'){t[b.dataset.l].splice(+b.dataset.j,1)}
  paintModal()},true);
(function(){var _g=gdetHTML;gdetHTML=function(){var h=_g();if(GD&&GD.i!=null&&S.items[GD.i]){var t=S.items[GD.i],fx=N(t.cx)?itFxText(t):'';
  var btn='<div class="btns" style="margin-top:10px"><button class="btn pri" data-act="ieopen" data-i="'+GD.i+'">'+(N(t.cx)?'Edit details':'Edit details (damage, AC, bonuses, charges)')+'</button></div>'+(fx?'<p class="hint">Item bonuses: '+esc(fx)+(itActive(t)?'':' (not active: '+(itNeedsAtt(t)?'attune':'equip')+' it to use them)')+'</p>':'');
  var k=h.indexOf('<h4>On your sheet</h4>');h=k>=0?h.slice(0,k)+btn+h.slice(k):h.replace(/<\/div>$/,btn+'</div>')}return h}})();
/* item toggle effects also live in Attack modifiers on the Basic tab */
(function(){var _m=modSec;modSec=function(){var h=_m(),rows='';(S.items||[]).concat((S.feats||[]).filter(function(f){return N(f.cx)})).forEach(function(t){var isF=S.items.indexOf(t)<0;(t.tg||[]).forEach(function(x,j){if(!x||!x.n)return;var on=!!N(x.on);
    var fx=itTgText(x)||'No numeric effect',act=isF?ftActive(t):itActive(t);
    rows+='<div class="acd"><button class="acm" data-act="'+(isF?'feopen':'ieopen')+'" data-i="'+(isF?S.feats.indexOf(t):S.items.indexOf(t))+'"><b>'+esc(x.n)+'</b><span class="tgs"><i class="tg lk">'+esc(t.n||(isF?'Feature':'Item'))+'</i><i class="tg'+(on?' lk':'')+'">'+(on?'Active':'Off')+'</i></span><span class="atx">'+esc(fx+(act?'':isF?' (needs '+(t.needres||'its resource')+' left)':' (item not active)'))+'</span></button><button class="rsw'+(on?' on':'')+'" data-act="itgtog" data-id="'+itId(t)+'" data-j="'+j+'" aria-pressed="'+on+'">'+(on?'On':'Off')+'</button></div>'})});
  if(!rows)return h;var k=h.indexOf('<div class="acl">');if(k>=0)return h.slice(0,k+17)+rows+h.slice(k+17);return h.replace('<p class="empty">No active combat modifiers yet.</p>','<div class="acl">'+rows+'</div>')}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="itgtog"]');if(!b)return;e.stopPropagation();
  var t=S.items.concat(S.feats||[]).filter(function(x){return x.id===b.dataset.id})[0],x=t&&t.tg&&t.tg[+b.dataset.j];if(!x)return;x.on=N(x.on)?0:1;touch();render()},true);

/* ---------- presets: magic items fill in their own bonuses when added ---------- */
var IPRE={};
function ipre(n,o){IPRE[n]=o}
function iSp(list){return list.map(function(x){return{n:x[0],c:x[1]}})}
var QSTAFF={cx:1,ty:'Staff',dm:[{f:'1d6',m:1,t:'Bludgeoning'}],vd:'1d8',slots:['Weapon'],hab:'str',dab:'str'};
function iMerge(a,b){var o=JSON.parse(JSON.stringify(a));Object.keys(b).forEach(function(k){o[k]=JSON.parse(JSON.stringify(b[k]))});return o}
ipre('Broom of Flying',{ty:'Wondrous item',cb:{fly:50}});
ipre('Winged Boots',{ty:'Wondrous item',slots:['Feet'],cb:{fly:30}});
ipre('Ring of Swimming',{ty:'Ring',slots:['Ring'],cb:{swim:40}});
ipre('Ring of Protection',{ty:'Ring',slots:['Ring'],mb:{ac:1,sv:1}});
ipre('Cloak of Protection',{ty:'Wondrous item',slots:['Back'],mb:{ac:1,sv:1}});
ipre('Bracers of Defense',{ty:'Wondrous item',slots:['Bracers'],tg:[{n:'Wearing no armor and no shield',on:1,ac:2}]});
ipre('Bracers of Archery',{ty:'Wondrous item',slots:['Bracers'],tg:[{n:'Attacking with a longbow or shortbow',on:0,dmg:'2'}]});
ipre('Stone of Good Luck (Luckstone)',{ty:'Wondrous item',mb:{sv:1,ck:1}});
ipre('Amulet of Health',{ty:'Wondrous item',slots:['Neck'],asi:[{a:'con',m:'set',v:19}]});
ipre('Gauntlets of Ogre Power',{ty:'Wondrous item',slots:['Gloves'],asi:[{a:'str',m:'set',v:19}]});
ipre('Headband of Intellect',{ty:'Wondrous item',slots:['Head'],asi:[{a:'int',m:'set',v:19}]});
[['Hill',21],['Stone',23],['Frost',23],['Fire',25],['Cloud',27],['Storm',29]].forEach(function(b){ipre('Belt of '+b[0]+' Giant Strength',{ty:'Wondrous item',slots:['Belt'],asi:[{a:'str',m:'set',v:b[1]}]})});
ipre('Belt of Dwarvenkind',{ty:'Wondrous item',slots:['Belt'],asi:[{a:'con',m:'add',v:2,cap:20}],rvi:{res:['Poison']}});
ipre('Ioun Stone of Protection',{ty:'Wondrous item',mb:{ac:1}});
[['Agility','dex'],['Fortitude','con'],['Insight','wis'],['Intellect','int'],['Leadership','cha'],['Strength','str']].forEach(function(x){ipre('Ioun Stone of '+x[0],{ty:'Wondrous item',asi:[{a:x[1],m:'add',v:2,cap:20}]})});
ipre('Periapt of Proof against Poison',{ty:'Wondrous item',slots:['Neck'],rvi:{imm:['Poison'],cim:['Poisoned']}});
ipre('Brooch of Shielding',{ty:'Wondrous item',rvi:{res:['Force']}});
['Acid','Cold','Fire','Force','Lightning','Necrotic','Poison','Psychic','Radiant','Thunder'].forEach(function(d){ipre('Ring of '+d+' Resistance',{ty:'Ring',slots:['Ring'],rvi:{res:[d]}})});
ipre('Robe of the Archmagi',{cx:1,ty:'Wondrous item',slots:['Chest'],iac:15,acab:['dex'],cb:{spa:2,spd:2}});
ipre('Pearl of Power',{ty:'Wondrous item',ch:{mx:1,rc:'dawn'},act:'action'});
ipre('Staff of Healing',{ty:'Staff',act:'action',ch:{mx:10,rc:'dawn',rca:'1d6+4'},spl:iSp([['Cure Wounds',1],['Lesser Restoration',2],['Mass Cure Wounds',5]])});
ipre('Staff of Fire',{ty:'Staff',act:'action',rvi:{res:['Fire']},ch:{mx:10,rc:'dawn',rca:'1d6+4'},spl:iSp([['Burning Hands',1],['Fireball',3],['Wall of Fire',4]])});
ipre('Staff of Frost',{ty:'Staff',act:'action',rvi:{res:['Cold']},ch:{mx:10,rc:'dawn',rca:'1d6+4'},spl:iSp([['Cone of Cold',5],['Fog Cloud',1],['Ice Storm',4],['Wall of Ice',4]])});
ipre('Staff of Charming',{ty:'Staff',act:'action',ch:{mx:10,rc:'dawn',rca:'1d8+2'},spl:iSp([['Charm Person',1],['Command',1],['Comprehend Languages',1]])});
ipre('Staff of Swarming Insects',{ty:'Staff',act:'action',ch:{mx:10,rc:'dawn',rca:'1d6+4'},spl:iSp([['Giant Insect',4],['Insect Plague',5]])});
ipre('Staff of Power',iMerge(QSTAFF,{mb:{w:2,ac:2,sv:2},cb:{spa:2},ch:{mx:20,rc:'dawn',rca:'2d8+4'},spl:iSp([['Cone of Cold',5],['Fireball',5],['Globe of Invulnerability',6],['Hold Monster',5],['Levitate',2],['Lightning Bolt',5],['Magic Missile',1],['Ray of Enfeeblement',1],['Wall of Force',5]])}));
ipre('Staff of Striking',iMerge(QSTAFF,{mb:{w:3},ch:{mx:10,rc:'dawn',rca:'1d6+4'}}));
ipre('Staff of Thunder and Lightning',iMerge(QSTAFF,{mb:{w:2}}));
ipre('Staff of Withering',iMerge(QSTAFF,{ch:{mx:3,rc:'dawn',rca:'1d3'}}));
ipre('Staff of the Woodlands',iMerge(QSTAFF,{mb:{w:2},cb:{spa:2},ch:{mx:10,rc:'dawn',rca:'1d6+4'},spl:iSp([['Pass without Trace',0],['Animal Friendship',1],['Awaken',5],['Barkskin',2],['Locate Animals or Plants',2],['Speak with Animals',1],['Speak with Plants',3],['Wall of Thorns',6]])}));
ipre('Staff of the Magi',iMerge(QSTAFF,{mb:{w:2},cb:{spa:2},ch:{mx:50,rc:'dawn',rca:'4d6+2'},spl:iSp([['Detect Magic',0],['Light',0],['Mage Hand',0],['Arcane Lock',0],['Enlarge/Reduce',0],['Protection from Evil and Good',0],['Conjure Elemental',7],['Dispel Magic',3],['Fireball',7],['Flaming Sphere',3],['Ice Storm',4],['Invisibility',2],['Knock',2],['Lightning Bolt',7],['Passwall',5],['Plane Shift',7],['Telekinesis',5],['Wall of Fire',4],['Web',2]])}));
[['Magic Missiles',[['Magic Missile',1]]],['Fireballs',[['Fireball',1]]],['Lightning Bolts',[['Lightning Bolt',1]]],['Web',[['Web',1]]],['Binding',[['Hold Monster',5],['Hold Person',2]]],['Fear',[['Command',1],['Fear',3]]],['Paralysis',[]],['Polymorph',[['Polymorph',3]]],['Enemy Detection',[]],['Wonder',[]]].forEach(function(w){ipre('Wand of '+w[0],{ty:'Wand',act:'action',ch:{mx:7,rc:'dawn',rca:'1d6+1'},spl:iSp(w[1])})});
ipre('Wand of Secrets',{ty:'Wand',act:'action',ch:{mx:3,rc:'dawn',rca:'1d3'}});
ipre('Wand of Magic Detection',{ty:'Wand',act:'action',ch:{mx:3,rc:'dawn',rca:'1d3'},spl:iSp([['Detect Magic',1]])});
[1,2,3].forEach(function(n){ipre('Wand of the War Mage, +'+n,{ty:'Wand',cb:{spa:n}});ipre('Weapon, +'+n,{mb:{w:n}});ipre('Armor, +'+n,{mb:{ac:n}})});
[['Holy Avenger',3],['Sun Blade',2],['Defender',3],['Dragon Slayer',1],['Giant Slayer',1],['Mace of Smiting',1],['Nine Lives Stealer',2],['Scimitar of Speed',2],['Vorpal Sword',3],['Berserker Axe',1],['Dwarven Thrower',3],['Hammer of Thunderbolts',1],['Dagger of Venom',1]].forEach(function(w){ipre(w[0],{ty:'Weapon',slots:['Weapon'],mb:{w:w[1]}})});
ipre('Luck Blade',{ty:'Weapon',slots:['Weapon'],mb:{w:1,sv:1}});
ipre('Flame Tongue',{ty:'Weapon',slots:['Weapon'],act:'bonus',tg:[{n:'Flame Tongue ablaze',on:0,dmg:'2d6 fire'}]});
ipre('Frost Brand',{ty:'Weapon',slots:['Weapon'],rvi:{res:['Fire']},tg:[{n:'Frost Brand cold damage',on:1,dmg:'1d6 cold'}]});

/* ---------- extra items people ask for that aren't in the free SRD (summaries in our own words) ---------- */
var XITEMS=[];
function xi(n,r,mt,at,t,fx){XITEMS.push({n:n,r:r,mt:mt,at:at,t:t});if(fx)ipre(n,fx)}
var XR=['Uncommon','Rare','Very rare'];
[1,2,3].forEach(function(n){var r=XR[n-1];
  xi('Amulet of the Devout, +'+n,r,'Wondrous item','Requires attunement by a cleric or paladin','While you wear this holy symbol, you get a +'+n+' bonus to spell attack rolls and to the saving throw DC of your spells. You can use it as a holy symbol. Once per long rest, you can use your Channel Divinity without spending a use of it.',{ty:'Wondrous item',slots:['Neck'],cb:{spa:n,spd:n},crs:[{n:'Free Channel Divinity',mx:1,rc:'long'}]});
  xi('Arcane Grimoire, +'+n,r,'Wondrous item','Requires attunement by a wizard','While holding this spellbook, you get a +'+n+' bonus to spell attack rolls and to the saving throw DC of your wizard spells. You can use it as a spellcasting focus and as your spellbook. When you use Arcane Recovery, you can raise the total spell slot levels you recover by 1.',{ty:'Wondrous item',cb:{spa:n,spd:n},crs:[{n:'Grimoire: +1 slot level on Arcane Recovery',mx:1,rc:'long'}]});
  xi('Bloodwell Vial, +'+n,r,'Wondrous item','Requires attunement by a sorcerer','While this vial is on your person, you get a +'+n+' bonus to spell attack rolls and to the saving throw DC of your sorcerer spells. Once per long rest, when you roll Hit Dice to regain hit points, you can also regain 5 sorcery points.',{ty:'Wondrous item',slots:['Neck'],cb:{spa:n,spd:n},crs:[{n:'Bloodwell: regain 5 sorcery points',mx:1,rc:'long'}]});
  xi('All-Purpose Tool, +'+n,r,'Wondrous item','Requires attunement by an artificer','This tool counts as any artisan\'s tool and as a spellcasting focus. While holding it, you get a +'+n+' bonus to spell attack rolls and to the saving throw DC of your artificer spells. Once per long rest you can spend 8 hours with it to learn one cantrip from any class list until you use this ability again.',{ty:'Tool',cb:{spa:n,spd:n},crs:[{n:'All-Purpose Tool: borrow a cantrip',mx:1,rc:'long'}]});
  xi('Moon Sickle, +'+n,r,'Weapon (sickle)','Requires attunement by a druid or ranger','A silver sickle. You get a +'+n+' bonus to attack and damage rolls with it, and a +'+n+' bonus to spell attack rolls and the saving throw DC of your druid and ranger spells. It works as a spellcasting focus, and when you cast a healing spell with it you can add 1d4 to the hit points restored.',{cx:1,ty:'Weapon',slots:['Weapon'],wp:['Light'],dm:[{f:'1d4',m:1,t:'Slashing'}],hab:'str',dab:'str',mb:{w:n},cb:{spa:n,spd:n}});
  xi('Rhythm-Maker\'s Drum, +'+n,r,'Wondrous item','Requires attunement by a bard','While holding this drum, you get a +'+n+' bonus to spell attack rolls and to the saving throw DC of your bard spells. You can use it as a spellcasting focus. As an action, once per long rest, you can play it to regain one use of Bardic Inspiration.',{ty:'Wondrous item',cb:{spa:n,spd:n},crs:[{n:'Drum: regain Bardic Inspiration',mx:1,rc:'long'}]});
  xi('Rod of the Pact Keeper, +'+n,r,'Rod','Requires attunement by a warlock','While holding this rod, you get a +'+n+' bonus to spell attack rolls and to the saving throw DC of your warlock spells. As an action, once per long rest, you can regain one warlock spell slot.',{ty:'Rod',cb:{spa:n,spd:n},act:'action',crs:[{n:'Rod: regain a warlock slot',mx:1,rc:'long'}]});
  xi('Dragonhide Belt, +'+n,r,'Wondrous item','Requires attunement by a monk','While you wear this belt, you get a +'+n+' bonus to the saving throw DC of your ki (Focus) features. As an action, once per dawn, you can regain ki (Focus) points equal to a roll of your Martial Arts die.',{ty:'Wondrous item',slots:['Belt'],act:'action',crs:[{n:'Dragonhide Belt: regain ki',mx:1,rc:'dawn'}]});
  xi('Shield, +'+n,r,'Armor (shield)','','A magic shield. While you hold it, you get a +'+n+' bonus to AC on top of the shield\'s normal +2.',{cx:1,ty:'Shield',iac:2,iacb:1,mb:{ac:n}});
});
xi('Barrier Tattoo (Uncommon)','Uncommon','Wondrous item (tattoo)','Requires attunement','While you aren\'t wearing armor, your AC is 12 + your Dexterity modifier.',{cx:1,ty:'Wondrous item',iac:12,acab:['dex'],ra:1});
xi('Barrier Tattoo (Rare)','Rare','Wondrous item (tattoo)','Requires attunement','While you aren\'t wearing armor, your AC is 15 + your Dexterity modifier (maximum of 2).',{cx:1,ty:'Wondrous item',iac:15,acab:['dex'],acmx:2,ra:1});
xi('Barrier Tattoo (Very Rare)','Very rare','Wondrous item (tattoo)','Requires attunement','While you aren\'t wearing armor, your AC is 18.',{cx:1,ty:'Wondrous item',iac:18,acab:[],ra:1});
xi('Sentinel Shield','Uncommon','Armor (shield)','','While holding this shield, you have advantage on initiative rolls and Wisdom (Perception) checks.',{cx:1,ty:'Shield',iac:2,iacb:1});
xi('Guardian Emblem','Uncommon','Wondrous item','Requires attunement by a cleric or paladin','Attach it to armor or a shield. It has 3 charges and regains 1d3 at dawn. When you or a creature you can see within 30 feet takes a critical hit, you can use your reaction and 1 charge to turn it into a normal hit.',{ty:'Wondrous item',act:'reaction',ch:{mx:3,rc:'dawn',rca:'1d3'}});
xi('Nature\'s Mantle','Uncommon','Wondrous item','Requires attunement by a druid or ranger','This cloak is a spellcasting focus for your druid and ranger spells. While you\'re in an area that\'s lightly obscured, you can Hide as a bonus action even while being observed.',{ty:'Wondrous item',slots:['Back'],act:'bonus'});
xi('Dragon-Touched Focus (Slumbering)','Uncommon','Wondrous item','Requires attunement by a spellcaster','A spellcasting focus shaped like a dragon\'s scale or claw. While holding it, you have advantage on initiative rolls.',{ty:'Wondrous item'});
xi('Ruby of the War Mage','Common','Wondrous item','Requires attunement by a spellcaster','Press this gem against a simple or martial weapon for 10 minutes to bind it. The weapon then works as a spellcasting focus for you.',{ty:'Wondrous item'});
xi('Moon-Touched Sword','Common','Weapon (any sword)','','In darkness, the unsheathed blade sheds moonlight: bright light in a 15-foot radius and dim light for another 15 feet.',{ty:'Weapon',slots:['Weapon']});
xi('Dark Shard Amulet','Common','Wondrous item','Requires attunement by a warlock','A spellcasting focus for your warlock spells. Once per long rest, you can try to cast a warlock cantrip you don\'t know (DC 10 Intelligence (Arcana) check; on a fail the action is wasted).',{ty:'Wondrous item',slots:['Neck'],crs:[{n:'Dark Shard: try an unknown cantrip',mx:1,rc:'long'}]});
xi('Weapon of Warning','Uncommon','Weapon (any)','Requires attunement','While it\'s on your person, you have advantage on initiative rolls, and you and nearby allies can\'t be surprised (unless incapacitated). It wakes you and your companions if danger is near.',{ty:'Weapon',slots:['Weapon']});
xi('Gloves of Thievery','Uncommon','Wondrous item','','These gloves are invisible while worn. You get a +5 bonus to Dexterity (Sleight of Hand) checks and to Dexterity checks to pick locks.',{ty:'Wondrous item',slots:['Gloves'],skb:[{s:'Sleight of Hand',v:5}]});
xi('Lifewell Tattoo','Uncommon','Wondrous item (tattoo)','Requires attunement','You have resistance to necrotic damage. Once per dawn, when you would drop to 0 hit points, you drop to 1 instead.',{ty:'Wondrous item',ra:1,rvi:{res:['Necrotic']},crs:[{n:'Lifewell: drop to 1 instead of 0',mx:1,rc:'dawn'}]});
xi('Absorbing Tattoo','Very rare','Wondrous item (tattoo)','Requires attunement','Pick a damage type when the tattoo is made: you have resistance to it. Once per dawn, when you take that damage, you can use your reaction to gain immunity to it and regain hit points equal to half the damage. Open Edit details and pick the type under Resistances.',{ty:'Wondrous item',ra:1,act:'reaction',crs:[{n:'Absorbing Tattoo: absorb damage',mx:1,rc:'dawn'}]});
xi('Eldritch Claw Tattoo','Uncommon','Wondrous item (tattoo)','Requires attunement','Your unarmed strikes count as magical and get a +1 bonus to attack and damage. Once per dawn, as a bonus action, for 1 minute your unarmed and weapon attacks reach 15 feet and deal an extra 1d6 force damage on a hit.',{ty:'Wondrous item',ra:1,act:'bonus',tg:[{n:'Eldritch Maul (1 minute)',on:0,dmg:'1d6 force'}],crs:[{n:'Eldritch Maul',mx:1,rc:'dawn'}]});
xi('Ghost Step Tattoo','Very rare','Wondrous item (tattoo)','Requires attunement','It has 3 charges and regains all of them at dawn. As a bonus action, spend 1 charge to become incorporeal until the end of your next turn: you have resistance to bludgeoning, piercing and slashing damage from nonmagical attacks and can move through creatures and objects.',{ty:'Wondrous item',ra:1,act:'bonus',ch:{mx:3,rc:'dawn'}});
xi('Coiling Grasp Tattoo','Uncommon','Wondrous item (tattoo)','Requires attunement','As an action, a creature within 15 feet must make a DC 14 Strength save or take 3d6 force damage and be grappled by inky tendrils.',{ty:'Wondrous item',ra:1,act:'action'});
xi('Wand of Pyrotechnics','Common','Wand','','It has 7 charges and regains 1d6+1 at dawn. As an action, spend 1 charge to make a harmless burst of colorful light and a loud noise up to 60 feet away.',{ty:'Wand',act:'action',ch:{mx:7,rc:'dawn',rca:'1d6+1'}});
xi('Hat of Wizardry','Common','Wondrous item','Requires attunement by a wizard','A spellcasting focus for your wizard spells. Once per long rest, as an action, you can try to cast a wizard cantrip you don\'t know (DC 10 Intelligence (Arcana) check).',{ty:'Wondrous item',slots:['Head'],crs:[{n:'Hat of Wizardry: try a cantrip',mx:1,rc:'long'}]});
function applyXItems(ed,D){if(ed!=='2014'||!D||!D.E)return;XITEMS.forEach(function(x){var id='x-'+x.n.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(D.E[id])return;
  D.E[id]={n:x.n,w:0,c:'',k:'m',r:x.r,mt:x.mt,at:x.at||'',t:x.t,g:['magic-item'],src:'Extra (not in the free SRD)'}})}
function itPreset(t,name,P0){var P=P0||IPRE[String(name||'').replace(/\s*\((2014|2024)\)$/,'')];if(!P)return false;
  Object.keys(P).forEach(function(k){var v=P[k];
    if(Array.isArray(v)){if(!(t[k]&&t[k].length))t[k]=JSON.parse(JSON.stringify(v))}
    else if(v&&typeof v==='object'){t[k]=t[k]||{};Object.keys(v).forEach(function(q){var cur=t[k][q];if(cur==null||cur===''||cur===0||(Array.isArray(cur)&&!cur.length))t[k][q]=JSON.parse(JSON.stringify(v[q]))})}
    else if(t[k]==null||t[k]===''||t[k]===0||(k==='ty'&&(t.ty==='Others'||t.ty==='Adventuring gear')))t[k]=v});return true}
(function(){var _a=addItem;addItem=function(c,id,q){_a(c,id,q);var e=eGet(c,id);if(!e)return;var t=c.items.filter(function(x){return x.ref===id})[0];if(!t||t.pfx)return;
  if(itPreset(t,e.n,e.fx)){t.pfx=1;if(c===S){if(N(t.cx))itSyncAtk(t);if((t.spl||[]).length)itSpells(t)}}}})();
(function(){var _c=closeModal;closeModal=function(){IE=null;return _c.apply(this,arguments)}})();
