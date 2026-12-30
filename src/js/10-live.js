/* ---------- live values ---------- */
var CALC={
  mod:function(a){return fmt(mod(abv(a)))},skadv:function(i){return ftAdv(SKILLS[i][0])?'ADV':''},skjack:function(i){return skJack(i)},abfx:function(a){var v=abv(a);return v!==N(S.ab[a])?v+' with items':''},save:function(a){return fmt(saveB(a))},skill:function(i){return fmt(skillB(+i))},
  prof:function(){return fmt(pb())},init:function(){return fmt(mod(abv('dex'))+N(S.initMisc)+itemB('init')+itemB('ck')+itemAbCk('dex'))+ftInitAdv()},pass:function(){return 10+skillB(PERC)+N(S.ppMisc)+itemB('pp')},
  ac:function(){return calcAC()},dmgt:function(i){return dmgText(+i)},hdrname:function(){return (S.name||'Unnamed')+', Level '+lvl()+((S.race||S.cls)?' '+[S.race,(S.classes.length===1?S.cls.replace(/ \d+$/,''):S.cls)].filter(Boolean).join(' ')+(S.sub?' ('+S.sub+')':''):'')},
  hdrsub:function(){return ''},speedt:function(){return (N(S.speed)+itemB('speed'))+' ft.'},speedx:function(){return [['fly','fly'],['swim','swim'],['climb','climb']].map(function(k){var v=itemSpd(k[0]);return v?k[1]+' '+v:''}).filter(Boolean).join(' · ')},hdie:function(){var k=Object.keys(S.hdp||{});return k.length?k.map(function(x){return 'd'+x}).join(' '):'d'+N(S.hd.die)},hdtot:function(){var k=Object.keys(S.hdp||{});return k.length?k.reduce(function(a,x){return a+N(S.hdp[x].t)},0):N(S.hd.total)},hdl:function(){var k=Object.keys(S.hdp||{});return k.length?k.reduce(function(a,x){return a+Math.max(0,N(S.hdp[x].t)-N(S.hdp[x].u))},0):Math.max(0,N(S.hd.total)-N(S.hd.used))},size:function(){var n=String(S.race||'').toLowerCase().trim(),l=srd(S.spe||S.ed).species||[],h=null;l.forEach(function(x){var m=x.name.toLowerCase();if(!h&&(n===m||n.indexOf(m)>=0))h=x});return h&&h.sz?h.sz:(spSize(S.race)||'—')},
  hdrhp:function(){return N(S.hp.cur)+'/'+hpMax()+(N(S.hp.temp)>0?' +'+N(S.hp.temp):'')},
  hpcur:function(){return N(S.hp.cur)},hpmaxt:function(){return '/ '+hpMax()},hptmp:function(){return N(S.hp.temp)>0?'+'+N(S.hp.temp)+' temp':''},
  atk:function(i){return fmt(atkB(+i))},dc:function(){return 8+pb()+spMod()+itemB('spd')},satk:function(){return fmt(pb()+spMod()+itemB('spa'))},
  hdleft:function(){return Math.max(0,N(S.hd.total)-N(S.hd.used))},
  wt:function(){return fw(totalW())+' lb'},cap:function(){return N(S.ab.str)*15+' lb'},enc:encText,
  coinw:function(){var c=S.coins;return fw((N(c.cp)+N(c.sp)+N(c.ep)+N(c.gp)+N(c.pp))/50)+' lb'},
  xpn:function(){return lvl()>=20?'Max level':(N(S.xp)>=XPT[lvl()]?'Ready to level up':(XPT[lvl()]-N(S.xp))+' XP to level '+(lvl()+1)+' (at '+XPT[lvl()]+')')},xpv:function(){return N(S.xp)},
  exht:function(){return EXH[Math.min(6,Math.max(0,N(S.exh)))]},exhv:function(){return N(S.exh)},
  prepn:function(){var a=0,b=0;S.sp.list.forEach(function(s){if(N(s.lv)>0&&N(s.prep)){if(s.ap)b++;else a++}});return b?a+' +'+b:String(a)}
};
function calc(){
  document.querySelectorAll('[data-c]').forEach(function(el){var p=el.dataset.c.split(':'),f=CALC[p[0]];
    if(f){var v=String(f(p[1]));if(el.textContent!==v)el.textContent=v}});
  var f=$('#hpfill');if(f){var r=hpMax()>0?Math.max(0,Math.min(1,N(S.hp.cur)/hpMax())):0;f.style.width=(r*100)+'%';f.dataset.s=r>.5?'ok':r>.25?'warn':'crit'}
  var xf=$('#xpfill');if(xf){var nx=lvl()>=20?1:Math.max(0,Math.min(1,(N(S.xp)-XPT[lvl()-1])/(XPT[lvl()]-XPT[lvl()-1])));xf.style.width=(nx*100)+'%'}var lb=$('#lvbtn');if(lb)lb.classList.toggle('pri',lvl()<20&&N(S.xp)>=XPT[lvl()]);
  var w=$('#wfill');if(w){var cap=N(S.ab.str)*15;w.style.width=(cap>0?Math.max(0,Math.min(1,totalW()/cap)):0)*100+'%'}}

function paintHomeNav(){$('#nav').innerHTML='<button data-act="home" aria-current="page"><i>&#9776;</i>Characters</button><button data-act="wiz" data-a="2024"><i>&#128214;</i>Build</button><button data-act="mgr"><i>&#9881;</i>Settings</button>'}
function paintNav(){var n=$('#tabs');if(n)n.innerHTML=TABS.map(function(t){return '<button data-act="tab" data-a="'+t[0]+'"'+(t[0]===TAB?' aria-current="page"':'')+'>'+t[1]+'</button>'}).join('')}
var HOME=true;
function homeBar(id){return OPEN['hm:x'+id]?'<div class="line delbar"><span class="note grow">What now?</span><button class="btn" data-act="cexp" data-id="'+id+'">Export</button><button class="btn" data-act="cdup" data-id="'+id+'">Copy</button><button class="btn dng" data-act="cdel" data-id="'+id+'" data-confirm>Delete</button><button class="btn" data-act="hmx" data-id="'+id+'">Keep</button></div>':''}
var HTAB='mine',PED='2024',PRE=null;
function PRESETS(){if(!PRE){var el=document.getElementById('presets'),L=[];try{L=el?JSON.parse(el.textContent):[]}catch(e){}PRE=L.map(function(x,i){x.id='p'+i;return x})}return PRE}
function presetCard(x){var c=x.c;return '<div class="item hc"><div class="who2 hcb pcard"><b>'+esc(c.name)+'</b><small>'+esc('Level '+(Math.floor(N(c.level))||1)+' '+c.race+' '+String(c.cls).replace(/ \d+$/,'')+(c.sub?' ('+c.sub+')':''))+'</small><small>HP '+N(c.hp.max)+' · AC '+(c.acm==='auto'?'auto':N(c.ac))+' · '+x.ed+' rules</small><button class="btn pri" data-act="preadd" data-id="'+x.id+'">Add to my characters</button></div></div>'}
function presetsHTML(){var L=PRESETS().filter(function(x){return x.ed===PED});
  return '<section class="sec"><h2><span class="sech" style="cursor:default">Preset characters</span></h2><p class="hint">Ready-made level 1 characters, one for each class. Tap Add and you get your own copy to edit and level up.</p><div class="chips" style="margin-bottom:10px">'+['2024','2014'].map(function(e){return '<button class="chip'+(PED===e?' on':'')+'" data-act="hped" data-a="'+e+'" aria-pressed="'+(PED===e)+'">'+e+' rules</button>'}).join('')+'</div>'+(L.length?L.map(presetCard).join(''):'<p class="empty">No presets in this build.</p>')+'</section>'}
function homeHTML(){
  var ids=Object.keys(DB.chars).sort(function(a,b){return(a===DB.active?-1:b===DB.active?1:0)});
  var cards=ids.map(function(id){var c=DB.chars[id];
    return '<div class="item hc"><button class="who2 hcb" data-act="open" data-lp="hm:'+id+'" data-id="'+id+'">'+picTag(c.pic,'pfps','')+'<b>'+esc(c.name||'Unnamed')+'</b><small>'+esc(['Lv '+(Math.floor(N(c.level))||1),c.race,((c.classes&&c.classes.length===1?c.cls.replace(/ \d+$/,''):c.cls)||'')+(c.sub?' ('+c.sub+')':'')].filter(Boolean).join(' · ')||'New character')+'</small><small>HP '+N(c.hp.cur)+'/'+N(c.hp.max)+' · AC '+(c.acm==='auto'?'auto':N(c.ac))+'</small></button>'+homeBar(id)+'</div>'}).join('');
  var htabs='<nav class="htabs" aria-label="Characters">'+[['mine','My characters'],['presets','Presets']].map(function(t){return '<button data-act="htab" data-a="'+t[0]+'"'+(HTAB===t[0]?' aria-current="page"':'')+'>'+t[1]+'</button>'}).join('')+'</nav>';
  if(HTAB==='presets')return '<div class="hstick"><header class="homeh"><div class="hrow"><h1>'+logoSVG(34)+'Pocket Sheet</h1><button class="btn pri" data-act="wiz" aria-label="New character">+ New character</button></div></header>'+htabs+'</div>'+presetsHTML();
  return '<div class="hstick"><header class="homeh"><div class="hrow"><h1>'+logoSVG(34)+'Pocket Sheet</h1><button class="btn pri" data-act="wiz" aria-label="New character">+ New character</button></div><p class="hint" style="margin:0">Pick a character. Hold a card to export, copy or delete it.</p></header>'+htabs+'<h2 class="hsech"><span class="sech" style="cursor:default">Your characters</span></h2></div>'
    +'<section class="sec hsec"><div class="list">'+cards+'</div></section>'
    +(Object.keys(DB.drafts||{}).length?'<section class="sec">'+draftsHTML().replace('<h4>Drafts</h4>','<h2><span class="sech" style="cursor:default">Drafts</span></h2>')+'</section>':'')}
function render(keep){var y=keep===false?0:window.scrollY;document.body.classList.toggle('home',HOME);
  $('#app').innerHTML=HOME?homeHTML():hdr()+VIEWS[TAB]();if(HOME)paintHomeNav();else{paintNav();calc()}window.scrollTo(0,y);navSync()}

