/* ---------- actions ---------- */
function armed(b){if(b.dataset.arm)return true;var o=b.textContent;b.dataset.arm='1';b.textContent='Sure?';
  setTimeout(function(){if(b.isConnected&&b.dataset.arm){delete b.dataset.arm;b.textContent=o}},2600);return false}
var DEF={attacks:function(){return{n:'',ab:'str',pro:1,misc:0,dmgb:0,dmg:'',type:''}},items:function(){return{n:'',q:1,w:0,eq:0}},feats:function(){return{n:'',d:''}}};
function focusLast(id){var l=$('#'+id),it=l&&l.lastElementChild,i=it&&it.querySelector('input[type=text]');if(i)i.focus()}
function rest(k){
  var before=snap();
  if(k==='long'){var back=Math.max(1,Math.floor(N(S.hd.total)/2));
    S.hp.cur=hpMax();S.hp.temp=0;S.hd.used=Math.max(0,N(S.hd.used)-back);S.sp.used=S.sp.used.map(function(){return 0});S.sp.pact.used=0;
    var ks=Object.keys(S.hdp||{});if(ks.length){var tt=0;ks.forEach(function(k){tt+=S.hdp[k].t});var bk=Math.max(1,Math.floor(tt/2));
      ks.sort(function(a,b){return b-a}).forEach(function(k){var g=Math.min(bk,S.hdp[k].u);S.hdp[k].u-=g;bk-=g})}
    S.exh=Math.max(0,N(S.exh)-1);S.ds={s:0,f:0};(S.sp.list||[]).forEach(function(s){if(N(s.uses)&&!/short/i.test(s.rech||'')||N(s.uses)&&/short|long|dawn|day/i.test(s.rech||''))s.used=0});(S.res||[]).forEach(function(r){if(r.rec&&r.rec.l)r.used=0})}
  else{(S.sp.list||[]).forEach(function(s){if(N(s.uses)&&/short/i.test(s.rech||''))s.used=0});if(S.sp.type==='pact')S.sp.used=S.sp.used.map(function(){return 0});S.sp.pact.used=0;(S.res||[]).forEach(function(r){if(r.rec&&r.rec.s)r.used=0;else if(r.sr)r.used=Math.max(0,N(r.used)-r.sr)})}
  restSum(k,before,snap());touch();render();MOD='sum';paintModal()}
function act(b){
  var a=b.dataset.a,k=b.dataset.k,x;
  switch(b.dataset.act){
    case 'tab':TAB=a;render(false);break;
    case 'mgr':openMgr();break;
    case 'tipx':DB.tip=1;touch();render();break;
    case 'wiz':W=newW();if(a==='2014'||a==='2024')W.ed=a;MOD='wiz';paintModal();break;
    case 'draftgo':{var dr=DB.drafts&&DB.drafts[b.dataset.id];if(dr){W=JSON.parse(JSON.stringify(dr.w));MOD='wiz';paintModal()}break}
    case 'draftdel':{if(DB.drafts)delete DB.drafts[b.dataset.id];touch();render(false);if(MOD)paintModal();break}
    case 'wnav':{var wd=N(b.dataset.d),ns=W.step+wd;while(ns>0&&ns<WSTEPS.length-1&&wSkip(ns))ns+=wd;W.step=Math.max(0,Math.min(WSTEPS.length-1,ns));paintModal()}{var sh0=$('#modal .sheet');if(sh0)sh0.scrollTop=0}break;
    case 'wed':if(W.ed!==a){wReset(a)}paintModal();break;
    case 'wbgm':W.bgmode=a;W.bga=[];paintModal();break;
    case 'wmeth':W.method=a;W.asg={};if(a==='std'){W.pool=STD.slice();W.rolled=true}else if(a==='roll'){W.pool=W.rpool||[];W.rolled=!!W.rpool}paintModal();break;
    case 'wroll':{var rp=[];for(var ri=0;ri<6;ri++){var dd=[d(6),d(6),d(6),d(6)].sort(function(p,q){return p-q});rp.push(dd[1]+dd[2]+dd[3])}rp.sort(function(p,q){return q-p});W.rpool=rp;W.pool=rp.slice();W.rolled=true;W.asg={};paintModal();break}
    case 'pbstep':{var cur=W.pb[a],nx=cur+N(b.dataset.d);if(nx<7||nx>15)break;W.pb[a]=nx;var spent=0;ABILS.forEach(function(z){spent+=PBC[W.pb[z]]});if(spent>PBMAX){W.pb[a]=cur;break}paintModal();break}
    case 'mpick':{var o2=b.dataset.o==='w'?W:U,pth=b.dataset.p,arr=getp(o2,pth);if(!Array.isArray(arr)){setp(o2,pth,[]);arr=getp(o2,pth)}
      var v=b.dataset.v,ix=arr.indexOf(v);if(ix>=0)arr.splice(ix,1);else{arr.push(v);while(arr.length>N(b.dataset.max))arr.shift()}
      if(o2===W){if(pth==='sk'||pth==='spk'||pth==='cbs')W.ch={};if(pth==='aso')W.spc={cn:[],sp:[],pr:[],x:[]}}
      paintModal();break}
    case 'secto':{DB.ui=DB.ui||{};DB.ui[b.dataset.id]=!secOpen(b.dataset.id);touch();render();break}
    case 'opn':{var ok=S.id+b.dataset.id;OPEN[ok]=!OPEN[ok];render();break}
    case 'lpx':OPEN[S.id+'x'+b.dataset.id]=0;render();break;
    case 'help':MOD='help';paintModal();break;
    case 'weq':W.eq[b.dataset.s]=b.dataset.v;paintModal();break;
    case 'hpedit':{var hd2=document.querySelector('details.mini[data-hpd]');if(hd2){hd2.open=true;hd2.scrollIntoView({block:'center',behavior:'smooth'});var mi=hd2.querySelector('input[data-p="hp.max"]');if(mi)setTimeout(function(){try{mi.focus();mi.select()}catch(x){}},250)}break}
    case 'acedit':{var dt=document.querySelector('details.mini[data-acd]');if(dt){dt.open=true;dt.scrollIntoView({block:'center',behavior:'smooth'});var inp=dt.querySelector('input');if(inp&&!inp.disabled)setTimeout(function(){try{inp.focus()}catch(x){}},250)}break}
    case 'acm':if(S.acm==='auto'){S.ac=calcAC();S.acm='manual'}else S.acm='auto';touch();render();break;
    case 'gear':GB={q:'',cat:'all',n:60};MOD='gear';paintModal();break;
    case 'gcat':GB.cat=b.dataset.v;GB.n=60;paintModal();break;
    case 'gmore':GB.n+=60;paintGres();break;
    case 'gdet':GD={id:b.dataset.id};PREV='gear';MOD='gd';paintModal();break;
    case 'ginfo':GD={id:b.dataset.id,i:b.dataset.i!=null?+b.dataset.i:null,ed:0};PREV=null;MOD='gd';paintModal();break;
    case 'gback':if(PREV==='gear'){MOD='gear';PREV=null;paintModal()}else closeModal();break;
    case 'gadd':{var ge=eGet(S,b.dataset.id),gn0=S.items.length;addItem(S,b.dataset.id,1);markBy(S.items,gn0,'book');touch();show(ge?ge.n:'Item','Added','Check the Gear tab'+(ge&&ge.k==='a'?' and tap its dot to equip':''),'');if(b.dataset.from==='gd')paintModal();else paintGres();break}
    case 'gbuy':{var be=eGet(S,b.dataset.id),cost=costCp(be&&be.c);
      if(!pay(cost)){toastErr('Not enough coins to buy '+(be?be.n:'this item')+' ('+(be&&be.c||'?')+').');show(be?be.n:'Item','No deal','Not enough coins','n1');break}
      var bn0=S.items.length;addItem(S,b.dataset.id,1);markBy(S.items,bn0,'book');touch();show(be.n,'Bought',be.c||'free','');if(b.dataset.from==='gd')paintModal();else paintGres();break}
    case 'wmake':makeChar();break;
    case 'lvlup':U=newU();MOD='lvl';paintModal();break;
    case 'lucls':luReset(b.dataset.v);paintModal();break;
    case 'luallow':U.allow=U.allow?0:1;paintModal();break;
    case 'luqi':U.qi=U.qi?0:1;paintModal();break;
    case 'luhp':U.hpm=b.dataset.v;paintModal();break;
    case 'luroll':{var ucd=luInfo().cd;U.roll=d(ucd.hd);paintModal();break}
    case 'luapply':luApply();break;
    case 'browse':B={q:'',lv:'',cls:'mine',n:60};MOD='spl';paintModal();break;
    case 'smore':B.n+=60;paintBres();break;
    case 'sadd':spellToggle(b.dataset.n);touch();if(b.dataset.from==='spd')paintModal();else paintBres();break;
    case 'sprep':{var se=S.sp.list.filter(function(x){return x.n===b.dataset.n})[0];if(se){se.prep=N(se.prep)?0:1;touch();paintModal();render(false)}break}
    case 'castd':act({dataset:{act:'cast',lv:b.dataset.lv}});paintModal();break;
    case 'sdet':SD={n:b.dataset.n};PREV='spl';MOD='spd';paintModal();break;
    case 'sinfo':SD={n:b.dataset.n};PREV=null;MOD='spd';paintModal();break;
    case 'back':if(PREV==='spl'){MOD='spl';PREV=null;paintModal()}else closeModal();break;
    case 'ppip':{var pm=autoSlots().pact;if(!pm)break;var pi=+b.dataset.i,pav=pm.n-Math.min(pm.n,N(S.sp.pact.used));S.sp.pact.used=pm.n-(pi<pav?pi:pi+1);touch();render();break}
    case 'sdie2':{var pl=S.hdp[a];if(!pl||pl.t-pl.u<=0){show('Hit dice','—','No d'+a+' left','');break}
      var rr2=d(+a),cm2=mod(abv('con')),hl=Math.max(0,rr2+cm2);pl.u++;S.hp.cur=Math.min(hpMax(),N(S.hp.cur)+hl);
      show('Hit die d'+a,'+'+hl+' HP','rolled '+rr2+' '+fmt(cm2),'');touch();render();break}
    case 'close':closeModal();break;
    case 'tog':setp(S,b.dataset.p,N(getp(S,b.dataset.p))?0:1);touch();render();if(MOD)paintModal();break;
    case 'ifil':IF.f=b.dataset.v;render();break;
    case 'gdscedit':{var dit2=S.items[GD.i],de=eGet(S,GD.id);if(dit2&&!String(dit2.dsc||'').trim())dit2.dsc=de&&de.t?clean(de.t):'';GD.ed=1;touch();paintModal();var dta=$('#modal textarea[data-p$=".dsc"]');if(dta)dta.focus();break}
    case 'gdscdone':GD.ed=0;touch();paintModal();break;
    case 'gdscreset':{var rit=S.items[GD.i];if(rit){delete rit.dsc;delete rit.ed}GD.ed=0;touch();paintModal();break}
    case 'sfil':SF.f=b.dataset.v;render();break;
    case 'defunhide':S.def.hide=[];touch();render();break;
    case 'picset':MOD='pic';paintModal();break;
    case 'picup':pickPortrait();break;
    case 'picpre':S.pic='pre:'+b.dataset.v;touch();render();paintModal();break;
    case 'picdel':delete S.pic;touch();render();if(MOD==='pic')paintModal();break;
    case 'picopen':TAB='info';render(false);break;
    case 'defadd':{var dk=$('#defk'),dv=$('#defv'),dw=dv?String(dv.value).trim():'';if(!dw)break;S.def=S.def||{};var dl=(S.def[dk.value]=S.def[dk.value]||[]);if(dl.indexOf(dw)<0)dl.push(dw);touch();render();break}
    case 'defdel':{S.def[b.dataset.k].splice(+b.dataset.i,1);touch();render();break}
    case 'defhide':{S.def=S.def||{};S.def.hide=S.def.hide||[];S.def.hide.push(b.dataset.k+':'+b.dataset.v);touch();render();break}
    case 'suse':{var su=S.sp.list[+b.dataset.i];if(!su)break;var sj=+b.dataset.j,savail=N(su.uses)-N(su.used);su.used=sj<savail?N(su.used)+1:Math.max(0,N(su.used)-1);touch();render();if(MOD)paintModal();break}
    case 'nadd':{var nb=b.dataset.b,no=nb?getp(S,nb):S,nL=notesOf(no,b.dataset.k);nL.push({t:'',b:''});NT={b:nb,k:b.dataset.k,i:nL.length-1,ret:MOD};touch();MOD='note';paintModal();var ti=$('#modal input');if(ti)setTimeout(function(){try{ti.focus()}catch(x){}},60);break}
    case 'nopen':NT={b:b.dataset.b,k:b.dataset.k,i:+b.dataset.i,ret:MOD};MOD='note';paintModal();break;
    case 'nclose':{var rt=NT&&NT.ret;NT=null;touch();if(rt){MOD=rt;paintModal();render()}else closeModal();break}
    case 'nmove':{var mo=NT.b?getp(S,NT.b):S,mL=notesOf(mo,NT.k),mj=NT.i+N(b.dataset.d);if(mj<0||mj>=mL.length)break;var mt=mL[NT.i];mL[NT.i]=mL[mj];mL[mj]=mt;NT.i=mj;touch();paintModal();break}
    case 'ndel':{var dob=NT.b?getp(S,NT.b):S;notesOf(dob,NT.k).splice(NT.i,1);act({dataset:{act:'nclose'},hasAttribute:function(){return false}});break}
    case 'itagadd':{var tin=$('#itag'),tv=tin?String(tin.value).trim().replace(/^#/,''):'';if(!tv)break;var tit=S.items[+b.dataset.i];tit.tags=tit.tags||[];if(tit.tags.indexOf(tv)<0)tit.tags.push(tv);touch();paintModal();render();break}
    case 'itagdel':{var dit=S.items[+b.dataset.i];(dit.tags||[]).splice(+b.dataset.j,1);touch();paintModal();render();break}
    case 'fadd':{S.feats.push({n:'',d:'',cat:b.dataset.c,by:'user'});OPEN[S.id+'fg'+b.dataset.c]=1;OPEN[S.id+'f'+(S.feats.length-1)]=1;touch();render();var fl=$('#L-feats-'+b.dataset.c),fi=fl&&fl.querySelector('.item:last-child input[type=text]');if(fi)fi.focus();break}
    case 'byr':B.yr=b.dataset.v;B.n=60;paintModal();break;
    case 'gyr':GB.yr=b.dataset.v;GB.n=60;paintModal();break;
    case 'wrname':W.name=randName();saveDraft();paintModal();break;
    case 'fhide':{var fh=S.feats[+b.dataset.i];if(fh){fh.hid=fh.hid?0:1;touch();render()}break}
    case 'fshow':FSH=FSH?0:1;render();break;
    case 'srcopen':SRCI.msg='';MOD='src';paintModal();break;
    case 'srctog':{var stp=srcList()[+b.dataset.i];if(stp){stp.on=stp.on?0:1;srcSave();ccRefresh();paintModal();render()}break}
    case 'srcyr':{var syp=srcList()[+b.dataset.i];if(syp){syp.yr=syp.yr==='2014'?'2024':'2014';srcSave();ccRefresh();paintModal();render()}break}
    case 'srcdel':{var sdl=srcList();sdl.splice(+b.dataset.i,1);srcSave();ccRefresh();SRCI.msg='Pack deleted. Characters keep what they already took from it.';paintModal();render();break}
    case 'srcshare':{var ssp=srcList()[+b.dataset.i],sta=$('#srcpaste');if(ssp&&sta){var sp2={};for(var sq in ssp)sp2[sq]=ssp[sq];delete sp2.id;sta.value=JSON.stringify({pocketSheetSource:1,pack:sp2});sta.select();try{navigator.clipboard.writeText(sta.value)}catch(x){try{document.execCommand('copy')}catch(y){}}show(ssp.name,'Copied','Send it to your group; they paste it here','')}break}
    case 'srcpaste':{var spt=$('#srcpaste');try{srcDone(srcImport(spt?spt.value:'','Pasted pack'))}catch(e){srcFail(e)}break}
    case 'srcfile':{var sfi=document.createElement('input');sfi.type='file';sfi.accept='.xml,.json,.txt,application/json,text/xml,text/plain';sfi.onchange=function(){var sf=sfi.files&&sfi.files[0];if(!sf)return;var sr=new FileReader();sr.onload=function(){try{srcDone(srcImport(sr.result,sf.name))}catch(e){srcFail(e)}};sr.readAsText(sf)};sfi.click();break}
    case 'wpick':{setp(W,b.dataset.p,b.dataset.v);wChange(b.dataset.p);WPL.open[b.dataset.p]=0;saveDraft();paintModal();break}
    case 'wplopen':WPL.open[b.dataset.p]=1;WPL.q[b.dataset.p]='';WPL.n[b.dataset.p]=40;paintModal();{var wqi=$('#modal input[data-wq="'+b.dataset.p+'"]');if(wqi&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))wqi.focus()}break;
    case 'wplyr':WPL.yr[b.dataset.p]=b.dataset.v;WPL.n[b.dataset.p]=40;{var wl=$('#wpl-'+b.dataset.p);if(wl)wl.innerHTML=wPickRows(b.dataset.p,'');}paintModal();break;
    case 'wplmore':WPL.n[b.dataset.p]=(WPL.n[b.dataset.p]||40)+60;{var wl2=$('#wpl-'+b.dataset.p);if(wl2)wl2.innerHTML=wPickRows(b.dataset.p,'')}break;
    case 'ttstyle':DB.plain=DB.plain?0:1;applyTheme();touch();paintModal();break;
    case 'spcopen':MOD='spc';paintModal();break;
    case 'spnc':{var ncs=S.sp.list[+b.dataset.i];if(ncs){ncs.nc=N(ncs.nc)?0:1;touch();render();paintModal()}break}
    case 'doomup':doomRoll();break;
    case 'rtheme':var was=RTHEME;for(var ri=0;ri<5&&RTHEME===was;ri++){RTHEME=null;themeNow()}applyTheme();paintModal();break;
    case 'doomset':DB.doom=b.dataset.v==='off'?'off':'';touch();if(DB.doom==='off'){clearTimeout(DOOMR.tm);doomHide()}else doomSched(rnd(12,25));paintModal();break;
    case 'animset':DB.anim=b.dataset.v;touch();animStart();paintModal();break;
    case 'wbgrules':DB.bgrules=b.dataset.v;touch();saveDraft();paintModal();break;
    case 'wbgsk':{W.bgsk=W.bgsk||[];var bsv=b.dataset.v,bsi=W.bgsk.indexOf(bsv),bso=wSrdBg();if(bsi>=0)W.bgsk.splice(bsi,1);else if(bso&&W.bgsk.length<(bso.skc||2))W.bgsk.push(bsv);saveDraft();paintModal();break}
    case 'advform':QF.open=QF.open?0:1;QF.gopen=0;render();if(QF.open){var aqi=$('#advqn');if(aqi)aqi.focus()}break;
    case 'advguild':QF.gopen=QF.gopen?0:1;render();break;
    case 'advsk':QF.sk=N(b.dataset.v)||1;render();break;
    case 'advadd':{var aqn=String(QF.n||'').trim();if(!aqn){var aqe=$('#advqn');if(aqe)aqe.focus();show('Quest','needs a name');break}var dd=new Date();advData().q.push({n:aqn,sk:QF.sk,at:dd.getFullYear()+'-'+('0'+(dd.getMonth()+1)).slice(-2)+'-'+('0'+dd.getDate()).slice(-2)});var mk=advMarks(),rk=advRank(mk).r[0];QF={n:'',sk:1,open:0};touch();render();show(aqn,'+'+advData().q[advData().q.length-1].sk+' marks',mk+' total · '+rk+' rank');break}
    case 'advdel':advData().q.splice(+b.dataset.i,1);touch();render();break;
    case 'dmopen':MOD='dm';paintModal();break;
    case 'fpick':FP={q:'',sel:'',ab:''};MOD='fp';paintModal();break;
    case 'fpsel':FP.sel=b.dataset.id;FP.ab='';FP.fs=null;paintModal();break;
    case 'fspoff':{var fso=fspObj(b.dataset.o);fso.off[b.dataset.n]=fso.off[b.dataset.n]?0:1;if(W)saveDraft();paintModal();break}
    case 'fspdel':{var fsd=fspObj(b.dataset.o),fdl=fsd.p[b.dataset.g]||[];fdl.splice(fdl.indexOf(b.dataset.n),1);if(W)saveDraft();paintModal();break}
    case 'fpback':FP.sel='';paintModal();{var fq=$('#modal input[data-fp="q"]');if(fq)fq.value=FP.q}break;
    case 'fpadd':{var ff=featById(S.ed,FP.sel);if(!ff)break;var fy=edSplit(FP.sel)[0];S.feats.push({n:'Feat: '+ff.n+' ('+fy+')',d:ff.d,cat:'feat',by:'book'});var fmsg='';
      if(FP.ab&&ABILS.indexOf(FP.ab)>=0){var fo=N(S.ab[FP.ab]);S.ab[FP.ab]=Math.min(20,fo+1);fmsg=AN[FP.ab]+' '+fo+' → '+S.ab[FP.ab]}
      var fspn=featSpellApply(S,ff,fy,FP.fs,'');if(fspn)fmsg=(fmsg?fmsg+' · ':'')+fspn+' spell'+(fspn>1?'s':'')+' added';
      touch();FP.sel='';closeModal();show(ff.n,'Feat added',fmsg||'Find it under Feats on the Info tab','');break}
    case 'stag':{var ss=S.sp.list[+b.dataset.i];if(!ss)break;var st=spTagsOf(ss),sv=b.dataset.v,sx=st.indexOf(sv);if(sx>=0)st.splice(sx,1);else st.push(sv);touch();paintModal();break}
    case 'stagadd':{var sin=$('#stagin'),stv=sin?String(sin.value).trim():'';if(!stv)break;var ss2=S.sp.list[+b.dataset.i];var st2=spTagsOf(ss2);if(st2.indexOf(stv)<0)st2.push(stv);touch();paintModal();break}
    case 'ccopenm':CC={k:'items',i:-1};MOD='cc';paintModal();break;
    case 'cctab':CC={k:b.dataset.v,i:-1};paintModal();break;
    case 'ccnew':{var cd0=customData();cd0[CC.k].push(CC.k==='spells'?{n:'',lv:1,cl:[]}:{n:''});CC.i=cd0[CC.k].length-1;touch();paintModal();var cn0=$('#modal input[data-cc]');if(cn0)cn0.focus();break}
    case 'ccopen':CC.i=+b.dataset.i;paintModal();break;
    case 'ccback':CC.i=-1;ccRefresh();touch();paintModal();break;
    case 'ccdel':customData()[CC.k].splice(CC.i,1);CC.i=-1;ccRefresh();touch();paintModal();break;
    case 'ccdone':{var cdd=customData();['items','spells','feats'].forEach(function(k){cdd[k]=cdd[k].filter(function(x){return x&&String(x.n||'').trim()})});ccRefresh();touch();MOD='mgr';paintModal();break}
    case 'cccopy':{var cj=$('#ccjson');if(cj){cj.select();try{navigator.clipboard.writeText(cj.value)}catch(x){try{document.execCommand('copy')}catch(y){}}show('Custom content','Copied','Paste it to your group','')}break}
    case 'ccpaste':{var cj2=$('#ccjson');try{var na=ccMerge(cj2?cj2.value:'');paintModal();show('Custom content','Imported',na+' new entries','')}catch(e){show('Custom content','Import failed','That text is not Pocket Sheet custom content','')}break}
    case 'ccimp':{var cin=document.createElement('input');cin.type='file';cin.accept='.json,application/json,text/plain';cin.onchange=function(){var cf=cin.files&&cin.files[0];if(!cf)return;var cr=new FileReader();cr.onload=function(){try{var na=ccMerge(cr.result);paintModal();show('Custom content','Imported',na+' new entries','')}catch(e){show('Custom content','Import failed','That file is not Pocket Sheet custom content','')}};cr.readAsText(cf)};cin.click();break}
    case 'skill':x=SKILLS[+a][0];S.skills[x]=(N(S.skills[x])+1)%3;touch();render();break;
    case 'cond':S.conds[a]=!S.conds[a];touch();render();break;
    case 'step':x=Math.min(N(b.dataset.max),Math.max(N(b.dataset.min),N(getp(S,b.dataset.p))+N(b.dataset.d)));setp(S,b.dataset.p,x);touch();render();break;
    case 'ds':S.ds[k]=(+b.dataset.i<N(S.ds[k]))?+b.dataset.i:+b.dataset.i+1;touch();render();break;
    case 'pip':{var lv=+b.dataset.lv,max=slotMax(lv),i=+b.dataset.i,av=max-Math.min(max,N(S.sp.used[lv-1]));
      S.sp.used[lv-1]=max-(i<av?i:i+1);touch();render();break}
    case 'cast':{var cl=+b.dataset.lv;
      if(N(S.sp.used[cl-1])<slotMax(cl)){S.sp.used[cl-1]=N(S.sp.used[cl-1])+1;touch();render();break}
      var pc=S.sp.type==='auto'?autoSlots().pact:null;
      if(pc&&pc.lvl>=cl&&N(S.sp.pact.used)<pc.n){S.sp.pact.used=N(S.sp.pact.used)+1;touch();render();show('Pact slot used','—','Cast at '+ORD[pc.lvl-1]+' level','');break}
      toastErr('No '+ORD[cl-1]+' level spell slots left. Take a long rest or use a higher slot.');show('Cannot cast','—','No '+ORD[cl-1]+' level slots remain','n1');break}
    case 'add':{var arr0=getp(S,k);arr0.push(DEF[k]());if(arr0[arr0.length-1]&&typeof arr0[arr0.length-1]==='object')arr0[arr0.length-1].by='user';OPEN[S.id+({attacks:'a',items:'i',feats:'f'}[k]||'x')+(arr0.length-1)]=1;touch();render();focusLast('L-'+k);break}
    case 'addspell':{var sl=N($('#newlv').value);S.sp.list.push({n:'',lv:sl,prep:sl>0?1:0,conc:0,note:'',by:'user'});touch();render();
      var ni=document.querySelector('[data-p="sp.list.'+(S.sp.list.length-1)+'.n"]');if(ni)ni.focus();break}
    case 'del':if(b.dataset.l==='res'){var rr=S.res[+b.dataset.i];if(rr&&rr.k&&!rr.custom){S.rhide=S.rhide||{};S.rhide[rr.k]=1}}getp(S,b.dataset.l).splice(+b.dataset.i,1);Object.keys(OPEN).forEach(function(q){if(q.indexOf(S.id)===0)delete OPEN[q]});touch();render();break;
    case 'coin':{var cc=$('#cgc').value,ca=Math.max(0,Math.floor(N($('#cga').value)));if(!ca)break;var cv=N(S.coins[cc]),nv=b.dataset.a==='+'?cv+ca:cv-ca;if(nv<0){toastErr('Not enough '+cc.toUpperCase()+' (you have '+cv+')');break}S.coins[cc]=nv;touch();render();show(b.dataset.a==='+'?'Got':'Spent',ca+' '+cc.toUpperCase(),'now '+S.coins[cc]);break}
    case 'hp':{var amt=Math.max(0,Math.floor(N($('#hpamt').value)));if(!amt)break;var h=S.hp;h.cur=N(h.cur);h.max=N(h.max);h.temp=N(h.temp);
      if(a==='dmg'){var r=amt,t=Math.min(h.temp,r);h.temp-=t;r-=t;h.cur=Math.max(0,h.cur-r)}
      else if(a==='heal'){h.cur=Math.min(h.max,h.cur+amt);if(h.cur>0)S.ds={s:0,f:0}}
      else h.temp=Math.max(h.temp,amt);
      touch();render();break}
    case 'sdie':{if(N(S.hd.total)-N(S.hd.used)<=0){show('Hit dice','—','None left to spend','');break}
      var die=N(S.hd.die)||8,rr=d(die),cm=mod(abv('con')),heal=Math.max(0,rr+cm);S.hd.used=N(S.hd.used)+1;S.hp.cur=Math.min(hpMax(),N(S.hp.cur)+heal);
      show('Hit die d'+die,'+'+heal+' HP','rolled '+rr+' '+fmt(cm),'');touch();render();break}
    case 'rest':rest(a);break;
    case 'rpip':{var rr0=S.res[+b.dataset.i],rj=+b.dataset.j,rav=N(rr0.max)-N(rr0.used);rr0.used=Math.max(0,Math.min(N(rr0.max),N(rr0.used)+(rj<rav?1:-1)));touch();render();break}
    case 'rstep':{var r1=S.res[+b.dataset.i],nu=N(r1.used)-N(b.dataset.d);r1.used=Math.max(0,Math.min(N(r1.max),nu));touch();render();break}
    case 'layopen':LAYT=a==='info'?'info':'basic';MOD='lay';paintModal();break;
    case 'layeye':{var lh=((DB.layout||{})[LAYT]||{}).hide||{};lh=JSON.parse(JSON.stringify(lh));lh[b.dataset.n]=lh[b.dataset.n]?0:1;layoutSave(layoutOrder(),lh);paintModal();break}
    case 'laymv':{var lo=layoutOrder(),li=+b.dataset.i,lj=li+N(b.dataset.d);if(lj<0||lj>=lo.length)break;var lt=lo[li];lo[li]=lo[lj];lo[lj]=lt;layoutSave(lo);paintModal();break}
    case 'layreset':if(DB.layout)delete DB.layout[LAYT];touch();paintModal();break;
    case 'htab':HTAB=a;render(false);break;
    case 'hped':PED=a;render(false);break;
    case 'preadd':{var pc=PRESETS().filter(function(x){return x.id===b.dataset.id})[0];if(!pc)break;var nc=fill(blank(),JSON.parse(JSON.stringify(pc.c)));nc.id=uid();DB.chars[nc.id]=nc;DB.active=nc.id;S=nc;HOME=false;TAB='combat';HTAB='mine';touch();render(false);show(nc.name,'Added','Preset copied to your characters','');break}
    case 'resrestore':S.rhide={};touch();render();break;
    case 'resnew':edOpen('res',-1,{n:'',t:'counter',cur:1,max:1,text:'',rec:{s:0,l:1}});break;
    case 'edres':{var er=S.res[+b.dataset.i];edOpen('res',+b.dataset.i,{n:er.n,t:er.t||'counter',cur:Math.max(0,N(er.max)-N(er.used)),max:N(er.max)||1,text:er.text||'',used:er.used,rec:{s:er.rec&&er.rec.s?1:0,l:er.rec&&er.rec.l?1:0}});break}
    case 'rtog':{var r3=S.res[+b.dataset.i];r3.used=N(r3.used)?0:1;touch();render();break}
    case 'edtype':ED.d.t=b.dataset.v;paintModal();break;
    case 'edrec':ED.d.rec[b.dataset.v]=ED.d.rec[b.dataset.v]?0:1;paintModal();break;
    case 'edon':ED.d.on=N(ED.d.on)?0:1;paintModal();break;
    case 'edsave':edSave();break;
    case 'modnew':edOpen('mod',-1,{n:'',hit:0,dmg:'',on:1});break;
    case 'edmod':{var em=S.mods[+b.dataset.i];edOpen('mod',+b.dataset.i,{n:em.n,hit:em.hit,dmg:em.dmg,on:em.on});break}
    case 'modtog':{var m1=S.mods[+b.dataset.i];m1.on=N(m1.on)?0:1;touch();render();break}
    case 'actnew':edOpen('act',-1,{n:'',kind:b.dataset.k,text:''});break;
    case 'edact':{var ea=S.acts[+b.dataset.i];edOpen('act',+b.dataset.i,{n:ea.n,kind:ea.kind,text:ea.text});break}
    case 'actdel':{S.acts.splice(+b.dataset.i,1);touch();render();break}
    case 'achide':{S.hid=S.hid||{};S.hid[b.dataset.key]=1;touch();render();break}
    case 'achow':{S.hid={};touch();render();break}
    case 'xp':{var xa=Math.max(0,Math.floor(N(($('#xpamt')||{}).value)));if(!xa){toastErr('Type an XP amount first.');break}S.xp=Math.max(0,N(S.xp)+(a==='add'?xa:-xa));$('#xpamt').value='';touch();calc();break}
    case 'open':{if(DB.chars[b.dataset.id]){DB.active=b.dataset.id;S=DB.chars[b.dataset.id];HOME=false;TAB='combat';touch();render(false)}break}
    case 'home':HOME=true;render(false);break;
    case 'hmx':OPEN['hm:x'+b.dataset.id]=0;render();break;
    case 'blanksheet':{W=null;MOD=null;paintModal();var bn=blank();DB.chars[bn.id]=bn;DB.active=bn.id;S=bn;HOME=false;TAB='combat';touch();render(false);break}
    case 'homenew':{var nc=blank();DB.chars[nc.id]=nc;DB.active=nc.id;S=nc;HOME=false;TAB='combat';touch();render(false);break}
    case 'cdup':{var src=DB.chars[b.dataset.id],dc=JSON.parse(JSON.stringify(src));dc.id=uid();dc.name=(src.name||'Character')+' copy';DB.chars[dc.id]=dc;OPEN['hm:x'+b.dataset.id]=0;touch();render();break}
    case 'cdel':{delete DB.chars[b.dataset.id];Object.keys(OPEN).forEach(function(q){if(q.indexOf('hm:')===0)delete OPEN[q]});var ids=Object.keys(DB.chars);if(!ids.length){var n2=blank();DB.chars[n2.id]=n2;ids=[n2.id]}if(!DB.chars[DB.active]){DB.active=ids[0]}S=DB.chars[DB.active];touch();render();break}
    case 'cexp':{DB.active=b.dataset.id;S=DB.chars[b.dataset.id];MOD='mgr';paintModal();$('#bk').value=JSON.stringify(S);msg('Exported '+(S.name||'character')+'. Tap Copy, then paste it somewhere safe.');break}
    case 'export':$('#bk').value=JSON.stringify(S);msg('Exported. Tap Copy, then paste it somewhere safe.');break;
    case 'copy':{var ta=$('#bk');if(!ta.value){msg('Tap Export first.');break}ta.select();
      var done=function(){msg('Copied.')},fail=function(){try{document.execCommand('copy');msg('Copied.')}catch(e){msg('Select the text and copy it by hand.')}};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(ta.value).then(done,fail);else fail();break}
    case 'import':{try{var o=JSON.parse($('#bk').value);
      if(o&&o.type==='5e-character-sheet-backup'){var L=importOriginal(o);L.forEach(function(x){DB.chars[x.id]=x});if(L.length){switchTo(L[0].id);msg('Imported '+L.length+' character'+(L.length>1?'s':'')+' from the original app.')}break}
      if(!o||typeof o!=='object'||!o.ab)throw 0;
      var ic=fill(blank(),o);ic.id=uid();DB.chars[ic.id]=ic;switchTo(ic.id);msg('Imported.')}catch(e){msg('That text is not a character export.')}break}
  }}

var LPK=0,lpT=0,lpX=0,lpY=0,lpEl=null;
function lpStart(e){var el=e.target.closest&&e.target.closest('[data-lp]');if(!el||e.button>0)return;if(e.target.closest('.rpip,.rsw,.bn'))return;lpEl=el;lpX=e.clientX;lpY=e.clientY;clearTimeout(lpT);
  lpT=setTimeout(function(){var id=lpEl&&lpEl.dataset.lp;if(!id)return;LPK=1;OPEN[id.indexOf('hm:')===0?'hm:x'+id.slice(3):S.id+'x'+id]=1;if(navigator.vibrate){try{navigator.vibrate(25)}catch(x){}}render();setTimeout(function(){var d=document.querySelector('.delbar');if(d&&d.scrollIntoView)d.scrollIntoView({block:'center',behavior:'smooth'})},60);setTimeout(function(){LPK=0},700)},550)}
function lpStop(){clearTimeout(lpT);lpEl=null}
var hdT=0;
document.addEventListener('pointerdown',function(e){var t=e.target;if(!(t&&t.matches&&t.matches('textarea[data-hold][readonly]')))return;clearTimeout(hdT);hdT=setTimeout(function(){t.removeAttribute('readonly');t.focus();if(navigator.vibrate){try{navigator.vibrate(25)}catch(x){}}},500)});
['pointerup','pointercancel','pointermove'].forEach(function(n){document.addEventListener(n,function(e){if(n==='pointermove'&&e.pointerType==='mouse'&&!e.buttons)return;clearTimeout(hdT)})});
document.addEventListener('focusout',function(e){var t=e.target;if(t&&t.matches&&t.matches('textarea[data-hold]'))t.setAttribute('readonly','')});
document.addEventListener('pointerdown',lpStart);
document.addEventListener('pointerup',lpStop);document.addEventListener('pointercancel',lpStop);
document.addEventListener('pointermove',function(e){if(lpEl&&(Math.abs(e.clientX-lpX)>8||Math.abs(e.clientY-lpY)>8))lpStop()});

/* drag to reorder in the layout editor (touch and mouse) */
var DRG=null;
function dragStart(h){var row=h.closest('.lay');if(!row)return false;DRG={row:row,box:row.parentNode};row.classList.add('dragging');return true}
function dragMove(y){if(!DRG)return;var rows=[].slice.call(DRG.box.querySelectorAll('.lay'));
  for(var i=0;i<rows.length;i++){var r=rows[i];if(r===DRG.row)continue;var b=r.getBoundingClientRect();
    if(y>=b.top&&y<=b.bottom){var before=y<b.top+b.height/2,cur=rows.indexOf(DRG.row);
      if(before&&cur>i)DRG.box.insertBefore(DRG.row,r);else if(!before&&cur<i)DRG.box.insertBefore(DRG.row,r.nextSibling);break}}
  var sh=DRG.box.closest('.sheet');if(sh){var sb=sh.getBoundingClientRect();if(y<sb.top+70)sh.scrollTop-=14;else if(y>sb.bottom-70)sh.scrollTop+=14}}
function dragEnd(){if(!DRG)return;var o=[].slice.call(DRG.box.querySelectorAll('.lay')).map(function(r){return r.dataset.n});DRG=null;layoutSave(o);paintModal()}
document.addEventListener('touchstart',function(e){var h=e.target.closest&&e.target.closest('.drag');if(h&&dragStart(h))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',function(e){if(DRG){e.preventDefault();dragMove(e.touches[0].clientY)}},{passive:false});
document.addEventListener('touchend',dragEnd);document.addEventListener('touchcancel',dragEnd);
document.addEventListener('mousedown',function(e){var h=e.target.closest&&e.target.closest('.drag');if(h&&dragStart(h))e.preventDefault()});
document.addEventListener('mousemove',function(e){if(DRG)dragMove(e.clientY)});
document.addEventListener('mouseup',dragEnd);
document.addEventListener('contextmenu',function(e){var el=e.target.closest&&e.target.closest('[data-lp]');if(el&&e.target.closest('.rpip,.rsw,.bn')){e.preventDefault();return}if(el){e.preventDefault();clearTimeout(lpT);(function(id){OPEN[id.indexOf('hm:')===0?'hm:x'+id.slice(3):S.id+'x'+id]=1})(el.dataset.lp);LPK=1;render();setTimeout(function(){LPK=0},700)}});
document.addEventListener('click',function(e){
  if(LPK&&e.target.closest&&e.target.closest('[data-lp]')){LPK=0;e.preventDefault();e.stopPropagation();return}
  if(e.target.id==='modal'){if(MOD==='mgr'||MOD==='spl'||MOD==='spd'||MOD==='gear'||MOD==='gd'||MOD==='help'||MOD==='fp'||MOD==='dm'||MOD==='src'||MOD==='pic'||MOD==='spc')closeModal();else if(MOD==='note')act({dataset:{act:'nclose'},hasAttribute:function(){return false}});return}
  var b=e.target.closest('[data-act]');if(!b)return;
  if(b.hasAttribute('data-confirm')&&!armed(b))return;
  act(b)});
document.addEventListener('input',function(e){
  var el=e.target;if(el.id==='themesel')return;
  var bo=boundObj(el);if(bo){var bv=el.dataset.t==='num'?N(el.value):el.value;setp(bo[0],bo[1],bv);if(bo[2]==='e'){var sv=document.querySelector('[data-act="edsave"]');if(sv)sv.disabled=!String(ED.d.n||'').trim()}if(bo[2]==='b'){if(bo[1]==='q')B.n=60;paintBres()}if(bo[2]==='g'){GB.n=60;paintGres()}if(bo[2]==='w')saveDraft();return}
  if(el.dataset&&el.dataset.advq){QF.n=el.value;return}
  if(el.dataset&&el.dataset.wq){var wqp=el.dataset.wq;WPL.q[wqp]=el.value;WPL.n[wqp]=40;var wql=$('#wpl-'+wqp);if(wql)wql.innerHTML=wPickRows(wqp,'');return}
  if(el.dataset&&el.dataset.iq){IF.q=el.value;var il=$('#L-items');if(il)il.innerHTML=itemRows();return}
  if(el.dataset&&el.dataset.fp==='q'){FP.q=el.value;var fr2=$('#fpres');if(fr2)fr2.innerHTML=fpRows();return}
  if(el.dataset&&el.dataset.fp==='ab'){FP.ab=el.value;return}
  if(el.dataset&&el.dataset.cc){var cp=el.dataset.cc;if(cp.slice(-4)==='.clt'){setp(DB,cp.slice(0,-4)+'.cl',String(el.value).split(',').map(function(x){return x.trim().toLowerCase()}).filter(Boolean))}else setp(DB,cp,/\.(lv|w)$/.test(cp)?N(el.value):el.value);touch();return}
  var p=el.dataset&&el.dataset.p;if(!p)return;
  var v=el.value;if(el.dataset.t==='num')v=N(v);setp(S,p,v);var pm=p.match(/^(feats|sp\.list|items)\.(\d+)\.(n|d|dsc)$/);if(pm){var po=getp(S,pm[1])[+pm[2]];if(po&&po.by!=='user')po.ed=1}touch();calc()});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='gshopsel'){GB.shop=e.target.value;GB.n=60;paintGres();return}
  var el=e.target;
  if(el.id==='themesel'){DB.theme=el.value;RTHEME=null;applyTheme();touch();paintModal();return}
  if(el.id==='srcyrsel'){SRCI.yr=el.value;return}
  if(el.id==='advgsel'){advData().guild=el.value;QF.gopen=0;touch();render();return}
  if(el.dataset&&el.dataset.fp==='ab'){FP.ab=el.value;return}
  if(el.dataset&&el.dataset.fsp){var fq=el.dataset.fsp.split('|'),fst=fspObj(fq[0]);if(fq[1]==='cls'){fst.cls=el.value;fst.p={}}else if(el.value){var fg=fst.p[fq[1]]||(fst.p[fq[1]]=[]);if(fg.indexOf(el.value)<0)fg.push(el.value)}if(W)saveDraft();paintModal();return}
  if(el.id==='bkfile'){var f=el.files&&el.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){$('#bk').value=String(fr.result);act({dataset:{act:'import'},hasAttribute:function(){return false}})};fr.readAsText(f);return}
  var bo=boundObj(el);
  if(bo&&/(^|\.)(feat|spfeat|bgf|bg)$/.test(bo[1])){var fk=bo[1]==='spfeat'?'vffs':bo[1]==='bgf'?'bgffs':bo[1]==='bg'?'bgfs':null;if(fk)bo[0][fk]=null;else{setp(bo[0],bo[1].replace(/feat$/,'fs'),null);setp(bo[0],bo[1].replace(/feat$/,'fab'),'')}}
  if(bo&&el.dataset.r){if(bo[2]==='w')wChange(bo[1]);else if(bo[2]==='u'&&bo[1]==='cls')luReset(U.cls);else if(bo[2]==='u'&&bo[1]==='sub')U.ch={};else if(bo[2]==='b'){B.n=60;paintModal();return}paintModal();return}
  if(el.dataset&&el.dataset.p==='ed'){S.classes.forEach(function(k){var cd=kDef(S,k);if(cd&&k.sub&&!cd.subs.some(function(x){return x.id===k.sub}))k.sub=''});try{syncClasses(S)}catch(x){}touch()}
  if(el.dataset&&el.dataset.r)render()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&MOD)closeModal()});
window.addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',function(){if(document.hidden)flush()});

hostTheme=document.documentElement.getAttribute('data-theme');
load();applyTheme();render(false);
})();
