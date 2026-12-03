/* multiclass spell slots and pact slots */
function autoSlotsFor(cls,ed){
  var full=0,half=0,h24=0,art=0,nc=0,one=null,pact=null;
  cls.forEach(function(k){var cd=cdef(k.ed||ed,k.id);if(!cd||!cd.sc)return;
    if(cd.sc.kind==='pact'){var row=cd.lv[k.lvl];if(row){var n=0,pl=0;row.sl.forEach(function(v,i){if(v){n=v;pl=i+1}});if(n)pact={n:n,lvl:pl}}return}
    nc++;one=k;if(cd.sc.kind==='full')full+=k.lvl;else if(cd.sc.kind==='art')art+=k.lvl;else if((k.ed||ed)==='2024')h24+=k.lvl;else half+=k.lvl});
  var slots=pad9([]);
  if(nc===1){var c1=cdef(one.ed||ed,one.id);slots=pad9(c1.lv[one.lvl].sl)}
  else if(nc>1){var cl=full+Math.ceil(h24/2)+Math.floor(half/2)+Math.ceil(art/2);slots=pad9(FULL[Math.min(20,cl)])}
  return{slots:slots,pact:pact}}
function autoSlots(){return autoSlotsFor(S.classes,S.ed)}
function prepCaster(){return S.classes.some(function(k){var cd=kDef(S,k);return cd&&cd.sc&&(kEd(S,k)==='2024'||cd.sc.prep)})}
function spellLimits(){
  var out=[];S.classes.forEach(function(k){var cd=kDef(S,k);if(!cd||!cd.sc)return;
    var row=cd.lv[k.lvl]||{},m=mod(S.ab[cd.sc.ab]),t=[];
    if(row.cn)t.push(row.cn+' cantrips');
    if(kEd(S,k)==='2024'){if(row.pr)t.push(row.pr+' prepared')}
    else if(cd.sc.prep==='full')t.push(Math.max(1,m+k.lvl)+' prepared');
    else if(cd.sc.prep==='half'){if(k.lvl>=2)t.push(Math.max(1,m+Math.floor(k.lvl/2))+' prepared')}
    else if(cd.sc.prep==='arthalf')t.push(Math.max(1,m+Math.floor(k.lvl/2))+' prepared');
    else if(row.kn!=null)t.push(row.kn+' known');
    if(cd.sc.kind!=='pact'||k.lvl>=1)t.push('DC '+(8+pb()+m)+', attack '+fmt(pb()+m));
    out.push(clsLabel(S,k)+' '+k.lvl+' ('+cd.sc.ab.toUpperCase()+'): '+t.join(', '))});
  return out}

/* always-prepared spells granted by a subclass (domain, oath, circle, patron ...) */
function apSpells(c){var out=[],seen={};
  (c.classes||[]).forEach(function(k){var cd=kDef(c,k);if(!cd||!k.sub)return;var sb=cd.subs.filter(function(x){return x.id===k.sub})[0];if(!sb)return;
    function add(tab){Object.keys(tab||{}).forEach(function(L){if(+L<=k.lvl)tab[L].forEach(function(n){if(!seen[n]){seen[n]=1;out.push(n)}})})}
    add(sb.ap);
    if(sb.apc)(c.feats||[]).forEach(function(f){if(sb.apc[f.n])add(sb.apc[f.n])})});
  return out}
function apForNew(ed,id,lvl,sub,feats){return apSpells({ed:ed,classes:[{id:id,lvl:lvl,sub:sub||'',ed:ed}],feats:feats||[]})}
function syncAP(c){if(!c||!c.sp||!c.sp.list)return;
  var want=apSpells(c),have={};
  c.sp.list=c.sp.list.filter(function(x){if(x.ap===1&&want.indexOf(x.n)<0)return false;if(x.ap===2&&want.indexOf(x.n)<0)delete x.ap;return true});
  c.sp.list.forEach(function(x){have[x.n]=x});
  want.forEach(function(n){var e=have[n];
    if(e){if(!e.ap)e.ap=2;if(N(e.lv)>0)e.prep=1}
    else{var d=findSpell(n,c.ed);if(!d)return;var ne=spellEntryFor(c.ed,n,1);ne.ap=1;ne.by='auto';c.sp.list.push(ne)}})}
function syncClasses(c){
  c=c||S;var cs=c.classes;if(!cs.length)return;
  var L=0,names=[],subs=[],pools={},ed=c.ed;
  cs.forEach(function(k){L+=k.lvl;var cd=kDef(c,k);names.push(clsLabel(c,k)+' '+k.lvl);
    if(k.sub&&cd){var sb=cd.subs.filter(function(x){return x.id===k.sub})[0];subs.push(sb?sb.name:k.sub)}
    if(cd)pools[cd.hd]=(pools[cd.hd]||0)+k.lvl});
  c.level=L;c.cls=names.join(' / ');c.sub=subs.join(' / ');
  var old=c.hdp||{},np={};Object.keys(pools).forEach(function(h){np[h]={t:pools[h],u:Math.min(pools[h],N(old[h]&&old[h].u))}});c.hdp=np;
  c.hd.total=L;c.hd.die=cs[0]?(kDef(c,cs[0])||{hd:8}).hd:8;
  var firstC=cs.filter(function(k){var cd=kDef(c,k);return cd&&cd.sc})[0];
  if(firstC){if(c.sp.type==='none')c.sp.type='auto';if(!c.sp.ab)c.sp.ab=kDef(c,firstC).sc.ab}
  syncAP(c)}

