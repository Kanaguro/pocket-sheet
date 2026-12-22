/* ---------- v1.81: boon card on the Basic tab, custom boons, boon levels, boon codes ---------- */
/* Boons saved on this phone: { key: {n, d, lv:{ "1":{sp, parts:[feature]}, "2":{...} }} }.
   Built-in boons (BOONS) keep their level 1 in code; the phone only adds their level 2 and up. */
var BST=null;
function bnStore(){if(!BST){try{BST=JSON.parse(localStorage.getItem(KEY+'.boons')||'{}')}catch(x){BST={}}if(!BST||typeof BST!=='object'||Array.isArray(BST))BST={}}return BST}
function bnStoreSave(){try{localStorage.setItem(KEY+'.boons',JSON.stringify(BST||{}))}catch(x){}ccRefresh()}
function boonTpl(k){var b=BOONS[k],s=bnStore()[k];if(!b&&!s)return null;
  var t={k:k,n:b?b.n:(s.n||'Boon'),built:!!b,d:(s&&s.d)||'',lv:{}};if(b)t.lv[1]={sp:b.sp,parts:b.parts};
  if(s&&s.lv)Object.keys(s.lv).forEach(function(L){if(b&&+L===1)return;t.lv[L]=s.lv[L]});return t}
function bnKeys(){return Object.keys(BOONS).concat(Object.keys(bnStore()).filter(function(k){return !BOONS[k]}))}
function bnSrc(b){return b.built?'Boons from another world':'Custom boon'}
function bnAbils(k){return(S.feats||[]).map(function(f,j){return[f,j]}).filter(function(x){return x[0].boon===k&&!x[0].boonMain})}
function bnAddParts(b,L){var n=0;((b.lv[L]||{}).parts||[]).forEach(function(p){var f=ftFill(JSON.parse(JSON.stringify(p)));delete f.id;f.cat='feat';f.ty='Boon ability';f.src=bnSrc(b)+' ('+b.n+')';f.boon=b.k;f.blvl=L;f.by=b.built&&L===1?'book':'user';f.cx=1;
  itId(f);S.feats.push(f);if((f.spl||[]).length)ftSpells(f);n++});return n}
function bnClean(f){var c=JSON.parse(JSON.stringify(f)),bl=ftBlank();['id','hid','boon','blvl','by','src','ty','cat','prov','cx'].forEach(function(k){delete c[k]});
  Object.keys(bl).forEach(function(k){if(c[k]!=null&&JSON.stringify(c[k])===JSON.stringify(bl[k]))delete c[k]});return c}
/* the character's boon -> the phone's copy, so other characters get the same abilities */
function bnSync(){var m=ftBoonOf();if(!m)return;var k=m.boon,b=BOONS[k],st=bnStore(),s=st[k]?JSON.parse(JSON.stringify(st[k])):{lv:{}},lv=Math.max(1,N(m.blv)||1),sp=N(((m.crs||[])[0]||{}).mx);
  if(!s.lv||typeof s.lv!=='object')s.lv={};if(!b)s.n=String(m.n||'').replace(/^Boon:\s*/,'').trim()||s.n||'Boon';
  for(var L=b?2:1;L<=lv;L++){var old=s.lv[L]||{};s.lv[L]={sp:L===lv?sp:N(old.sp),parts:bnAbils(k).filter(function(x){return(N(x[0].blvl)||1)===L}).map(function(x){return bnClean(x[0])})}}
  if(b&&!Object.keys(s.lv).some(function(L){return +L>=2}))return;
  st[k]=s;bnStoreSave()}

/* Pick a feat lists custom boons too */
applyBoons=function(ed,D){if(ed!=='2024'||!D||!D.FT)return;bnKeys().forEach(function(k){var b=boonTpl(k);if(!b)return;var L1=b.lv[1]||{sp:0,parts:[]};
  D.FT['boon-'+k]={n:'Boon: '+b.n+' (Level 1)',t:b.built?'Boon from another world':'Custom boon',boon:k,
    d:'Spirituality: +'+N(L1.sp)+(b.d?'\n\n'+b.d:'')+'\n\n'+((L1.parts||[]).length?L1.parts.map(function(p){return String(p.n||'').replace(/ \((Seer|Apprentice|Reader|Boon)\)$/,'')+': '+(p.d||'')}).join('\n\n'):'No abilities saved for level 1 yet. Add them from the boon card on the Basic tab.')
      +(Object.keys(b.lv).filter(function(L){return +L>=2}).length?'\n\nHigher levels saved on this phone: '+Object.keys(b.lv).filter(function(L){return +L>=2}).sort(function(x,y){return x-y}).join(', ')+'. They\'re added when you level up.':'')
      +(b.built?'\n\n'+BOON_NOTE:'\n\nOne boon per character. Spirituality refills on a long rest.')}})};
boonAdd=function(k){var b=boonTpl(k);if(!b)return false;var have=ftBoonOf();if(have){toastErr('One boon per character. Remove '+have.n+' first.');return false}
  var L1=b.lv[1]||{sp:0,parts:[]};
  var main=ftFill({n:'Boon: '+b.n,cat:'feat',ty:'Boon',src:bnSrc(b),boon:k,boonMain:1,prog:0,blv:1,d:'Level 1 '+b.n+' boon.'+(b.d?'\n\n'+b.d:'')+'\n\n'+(b.built?BOON_NOTE:'One boon per character. Spirituality refills on a long rest.'),crs:N(L1.sp)>0?[{n:'Spirituality',mx:N(L1.sp),rc:'long'}]:[],by:b.built?'book':'user'});
  itId(main);S.feats.push(main);bnAddParts(b,1);OPEN[S.id+'fgfeat']=1;syncRes(S);return true};
ftProgHTML=function(t,i){if(!t.boonMain)return '';var p=Math.round(Math.max(0,Math.min(100,N(t.prog)))*10)/10,lv=Math.max(1,N(t.blv)||1);
  return '<div class="ftprog"><b>Level '+lv+' · '+p+'% to level '+(lv+1)+'</b><div class="advbar" role="progressbar" aria-label="Progress to the next boon level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i style="width:'+p+'%"></i></div>'
    +'<div class="btns"><button class="btn sm" data-act="feprog" data-i="'+i+'" data-v="1">+1%</button><button class="btn sm" data-act="feprog" data-i="'+i+'" data-v="2">+2%</button><button class="btn sm" data-act="feprog" data-i="'+i+'" data-v="-1">−1%</button>'+'<span class="bnpc"><input type="number" inputmode="decimal" step="any" id="bnpc'+i+'" placeholder="%" aria-label="Custom percent"><button class="btn sm" data-act="bnpct" data-i="'+i+'">Add</button></span>'
    +(p>=100?'<button class="btn pri sm" data-act="bnlvl">Level up</button>':'')+'</div>'
    +(p>=100?'<p class="hint">100%! Tap Level up once your DM says you can advance.</p>':'<p class="hint">Each act that fits the boon\'s nature can give 1 to 2%. Type any amount and tap Add (use a minus to take some off).</p>')+'</div>'};

/* the Boon card on the Basic tab */
function bnPips(r,ri){var av=Math.max(0,N(r.max)-N(r.used));
  if(N(r.max)>6)return '<div class="rcnt"><button class="bn" data-act="rstep" data-i="'+ri+'" data-d="-1" aria-label="Use one Spirituality">−</button><b>'+av+'/'+N(r.max)+'</b><button class="bn" data-act="rstep" data-i="'+ri+'" data-d="1" aria-label="Regain one Spirituality">+</button></div>';
  var h='';for(var j=0;j<N(r.max);j++)h+='<button class="rpip'+(j<av?' on':'')+'" data-act="rpip" data-i="'+ri+'" data-j="'+j+'" aria-pressed="'+(j<av)+'" aria-label="Spirituality '+(j+1)+'">'+(j<av?'&times;':'')+'</button>';return '<div class="rpips">'+h+'</div>'}
function bnCost(f){return(f.onuse||[]).filter(function(o){return o.k==='spend'}).reduce(function(a,o){return a+Math.max(1,N(o.v))},0)}
function bnSec(){var m=ftBoonOf();if(!m)return '';syncRes(S);var i=S.feats.indexOf(m),k=m.boon,b=boonTpl(k),ri=-1,lv=Math.max(1,N(m.blv)||1);
  (S.res||[]).forEach(function(r,j){if(r.k==='ft:'+m.id+':r0')ri=j});var r=S.res[ri],av=r?Math.max(0,N(r.max)-N(r.used)):0;
  var nm=String(m.n||'').replace(/^Boon:\s*/,'');
  var rows=bnAbils(k).filter(function(x){return !x[0].hid}).map(function(x){var f=x[0],j=x[1],c=bnCost(f),st=[];
    var meta=[c?c+' Spirituality':(f.needres?'While you have '+f.needres:((f.onuse||[]).length||f.dice?'No cost':'Passive')),f.act&&f.act!=='none'?(f.act==='custom'?(f.actc||'Custom'):(IACT.filter(function(q){return q[0]===f.act})[0]||['',''])[1]):'',(N(f.blvl)||1)>1?'Level '+N(f.blvl):''].filter(Boolean).join(' · ');
    (f.tg||[]).forEach(function(g,gi){if(g&&N(g.on))st.push('<button class="chip on" data-act="bntg" data-i="'+j+'" data-g="'+gi+'" aria-label="End '+esc(g.n||'effect')+'">'+esc(g.n||'Effect')+' is on · End</button>')});
    if(f.needres)st.push('<i class="tg'+(ftActive(f)?' lk':'')+'">'+(ftActive(f)?'Active':'Off: no '+esc(f.needres)+' left')+'</i>');
    return '<div class="bnab"><div class="bnh"><button class="who2" data-act="feremind" data-i="'+j+'"><b>'+esc(f.n||'Ability')+'</b><small>'+esc(meta)+'</small></button><span class="btns">'
      +(f.dice?'<button class="btn sm" data-act="feroll" data-i="'+j+'">Roll</button>':'')+((f.onuse||[]).length?'<button class="btn pri sm" data-act="feuse" data-i="'+j+'"'+(c>av&&r?' aria-disabled="true"':'')+'>Use</button>':'')+'</span></div>'
      +(st.length?'<div class="bnst">'+st.join('')+'</div>':'')+'</div>'}).join('');
  var card='<div class="bncard"><div class="bntop"><div class="bnname"><small>'+(b&&b.built?'Boon from another world':'Custom boon')+'</small><b>'+esc(nm)+'</b><span>Level '+lv+'</span></div><button class="btn sm" data-act="bnedit">Edit boon</button></div>'
    +(r?'<div class="bnsp"><span><b>Spirituality</b><small>'+av+' of '+N(r.max)+' left · long rest refills</small></span>'+bnPips(r,ri)+'</div>':'')
    +ftProgHTML(m,i)
    +(rows?'<div class="bnlist">'+rows+'</div>':'<p class="empty">No abilities yet. Tap + Add ability for each one your DM gave you.</p>')
    +'<div class="btns"><button class="btn" data-act="bnab">+ Add ability</button><button class="btn" data-act="bnshare">Share</button></div>'
    +'<p class="hint">Tap an ability to read it. Use spends its Spirituality and switches its effect on.</p></div>';
  return sec('Boon','',card)}

/* new / edit / share popups (use the item editor's popup and its data-x fields) */
function bnHTML(){var t=IE.it,md=IE.mode,ttl=md==='share'?'Share boon':md==='edit'?'Edit boon':'Custom boon';
  var h='<div class="sheet'+(md==='share'?'':' tall')+'" role="dialog" aria-modal="true" aria-label="'+ttl+'"><div class="sh-h"><h3>'+ttl+'</h3><button class="btn" data-act="bncancel">'+(md==='share'?'Done':'Cancel')+'</button></div>';
  if(md==='share')return h+'<p class="hint">'+esc(t.msg||'')+'</p><label class="fld wide"><span>Boon code</span><textarea id="bncode" rows="6" readonly>'+esc(t.code)+'</textarea></label>'
    +'<div class="sh-f"><button class="btn pri" data-act="bncopy">Copy</button></div></div>';
  if(md==='edit')return h+xin('n','Boon name',{c:'wide'})+'<div class="line">'+xin('blv','Level',{num:1,c:'grow'})+xin('sp','Spirituality',{num:1,c:'grow'})+'</div>'
    +'<p class="hint">Spirituality refills on a long rest. Raising the level adds any abilities saved for that level on this phone. New abilities go in with + Add ability on the boon card.</p>'
    +'<div class="sh-f"><button class="btn dng" data-act="bndel" data-confirm="1">Remove boon</button><button class="btn pri" data-act="bnsave">Save</button></div></div>';
  return h+'<p class="hint">For a boon your DM gave out that isn\'t in the app. You add its abilities after, from the boon card on the Basic tab. It\'s saved on this phone, so your other characters can pick it too.</p>'
    +xin('n','Boon name',{c:'wide',ph:'e.g. Marauder'})+xin('sp','Spirituality',{num:1,c:'wide'})
    +'<label class="fld wide"><span>Description (optional)</span><textarea data-x="d" rows="4" placeholder="What your DM wrote about this boon">'+esc(t.d||'')+'</textarea></label>'
    +'<h4>Got a boon code?</h4><p class="hint">Someone tapped Share on their boon card and sent you a code. Paste it to save that boon on this phone.</p>'
    +'<label class="fld wide"><span>Boon code</span><textarea data-x="code" rows="3" placeholder="PSB1:...">'+esc(t.code||'')+'</textarea></label><div class="btns"><button class="btn" data-act="bnimp">Save from code</button></div>'
    +'<div class="sh-f"><button class="btn pri" data-act="bnsave">Create boon</button></div></div>'}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='boon'?bnHTML():_ie()}})();
function bnOpen(mode,it,back){IE={kind:'boon',mode:mode,i:-1,it:it,back:back||null};MOD='ie';paintModal()}
function bnClose(){var bk=IE&&IE.back;IE=null;MOD=bk||null;paintModal();render()}

/* boon codes: PSB1: + base64 of {pocketSheetBoon:1, boon:{k,n,d,lv}} */
function bnClip(x){try{var pr=navigator.clipboard.writeText(x);if(pr&&pr.catch)pr.catch(function(){})}catch(y){}}
function bnEncode(o){return 'PSB1:'+btoa(unescape(encodeURIComponent(JSON.stringify({pocketSheetBoon:1,boon:o}))))}
function bnSafe(p){var bl=ftBlank();Object.keys(bl).forEach(function(k){if(p[k]==null)return;var v=bl[k];
    if(Array.isArray(v)){if(!Array.isArray(p[k]))delete p[k];else p[k]=p[k].filter(function(x){return x!=null&&(typeof x==='object'||typeof x==='string')})}
    else if(v&&typeof v==='object'){if(typeof p[k]!=='object'||Array.isArray(p[k]))delete p[k]}
    else if(typeof p[k]==='object')delete p[k]});
  ['id','boon','boonMain','blvl','hid'].forEach(function(k){delete p[k]});return p}
function bnDecode(s){s=String(s||'').trim();var j;try{if(/^PSB1:/i.test(s))s=decodeURIComponent(escape(atob(s.slice(5).replace(/\s+/g,''))));j=JSON.parse(s)}catch(x){return null}
  var b=j&&j.pocketSheetBoon&&j.boon;if(!b||typeof b!=='object'||typeof b.n!=='string'||!b.n.trim()||!b.lv||typeof b.lv!=='object')return null;var lv={};
  Object.keys(b.lv).slice(0,10).forEach(function(L){var x=b.lv[L];if(!/^\d+$/.test(L)||+L<1||!x||typeof x!=='object')return;
    lv[L]={sp:Math.max(0,Math.min(99,N(x.sp))),parts:(Array.isArray(x.parts)?x.parts:[]).filter(function(p){return p&&typeof p==='object'&&!Array.isArray(p)&&typeof p.n==='string'}).slice(0,40).map(bnSafe)}});
  return{k:typeof b.k==='string'&&/^[a-z0-9]{1,24}$/i.test(b.k)?b.k:'',n:b.n.trim().slice(0,60),d:typeof b.d==='string'?b.d.slice(0,4000):'',lv:lv}}
function bnShare(){var m=ftBoonOf();if(!m)return;bnSync();var k=m.boon,b=BOONS[k],s=bnStore()[k],o;
  if(b){var hi={};if(s&&s.lv)Object.keys(s.lv).forEach(function(L){if(+L>=2)hi[L]=s.lv[L]});
    if(!Object.keys(hi).length){show('Boon: '+b.n,'Nothing to share','Level 1 '+b.n+' is already in everyone\'s app');return}o={k:k,n:b.n,lv:hi}}
  else{if(!s){toastErr('Couldn\'t find this boon on the phone');return}o={k:k,n:s.n,d:s.d||'',lv:s.lv}}
  var code=bnEncode(o);bnClip(code);
  bnOpen('share',{code:code,msg:'Copied. Send it to your group. They paste it in Pick a feat, + Custom boon, Boon code.'+(b?' It has the '+b.n+' levels saved on this phone.':'')})}
function bnImport(){var o=bnDecode(IE.it.code);if(!o){toastErr('That code doesn\'t look like a boon code');return}var st=bnStore(),k;
  if(o.k&&BOONS[o.k]){k=o.k;var s=st[k]||{lv:{}};s.lv=s.lv||{};Object.keys(o.lv).forEach(function(L){if(+L>=2)s.lv[L]=o.lv[L]});st[k]=s}
  else{k=o.k&&!BOONS[o.k]?o.k:'c'+uid();st[k]={n:o.n,d:o.d,lv:o.lv}}
  bnStoreSave();var nm=BOONS[k]?BOONS[k].n:o.n;FP={q:nm,sel:'',ab:''};IE=null;MOD='fp';paintModal();show('Boon: '+nm,'Saved','Pick it from the list to add it')}
function bnCreate(){var t=IE.it,n=String(t.n||'').trim(),sp=N(t.sp);if(!n){toastErr('Give the boon a name first');return}if(sp<0){toastErr('Spirituality can\'t be below 0');return}
  var k='c'+uid(),st=bnStore();st[k]={n:n.slice(0,60),d:String(t.d||'').trim(),lv:{1:{sp:sp,parts:[]}}};bnStoreSave();
  var have=ftBoonOf();if(have){IE=null;MOD=null;paintModal();render();show('Boon: '+n,'Saved on this phone','One boon per character, so it wasn\'t added. Remove '+have.n+' first.');return}
  boonAdd(k);IE=null;MOD=null;FP.sel='';TAB='combat';DB.ui=DB.ui||{};DB.ui['Boon']=1;touch();paintModal();render();
  var el=document.querySelector('[data-act="bnab"]');if(el)el.scrollIntoView({block:'center'});show('Boon: '+n,'Added','Now tap + Add ability for each of its abilities')}
function bnEditOpen(){var m=ftBoonOf();if(!m)return;bnOpen('edit',{n:String(m.n||'').replace(/^Boon:\s*/,''),blv:Math.max(1,N(m.blv)||1),sp:N(((m.crs||[])[0]||{}).mx)})}
function bnEditSave(){var m=ftBoonOf();if(!m)return;var t=IE.it,n=String(t.n||'').trim(),sp=N(t.sp),lv=Math.max(1,Math.min(10,Math.round(N(t.blv))||1)),old=Math.max(1,N(m.blv)||1);
  if(!n){toastErr('Give the boon a name first');return}if(sp<0){toastErr('Spirituality can\'t be below 0');return}
  var b=boonTpl(m.boon),added=0;m.n='Boon: '+n;m.blv=lv;if(sp<1)m.crs=[];else{if(!m.crs||!m.crs.length)m.crs=[{n:'Spirituality',mx:sp,rc:'long'}];m.crs[0].mx=sp}
  if(lv>old&&b)for(var L=old+1;L<=lv;L++)added+=bnAddParts(b,L);if(lv!==old)m.prog=0;
  syncRes(S);bnSync();IE=null;MOD=null;touch();paintModal();render();show('Boon: '+n,'Saved',added?added+' saved abilit'+(added===1?'y':'ies')+' added':'')}
function bnRemove(){var m=ftBoonOf();if(!m)return;var k=m.boon,ids=[];S.feats=S.feats.filter(function(f){if(f.boon===k){if(f.id)ids.push(f.id);return false}return true});
  S.sp.list=S.sp.list.filter(function(s){return ids.indexOf(s.iid)<0});syncRes(S);IE=null;MOD=null;touch();paintModal();render();show(m.n,'Removed','You can pick a new boon in Pick a feat')}
function bnLevelUp(){var m=ftBoonOf();if(!m)return;var b=boonTpl(m.boon),lv=Math.max(1,N(m.blv)||1)+1,nx=b&&b.lv[lv];m.blv=lv;m.prog=0;var added=0;
  if(nx){if(N(nx.sp)>0){if(!m.crs||!m.crs.length)m.crs=[{n:'Spirituality',mx:0,rc:'long'}];m.crs[0].mx=N(nx.sp)}added=bnAddParts(b,lv)}
  syncRes(S);touch();render();
  if(added||nx)show(m.n,'Level '+lv,added+' new abilit'+(added===1?'y':'ies')+' added');
  else{bnEditOpen();show(m.n,'Level '+lv,'Set the new Spirituality, then add the new abilities with + Add ability')}}
function bnAbilNew(){var m=ftBoonOf();if(!m)return;var b=boonTpl(m.boon)||{built:0,n:''};feOpen(-1);var t=IE.it;
  t.ty='Boon ability';t.src=bnSrc(b)+' ('+String(m.n||'').replace(/^Boon:\s*/,'')+')';t.boon=m.boon;t.blvl=Math.max(1,N(m.blv)||1);t.onuse=[{k:'spend',r:'Spirituality',v:1}];paintModal()}
/* abilities saved through the feature editor update the phone's copy of the boon */
(function(){var _s=feSave;feSave=function(){var t=IE&&IE.it;_s();if(t&&t.boon&&!IE)bnSync()}})();
(function(){var _d=feDelete;feDelete=function(){var t=IE&&IE.i>=0?S.feats[IE.i]:null;_d();if(t&&t.boon&&!t.boonMain)bnSync()}})();
/* "+ Custom boon" in Pick a feat */
(function(){var _f=fpHTML;fpHTML=function(){var h=_f();if(FP.sel)return h;return h.replace('<div id="fpres">','<div class="btns" style="margin:0 0 8px"><button class="btn" data-act="bnnew">+ Custom boon</button></div><div id="fpres">')}})();
(function(){var _r=fpRows;fpRows=function(L){return _r(L).replace(/\(homebrew\)/g,'(boon)')}})();

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;if(a.indexOf('bn')!==0||a==='bn')return;if(LPK&&e.target.closest('[data-lp]'))return;
  e.stopPropagation();
  if(a==='bnnew'){bnOpen('new',{n:'',sp:3,d:'',code:''},MOD==='fp'?'fp':null);return}
  if(a==='bncancel'){bnClose();return}
  if(a==='bnsave'){if(IE&&IE.mode==='edit')bnEditSave();else if(IE)bnCreate();return}
  if(a==='bnimp'){if(IE)bnImport();return}
  if(a==='bncopy'){var ta=$('#bncode');if(ta){ta.select();try{document.execCommand('copy')}catch(y){}bnClip(ta.value);show('Boon code','Copied','')}return}
  if(a==='bnedit'){bnEditOpen();return}
  if(a==='bndel'){if(b.hasAttribute('data-confirm')&&!armed(b))return;bnRemove();return}
  if(a==='bnlvl'){bnLevelUp();return}
  if(a==='bnpct'){var pi=+b.dataset.i,pf=S.feats[pi],pin=$('#bnpc'+pi),pv=pin?parseFloat(String(pin.value).replace(',','.')):NaN;if(!pf)return;if(!isFinite(pv)||!pv){toastErr('Type a percent first, like 5 or -3');return}
    pf.prog=Math.round(Math.max(0,Math.min(100,N(pf.prog)+pv))*10)/10;touch();render();show(pf.n,(pv>0?'+':'')+pv+'%','Now at '+pf.prog+'%');return}
  if(a==='bnab'){bnAbilNew();return}
  if(a==='bnshare'){bnShare();return}
  if(a==='bntg'){var f=S.feats[+b.dataset.i],g=f&&(f.tg||[])[+b.dataset.g];if(g){g.on=0;touch();render();show(g.n||'Effect','Ended','')}return}
},true);

/* toggles that set AC (Sailor's Phantom Scales): AC is at least that number while on */
(function(){var _c=calcAC;calcAC=function(){var v=_c(),st=0;fxSrc().forEach(function(t){itTogs(t).forEach(function(x){if(N(x.acset))st=Math.max(st,N(x.acset))})});return Math.max(v,st)}})();
