/* ---------- v1.15: walking speed bonuses and climb/swim speeds read from feature text ----------
   "Your Speed increases by 10 feet while you aren't wearing Heavy armor" (Roving, Fast Movement), "Your Speed increases by 10 feet" (Speedy, Mobile),
   Monk Unarmored Movement by Monk level; "You also have a Climb Speed and a Swim Speed equal to your Speed" (Roving).
   Sentences about one turn, a duration or an action are skipped (Dread Ambusher's first-turn +10). Features with their own effects (cx) are skipped. */
function wornArmor(){var o={body:null,heavy:false,shield:false};(S.items||[]).forEach(function(t){if(!t||!N(t.eq))return;var r=itemRefOf(t),e=r&&eGet(S,r);
  var ar=e&&e.k==='a'?e.ar:(/shield/i.test(t.n||'')?'Shield':(/\b(plate|splint|chain mail|ring mail)\b/i.test(t.n||'')&&/armor|mail|plate/i.test(t.n||'')?'Heavy':''));
  if(ar==='Shield')o.shield=true;else if(ar){o.body=ar;if(ar==='Heavy')o.heavy=true}});return o}
var SPB={};
function ftSpdOne(f){var d=String(f.d||''),n=String(f.n||'');
  if(/^unarmored movement/i.test(n)){var w=wornArmor();if(w.body||w.shield)return 0;var ml=0;(S.classes||[]).forEach(function(k){if(k.id==='monk')ml=N(k.lvl)});if(!ml)ml=2;return ml>=18?30:ml>=14?25:ml>=10?20:ml>=6?15:10}
  var key=d;if(SPB[key]==null){var r=null;d.split(/(?<=[.!?])\s+|\n+/).some(function(z){
      if(!/speed increases by (\d+) (?:feet|ft)/i.test(z))return false;
      if(/\b(until|turn|minute|hour|duration|round|when you|if you|bonus action|as an action|magic action|reaction|while raging|rage)\b/i.test(z))return false;
      var m=z.match(/speed increases by (\d+) (?:feet|ft)/i);r={v:N(m[1]),noHeavy:/aren.t wearing heavy armor|not wearing heavy armor/i.test(z),noArmor:/aren.t wearing (?:any )?armor|not wearing (?:any )?armor/i.test(z),noShield:/shield/i.test(z)};return true});
    SPB[key]=r||0}
  var r2=SPB[key];if(!r2)return 0;var w2=wornArmor();if(r2.noHeavy&&w2.heavy)return 0;if(r2.noArmor&&w2.body)return 0;if(r2.noArmor&&r2.noShield&&w2.shield)return 0;return r2.v}
function ftSpdB(){var v=0;(S.feats||[]).forEach(function(f){if(!f||f.hid||N(f.cx)||(S.hid&&S.hid[f.n]))return;v+=ftSpdOne(f)});return v}
(function(){var _b=itemB;itemB=function(k){var v=_b(k);if(k==='speed')v+=ftSpdB();return v}})();
/* climb / swim "equal to your Speed" on features, also when two speeds share one sentence */
(function(){var _s=spdTxt;spdTxt=function(t,k,isItem){var v=_s(t,k,isItem);if(v||isItem||k==='fly')return v;var x=String(t&&t.d||''),w=SPDW[k];
  var hit=x.split(/(?<=[.!?])\s+|\n+/).some(function(z){return new RegExp('you (?:also )?(?:have|gain)\\b[^.]*\\b'+w+' speed','i').test(z)&&/equal to your (?:walking )?speed/i.test(z)&&!/\b(until|minute|hour|duration|while raging)\b/i.test(z)});
  return hit?N(S.speed)+itemB('speed'):v}})();
/* heavy armor you're not strong enough for: speed −10 ft. (PHB 2014 and 2024). Dwarves and anything saying
   "speed is not reduced by wearing heavy armor" skip it. */
function armorSpdPen(){var hit=null;(S.items||[]).forEach(function(t){if(hit||!t||!N(t.eq))return;var r=itemRefOf(t),e=r&&eGet(S,r);
    var heavy=e&&e.k==='a'?e.ar==='Heavy':/\b(plate|splint|chain mail|ring mail)\b/i.test(t.n||'');if(!heavy)return;
    var st=e&&N(e.st)?N(e.st):0;(t.req||[]).forEach(function(q){if(q&&q.a==='str'&&N(q.v))st=Math.max(st,N(q.v))});
    if(st&&abv('str')<st)hit={n:t.n||'Heavy armor',st:st}});
  if(!hit)return null;if((S.feats||[]).some(function(f){return f&&/speed is not reduced by wearing heavy armor/i.test(String(f.d||''))}))return null;return hit}
(function(){var _b=itemB;itemB=function(k){var v=_b(k);if(k==='speed'&&armorSpdPen())v-=10;return v}})();
