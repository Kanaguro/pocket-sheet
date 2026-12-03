/* ability helpers shared by wizard and level-up */
function prereqMiss(cd,ab){var miss=[];(cd.pre||[]).forEach(function(g){
  if(!g.some(function(p){return N(ab[p[0]])>=p[1]}))miss.push(g.map(function(p){return p[0].toUpperCase()+' '+p[1]}).join(' or '))});return miss}
function newAsi(kind){return{mode:kind==='epic'?'feat':'asi',p:'2',a1:'',a2:'',feat:''}}
function asiValid(a){if(!a)return false;if(a.mode==='asi'){if(!a.a1)return false;if(a.p==='11'&&(!a.a2||a.a2===a.a1))return false;return true}return!!a.feat}
function asiApply(ab,a,ed,lvl){
  if(a.mode==='asi'){var inc=function(x,n){ab[x]=Math.min(20,N(ab[x])+n)};if(a.p==='2')inc(a.a1,2);else{inc(a.a1,1);inc(a.a2,1)}return null}
  var f=featById(ed,a.feat);if(f&&a.fab&&ABILS.indexOf(a.fab)>=0&&featAbOpts(f).indexOf(a.fab)>=0)ab[a.fab]=Math.min(f.t==='epic-boon'?30:20,N(ab[a.fab])+1);
  return f?{n:'Feat: '+f.n+(lvl?' (level '+lvl+')':''),d:f.d,cat:'feat'}:null}
function featOpts(ed,kind,total,ab,classes){var r=[];
  ['2014','2024'].forEach(function(y){var FT=srd(y).FT;
    Object.keys(FT).forEach(function(id){var f=FT[id];
      if(y==='2024'){if(id==='ability-score-improvement')return;
        if(kind==='epic'){if(f.t!=='epic-boon')return}else if(f.t==='epic-boon')return;
        var p=f.pre||{};if(p.minimum_level&&total<p.minimum_level)return;
        if(p.feature_named){var re=new RegExp('^'+p.feature_named,'i'),ok=classes.some(function(k){var ke=k.ed||ed,cd=cdef(ke,k.id);return cd&&hasFeatureNamed(ke,cd,k.lvl,re)});if(!ok)return}}
      else{if(kind==='epic')return;if((f.pre||[]).some(function(q){return N(ab[q[0]])<q[1]}))return}
      r.push([y===ed?id:y+':'+id,f.n+' ('+y+')'])})});
  r.sort(function(a,b){return a[1].localeCompare(b[1])});return r}
function featById(ed,id){var p=edSplit(id);return srd(p[0]||ed).FT[p[1]]||null}
function asiCard(o,obj,key,kind,lvl,cd,ab,total,classes){
  var a=obj.asi[key]||(obj.asi[key]=newAsi(kind)),p='asi.'+key+'.',h='<div class="card"><b>'+(kind==='epic'?'Epic Boon':'Ability Score Improvement')+' · '+esc(cd.name)+' '+lvl+'</b>';
  if(kind!=='epic')h+=csel(o,p+'mode','Take',[['asi','Ability scores'],['feat','A feat']],a.mode,false);
  if(a.mode==='asi'){h+=csel(o,p+'p','Increase',[['2','+2 to one score'],['11','+1 to two scores']],a.p,false)+csel(o,p+'a1','First score',ABOPTS,a.a1)+(a.p==='11'?csel(o,p+'a2','Second score',ABOPTS,a.a2):'')+'<p class="hint">Scores stop at 20.</p>'}
  else{var fo=featOpts(srdEd(o),kind,total,ab,classes),f=featById(srdEd(o),a.feat);
    h+=csel(o,p+'feat','Feat',fo,a.feat)+(f?'<details><summary>What it does</summary><p class="txt">'+esc(clean(f.d))+'</p></details>'+(function(){var ao=featAbOpts(f);return ao.length?csel(o,p+'fab','Ability score +1 from this feat',ao.map(function(x){return[x,AN[x]+' ('+N(ab[x])+')']}),a.fab,'Do not change my scores'):''})()+featSpellUI(o+'~asi~'+key,f,edSplit(a.feat)[0]||srdEd(o),''):'');
    if(!fo.length)h+='<p class="hint">No feats from the SRD are available for you here. Switch to ability scores.</p>'}
  return h+'</div>'}
function srdEd(o){return o==='w'?W.ed:(o==='u'&&U&&U.fed)||S.ed}
function clean(s){return String(s||'').replace(/\*\*/g,'')}

