// Карта проектов и контактов. Нарисована в стиле сайта по открытым данным, без внешних сервисов и ключей:
// подложка лежит в этом же файле (K.w вода, K.g сады, K.a … K.e улицы от магистралей до переулков), координаты в метрах.
// Данные: © участники OpenStreetMap (ODbL), Overture Maps
(()=>{
const K=Object.assign(__BASE__,__POINTS__),q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const S={};for(const k of'wgabcde')S[k]=new Path2D(K[k]);
const C={land:'#f4eee2',park:'#ebe4d2',water:'#d8cdb9',shore:'#a99a80',wave:'#c9bca5',a:'#a5927a',b:'#b5a48b',c:'#c6b79f',d:'#d2c5ae',e:'#ddd2be',t:'#3a2a1f',t2:'#7d6c57',tw:'#8a7759'};
// листание снимков в карточке: пальцем вбок, стрелками на снимке и с клавиатуры. Следующий снимок загружается заранее
const AR='<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8"/></svg>';
const list=c=>{const f=q('.kpf',c),n=q('.kpn',c),L=[...f.children],N=L.length;let i=0,t=-1;
 const get=i=>[i-1,i,i+1].forEach(j=>{const m=L[(j+N)%N].firstChild;if(m.dataset.src){m.src=m.dataset.src;delete m.dataset.src}}),
 put=j=>{if(j===i||!L[j])return;L[i].classList.remove('on');L[i=j].classList.add('on');q('span',n).textContent=`${j+1} / ${N}`;get(j)},
 go=d=>{const j=(i+d+N)%N,far=Math.abs(j-i)>1;put(j);t=j;f.scrollTo({left:j*f.clientWidth,behavior:RM||far?'instant':'smooth'})};
 f.addEventListener('scroll',()=>{const x=f.scrollLeft/f.clientWidth;if(t>=0){if(Math.abs(x-t)<.02)t=-1;return}put(Math.round(x))},{passive:true});
 f.addEventListener('pointerdown',()=>t=-1);n.firstChild.onclick=()=>go(-1);n.lastChild.onclick=()=>go(1);
 n.addEventListener('keydown',e=>{const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(d){e.preventDefault();go(d)}});requestAnimationFrame(()=>get(0))};
class Map2{
 constructor(box,o={}){
  this.box=box;this.o=o;this.pts=[];this.nodes=new Map;this.sel=null;
  this.cv=el('canvas');this.cv.setAttribute('aria-hidden','true');this.mk=el('div','kmm');box.append(this.cv,this.mk);this.c=this.cv.getContext('2d');
  this.x=K.W/2;this.y=K.H/2;this.z=.01;this.w=this.h=0;
  new ResizeObserver(()=>this.size()).observe(box);
  if(o.live)this.live(o.live==='in');
 }
 size(){const w=this.box.clientWidth,h=this.box.clientHeight;if(!w||!h||(w===this.w&&h===this.h))return;this.w=w;this.h=h;this.dp=Math.min(devicePixelRatio||1,2.5);this.cv.width=Math.round(w*this.dp);this.cv.height=Math.round(h*this.dp);this.home&&!this.moved?this.go(this.home(),0):this.lim();this.draw()}
 lim(){const m=Math.max(this.w/K.W,this.h/K.H);this.z=cl(this.z,m,1.7);this.x=cl(this.x,this.w/2/this.z,K.W-this.w/2/this.z);this.y=cl(this.y,this.h/2/this.z,K.H-this.h/2/this.z)}
 // вид, в который помещаются все точки
 fit(p,max=.35){const pd=this.o.pad||[56,46,46,46],[t,r,b,l]=typeof pd==='function'?pd(this.w,this.h):pd,xs=p.map(a=>a.x),ys=p.map(a=>a.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),z=Math.min(max,(this.w-l-r)/Math.max(1,x1-x0),(this.h-t-b)/Math.max(1,y1-y0));return{z,x:(x0+x1)/2+(r-l)/2/z,y:(y0+y1)/2+(b-t)/2/z}}
 go(v,ms=620){cancelAnimationFrame(this.af);const a={x:this.x,y:this.y,z:this.z},s={...a};Object.assign(this,v);this.lim();const b={x:this.x,y:this.y,z:this.z};if(!ms||RM){this.draw();return}
  Object.assign(this,s);const t0=performance.now(),f=n=>{const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,3.2),lz=Math.log(a.z)+(Math.log(b.z)-Math.log(a.z))*e,z=Math.exp(lz),g=Math.abs(b.z-a.z)<1e-6?e:(1/a.z-1/z)/(1/a.z-1/b.z);this.z=z;this.x=a.x+(b.x-a.x)*g;this.y=a.y+(b.y-a.y)*g;this.draw();if(k<1)this.af=requestAnimationFrame(f)};this.af=requestAnimationFrame(f)}
 at(x,y){return[(x-this.x)*this.z+this.w/2,(y-this.y)*this.z+this.h/2]}
 draw(){if(!this.w)return;const c=this.c,z=this.z,d=this.dp,s=z*2*d,u=1/(z*2),ln=(k,w,col)=>{c.lineWidth=w*u;c.strokeStyle=col;c.stroke(S[k])};
  c.setTransform(1,0,0,1,0,0);c.fillStyle=C.land;c.fillRect(0,0,this.cv.width,this.cv.height);
  c.setTransform(s,0,0,s,(this.w/2-this.x*z)*d,(this.h/2-this.y*z)*d);c.lineJoin=c.lineCap='round';
  c.fillStyle=C.park;c.fill(S.g);
  const r=z<.02?.75:z<.06?1:z<.15?1.5:z<.5?2.4:4;
  if(z>.1)ln('e',r*.95,C.e);if(z>.042)ln('d',r*.9,C.d);if(z>.017)ln('c',r,C.c);
  c.fillStyle=C.water;c.fill(S.w);c.save();c.clip(S.w);
  if(z<.5){ln('w',13,C.wave);ln('w',11,C.water);ln('w',7.4,C.wave);ln('w',5.6,C.water)}ln('w',2.2,C.shore);c.restore();
  ln('b',r*1.25,C.b);ln('a',r*1.6,C.a);
  this.marks();this.text()}
 text(){const c=this.c,z=this.z,d=this.dp,used=this.occ.slice(),W=this.w,H=this.h;c.setTransform(d,0,0,d,0,0);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const put=(t,x,y,f,col,{an=0,h=14,halo=C.land,ls='0px'}={})=>{c.font=f;c.letterSpacing=ls;const w=c.measureText(t).width+8,ca=Math.abs(Math.cos(an)),sa=Math.abs(Math.sin(an)),bw=(w*ca+h*sa)/2,bh=(w*sa+h*ca)/2;if(x<bw+4||y<bh+4||x>W-bw-4||y>H-bh-4)return;if(used.some(b=>x-bw<b[2]&&x+bw>b[0]&&y-bh<b[3]&&y+bh>b[1]))return;used.push([x-bw,y-bh,x+bw,y+bh]);c.save();c.translate(x,y);c.rotate(an);if(halo){c.lineWidth=3.4;c.strokeStyle=halo;c.strokeText(t,0,0)}c.fillStyle=col;c.fillText(t,0,0);c.restore()};
  const sf='Oranienbaum,Georgia,serif',ss='Onest,Arial,sans-serif';
  for(const[t,x,y,a,b,r]of K.p)if(z>=a&&z<b){const[X,Y]=this.at(x,y),n=r===1?22:r===2?16.5:14.5;put(t,X,Y-(r===1?0:13),`400 ${n}px ${sf}`,C.t,{h:n+3})}
  for(const[t,x,y,a,b,r]of K.v)if(z>=a&&z<b){const[X,Y]=this.at(x,y);put(t,X,Y,`italic 400 ${r===1?18:15}px ${sf}`,C.tw,{h:18,halo:null,ls:'.06em'})}
  for(const[t,x,y,a,b]of K.i)if(z>=a&&z<b){const[X,Y]=this.at(x,y);put(t,X,Y,`400 14.5px ${sf}`,C.t2,{h:16,ls:'.04em'})}
  if(z>.075)for(const[t,x,y]of K.m){const[X,Y]=this.at(x,y);if(X<0||Y<0||X>W||Y>H||used.some(b=>X>b[0]-4&&X<b[2]+4&&Y>b[1]-4&&Y<b[3]+4))continue;c.beginPath();c.arc(X,Y,3.2,0,7);c.fillStyle=C.land;c.fill();c.lineWidth=1.4;c.strokeStyle=C.t2;c.stroke();used.push([X-5,Y-5,X+5,Y+5]);put('м. '+t,X,Y+12,`400 11.5px ${ss}`,C.t2,{h:13})}
  for(const[t,x,y,an,a]of K.s)if(z>=a){const[X,Y]=this.at(x,y);put(t,X,Y,`400 11.5px ${ss}`,C.t2,{an,h:12})}}
 // метки: близкие собираются в группу с числом
 marks(){const R=30,g=[];for(const p of this.pts){const[X,Y]=this.at(p.x,p.y),o=p.id!==this.sel&&g.find(o=>!o.s&&Math.hypot(o.X-X,o.Y-Y)<R);if(o){o.p.push(p);const n=o.p.length;o.X+=(X-o.X)/n;o.Y+=(Y-o.Y)/n}else g.push({X,Y,p:[p],s:p.id===this.sel})}
  const live=new Set;this.edge(g);this.occ=this.o.res?this.o.res(this.w,this.h):[];if(this.kz){const z=this.kz;this.occ.push([z.offsetLeft-6,z.offsetTop-6,z.offsetLeft+z.offsetWidth+6,z.offsetTop+z.offsetHeight+6])}for(const o of g){const one=o.p.length===1,k=o.p.map(p=>p.k).join('|');live.add(k);if(o.e)live.add('e'+k),live.delete(k);const kk=o.e?'e'+k:k;let b=this.nodes.get(kk);if(!b){b=el('button',one?'kp':'kp n');b.type='button';if(one)b.setAttribute('aria-label',o.p[0].t+(o.p[0].a?', '+o.p[0].a.replace(/<[^>]+>/g,''):''));else{b.textContent=o.p.length;b.setAttribute('aria-label',(o.e?'Проектов за краем карты: ':'Проектов рядом: ')+o.p.length+'. Показать'+(o.e?'':' ближе'))}
    if(o.e){b.classList.add('ed');b.classList.toggle('n',!one)}
    if(one&&this.o.names!==false){b.append(el('span','kn1',o.p[0].t))}
    b.onclick=e=>{e.stopPropagation();const pp=b._p;if(this.strip())return this.o.open(pp,q('.kex',this.box));if(b.classList.contains('ed'))return pp.length===1?this.show(pp[0].id,.012):(this.moved=true,this.go(this.fit(pp,.05)));if(pp.length===1)this.pick(pp[0].id,pp[0].k);else{this.moved=true;this.pick(null);this.go(this.fit(pp,.9))}};
    b._p=o.p;this.nodes.set(kk,b);this.mk.append(b)}b._p=o.p;
   const off=o.X<-20||o.Y<-20||o.X>this.w+20||o.Y>this.h+20;b.hidden=off;if(o.e){const[a,dx,dy]=o.e;b.style.setProperty('--a',a+'deg');b.style.setProperty('--dx',dx+'px');b.style.setProperty('--dy',dy+'px')}b.style.transform=`translate(${o.X.toFixed(1)}px,${o.Y.toFixed(1)}px)`;b.classList.toggle('on',one&&o.p[0].id===this.sel);b.classList.toggle('lf',o.X>this.w*.62);const h=one?11:20;off||this.occ.push([o.X-h,o.Y-h,o.X+h,o.Y+h]);
   if(one&&this.o.tags&&!off){const w=o.p[0].t.length*8.4+26;this.occ.push(o.X>this.w*.62?[o.X-w,o.Y-15,o.X,o.Y+15]:[o.X,o.Y-15,o.X+w,o.Y+15])}}
  for(const[k,b]of this.nodes)if(!live.has(k)){b.remove();this.nodes.delete(k)}
  if(this.pc&&!this.pc.hidden){if(this.fp){this.pc.style.transform=`translate(16px,${this.h-this.pc.offsetHeight-16}px)`;this.pc.style.visibility='';return}const p=this.pts.find(p=>p.k===this.sk);if(!p)return this.pick(null);const[X,Y]=this.at(p.x,p.y),w=this.pc.offsetWidth,h=this.pc.offsetHeight,T=this.top();if(this.side()){const R=this.rt(),x=this.sx(X,w);this.pc.style.transform=`translate(${(x??cl(X+24,10,Math.max(10,R-w))).toFixed(1)}px,${cl(Y-h/2,T,Math.max(T,this.h-h-10)).toFixed(1)}px)`;this.pc.style.visibility=X<-10||Y<-10||X>this.w+10||Y>this.h+10?'hidden':'';return}const up=Y-h-20>=T||Y+20+h>this.h;this.pc.style.transform=`translate(${cl(X-w/2,10,Math.max(10,this.w-w-10)).toFixed(1)}px,${(up?Y-h-20:Y+20).toFixed(1)}px)`;this.pc.style.visibility=X<-10||Y<-10||X>this.w+10||Y>this.h+10?'hidden':''}}
 // карта полосой: объект не поместился по высоте, его метка прижимается к краю со стрелкой в его сторону
 edge(g){if(!this.o.edge||this.moved)return;const W=this.w,H=this.h,kz=this.kz,R=kz&&kz.offsetWidth?W-kz.offsetLeft+22:22,out=[];for(let i=g.length;i--;){const o=g[i],x=cl(o.X,20,W-R),y=cl(o.Y,20,H-(o.X<250?34:20));if(o.X>=6&&o.X<=W-6&&o.Y>=6&&o.Y<=H-6)continue;g.splice(i,1);if(o.s)continue;const v=o.Y<6?[-45,0,1.5]:o.Y>H-6?[135,0,-1.5]:o.X<6?[-135,1.5,0]:[45,-1.5,0],m=out.find(m=>Math.hypot(m.X-x,m.Y-y)<34);m?m.p.push(...o.p):out.push({X:x,Y:y,p:[...o.p],e:v})}
  for(const m of out){const c=g.find(o=>Math.hypot(o.X-m.X,o.Y-m.Y)<30);if(c)m.X=cl(m.X+(m.X>=c.X?34:-34),20,W-R);g.push(m)}}
 // узкая полоса на телефоне: карточка в ней не поместится, нажатие открывает карту на весь экран
 strip(){return this.o.open&&this.w<700}
 // широкая полоса: карточка встаёт сбоку от метки, справа или слева, кнопки карты не закрывает
 side(){return this.o.side&&this.w>=700}
 rt(){return this.kz&&this.kz.offsetWidth?this.kz.offsetLeft-10:this.w-10}
 sx(X,w){return X+24+w<=this.rt()?X+24:X-24-w>=10?X-24-w:null}
 // сколько пикселей карты сверху закрывает закреплённая шапка
 top(){const t=this.o.live==='in'&&q('.top');return t?Math.max(0,t.getBoundingClientRect().bottom-this.box.getBoundingClientRect().top)+8:8}
 // f: проект без метки, его карточка стоит в углу карты
 pick(id,k,f){clearTimeout(this.st);this.fp=f||null;this.sel=f?null:id;const p=f||id&&this.pts.find(p=>k?p.k===k:p.id===id);this.sk=p&&p.k;if(!this.pc){this.pc=el('div','kpc');this.box.append(this.pc)}
  if(p){this.pc.hidden=false;const f=p.f,mini=this.o.side,go=`<a class="kpl" href="${p.h}">Смотреть проект</a>`;this.pc.className=f?'kpc kpr'+(mini?' mini':''):'kpc';
   this.pc.innerHTML=(f?`<div class="kpv"><div class="kpf">${f.map((n,j)=>`<a class="kpi${j?'':' on'}" href="${p.h}" tabindex="-1" aria-hidden="true"><img ${j?'data-src':'src'}="img/${n}.webp" alt="" draggable="false"></a>`).join('')}</div>${f.length>1?`<div class="kpn" role="group" aria-label="Фотографии проекта"><button type="button" aria-label="Предыдущая фотография">${AR}</button><span class="sr" role="status">1 / ${f.length}</span><button type="button" aria-label="Следующая фотография">${AR}</button></div>`:''}<div class="kph"><b><a href="${p.h}">${p.t}</a></b>${mini?go:''}</div></div>${mini?'':`<div class="kpt"><span>${[p.a,p.v].filter(Boolean).join('. ')}</span><span class="kpw">${p.w}</span>${go}</div>`}`
    :`<div><b>${p.t}</b>${p.a?`<span>${p.a}</span>`:''}${p.v?`<span>${p.v}</span>`:''}${p.h?`<a class="kpl" href="${p.h}" target="_blank" rel="noopener">Построить маршрут</a>`:''}</div>`)+'<button type="button" class="kpx" aria-label="Закрыть карточку"></button>';q('.kpx',this.pc).onclick=()=>this.pick(null);f&&f.length>1&&list(this.pc)}else this.pc.hidden=true;
  this.o.pick&&this.o.pick(id);this.draw();if(p&&!f){const[X,Y]=this.at(p.x,p.y),m=Math.min(70,this.w*.12),ph=this.pc.offsetHeight,T=this.top(),ok=X>=m&&X<=this.w-m;if(this.side()){const w=this.pc.offsetWidth,fx=ok&&this.sx(X,w)!==null,y=cl(Y,T+16,this.h-34),nz=x=>Math.max(this.z,x/p.x,(this.w-x)/(K.W-p.x),y/p.y,(this.h-y)/(K.H-p.y));
   // сбоку от метки нет места: двигаем карту, а если она уже у края, немного приближаем
   const x=fx?X:[cl(X,m,Math.max(m,this.rt()-w-26)),cl(X,Math.min(w+36,this.w-m),this.w-m)].sort((a,b)=>nz(a)-nz(b)||Math.abs(a-X)-Math.abs(b-X))[0],z=fx?this.z:nz(x);
   if(!fx||Math.abs(y-Y)>1){this.moved=true;this.go({z,x:p.x-(x-this.w/2)/z,y:p.y-(y-this.h/2)/z},420)}}else if(!ok||Y<T||Y>this.h-24||(Y-ph-20<T&&Y+20+ph>this.h-8)){const y=Math.min(T+ph+34,this.h-26);this.moved=true;this.go({z:this.z,x:ok?this.x:p.x,y:p.y-(y-this.h/2)/this.z},420)}}}
 // точка с соседями: приближаем так, чтобы метка вышла из группы
 show(id,zm=.02){const p=this.pts.find(p=>p.id===id);if(!p)return;const n=Math.min(...this.pts.filter(o=>o.k!==p.k).map(o=>Math.hypot(o.x-p.x,o.y-p.y)));clearTimeout(this.st);this.fp=null;this.sel=id;this.sk=p.k;if(this.pc)this.pc.hidden=true;this.o.pick&&this.o.pick(id);const z=cl(46/Math.max(n,30),Math.max(this.z,zm),.8);this.moved=true;this.go({z,x:p.x,y:p.y-(this.side()?0:Math.min(this.h*.18,90))/z},720);this.st=setTimeout(()=>this.pick(id,p.k),RM?0:560)}
 set(p,v){this.pts=p;this.moved=false;if(this.fp||this.sel&&!p.some(a=>a.id===this.sel))this.pick(null);if(p.length){this.home=()=>{let p=[...this.pts];const m=Math.max(this.w/K.W,this.h/K.H);if(this.o.edge)while(p.length>2&&this.fit(p).z<m*1.04){const y=p.map(a=>a.y).sort((a,b)=>a-b)[p.length>>1];p.splice(p.reduce((b,a,i)=>Math.abs(a.y-y)>Math.abs(p[b].y-y)?i:b,0),1)}return this.fit(p,this.o.max)};v===undefined?this.go(this.home()):v!==false&&this.go(this.home(),v)}else this.draw()}
 zoom(k,X=this.w/2,Y=this.h/2,ms=260){this.moved=true;const x=(X-this.w/2)/this.z+this.x,y=(Y-this.h/2)/this.z+this.y,m=Math.max(this.w/K.W,this.h/K.H),z=cl(this.z*k,m,1.7);this.go({z,x:x-(X-this.w/2)/z,y:y-(Y-this.h/2)/z},ms)}
 // inl: карта стоит на странице. Мышью и пальцем вбок двигается она, колесо и палец вверх-вниз листают страницу,
 // масштаб меняют кнопки, двойное нажатие, два пальца или колесо с Ctrl
 live(inl){const b=this.box,P=new Map;b.classList.add(inl?'in':'fu');b.tabIndex=0;b.setAttribute('role','group');b.setAttribute('aria-label','Карта. Двигается стрелками, масштаб меняется клавишами плюс и минус');
  const z=el('div','kz','<button type="button" aria-label="Приблизить">+</button><button type="button" aria-label="Отдалить">−</button><button type="button" class="kh" aria-label="Показать все метки"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM12 2v6M12 16v6M2 12h6M16 12h6"/></svg></button>');b.append(z);this.kz=z;const[i,o,h]=z.children;if(this.o.open){const f=el('button','kex','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>');f.type='button';f.setAttribute('aria-label','Открыть карту на весь экран со списком проектов');f.onclick=()=>this.o.open(null,f);z.append(f)}i.onclick=()=>this.zoom(1.8);o.onclick=()=>this.zoom(1/1.8);h.onclick=()=>{this.moved=false;this.pts.length&&this.go(this.home())};
  let d=0;b.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.kz,.kpc'))return;P.set(e.pointerId,[e.clientX,e.clientY]);d=0;cancelAnimationFrame(this.af)});
  const mv=e=>{const a=P.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];d+=Math.abs(dx)+Math.abs(dy);if(d<4)return;if(!b.hasPointerCapture(e.pointerId)){b.setPointerCapture(e.pointerId);b.classList.add('dr')}this.moved=true;
   if(P.size===2){const o=[...P].find(([k])=>k!==e.pointerId)[1],r=b.getBoundingClientRect(),d0=Math.hypot(a[0]-o[0],a[1]-o[1])||1,d1=Math.hypot(e.clientX-o[0],e.clientY-o[1])||1;this.x-=dx/2/this.z;this.y-=dy/2/this.z;this.zoom(d1/d0,(e.clientX+o[0])/2-r.left,(e.clientY+o[1])/2-r.top,0)}
   else{this.x-=dx/this.z;this.y-=dy/this.z;this.lim();this.draw()}P.set(e.pointerId,[e.clientX,e.clientY])},up=e=>{P.delete(e.pointerId);P.size||b.classList.remove('dr')};
  b.addEventListener('pointermove',mv);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  b.addEventListener('click',e=>{if(d<6&&(e.target===this.cv||e.target===b))this.strip()?this.o.open(null,q('.kex',b)):this.pick(null)});
  b.addEventListener('dblclick',e=>{if(e.target.closest('.kp,.kz,.kpc'))return;const r=b.getBoundingClientRect();this.zoom(2,e.clientX-r.left,e.clientY-r.top)});
  if(inl){const two=e=>{e.touches.length>1&&e.cancelable&&e.preventDefault()};b.addEventListener('touchstart',two,{passive:false});b.addEventListener('touchmove',two,{passive:false})}
  b.addEventListener('wheel',e=>{if(inl&&!e.ctrlKey&&!e.metaKey||e.target.closest('.kpf')&&Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();const r=b.getBoundingClientRect();this.zoom(Math.exp(-cl(e.deltaY*(e.deltaMode?18:1),-160,160)*.0032),e.clientX-r.left,e.clientY-r.top,0)},{passive:false});
  b.addEventListener('keydown',e=>{if(e.target!==b)return;const s=70/this.z,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];if(m){e.preventDefault();this.moved=true;this.go({z:this.z,x:this.x+m[0],y:this.y+m[1]},180)}else if(e.key==='+'||e.key==='=')this.zoom(1.8);else if(e.key==='-')this.zoom(1/1.8)})}
}
// что показывать
const P=box=>{const kind=box.dataset.karta;
 if(kind==='kontakty')return Object.entries(K.c).map(([id,[x,y,t,a,h,v]])=>({id,k:id,x,y,t,a,h,v}));
 if(kind==='obekt'){const{id,t}=box.dataset,o=K.o[id]||[];return o.map(([x,y,a],j)=>({id:id+j,k:id+j,x,y,t:o[1]?a:t,a:o[1]?'':a}))}
 const r=[];for(const e of qa('.pg .oc:not([hidden])')){const a=q('a',e),id=a.getAttribute('href').replace(/^obekt-|\.html$/g,''),t=q('h2,h3',e).textContent;(K.o[id]||[]).forEach(([x,y,ad],j)=>r.push({id,k:id+j,x,y,a:ad,t,h:a.getAttribute('href'),f:K.f[id],w:K.w[id]}))}return r};
const nosvc='<p class="kos">© участники OpenStreetMap</p>';
function dlg(box,kind){let D,M,F=null;const ob=kind!=='kontakty',ti=ob?'Проекты на карте':'Офис и производство';
 const list=()=>{const u=q('.kl',D);u.innerHTML='';const it=ob?qa('.pg .oc:not([hidden])').map(e=>{const a=q('a',e),id=a.getAttribute('href').replace(/^obekt-|\.html$/g,''),m=q('img',e);return{id,t:q('h2,h3',e).textContent,h:a.getAttribute('href'),i:(m.getAttribute('srcset')||m.src).split(' ')[0],a:K.o[id]?[...new Set(K.o[id].map(o=>o[2]))].join('; '):K.n[id]||'',f:K.f[id],w:K.w[id],v:K.o[id]?'':K.n[id]?'За\u00a0пределами этой карты':'Нет метки на\u00a0карте',p:!!K.o[id]}}):P(box).map(p=>({...p,p:true}));
   for(const o of it){const l=el('li'),b=el('button','kli',(o.i?`<img src="${o.i}" alt="" loading="lazy">`:'')+`<span><b>${o.t}</b>${o.a?`<i>${o.a.replace(/,\s/g,', ').replace(/\s(наб|пр|ул)\./g,' $1.')}</i>`:''}</span>`);b.type='button';b.dataset.id=o.id;b.onclick=()=>o.p?M.show(o.id):(M.pick(o.id,null,o),M.moved=false,M.pts.length&&M.go(M.home()));b.onmouseenter=()=>hv(o.id,1);b.onmouseleave=()=>hv(o.id,0);l.append(b);u.append(l)}
   ob&&(q('.kct',D).textContent=it.length+' '+(n=>n%100>10&&n%100<20||n%10>4||!(n%10)?'проектов':n%10>1?'проекта':'проект')(it.length));q('.kno',D).hidden=!!it.length},
  mark=id=>qa('.kli',D).forEach(b=>{const on=!!id&&b.dataset.id===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}),
  hv=(id,on)=>{for(const b of M.nodes.values())b.classList.toggle('hv',!!on&&b._p.some(p=>p.id===id))};
 const make=()=>{D=el('dialog','kd');D.setAttribute('aria-label',ti);D.innerHTML=`<div class="kdl"><header><h2>${ti}</h2>${ob?'<p class="kct" role="status"></p>':''}<button type="button" class="kx" aria-label="Закрыть карту"><i></i><i></i></button></header><form class="kf"></form><ul class="kl"></ul><p class="kno" hidden>Таких проектов на сайте пока нет.</p></div><div class="km" data-karta="${kind}"></div>`;document.body.append(D);
  const fl=q('.flt'),f=q('.kf',D);if(ob&&fl){for(const s of qa('.ch',fl)){const c=el('fieldset','ch','<div class="chr"></div>');c.prepend(q('legend',s).cloneNode(true));q('.chr',c).append(...(s._L||qa('label',s)).map(l=>l.cloneNode(true)));qa('input',c).forEach(i=>{i.id='k-'+i.id;i.name='k-'+i.name});f.append(c)}f.addEventListener('change',e=>{document.getElementById(e.target.id.slice(2)).checked=true;fl.dispatchEvent(new Event('change',{bubbles:true}))})}else f.remove();
  M=new Map2(q('.km',D),{live:true,pad:ob?[70,60,70,60]:[120,160,110,160],tags:!ob,pick:mark});q('.km',D).insertAdjacentHTML('beforeend',nosvc);
  q('.kx',D).onclick=()=>D.close();D.addEventListener('close',()=>{F&&F.focus({preventScroll:true})});F=null};
 const same=()=>{const fl=q('.flt');if(fl)qa('.kf input',D).forEach(i=>{i.checked=fl[i.name.slice(2)].value===i.value;i.disabled=document.getElementById(i.id.slice(2)).disabled});qa('.kf .ch',D).forEach(c=>c._fit?c._fit():ryad(c))},sync=()=>{if(!D||!D.open)return;same();list();M.moved=false;M.set(P(box));mark(M.sel)};
 addEventListener('otbor',()=>sync());
 return(pp,from)=>{D||make();F=from||document.activeElement;D.showModal();M.size();M.moved=false;const p=P(box);same();list();M.pick(null);M.set(p,0);if(pp&&pp.length)pp.length===1?M.show(pp[0].id):M.go(M.fit(pp,.9),720);q('.km',D).focus({preventScroll:true})}}
// виды: obekty полосой под отбором (на телефоне нажатие открывает её на весь экран), obekt на странице проекта, kontakty
const VID={
 obekty:{pad:(w,h)=>w>600?[30,84,34,40]:[26,58,22,30],edge:true,side:true},
 obekt:{max:.05,pad:[26,60,26,60],names:false,still:true},
 kontakty:{max:.13,pad:(w,h)=>w>520?[110,130,80,130]:[80,64,70,64],tags:true}};
const boot=()=>qa('.km[data-karta]').forEach(box=>{if(box._m||box.closest('.kd'))return;const kind=box.dataset.karta,ko=kind==='kontakty',V=VID[kind],open=kind==='obekty'?dlg(box,kind):null;
 const m=box._m=new Map2(box,{live:V.still?false:'in',open,...V});V.still&&(m.mk.inert=true);box.insertAdjacentHTML('beforeend',nosvc);m.set(P(box),0);
 if(ko){qa('[data-metka]').forEach(b=>{b.hidden=false;b.onclick=()=>{const r=box.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)box.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});m.show(b.dataset.metka,.05)}});return}
 if(!open)return;
 // пришли со страницы проекта: открываем карту на весь экран, метка этого проекта выбрана
 const z=m.pts.find(p=>p.id===box.dataset.o);z&&open([z],q('.kex',box));
 addEventListener('otbor',()=>m.set(P(box)));
 // наведение на карточку проекта подсвечивает его метку
 qa('.pg .oc').forEach(e=>{const id=q('a',e).getAttribute('href').replace(/^obekt-|\.html$/g,''),hv=on=>{for(const b of m.nodes.values())b.classList.toggle('hv',on&&b._p.some(p=>p.id===id))};e.onmouseenter=()=>hv(true);e.onmouseleave=()=>hv(false)})});
Promise.all(['400 16px Oranienbaum','400 12px Onest'].map(f=>document.fonts.load(f,'Проба'))).then(boot,boot);
})();
