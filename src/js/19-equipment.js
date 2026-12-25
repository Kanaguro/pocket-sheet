/* ---------- equipment ---------- */
var GB=null,GD=null;
var CPV={cp:1,sp:10,ep:50,gp:100,pp:1000};
function catName(c){var m={'arcane-foci':'arcane focus','druidic-foci':'druidic focus','artisans-tools':"artisan's tool",'holy-symbols':'holy symbol'};
  return m[c]||c.replace(/-/g,' ').replace(/s$/,'')}
function catList(ed,cat){var D=srd(ed),ids=[];[].concat(cat).forEach(function(c){(D.CT[c]||[]).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id)})});return ids}
function partLabel(ed,p){var E=srd(ed).E;
  if(p.id){var e=E[p.id]||srd(oth(ed)).E[p.id];return(e?e.n:p.id)+(p.c>1?' ×'+p.c:'')}
  if(p.gp)return p.gp+' gp';
  return(p.n>1?p.n+' × ':'any ')+[].concat(p.cat).map(catName).join(' or ')}
function optLabel(ed,parts){return parts.map(function(p){return partLabel(ed,p)}).join(', ')}
var norm=function(s){return String(s).toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean).map(function(w){return w.replace(/s$/,'')}).sort().join(' ')};
function weaponProf(c,e){var L=(c.wpro||[]).map(norm);
  if(e.wc==='Simple'&&L.indexOf('simple weapon')>=0)return 1;
  if(e.wc==='Martial'&&L.indexOf('martial weapon')>=0)return 1;
  return L.indexOf(norm(e.n))>=0?1:0}
function weaponAb(c,e){if(e.rg==='Ranged')return'dex';
  if((e.p||[]).indexOf('Finesse')>=0)return mod(resAb(c,'dex'))>mod(resAb(c,'str'))?'dex':'str';return'str'}
function eGet(c,id){var p=edSplit(id);return srd(p[0]||(c&&c.ed)||S.ed).E[p[1]]||null}
function weaponAttack(c,id){var e=eGet(c,id);
  return{n:e.n,ab:weaponAb(c,e),pro:weaponProf(c,e),misc:0,dmgb:0,dmg:'',type:String(e.dt||'').toLowerCase(),dice:e.d,auto:1,ref:id}}
function addItem(c,id,q){var e=eGet(c,id);
  if(!e){var oe=srd(oth(c.ed)).E[id];if(oe&&!oe.ct){c.items.push({n:oe.n,q:q,w:oe.w,eq:0});return}if(oe&&oe.ct){oe.ct.forEach(function(x){addItem(c,x[0],x[1]*q)});return}c.items.push({n:id,q:q,w:0,eq:0});return}
  if(e.ct){var py=edSplit(id)[0];e.ct.forEach(function(x){addItem(c,py&&py!==c.ed?py+':'+x[0]:x[0],x[1]*q)});return}
  var ex=c.items.filter(function(i){return i.ref===id})[0];
  if(ex)ex.q=N(ex.q)+q;else c.items.push({n:e.n,q:q,w:e.w,eq:0,ref:id});
  if(e.k==='w'&&!c.attacks.some(function(a){return a.ref===id}))c.attacks.push(weaponAttack(c,id))}
function autoEquip(c){var best=null,sh=null;
  c.items.forEach(function(it){var e=it.ref&&eGet(c,it.ref);if(!e)return;
    if(e.k==='a'){if(e.ar==='Shield'){if(!sh)sh=it}else if(!best||e.ac>eGet(c,best.ref).ac)best=it}
    else if(e.k==='w')it.eq=1});
  if(best)best.eq=1;if(sh)sh.eq=1}
function calcAC(){
  if(S.acm!=='auto')return N(S.ac);
  var dm=mod(abv('dex')),best=null,sh=0,bon=0;
  S.items.forEach(function(it){if(!N(it.eq))return;
    if(N(it.cx)){if(it.iac==null||it.iac==='')return;var v=N(it.iac);if(it.ty==='Shield'){sh=Math.max(sh,v);return}if(N(it.iacb)){bon+=v;return}
      var ab=(it.acab||[]).reduce(function(a,x){return a+mod(abv(x))},0);if(it.acmx!==''&&it.acmx!=null)ab=Math.min(ab,N(it.acmx));
      if(best==null||v+ab>best)best=v+ab;return}
    var e=eGet(S,itemRefOf(it));if(!e||e.k!=='a')return;
    if(e.ar==='Shield'){sh=Math.max(sh,e.ac);return}
    var cap=!e.dx?0:(e.mx!=null?e.mx:(e.ar==='Medium'?2:99)),tot=e.ac+(e.dx?Math.min(dm,cap):0);if(best==null||tot>best)best=tot});
  var base;
  if(best!=null)base=best;
  else{base=10+dm;var cl=S.classes.map(function(k){return k.id});
    if(cl.indexOf('barbarian')>=0)base=Math.max(base,10+dm+mod(abv('con')));
    if(cl.indexOf('monk')>=0&&!sh)base=Math.max(base,10+dm+mod(abv('wis')))}
  return base+sh+bon+N(S.acb)+itemB('ac')+ftAcx()}
function dmgText(i){var t=S.attacks[i];if(!t)return'';if(!t.auto)return t.dmg+modDmg();var m=(N(t.nomod)?0:mod(abv(dmgAb(t))))+N(t.dmgb)+itemDmgB(t);return t.dice+(m?(m<0?'−':'+')+Math.abs(m):'')+(t.xd||'')+itOwnDmg(t)+modDmg()}
function dmgExpr(i){var t=S.attacks[i];if(!t.auto)return t.dmg+modDmg();var m=(N(t.nomod)?0:mod(abv(dmgAb(t))))+N(t.dmgb)+itemDmgB(t);return t.dice+(m>=0?'+':'-')+Math.abs(m)+String((t.xd||'')+itOwnDmg(t)).replace(/ [a-z]+/g,'')+modDmg()}
function costCp(s){var m=String(s||'').match(/^([\d.]+) (\w+)$/);return m?Math.round(+m[1]*CPV[m[2]]):0}
function totalCp(){var t=0;for(var k in CPV)t+=N(S.coins[k])*CPV[k];return t}
function pay(cp){var t=totalCp();if(t<cp)return false;t-=cp;S.coins={cp:t%10,sp:Math.floor((t%100)/10),ep:0,gp:Math.floor(t/100),pp:0};return true}
function itemMeta(e){var a=[];if(e.k==='m'){if(e.mt)a.push(e.mt);if(e.r)a.push(e.r);if(e.at)a.push('attunement')}
  if(e.k==='w')a.push(e.d+' '+String(e.dt).toLowerCase()+(e.p&&e.p.length?', '+e.p.join(', ').toLowerCase():''));
  if(e.k==='a')a.push(e.ar==='Shield'?'+'+e.ac+' AC':'AC '+e.ac+(e.dx?(e.mx?' + Dex (max '+e.mx+')':e.ar==='Medium'?' + Dex (max 2)':' + Dex'):''));
  if(e.c)a.push(e.c);if(e.w)a.push(e.w+' lb');return a.join(' · ')}

/* gear browser */
function gearMatch(e,cat){
  if(cat==='shop')return !!e.shop&&(!GB.shop||GB.shop===e.shop);
  if(cat==='m')return e.k==='m'||!!e.r;if(cat==='w')return e.k==='w';if(cat==='a')return e.k==='a';if(cat==='p')return!!e.ct;
  var tool=(e.g||[]).some(function(x){return/tool|instrument|gaming/.test(x)});
  if(cat==='t')return tool;if(cat==='g')return e.k==='g'&&!e.ct&&!tool&&!e.r;return true}
function gearRows(){
  var q=(GB.q||'').trim().toLowerCase(),E={},ids=[];
  ['2014','2024'].forEach(function(y){var EY=srd(y).E;Object.keys(EY).forEach(function(id){var e=EY[id];if(/^\d+ Gp -$/.test(e.n)||(GB.yr&&GB.yr!==y&&!e.shop)||!gearMatch(e,GB.cat)||(q&&e.n.toLowerCase().indexOf(q)<0))return;var k=y===S.ed?id:y+':'+id;E[k]={e:e,y:y};ids.push(k)})});
  ids.sort(function(a,b){return E[a].e.n.localeCompare(E[b].e.n)||E[a].y.localeCompare(E[b].y)});
  return '<div class="note">'+ids.length+' items. Coins: '+N(S.coins.gp)+' gp, '+N(S.coins.sp)+' sp, '+N(S.coins.cp)+' cp'+(N(S.coins.pp)||N(S.coins.ep)?' (+ pp/ep)':'')+'</div>'
    +ids.slice(0,GB.n).map(function(id){var e=E[id].e,y=E[id].y;
      return '<div class="srow"><button class="who2" data-act="gdet" data-id="'+id+'"><b>'+esc(e.n)+' <span class="hint">('+esc(e.shop||y)+')</span></b><small>'+esc(itemMeta(e))+'</small></button><div class="btns"><button class="btn pri" data-act="gadd" data-id="'+id+'">Add</button></div></div>'}).join('')
    +(ids.length>GB.n?'<div class="btns" style="margin-top:10px"><button class="btn" data-act="gmore">Show more</button></div>':'')}
function gearHTML(){
  var cats=[['all','All'],['shop','Shops'],['w','Weapons'],['a','Armor'],['m','Magic items'],['p','Packs'],['g','Gear'],['t','Tools']];
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Browse gear"><div class="sh-h"><h3>Gear</h3><button class="btn" data-act="close">Done</button></div>'
    +'<div class="chips">'+cats.map(function(c){return '<button class="chip'+(GB.cat===c[0]?' on':'')+'" data-act="gcat" data-v="'+c[0]+'" aria-pressed="'+(GB.cat===c[0])+'">'+c[1]+'</button>'}).join('')+'</div>'+(GB.cat==='shop'?'<label class="fld"><span>Shop</span><select id="gshopsel"><option value="">All shops</option>'+shopList().map(function(x){return '<option'+(GB.shop===x?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label>':yrChips('gyr',GB.yr))
    +'<label class="fld"><span>Search</span><input data-g="q" type="text" value="'+esc(GB.q)+'" placeholder="Name" autocomplete="off"></label>'
    +'<p class="hint">Add puts the item on your sheet. Take the gold out of your coins yourself on the Gear tab. Weapons also create an attack. Tap the circle on armor to equip it and update AC. Items from both 2014 and 2024 are listed, tagged by year.</p><div id="gres">'+gearRows()+'</div></div>'}
function paintGres(){var n=$('#gres');if(n)n.innerHTML=gearRows()}
function itemStat(t){var e=eGet(S,itemRefOf(t)),x='';if(e&&e.k==='m')x=[e.r,e.at?'attunement':''].filter(Boolean).join(', ');
  if(e&&e.k==='a')x=e.ar==='Shield'?'+'+e.ac+' AC':'AC '+e.ac+(e.dx?(e.mx!=null?' + Dex (max '+e.mx+')':e.ar==='Medium'?' + Dex (max 2)':' + Dex'):'');
  else if(e&&e.k==='w')x=e.d+' '+String(e.dt).toLowerCase()+(e.th?' ('+e.th+' two-handed)':'');
  var nl=Array.isArray(t.noteL)?t.noteL.length:0,nt=nl?nl+(nl===1?' note':' notes'):'';
  return (x?' · '+esc(x):'')+(nt?' · '+esc(nt):'')}
function itemRefOf(t){var E=srd(S.ed).E;if(!t)return '';if(t.ref&&eGet(S,t.ref))return t.ref;var byN=itemByName(t.n);if(byN){var bp=edSplit(byN);return bp[0]===S.ed?bp[1]:byN}
  var s=String(t.n||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/^\s*\d+\s*x?\s+/,'').replace(/\s*[x×]\s*\d+\s*$/,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(!s)return '';if(E[s])return s;if(/s$/.test(s)&&E[s.slice(0,-1)])return s.slice(0,-1);if(E[s+'s'])return s+'s';
  var best='';Object.keys(E).forEach(function(k){if(k.length>best.length&&(s.indexOf(k+'-of-')===0||s.indexOf(k+'-')===0||s.slice(-k.length-1)==='-'+k))best=k});
  if(best)return best;var m='';Object.keys(E).forEach(function(k){if(!m&&E[k].n&&E[k].n.toLowerCase().replace(/[^a-z0-9]+/g,'-')===s)m=k});return m}
function gdetHTML(){
  var it=GD&&GD.i!=null?S.items[GD.i]:null,e=GD&&GD.id?eGet(S,GD.id):null,ib=it?'items.'+GD.i+'.':'';
  var mine=it?itemSheetMine(GD.i):'';
  if(!e)return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="'+esc(it?it.n||'Item':'Item')+'"><div class="sh-h"><h3>'+esc(it?it.n||'Item':'Item')+'</h3><button class="btn" data-act="gback">'+(it?'Close':'Back')+'</button></div>'+(it?(it.ty&&N(it.cx)?'<div class="note">'+esc(it.ty)+(N(it.ra)?' · requires attunement':'')+'</div>':'')+(GD.ed?'<label class="fld wide"><span>Info (what this item does)</span><textarea data-p="items.'+GD.i+'.dsc" data-t="text" rows="8" placeholder="Type the item\'s rules or description">'+esc(it.dsc||'')+'</textarea></label><div class="btns"><button class="btn pri" data-act="gdscdone">Done</button></div>':(String(it.dsc||'').trim()?mdTxt(String(it.dsc)):'<p class="empty">No description yet.</p>')+'<div class="btns"><button class="btn" data-act="gdscedit">Edit info</button></div>'):'<p class="hint">No SRD data for this item.</p>')+mine+'</div>';
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="'+esc(e.n)+'"><div class="sh-h"><h3>'+esc(e.n)+'</h3><button class="btn" data-act="gback">Back</button></div><div class="note">'+esc(itemMeta(e))+'</div>';
  if(e.k==='w')h+='<div class="stat3"><div><small>Damage</small><b style="font-size:15px">'+esc(e.d)+(e.th?' ('+esc(e.th)+')':'')+'</b></div><div><small>Type</small><b style="font-size:15px">'+esc(e.dt)+'</b></div><div><small>Range</small><b style="font-size:15px">'+esc(e.rn||'5')+' ft</b></div></div><p class="hint" style="margin:0">'+esc(e.wc+' '+e.rg.toLowerCase()+' weapon'+(e.p&&e.p.length?'. Properties: '+e.p.join(', '):'')+(e.ms?'. Mastery: '+e.ms:''))+'</p>';
  if(e.k==='a')h+='<p class="hint" style="margin:0">'+esc(e.ar+' armor'+(e.st?'. Needs Strength '+e.st:'')+(e.sd?'. Stealth disadvantage':''))+'</p>';
  if(e.k==='w'){var WD=srd(edSplit(GD.id)[0]||S.ed),pr=(e.p||[]).map(function(p){var k=String(p).replace(/\s*\(.*$/,''),d=WD.WP&&(WD.WP[k]||WD.WP[k.charAt(0).toUpperCase()+k.slice(1).toLowerCase()]);return d?'<p class="txt"><b>'+esc(p)+'.</b> '+esc(d)+'</p>':''}).join('');
    var ms=e.ms&&WD.WM&&WD.WM[e.ms]?'<p class="txt"><b>Mastery: '+esc(e.ms)+'.</b> '+esc(WD.WM[e.ms])+'</p>':'';if(pr||ms)h+='<h4>Properties</h4>'+pr+ms}
  if(e.k==='m'||e.r){h+='<div class="chips" style="margin:8px 0">'+(e.mt?'<span class="tag">'+esc(e.mt)+'</span>':'')+(e.r?'<span class="tag">'+esc(e.r)+'</span>':'')+(e.at?'<span class="tag att">'+esc(e.at)+'</span>':'')+'</div>'}
  if(e.ct)h+='<h4>Contains</h4><p class="txt">'+esc(e.ct.map(function(x){var it=eGet({ed:edSplit(GD.id)[0]||S.ed},x[0]);return(it?it.n:x[0])+(x[1]>1?' ×'+x[1]:'')}).join(', '))+'</p>';
  if(it&&GD.ed){h+='<label class="fld wide"><span>Info (your version)</span><textarea data-p="items.'+GD.i+'.dsc" data-t="text" rows="10">'+esc(String(it.dsc||'').trim()?it.dsc:clean(e.t||''))+'</textarea></label><div class="btns"><button class="btn pri" data-act="gdscdone">Done</button><button class="btn" data-act="gdscreset" data-confirm="1">Reset to book text</button></div>'}
  else if(it){var ytx=String(it.dsc||'').trim();h+=(ytx?mdTxt(it.dsc):e.t?mdTxt(e.t):'')+(ytx?'<p class="hint">Your edited version. Reset it from Edit info.</p>':'')+'<div class="btns"><button class="btn" data-act="gdscedit">Edit info</button></div>'}
  else if(e.t)h+=mdTxt(e.t);else if(e.k==='g')h+='<p class="hint">The rules give no extra details for this item.</p>';
  h+='<p class="hint">Source: '+esc(e.src||'SRD')+(e.shop?'':' ('+(edSplit(GD.id)[0]||S.ed)+')')+'.</p>';
  if(it){if(it.n&&it.n!==e.n)h=h.replace('<h3>'+esc(e.n)+'</h3>','<h3>'+esc(it.n)+'</h3>').replace('<div class="note">','<div class="note">Book entry: '+esc(e.n)+' · ');return h.replace('data-act="gback">Back<','data-act="gback">Close<')+mine+'</div>'}
  return h+'<div class="sh-f"><button class="btn pri" data-act="gadd" data-id="'+GD.id+'" data-from="gd">Add to sheet</button></div></div>'}

