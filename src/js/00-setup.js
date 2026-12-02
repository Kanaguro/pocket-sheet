
(function(){
'use strict';
var KEY='pocketsheet.v1';
var ABILS=['str','dex','con','int','wis','cha'];
var AN={str:'Strength',dex:'Dexterity',con:'Constitution',int:'Intelligence',wis:'Wisdom',cha:'Charisma'};
var SKILLS=[['Acrobatics','dex'],['Animal Handling','wis'],['Arcana','int'],['Athletics','str'],['Deception','cha'],['History','int'],['Insight','wis'],['Intimidation','cha'],['Investigation','int'],['Medicine','wis'],['Nature','int'],['Perception','wis'],['Performance','cha'],['Persuasion','cha'],['Religion','int'],['Sleight of Hand','dex'],['Stealth','dex'],['Survival','wis']];
var PERC=SKILLS.findIndex(function(s){return s[0]==='Perception'});
var CONDS=['Blinded','Charmed','Deafened','Frightened','Grappled','Incapacitated','Invisible','Paralyzed','Petrified','Poisoned','Prone','Restrained','Stunned','Unconscious'];
var EXH=['No exhaustion','Disadvantage on ability checks','Speed halved','Disadvantage on attack rolls and saves','Hit point maximum halved','Speed reduced to 0','Death'];
var XPT=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
var ORD=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];
var FULL=[[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
var PACT=[null,[1,1],[2,1],[2,2],[2,2],[2,3],[2,3],[2,4],[2,4],[2,5],[2,5],[3,5],[3,5],[3,5],[3,5],[3,5],[3,5],[4,5],[4,5],[4,5],[4,5]];
var CASTERS=[['none','No spellcasting'],['auto','Automatic (from your classes)'],['full','Full (Wizard, Cleric, Bard...)'],['half','Half (Paladin, Ranger)'],['art','Half (Artificer)'],['third','Third (Eldritch Knight, Arcane Trickster)'],['pact','Pact (Warlock)'],['manual','Manual slots']];

var DB,S,TAB='combat',hostTheme=null,saveT=0,mem=null;
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var N=function(v){v=Number(v);return isFinite(v)?v:0};
var uid=function(){return Math.random().toString(36).slice(2,9)};
var getp=function(o,p){return p.split('.').reduce(function(a,k){return a==null?a:a[k]},o)};
var setp=function(o,p,v){var ks=p.split('.'),l=ks.pop();var t=ks.reduce(function(a,k){return a[k]},o);t[l]=v};
var mod=function(s){return Math.floor((N(s)-10)/2)};
var fmt=function(n){return (n<0?'−':'+')+Math.abs(n)};
var fw=function(x){return String(Math.round(x*10)/10)};
var lvl=function(){return Math.min(20,Math.max(1,Math.floor(N(S.level))||1))};
var pb=function(){return 2+Math.floor((lvl()-1)/4)};

