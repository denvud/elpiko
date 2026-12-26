// Меню на телефоне
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const nav=q('#nav'),bg=q('.burger'),menu=on=>{nav.classList.toggle('on',on);bg.setAttribute('aria-expanded',on);bg.setAttribute('aria-label',on?'Закрыть меню':'Меню');q('.top').classList.toggle('op',on);q('path',bg).setAttribute('d',on?'M5 5l14 14M19 5L5 19':'M3 8h18M3 16h18');document.body.style.overflow=on?'hidden':''};
bg.onclick=()=>menu(!nav.classList.contains('on'));nav.addEventListener('click',e=>e.target.closest('a')&&menu(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('on')){menu(false);bg.focus()}});
// Шапка: на первом экране логотип крупнее, дальше компактнее, но всегда на месте
const tp=q('.top');
if(q('.home')){tp.classList.toggle('tp',scrollY<60);addEventListener('scroll',()=>tp.classList.toggle('tp',scrollY<60),{passive:true})}
// Базилика: снимок входит во весь экран и отъезжает, а к концу прокрутки рамка встаёт в границы сетки
const dv=q('.dv');if(dv&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let w=0,cp=-1,cq=-1;const cl=x=>Math.min(1,Math.max(0,x)),st=(c,t,far)=>c<0||far||Math.abs(t-c)<.0006?t:c+(t-c)*.11,f=()=>{w=0;const r=dv.getBoundingClientRect(),H=innerHeight,pin=Math.max(0,r.height-H),far=r.top>H*1.3||r.bottom<-H*.3,p=cl((H-r.top)/(H+pin*.8)),g=cl((H*.1-r.top)/(H*.1+pin*.92));cp=st(cp,p,far);cq=st(cq,g,far);dv.style.setProperty('--p',cp.toFixed(4));dv.style.setProperty('--q',cq.toFixed(4));if(cp!==p||cq!==g)on()},on=()=>{w||(w=requestAnimationFrame(f))};addEventListener('scroll',on,{passive:true});addEventListener('resize',on);f()}
// Первый экран: смена фото, с паузой
const hs=qa('.hs img');if(hs.length){const D=qa('.hd .d'),C=qa('.hc a'),pz=q('.pz'),H=q('.hd'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let i=0,t=0,stop=calm;const go=n=>{i=(n+hs.length)%hs.length;const m=hs[i];m.loading='eager';for(const L of[hs,D,C])L.forEach((x,j)=>x.classList.toggle('on',j===i));D.forEach((x,j)=>x.toggleAttribute('aria-current',j===i));clearTimeout(t);if(!stop)t=setTimeout(()=>go(i+1),7000)},st=on=>{stop=on;H.classList.toggle('st',on);pz.setAttribute('aria-label',on?'Включить смену фото':'Остановить смену фото');q('path',pz).setAttribute('d',on?'M8 5l11 7-11 7z':'M8 5v14M16 5v14');go(i)};D.forEach((b,j)=>b.onclick=()=>{go(j);st(true)});pz.onclick=()=>st(!stop);document.addEventListener('visibilitychange',()=>{clearTimeout(t);document.hidden||go(i)});st(stop);addEventListener('load',()=>setTimeout(()=>hs.forEach(m=>m.loading='eager'),1200))}
// Отзывы: лента
const rw=q('.rw');if(rw){const P=q('.ar .pv'),N=q('.ar .nx'),st=()=>rw.children[1].offsetLeft-rw.children[0].offsetLeft,u=()=>{P.parentNode.classList.toggle('no',rw.scrollWidth<rw.clientWidth+8);P.disabled=rw.scrollLeft<8;N.disabled=rw.scrollLeft>rw.scrollWidth-rw.clientWidth-8;};P.onclick=()=>rw.scrollBy({left:-st(),behavior:'smooth'});N.onclick=()=>rw.scrollBy({left:st(),behavior:'smooth'});rw.addEventListener('scroll',u,{passive:true});addEventListener('resize',u);u()}
// Направления: наведение меняет фото
const ur=qa('.ur a');ur.forEach((a,i)=>{const f=()=>{ur.forEach((x,j)=>x.classList.toggle('on',i===j));for(const s of['.uw figure img','.uw figcaption span'])qa(s).forEach((x,j)=>x.classList.toggle('on',i===j))};a.addEventListener('mouseenter',f);a.addEventListener('focus',f)});
// Фильтр объектов, выбор хранится в адресе
const fl=q('.flt');
if(fl){const L=qa('.pg .oc'),ap=()=>{const t=fl.tip.value,r=fl.rab.value;let n=0;for(const e of L){const ok=(!t||e.dataset.k===t)&&(!r||e.dataset.w.split(' ').includes(r));e.hidden=!ok;n+=ok}q('.cnt b').textContent=n;q('.none').hidden=!!n;const p=new URLSearchParams;t&&p.set('tip',t);r&&p.set('rab',r);try{history.replaceState(null,'',p+''?'?'+p:location.pathname)}catch{}};
 const p=new URLSearchParams(location.search);for(const n of['tip','rab'])if(p.get(n))fl[n].value=p.get(n);fl.addEventListener('change',ap);q('.rs').onclick=()=>{fl.reset();ap()};ap()}
// Просмотр фото
const lb=q('.lb'),G=qa('.gb');let gi=0;const sh=i=>{gi=(i+G.length)%G.length;const m=q('img',lb);m.src=q('img',G[gi]).getAttribute('src');m.alt=G[gi].dataset.cap;q('figcaption',lb).textContent=G[gi].dataset.cap+(G.length>1?', '+(gi+1)+' из '+G.length:'')};
if(G.length){G.forEach((b,i)=>b.onclick=()=>{sh(i);lb.showModal()});q('.x',lb).onclick=()=>lb.close();const P=q('.pv',lb),N=q('.nx',lb);P.hidden=N.hidden=G.length<2;P.onclick=()=>sh(gi-1);N.onclick=()=>sh(gi+1);lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')sh(gi-1);if(e.key==='ArrowRight')sh(gi+1)});lb.addEventListener('close',()=>G[gi].focus())}
// Кнопки подставляют тему в заявку
const fm=q('.fm'),gr=()=>{const t=fm.zadacha;t.style.height='auto';t.style.height=t.scrollHeight+1+'px'};fm.zadacha.addEventListener('input',gr);
document.addEventListener('click',e=>{const a=e.target.closest('[data-msg]');if(!a)return;if(!fm.zadacha.value||fm.dataset.auto===fm.zadacha.value){fm.zadacha.value=fm.dataset.auto=a.dataset.msg;gr()}if(a.dataset.kto)fm.kto.value=a.dataset.kto});
// Как связаться: обещание под кнопкой меняется вместе с выбором
const KN={zvonok:'Перезвоним в рабочее время: по будням с 11:00 до 19:00',wa:'Напишем в WhatsApp по будням с 11:00 до 19:00',tg:'Напишем в Telegram по будням с 11:00 до 19:00',max:'Напишем в Max по будням с 11:00 до 19:00'};
fm.addEventListener('change',e=>{if(e.target.name==='svyaz')qa('.kn').forEach(x=>x.textContent=KN[e.target.value])});
// Проверка заявки. В макете данные никуда не отправляются
const er=(id,t)=>{const i=q('#'+id),s=q('#'+id+'-e');s.textContent=t||'';s.hidden=!t;t?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid');return !t};
const ck={imya:i=>i.value.trim()?'':'Напишите, как к вам обращаться',telefon:i=>{const d=i.value.replace(/\D/g,'');return !d?'Оставьте телефон: без него мы не сможем перезвонить':d.length!==11?'Проверьте номер: в нём должно быть 11 цифр':''},fajl:i=>i.files[0]&&i.files[0].size>20971520?'Файл больше 20 МБ. Выберите файл поменьше':'',sogl:i=>i.checked?'':'Отметьте согласие на обработку данных'};
const fj=q('#fajl'),fn=q('.fn'),fs=()=>{const x=fj.files[0];fn.hidden=!x;q('span',fn).textContent=x?x.name:''};fj.addEventListener('change',fs);q('button',fn).onclick=()=>{fj.value='';fs();er('fajl','');fj.focus()};
// Телефон сам принимает вид +7 (911) 706-13-31
const tf=q('#telefon');tf.addEventListener('input',e=>{if(tf.selectionStart<tf.value.length||/^delete/.test(e.inputType||''))return;let d=tf.value.replace(/\D/g,'');if(!d)return;if(d[0]==='8')d='7'+d.slice(1);else if(d[0]!=='7')d='7'+d;d=d.slice(0,11);tf.value='+7'+(d.length>1?' ('+d.slice(1,4):'')+(d.length>4?') '+d.slice(4,7):'')+(d.length>7?'-'+d.slice(7,9):'')+(d.length>9?'-'+d.slice(9):'')});
for(const k in ck)q('#'+k).addEventListener(k==='sogl'||k==='fajl'?'change':'input',e=>{if(!q('#'+k+'-e').hidden||k==='fajl')er(k,ck[k](e.target))});
fm.addEventListener('submit',e=>{e.preventDefault();const bad=Object.keys(ck).filter(k=>!er(k,ck[k](q('#'+k))));if(bad.length){q('#'+bad[0]).focus();return}fm.hidden=true;fm.reset();fs();const o=q('.ok');o.hidden=false;o.focus()});
