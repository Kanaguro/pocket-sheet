/* ---------- initiative bonuses read from feature text (v1.13) ---------- */
/* Dread Ambusher, Rakish Audacity, Tactical Wit, Temporal Awareness (ability mod), Alert 2024 / Hare-Trigger (PB), Alert 2014 (+5).
   Skipped when the feature already has its own effects (cx) or an inab, so nothing counts twice. */
var INITTX={};
function initTxtB(d){d=String(d||'');if(INITTX[d]!=null)return INITTX[d];var r=null;
  d.split(/(?<=[.!?])\s+|\n+/).some(function(z){if(!/initiative/i.test(z)||/\b(each|any|other|allies|ally|creatures?|target)\b[^.]*\binitiative/i.test(z)&&!/\byour initiative|initiative rolls?\b/i.test(z))return false;
    var m=z.match(/(?:bonus to (?:your )?initiative(?: rolls?)? equal to your|add your|adds? your) (strength|dexterity|constitution|intelligence|wisdom|charisma) modifier/i);
    if(m&&/initiative/i.test(z)&&!/\bdamage\b/i.test(z)){r={ab:m[1].slice(0,3).toLowerCase()};return true}
    if(/(?:add your proficiency bonus to (?:your |the )?(?:initiative|roll)|bonus to (?:your )?initiative(?: rolls?)? equal to your proficiency bonus)/i.test(z)){r={pb:1};return true}
    var k=z.match(/\+(\d+) bonus to (?:your )?initiative/i);if(k){r={n:+k[1]};return true}
    return false});
  return(INITTX[d]=r)}
function ftInitList(){var o=[];(S.feats||[]).forEach(function(f){if(!f||N(f.cx)||f.inab)return;if(S.hid&&S.hid[f.n])return;var r=initTxtB(f.d);if(r)o.push([f.n,r])});return o}
function ftInitB(){var v=0;ftInitList().forEach(function(x){var r=x[1];v+=r.ab?mod(abv(r.ab)):r.pb?pb():N(r.n)});return v}
(function(){var _b=itemB;itemB=function(k){var v=_b(k);if(k==='init')v+=ftInitB();return v}})();
/* Jack of All Trades (2014) / Remarkable Athlete (2014): initiative is a Dex check, so half PB counts (the better one, they don't stack).
   2024 Jack of All Trades only covers skill checks, so it doesn't count. */
function initHalfPB(){var h=0,jf=null,ra=0;(S.feats||[]).forEach(function(f){if(!f)return;var n=String(f.n||''),d=String(f.d||'');
    if(/^jack of all trades/i.test(n))jf=d;
    if(/^remarkable athlete/i.test(n)&&/half your proficiency bonus/i.test(d)&&/dexterity/i.test(d))ra=Math.ceil(pb()/2)});
  var j=0;if(jf!=null){if(!/skill proficiency you lack|skill proficiency that you lack/i.test(jf)&&/ability check/i.test(jf))j=Math.floor(pb()/2)}else if(jackOn())j=Math.floor(pb()/2);
  return Math.max(j,ra)}
(function(){var _f=ftInitB;ftInitB=function(){return _f()+initHalfPB()}})();
/* Jack of All Trades comes only from the feature now (the Attributes toggle is gone): non-proficient skills get half PB */
function jackFt(){return(S.feats||[]).some(function(f){return f&&/^jack of all trades/i.test(String(f.n||''))&&!(S.hid&&S.hid[f.n])})}
function jackOn(){return jackFt()}
function skJack(i){var s=SKILLS[i];return (jackOn()||ftSkH(s[0]))&&Math.max(N(S.skills[s[0]]),ftSkP(s[0]))<1?'Half proficiency':''}
