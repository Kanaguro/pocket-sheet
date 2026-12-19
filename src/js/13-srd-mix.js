/* ---------- SRD data (lazy) ---------- */
var SRDC={};
var EMPTY_SRD={classes:[],species:[],backgrounds:[],spells:[],F:{},T:{},FT:{}};
function srd(ed){if(!SRDC[ed]){var el=document.getElementById('srd'+ed);SRDC[ed]=el?JSON.parse(el.textContent):EMPTY_SRD;if(el)try{mergeOtherSubs(ed,SRDC[ed])}catch(x){}try{applyCustom(ed,SRDC[ed])}catch(x){}try{applySources(ed,SRDC[ed])}catch(x){}try{applyXItems(ed,SRDC[ed])}catch(x){}try{applyShops(ed,SRDC[ed])}catch(x){}try{applyBoons(ed,SRDC[ed])}catch(x){}}return SRDC[ed]}
/* each edition also offers the other edition's subclasses that it lacks, tagged with their year */
function subNorm(n){return String(n||'').toLowerCase().replace(/\s*\((?:2014|2024)\)$/,'').replace(/^(?:circle|path|college|oath|way|school|domain|order|the)\s+of\s+(?:the\s+)?/,'').replace(/\s+(?:domain|patron|magic|sorcery|archetype)$/,'').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,' ').trim()}
function mergeOtherSubs(ed,D){var o=ed==='2014'?'2024':'2014',el=document.getElementById('srd'+o);if(!el)return;
  var O=JSON.parse(el.textContent),pre='o'+o.slice(2)+'-';
  function tagAp(ap,y){var r={};Object.keys(ap).forEach(function(L){r[L]=ap[L].map(function(n){return spTag(n,y)})});return r}
  D.classes.forEach(function(c){c.ye=ed;var oc=null;O.classes.forEach(function(x){if(x.id===c.id)oc=x});
    c.subs.forEach(function(s){if(!s.ye){s.ye=ed;s.name=s.name+' ('+ed+')';if(s.ap)s.ap=tagAp(s.ap,ed);if(s.apc){var q={};Object.keys(s.apc).forEach(function(k){q[k]=tagAp(s.apc[k],ed)});s.apc=q}}});
    if(!oc)return;
    oc.subs.forEach(function(s){var sl=N(c.sublvl)||1,lv={},ap;
      Object.keys(s.lv||{}).forEach(function(L){var k=String(Math.max(+L,sl));lv[k]=(lv[k]||[]).concat((s.lv[L]||[]).map(function(f){var nf=pre+f;if(O.F[f]&&!D.F[nf])D.F[nf]=O.F[f];return nf}))});
      if(s.ap){ap={};Object.keys(s.ap).forEach(function(L){var k=String(Math.max(+L,sl));ap[k]=(ap[k]||[]).concat(s.ap[L].map(function(n){return spTag(n,o)}))})}
      var ns={id:pre+s.id,name:s.name+' ('+o+')',flavor:s.flavor,d:s.d,first:Math.max(N(s.first)||sl,sl),lv:lv,xo:o,ye:o};if(ap)ns.ap=ap;
      if(s.apc){ns.apc={};Object.keys(s.apc).forEach(function(k){ns.apc[k]=tagAp(s.apc[k],o)})}
      c.subs.push(ns)});
    c.subs.sort(function(a,b){return a.name.localeCompare(b.name)})})}
/* ---------- mixed 2014/2024 helpers ---------- */
function oth(e){return e==='2024'?'2014':'2024'}
function spTag(n,y){n=String(n||'');return /\s\((?:2014|2024)\)$/.test(n)?n:n+' ('+y+')'}
function spUntag(n){var m=String(n||'').match(/^(.*)\s\((2014|2024)\)$/);return m?[m[1],m[2]]:[String(n||''),null]}
function edSplit(v){v=String(v||'');var m=v.match(/^(2014|2024):(.*)$/);return m?[m[1],m[2]]:[null,v]}
function kEd(c,k){return(k&&k.ed)||(c&&c.ed)||'2014'}
function kDef(c,k){return cdef(kEd(c,k),k.id)}
function clsLabel(c,k){var cd=kDef(c,k);return(cd?cd.name:k.id)+' ('+kEd(c,k)+')'}
var ALLSP=null;
function allSpells(){if(ALLSP)return ALLSP;var out=[];['2014','2024'].forEach(function(y){srd(y).spells.forEach(function(x){var t={};for(var q in x)t[q]=x[q];t.bn=x.n;t.n=x.n+' ('+y+')';t.ye=y;out.push(t)})});
  out.sort(function(a,b){return a.lv-b.lv||a.bn.localeCompare(b.bn)||a.ye.localeCompare(b.ye)});return ALLSP=out}
function spSize(name){var n=String(name||'').toLowerCase().replace(/\s*\(.*$/,''),r='';['2014','2024'].forEach(function(y){srd(y).species.forEach(function(x){var m=x.name.toLowerCase();if(!r&&x.sz&&(n===m||n.indexOf(m)>=0))r=x.sz})});return r}
function cdef(ed,id){var l=srd(ed).classes;for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null}
function pad9(a){var r=[];for(var i=0;i<9;i++)r.push((a&&a[i])||0);return r}
var ABOPTS=ABILS.map(function(a){return[a,AN[a]]});
var STD=[15,14,13,12,10,8],PBC={7:-1,8:0,9:1,10:2,11:3,12:4,13:5,14:6,15:8},PBMAX=24;
var W=null,U=null,B=null,SD=null,MOD=null,PREV=null;
var hpAvg=function(h){return Math.floor(h/2)+1};
var clone=function(o){return JSON.parse(JSON.stringify(o))};
var uniq=function(a){return a.filter(function(x,i){return a.indexOf(x)===i})};

function slotKind(ed,cd,l){var row=cd.lv[l];if(!row)return null;var F=srd(ed).F;
  for(var i=0;i<row.f.length;i++){var n=(F[row.f[i]]||[''])[0];if(/^Ability Score Improvement/i.test(n))return'asi';if(/^Epic Boon/i.test(n))return'epic'}return null}
function hasFeatureNamed(ed,cd,upto,re){var F=srd(ed).F;for(var l=1;l<=upto;l++){var row=cd.lv[l];if(!row)continue;
  for(var i=0;i<row.f.length;i++)if(re.test((F[row.f[i]]||[''])[0]))return true}return false}
function levelFeats(ed,cd,entry,lv){var D=srd(ed),out=[],row=cd.lv[lv];
  if(row)row.f.forEach(function(id){var f=D.F[id]||[id,''];if(/^(Ability Score Improvement|Epic Boon)/i.test(f[0]))return;out.push({n:f[0]+' ('+cd.name+' '+lv+')',d:f[1]})});
  if(entry.sub){var sb=cd.subs.filter(function(x){return x.id===entry.sub})[0];
    if(sb&&sb.lv[lv])sb.lv[lv].forEach(function(id){var f=D.F[id]||[id,''];out.push({n:f[0]+' ('+sb.name+' '+lv+')',d:f[1]})})}
  return out}
function subDesc(cd,id){var sb=cd.subs.filter(function(x){return x.id===id})[0];return sb?{n:sb.name+' (subclass)',d:sb.d||''}:null}

