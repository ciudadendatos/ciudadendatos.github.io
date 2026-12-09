/* Ciudad en Datos · interacción de la web (sin dependencias salvo rough.js) */
(function(){
'use strict';
var D=document,W=window;
var $=function(s,c){return (c||D).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))};
var INK='#161616',RED='#e0322b',YEL='#f5c400',GRY='#8a8378',PAP='#faf6ee';
var reduce=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Números en español (con punto de miles siempre) ---------- */
function grp(v,d){d=d||0;var s=Math.abs(v).toFixed(d).split('.');var i=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return (v<0?'−':'')+i+(s[1]?','+s[1]:'')}
function fmt(v,o){o=o||{};return (o.pre||'')+grp(v,o.dec==null?0:o.dec)+(o.suf||'')}
function num(v){var x=String(v==null?'':v).trim().replace(/\s/g,'');if(x.indexOf(',')>-1)x=x.replace(/\./g,'').replace(',','.');else if(!/^\d+\.\d{1,2}$/.test(x))x=x.replace(/\./g,'');var n=parseFloat(x);return isFinite(n)&&n>=0?n:0}
W.CD={grp:grp,fmt:fmt,num:num};

/* ---------- Menú móvil ---------- */
var burger=$('.burger'),nav=$('#nav');
if(burger&&nav){
  burger.addEventListener('click',function(){var o=burger.getAttribute('aria-expanded')!=='true';burger.setAttribute('aria-expanded',String(o));nav.classList.toggle('open',o);D.body.style.overflow=o&&W.innerWidth<=860?'hidden':''});
  nav.addEventListener('click',function(e){if(e.target.closest('a')){burger.setAttribute('aria-expanded','false');nav.classList.remove('open');D.body.style.overflow=''}});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){burger.click();burger.focus()}});
}

/* ---------- Barra de lectura ---------- */
var prog=$('.progress'),art=$('article');
if(prog&&art){var tick=false;W.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){var r=art.getBoundingClientRect(),h=r.height-W.innerHeight;prog.style.transform='scaleX('+Math.max(0,Math.min(1,h>0?-r.top/h:0))+')';tick=false})},{passive:true})}

/* ---------- Aviso flotante ---------- */
var toastEl;function toast(t){if(!toastEl){toastEl=D.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');D.body.appendChild(toastEl)}toastEl.textContent=t;toastEl.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){toastEl.classList.remove('show')},2400)}
W.CD.toast=toast;
function copy(t){if(navigator.clipboard&&W.isSecureContext)return navigator.clipboard.writeText(t);var a=D.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';D.body.appendChild(a);a.select();try{D.execCommand('copy')}catch(e){}a.remove();return Promise.resolve()}

/* ---------- Compartir ---------- */
$$('[data-share]').forEach(function(b){b.addEventListener('click',function(e){
  var kind=b.dataset.share,url=b.dataset.url||location.href,title=b.dataset.title||D.title;
  if(kind==='native'){e.preventDefault();if(navigator.share){navigator.share({title:title,url:url}).catch(function(){})}else{copy(url).then(function(){toast('Enlace copiado')})}}
  if(kind==='copy'){e.preventDefault();copy(url).then(function(){toast('Enlace copiado. Pégalo donde quieras 👇')})}
})});

/* ---------- Aparecer al hacer scroll ---------- */
var io=('IntersectionObserver' in W)?new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');if(en.target._onview)en.target._onview();io.unobserve(en.target)}})},{rootMargin:'0px 0px -12% 0px',threshold:.12}):null;
function watch(el,fn){if(fn)el._onview=fn;if(io&&!reduce)io.observe(el);else{el.classList.add('in');if(fn)fn()}}
$$('.reveal').forEach(function(el){watch(el)});

/* ---------- Tarjetas: "nuevo" y filtros ---------- */
var now=Date.now();
$$('[data-date]').forEach(function(c){var d=Date.parse(c.dataset.date);if(isFinite(d)&&now-d<7*864e5&&now>=d-864e5){var s=c.querySelector('.new');if(s)s.hidden=false}});
$$('[data-filter-group]').forEach(function(g){
  var target=$(g.dataset.filterGroup),empty=target&&target.parentNode.querySelector('.empty');
  g.addEventListener('click',function(e){var b=e.target.closest('button[data-f]');if(!b)return;
    $$('button',g).forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
    var f=b.dataset.f,n=0;$$('.card',target).forEach(function(c){var ok=f==='todo'||(c.dataset.tema||'').split(' ').indexOf(f)>-1;c.hidden=!ok;if(ok)n++});
    if(empty)empty.style.display=n?'none':'block';
    try{history.replaceState(null,'',f==='todo'?location.pathname:'#'+f)}catch(err){}
  });
  var h=location.hash.slice(1);if(h){var b=g.querySelector('[data-f="'+h+'"]');if(b)b.click()}
});

/* ====================================================================
   GRÁFICOS DIBUJADOS A MANO (rough.js) + tooltips + tabla de datos
   ==================================================================== */
var NS='http://www.w3.org/2000/svg';
function el(n,a,p){var e=D.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function txt(p,x,y,s,cls,anchor){var t=el('text',{x:x,y:y,'class':cls||'lbl','text-anchor':anchor||'start'},p);t.textContent=s;return t}
function col(c){return c==='red'?RED:c==='yel'?YEL:c==='gry'?GRY:c==='ink'||!c?INK:c}

function tipFor(box){var t=box.querySelector('.tip');if(!t){t=D.createElement('div');t.className='tip';t.setAttribute('aria-hidden','true');box.appendChild(t)}return t}
function showTip(box,html,x,y){var t=tipFor(box);t.innerHTML=html;t.classList.add('show');var bw=box.clientWidth,tw=t.offsetWidth,th=t.offsetHeight;var L=Math.max(0,Math.min(bw-tw,x-tw/2)),T=y-th-12;if(T<0)T=y+18;t.style.left=L+'px';t.style.top=T+'px'}
function hideTip(box){var t=box.querySelector('.tip');if(t)t.classList.remove('show')}
function bindTip(box,node,html,pos){
  function on(e){var r=box.getBoundingClientRect(),p=pos();showTip(box,html,p[0],p[1])}
  node.addEventListener('mouseenter',on);node.addEventListener('focus',on);node.addEventListener('click',function(e){e.stopPropagation();on(e)});
  node.addEventListener('mouseleave',function(){hideTip(box)});node.addEventListener('blur',function(){hideTip(box)});
}
D.addEventListener('click',function(){$$('.tip.show').forEach(function(t){t.classList.remove('show')})});

/* Barras horizontales */
function drawBars(box,spec,view){
  var w=Math.max(280,box.clientWidth);
  var items=view.items.slice(),longest=Math.max.apply(null,items.map(function(i){return i.l.length})),narrow=w<520||longest*7.4>Math.min(210,w*.34)-12;if(view.sort)items.sort(function(a,b){return b.v-a.v});
  var vlen=Math.max.apply(null,items.map(function(i){return fmt(i.v,view).length})),rowH=narrow?52:44,top=6,labW=narrow?0:Math.min(210,w*.34),valW=Math.max(narrow?60:80,vlen*9.2+14);
  var barX=labW,barW=w-labW-valW-6;
  var h=top+items.length*rowH+6;
  var max=view.max||Math.max.apply(null,items.map(function(i){return i.v}));
  var svg=el('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':spec.alt||''});
  var rc=W.rough?rough.svg(svg):null;
  items.forEach(function(it,i){
    var y=top+i*rowH,bh=narrow?18:24,by=narrow?y+24:y+(rowH-bh)/2;
    var g=el('g',{'class':'row',tabindex:'0',role:'listitem','aria-label':it.l+': '+fmt(it.v,view)},svg);
    el('rect',{'class':'hit',x:0,y:y,width:w,height:rowH,rx:8},g);
    var t=txt(g,narrow?0:labW-12,narrow?y+17:y+rowH/2+5,it.l,'lbl',narrow?'start':'end');
    if(it.hl)t.setAttribute('style','font-weight:800;fill:'+RED);
    var bw=Math.max(3,barW*(it.v/max));
    var gg=el('g',{'class':'grow'},g);gg.style.transitionDelay=(i*.07)+'s';
    var c=col(it.c||(it.hl?'red':'ink'));
    if(rc){gg.appendChild(rc.rectangle(barX,by,bw,bh,{seed:11+i*7,roughness:1.1,stroke:INK,strokeWidth:1.6,fill:c,fillStyle:it.hl||it.c?'hachure':'hachure',hachureGap:it.hl?4.5:6,fillWeight:it.hl?2.2:1.3}))}
    else el('rect',{x:barX,y:by,width:bw,height:bh,fill:c},gg);
    var vt=txt(g,barX+bw+8,narrow?by+bh-3:y+rowH/2+6,fmt(it.v,view),'val fade','start');
    vt.style.transitionDelay=(.5+i*.07)+'s';if(it.hl)vt.setAttribute('fill',RED);
    bindTip(box,g,'<b>'+fmt(it.v,view)+'</b>'+it.l+(it.n?'<br>'+it.n:''),function(){return [barX+Math.min(bw,barW)/2,by]});
  });
  if(view.mark){var mx=barX+barW*(view.mark.v/max);el('line',{x1:mx,x2:mx,y1:0,y2:h,stroke:RED,'stroke-width':2,'stroke-dasharray':'6 5'},svg);txt(svg,Math.min(mx+6,w-4),12,view.mark.l,'hand-t',mx+6>w-140?'end':'start')}
  return svg;
}

/* Línea con puntos */
function drawLine(box,spec,view){
  var w=Math.max(280,box.clientWidth),narrow=w<520,h=narrow?300:340;
  var P=view.points,L=narrow?34:44,R=narrow?18:30,T=34,B=40;
  var xs=P.map(function(p){return p.x}),x0=view.x0!=null?view.x0:Math.min.apply(null,xs),x1=view.x1!=null?view.x1:Math.max.apply(null,xs);
  var y0=view.y0||0,y1=view.y1||Math.max.apply(null,P.map(function(p){return p.y}))*1.15;
  var X=function(v){return L+(v-x0)/(x1-x0||1)*(w-L-R)},Y=function(v){return T+(1-(v-y0)/(y1-y0))*(h-T-B)};
  var svg=el('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':spec.alt||''});
  (view.ticks||[]).forEach(function(t){var y=Y(t);el('line',{x1:L,x2:w-R,y1:y,y2:y,stroke:'#cfc5b3','stroke-width':1,'stroke-dasharray':'3 5'},svg);txt(svg,L-8,y+4,grp(t,view.tdec||0)+(view.tsuf||''),'axis','end')});
  el('line',{x1:L,x2:w-R,y1:h-B,y2:h-B,stroke:INK,'stroke-width':2},svg);
  var rc=W.rough?rough.svg(svg):null,pts=P.map(function(p){return [X(p.x),Y(p.y)]});
  var lg=el('g',{'class':'draw'},svg);
  if(view.area&&rc){var poly=pts.concat([[pts[pts.length-1][0],h-B],[pts[0][0],h-B]]);var a=rc.polygon(poly,{seed:5,stroke:'none',fill:YEL,fillStyle:'hachure',hachureGap:7,fillWeight:1.4,roughness:1});a.setAttribute('class','fade');svg.insertBefore(a,lg)}
  if(rc)lg.appendChild(rc.linearPath(pts,{seed:3,stroke:view.color?col(view.color):INK,strokeWidth:3.2,roughness:1.2}));
  else el('polyline',{points:pts.join(' '),fill:'none',stroke:INK,'stroke-width':3},lg);
  var gap=narrow?50:60,showX={},lastX=1e9,flagged=P.some(function(p){return p.show});
  for(var k=P.length-1;k>=0;k--){if(k===P.length-1||((!flagged||P[k].show)&&lastX-pts[k][0]>=gap)){showX[k]=1;lastX=pts[k][0]}}
  P.forEach(function(p,i){
    var cx=pts[i][0],cy=pts[i][1],c=col(p.c||(i===P.length-1&&view.hlLast?'red':'ink'));
    var g=el('g',{'class':'row fade',tabindex:'0',role:'listitem','aria-label':p.xl+': '+fmt(p.y,view)},svg);g.style.transitionDelay=(.3+i*1.9/P.length)+'s';
    el('circle',{'class':'hit',cx:cx,cy:cy,r:20},g);
    if(rc)g.appendChild(rc.circle(cx,cy,p.big?20:13,{seed:20+i,fill:c,fillStyle:'solid',stroke:INK,strokeWidth:1.6,roughness:.8}));else el('circle',{cx:cx,cy:cy,r:6,fill:c},g);
    if(showX[i]){var at=txt(g,cx,h-B+20,p.xl,'axis','middle');if(cx>w-30)at.setAttribute('text-anchor','end');if(cx<L+20)at.setAttribute('text-anchor','start')}
    var low=(i>0&&P[i-1].y>p.y)&&(i===P.length-1||P[i+1].y>p.y);
    if(p.lab){var lt=txt(g,cx,low?cy+30:cy-16,fmt(p.y,view),'val','middle');if(p.c==='red'||(i===P.length-1&&view.hlLast))lt.setAttribute('fill',RED);if(cx<40)lt.setAttribute('text-anchor','start');if(cx>w-40)lt.setAttribute('text-anchor','end')}
    bindTip(box,g,'<b>'+fmt(p.y,view)+'</b>'+p.xl+(p.n?'<br>'+p.n:''),function(){return [cx,cy]});
  });
  if(!narrow)(view.notes||[]).forEach(function(n){var t=txt(svg,X(n.x),Y(n.y),n.t,'hand-t fade',n.a||'middle');t.style.transitionDelay='1.8s'});
  W.requestAnimationFrame(function(){$$('path',lg).forEach(function(p){try{var len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=box.classList.contains('on')?0:len;p._len=len}catch(e){}})});
  return svg;
}

/* Personitas: X de cada N */
function drawPeople(box,spec,view){
  var w=Math.max(280,box.clientWidth),n=view.n,per=Math.min(n,view.perRow||n),rows=Math.ceil(n/per),cw=Math.min(90,w/per),h=rows*cw*1.55+10;
  var svg=el('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,role:'img','aria-label':spec.alt||''}),rc=W.rough?rough.svg(svg):null;
  var ox=(w-cw*per)/2;
  for(var i=0;i<n;i++){var r=Math.floor(i/per),c=i%per,x=ox+c*cw+cw/2,y=r*cw*1.55+cw*.35,on=i<view.on,s=cw/90;
    var g=el('g',{'class':'fade'},svg);g.style.transitionDelay=(i*.08)+'s';
    if(rc){g.appendChild(rc.circle(x,y,30*s,{seed:40+i,fill:on?RED:'#e4dccd',fillStyle:'solid',stroke:INK,strokeWidth:1.8}));
      g.appendChild(rc.path('M '+(x-26*s)+' '+(y+82*s)+' Q '+(x-26*s)+' '+(y+24*s)+' '+x+' '+(y+24*s)+' Q '+(x+26*s)+' '+(y+24*s)+' '+(x+26*s)+' '+(y+82*s)+' Z',{seed:60+i,fill:on?RED:'#e4dccd',fillStyle:on?'hachure':'solid',hachureGap:5,stroke:INK,strokeWidth:1.8}))}}
  return svg;
}

var DRAW={bars:drawBars,line:drawLine,people:drawPeople};
function mountChart(fig){
  var box=fig.querySelector('.chart'),data=fig.querySelector('script[type="application/json"]');if(!box||!data)return;
  var spec;try{spec=JSON.parse(data.textContent)}catch(e){return}
  var views=spec.views||[spec],cur=0,lastW=0;
  var seg=fig.querySelector('.seg');
  if(views.length>1&&!seg){seg=D.createElement('div');seg.className='seg';seg.setAttribute('role','group');seg.setAttribute('aria-label','Cambiar vista');views.forEach(function(v,i){var b=D.createElement('button');b.type='button';b.textContent=v.name;b.setAttribute('aria-pressed',String(i===0));b.addEventListener('click',function(){cur=i;$$('button',seg).forEach(function(x,j){x.setAttribute('aria-pressed',String(j===i))});render(true)});seg.appendChild(b)});box.parentNode.insertBefore(seg,box)}
  function render(animate){
    var v=views[cur];box.innerHTML='';var svg=(DRAW[v.type||spec.type]||drawBars)(box,spec,v);
    var list=svg;list.setAttribute('role','list');box.appendChild(svg);lastW=box.clientWidth;
    if(animate&&!reduce){box.classList.remove('on');void box.offsetWidth;requestAnimationFrame(function(){requestAnimationFrame(function(){on()})})}
  }
  function on(){box.classList.add('on');$$('.draw path',box).forEach(function(p){p.style.strokeDashoffset=0})}
  render(false);
  watch(box,on);if(reduce)on();
  var rt;W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(Math.abs(box.clientWidth-lastW)>16){render(false);if(box.classList.contains('in')||reduce)on()}},180)});
}
function initCharts(){$$('.fig[data-chart]').forEach(mountChart)}

/* ====================================================================
   DIBUJO DE LA PORTADA (ciudad a lápiz)
   ==================================================================== */
function heroDoodle(){
  var host=$('#doodle');if(!host||!W.rough)return;var svg=host.querySelector('svg');if(!svg)return;var rc=rough.svg(svg),g=el('g',{},svg);
  var O=function(o){o.roughness=o.roughness==null?1.3:o.roughness;o.stroke=o.stroke||INK;o.strokeWidth=o.strokeWidth||2.4;return o};
  var add=function(n,d){n.setAttribute('class','fade');n.style.transitionDelay=(d||0)+'s';g.appendChild(n)};
  add(rc.line(10,452,490,450,O({seed:1,strokeWidth:3})),0);
  var B=[[30,300,70,152,'#e4dccd'],[108,220,84,232,PAP],[200,330,60,122,'#e4dccd'],[268,170,96,282,YEL],[372,260,72,192,PAP],[452,340,40,112,'#e4dccd']];
  B.forEach(function(b,i){add(rc.rectangle(b[0],b[1],b[2],b[3],O({seed:10+i,fill:b[4],fillStyle:b[4]===YEL?'hachure':'solid',hachureGap:7,fillWeight:1.6})),.1*i);
    for(var r=0;r<Math.floor(b[3]/46);r++)for(var c=0;c<Math.floor(b[2]/30);c++)add(rc.rectangle(b[0]+10+c*28,b[1]+16+r*44,14,20,O({seed:100+i*31+r*7+c,strokeWidth:1.4,roughness:1,fill:(r+c+i)%5===0?RED:'none',fillStyle:'solid'})),.4+.03*(r+c))});
  add(rc.linearPath([[50,250],[120,170],[190,205],[270,110],[350,140],[440,60]],O({seed:7,stroke:RED,strokeWidth:4.5})),1.2);
  add(rc.line(440,60,412,64,O({seed:8,stroke:RED,strokeWidth:4.5})),1.4);add(rc.line(440,60,432,86,O({seed:9,stroke:RED,strokeWidth:4.5})),1.4);
  add(rc.circle(316,95,92,O({seed:30,stroke:RED,strokeWidth:2.6,roughness:2})),1.6);
  [[86,402],[106,388],[96,374]].forEach(function(p,i){add(rc.ellipse(p[0],p[1],48,16,O({seed:50+i,fill:YEL,fillStyle:'solid',strokeWidth:2})),1.8+i*.15)});
  watch(host);
}

/* ====================================================================
   CALCULADORAS
   ==================================================================== */
function onInput(form,fn){form.addEventListener('input',fn);form.addEventListener('submit',function(e){e.preventDefault()});fn()}
function initPiso(){var f=$('#calc-piso');if(!f)return;
  var save=function(){try{localStorage.setItem('cd-piso',JSON.stringify({p:f.precio.value,s:f.sueldo.value}))}catch(e){}};
  try{var s=JSON.parse(localStorage.getItem('cd-piso')||'null');if(s){f.precio.value=s.p;f.sueldo.value=s.s}}catch(e){}
  $$('[data-piso]',f).forEach(function(b){b.addEventListener('click',function(){var v=b.dataset.piso.split('|');f.precio.value=v[0];if(v[1])f.sueldo.value=v[1];calc()})});
  function calc(){var p=num(f.precio.value),s=num(f.sueldo.value),a=s>0?p/s:0;
    $('#piso-n').textContent=grp(a,1)+' años';
    var y=a<=3.5?'Como tus padres en 1987 (2,96 años). Afortunado.':a<=6?'Duro, pero por debajo de la media española (7,98 años).':a<=9.46?'Entre la media de hoy (7,98) y el máximo de la burbuja (9,46).':'Peor que en el pico de la burbuja de 2007 (9,46 años).';
    $('#piso-t').textContent=y;$('#piso-c').textContent=s>0?'Ahorrando el 30 % de tu sueldo bruto tardarías '+grp(p*.2/(s*.3),1)+' años solo en juntar la entrada (20 %).':'';save()}
  onInput(f,calc)}
function initPantalla(){var f=$('#calc-pantalla');if(!f)return;
  try{var s=JSON.parse(localStorage.getItem('cd-pantalla')||'null');if(s){f.horas.value=s.h;f.edad.value=s.e}}catch(e){}
  function calc(){var h=num(f.horas.value),e=num(f.edad.value),dias=h*365/24,quedan=Math.max(0,80-e),vida=h*365*quedan/24/365;
    $('#pant-n').textContent=grp(dias,0)+' días';
    $('#pant-t').textContent='al año mirando el móvil. Si sigues así hasta los 80: '+grp(vida,1)+' años de tu vida.';
    $('#pant-c').textContent=h>=4?'Estás en el 21,5 % que pasa de 4 horas al día. Club exclusivo.':h>=2.7?'Por encima de la media española (2 h 42 min).':'Por debajo de la media española (2 h 42 min). Respeto.';
    try{localStorage.setItem('cd-pantalla',JSON.stringify({h:f.horas.value,e:f.edad.value}))}catch(err){}}
  onInput(f,calc)}

/* Calculadora del váter (página completa) */
function initCaca(){var f=$('#calc-caca');if(!f)return;
  var mode='h',KEY='cagar-calc-v2';
  var workH=function(){return num(f.hrs.value)/5*num(f.days.value)};
  var toA=function(v){return mode==='m'?v*12:mode==='h'?v*workH():v};
  function setMode(m){mode=m;[['pH','h'],['pM','m'],['pY','y']].forEach(function(p){$('#'+p[0]).setAttribute('aria-pressed',String(p[1]===m))});$('#salU').textContent=m==='h'?'€ / hora':m==='m'?'€ / mes':'€ / año'}
  function fi(v){return String(Math.round(v*100)/100).replace('.',',')}
  function sw(m){var a=toA(num(f.sal.value));setMode(m);var w=workH();f.sal.value=fi(m==='m'?a/12:m==='h'?(w?a/w:0):a);calc()}
  var last='';
  function calc(){var annual=toA(num(f.sal.value)),hrs=num(f.hrs.value),vis=num(f.vis.value),mins=num(f.min.value),days=num(f.days.value),yrs=num(f.yrs.value);
    var wh=hrs/5*days,ph=wh>0?annual/wh:0,pm=ph/60,visit=pm*mins,day=visit*vis,year=day*days,life=year*yrs,bh=mins*vis*days/60,j=bh/8;
    var E=function(v,d){return grp(v,d||0)+' €'};
    $('#rYear').textContent=E(year);$('#rVisit').textContent=E(visit,2);$('#rDay').textContent=E(day,2);$('#rLife').textContent=E(life);
    $('#rLifeL').textContent=yrs?'en '+grp(yrs)+' años de trabajo':'en tu vida laboral';$('#bMin').textContent=E(pm,2);
    $('#bHrs').textContent=grp(bh)+' h';$('#bHrsL').textContent='pagadas al año en el baño ('+grp(j,1)+' jornadas)';
    var d=ph?(ph/18.77-1)*100:0;$('#bAvg').textContent=(d>=0?'+':'')+grp(d)+' %';
    $('#rNote').textContent=year<=0?'Pon tu sueldo y tus horas 👇':j>=10?grp(j)+' jornadas enteras de váter pagadas. Leyenda.':j>=5?'Casi '+Math.round(j)+' jornadas pagadas en el trono.':'Eres de los rápidos. Tu jefe te quiere.';
    last='Cobro '+E(year)+' al año por cagar en el trabajo ('+E(visit,2)+' por visita). ¿Y tú? Calcúlalo en Ciudad en Datos: '+location.href.split('#')[0];
    try{localStorage.setItem(KEY,JSON.stringify({sal:f.sal.value,hrs:f.hrs.value,vis:f.vis.value,min:f.min.value,days:f.days.value,yrs:f.yrs.value,mode:mode}))}catch(e){}}
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){['sal','hrs','vis','min','days','yrs'].forEach(function(k){if(s[k]!=null)f[k].value=s[k]});if(['h','m','y'].indexOf(s.mode)>-1)mode=s.mode}}catch(e){}
  setMode(mode);
  $('#pH').addEventListener('click',function(){sw('h')});$('#pM').addEventListener('click',function(){sw('m')});$('#pY').addEventListener('click',function(){sw('y')});
  $$('[data-pre]').forEach(function(b){b.addEventListener('click',function(){setMode('y');f.sal.value=b.dataset.pre;calc()})});
  $('#reset').addEventListener('click',function(){setMode('h');f.sal.value='18,77';f.hrs.value=40;f.vis.value=2;f.min.value=10;f.days.value=220;f.yrs.value=40;calc()});
  $('#copyres').addEventListener('click',function(){copy(last).then(function(){toast('Copiado. Pégalo en los comentarios 👇')})});
  onInput(f,calc)}

function boot(){initCharts();heroDoodle();initPiso();initPantalla();initCaca()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
