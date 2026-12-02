/* ---------- dice ---------- */
function d(n){var a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n,x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n+1}
function rollExpr(s){
  s=String(s||'').replace(/\s+/g,'');var terms=s.match(/[+-]?[^+-]+/g);if(!terms)return null;
  var tot=0,parts=[];
  for(var i=0;i<terms.length;i++){var t=terms[i],m=t.match(/^([+-]?)(\d*)d(\d+)$/i),sg;
    if(m){var n=+(m[2]||1),f=+m[3];if(n<1||n>100||f<2||f>1000)return null;sg=m[1]==='-'?-1:1;
      var sum=0,rs=[];for(var j=0;j<n;j++){var r=d(f);rs.push(r);sum+=r}
      tot+=sg*sum;parts.push((sg<0?'−':'')+n+'d'+f+' ['+rs.join(',')+']')}
    else if(/^[+-]?\d+$/.test(t)){tot+=+t;parts.push(fmt(+t))}
    else return null}
  return{total:tot,detail:parts.join(' ')}}
var toastT=0;
function toastErr(msg){var t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','alert');document.body.appendChild(t)}
  t.textContent=msg;t.className='on';clearTimeout(toastT);toastT=setTimeout(function(){t.className=''},3200)}
function show(label,total,detail){var t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','alert');document.body.appendChild(t)}
  t.textContent=label+': '+total+(detail?' · '+detail:'');t.className='on info';clearTimeout(toastT);toastT=setTimeout(function(){t.className=''},3200)}
