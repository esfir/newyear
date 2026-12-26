const assets={},music=new Audio('a/theme.mp3')
music.loop=true;music.preload='auto';music.volume=0
for(let n of ['sky','town','heroes0','heroes1','chest0','chest1',...Array.from({length:16},(_,i)=>'items'+i)]){
let im=assets[n]=new Image();im.src='a/'+n+'.webp'}
let ctx,elapsed=0,paused=false,hidden=false,clicks=0,opened=0,step=-1,ready=false,timeout,fire=0,flashed=false
const messages=['Подключаем новогоднее настроение…','Загружаем волшебство…','Генерируем снежинки…','Устанавливаем праздничное настроение…','Подготавливаем новые приключения…','Увеличиваем количество счастливых моментов…','Ищем особенного игрока…','Игрок найден!']
const reasons=['За смелость браться за новое!','За фантазию и необычные решения!','За любознательность и желание узнавать больше!','За старания и новые знания!','За умение продолжать, даже когда сложно!']
const stats=[[6,'Удача',100],[1,'Креативность',500],[7,'Уверенность в себе',1000],[8,'Здоровье',2000],[9,'Увлекательные приключения',5000],[10,'Исполнение желаний',9999],[11,'Счастье',Infinity]]
const count=()=>d.feat.trim()?6:5
function tone(type,num=0){
if(muted||!d.sound||paused)return
try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
let seq={tap:[740],load:[410,820],found:[680,1020,1360],portal:[250,500,750,1000,1500],reward:[580,870,1160],legend:[440,660,880,1320,1760,2200],fall:[94,60],lock:[1400,950],open:[310,620,930,1240,1550],stat:[780,1050],boom:[100,56]}[type]
seq.forEach((f,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.084,len=type==='tap'?.09:.62
o.type=f<150?'triangle':'sine';o.frequency.value=f*(1+num*.05);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(f<150?.26:.066,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+len)})
}catch{}}
function start(){if(!valid())return;$('#toast').textContent='';document.body.append($('#toast'));modal.close();music.currentTime=0;music.volume=0;if(d.music)music.play().catch(()=>{});hidden=false;go(0)}
const actor=()=>`<div class="actor hero${d.hero}"><div class="ring"></div><div class="body"><img src="a/heroes${d.hero}.webp" alt="Герой"><img class="hand" src="a/heroes${d.hero}.webp" alt=""><i></i><i></i></div></div>`
const title=()=>`<div class="display">Новогоднее обновление</div><div class="year">${esc(d.year)}</div>`
const next=(s='Продолжить')=>btn('advance',s,'arrow-right','gold')
const medal=i=>'<span class="medal">'+pic(i)+'</span>'
function go(n){
particles.length=0;stage=Math.min(6,Math.max(0,n));paused=ready=flashed=false;step=-1;elapsed=clicks=fire=opened=0
document.body.className='playing s'+stage
world.className=stage===0?'fly':stage===6?'pan':stage===5?'tree':''
main.className='game';let name=esc(nickname())
main.innerHTML=[
`<section class="center intro">${title()}<div class="bar"><div></div></div><div class="status"></div></section>`,
`<section class="profile"><div class="ornament">Особенный игрок</div><h1>${esc(d.name)}</h1>${esc(d.subject)}</section>${actor()}<section class="foot"></section>`,
`${actor()}<section class="prize"><div class="ornament">Достижения года</div><div id="reward"></div><div id="collection"></div></section><section class="foot"></section>`,
`<h1 class="giftTitle">${name}, этот подарок для тебя!</h1>${actor()}<button class="chest" data-do="advance" aria-label="Открыть сундук"><img src="a/chest0.webp" alt=""></button><section class="foot"><div>Нажми на сундук 3 раза, чтобы открыть его!</div><div id="dots"><i></i><i></i><i></i></div></section>`,
`<section class="center stats"><div class="ornament">Новые характеристики · ${esc(d.year)}</div><div id="reward"></div><div id="collection"></div><img class="treasure" src="a/chest1.webp" alt=""></section><section class="foot"></section>`,
`${actor()}<section class="letter"><article>${greeting()}</article><div class="row">${btn('reveal','Показать весь текст','eye','plain')}${next('А теперь…')}</div></section>`,
`<section class="final"><div class="display">С Новым ${esc(d.year)} годом,</div><h1>${name}!</h1>Впереди тебя ждёт ещё столько всего интересного!</section>${actor()}<div class="orbit">${Array.from({length:count()},(_,i)=>medal(i)).join('')}</div><section class="foot">${btn('card','Скачать открытку на память','download','gold')}${btn('restart','Посмотреть ещё раз','rotate-ccw')}</section>`
][stage]
if(stage===0)tone('load')
if(stage===1)tone('portal')
if(stage===6){tone('legend');all('.orbit span').forEach((el,i)=>{let side=i%2?1:-1;el.style.left=50+side*(29+9*Math.sin(i/2))+'%';el.style.top=12+Math.floor(i/2)*32+'%';el.style.animationDelay=i*.18+'s'})}
all('.game h1').forEach(fit);controls();tick()
}
function controls(){
nav.innerHTML=small('back','chevron-left','Назад (←)')+'<span>'+(stage+1)+' / 7</span>'+small('skip','chevron-right','Далее (→)')+small('pause',paused?'play':'pause','Пауза (P)')+small('audio',muted?'volume-x':'volume-2','Звук (M)')+small('full','maximize','Во весь экран (F)')+small('restart','rotate-ccw','Заново (R)')+(!guest?small('edit','x','В редактор (Shift + E)'):'')
}
function showNav(){clearTimeout(timeout);nav.classList.toggle('visible',stage>=0&&!hidden);timeout=setTimeout(()=>{if(!paused)nav.classList.remove('visible')},3000)}
document.addEventListener('pointermove',showNav);document.addEventListener('pointerdown',showNav)
function control(a){
if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('Полноэкранный режим недоступен'));else notice('Используйте полноэкранный режим браузера');return}
if(a==='audio'){muted=!muted;music.muted=muted;if(stage<0){if($('.actions'))$('.actions button:nth-child(2)').innerHTML=icons[muted?'volume-x':'volume-2']}else controls();return}
if(a==='start'||a==='restart')return start()
if(stage<0)return
if(a==='edit'&&!guest){paused=false;main.className='';nav.className='';return editor()}
if(a==='pause'){paused=!paused;document.body.classList.toggle('paused',paused);if(paused)music.pause();else if(d.music)music.play().catch(()=>{});controls();showNav();return}
if(paused)return
if(a==='back'||a==='skip')return go(stage+(a==='back'?-1:1))
if(a==='reveal'){$('article').classList.add('reveal');$('[data-do=reveal]').disabled=true;return}
if(a==='card')return postcard()
if(a!=='advance'||stage===6)return
if(stage===3&&clicks<3){hit();return}
if((stage===2||stage===4)&&!ready){elapsed=(step+1)*interval();tick();return}
go(stage+1)}
document.onkeydown=e=>{
if(modal.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
let a={Space:'advance',ArrowLeft:'back',ArrowRight:'skip',KeyP:'pause',KeyM:'audio',KeyR:'restart',KeyF:'full',KeyE:e.shiftKey?'edit':'',KeyH:'hide'}[e.code]
if(stage===-2&&a==='advance')a='start'
if(!a||stage<0&&!['audio','full','start'].includes(a))return
e.preventDefault();if(a==='hide')hidden=!hidden;else control(a);showNav()}
function hit(){
let box=$('.chest');clicks++;all('#dots i')[clicks-1].className='lit'
box.className='chest hit'+clicks;tone(['','load','lock','open'][clicks]);burst(.61,.55,clicks*32)
if(clicks===3){opened=elapsed;box.querySelector('img').src='a/chest1.webp';flash()
for(let i=0;i<10;i++){let g=new Image();g.src=assets['items'+(i%2?12:15)].src;g.className='flying';main.append(g);g.animate([{transform:'translate(0,0) scale(.3)'},{transform:'translate('+((i-5)*9)+'vw,-35vh) rotate(150deg)'},{transform:'translate('+((i-5)*12)+'vw,55vh) rotate(300deg)'}],{duration:1500+i*70,fill:'forwards'})}
$('.foot').innerHTML=d.manual?next():''}}
function flash(){main.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],600);world.animate([{opacity:.2},{opacity:1}],650)}
const interval=()=>stage===4?2350:22500/count()
function tick(){
let t=elapsed
if(stage===0){
let p=Math.min(100,Math.floor(t/135)),s=p===100?7:Math.floor(p/15)
$('.bar div').style.width=p+'%';$('.status').textContent=messages[s]+'   '+p+'%'
if(p===100&&!ready){ready=true;tone('found');flash();burst(.5,.53,130);if(d.manual)$('.intro').insertAdjacentHTML('beforeend',next())}
if(!d.manual&&t>=14900)go(1)}
else if(stage===1&&!ready&&t>9400){ready=true;tone('found');$('.foot').innerHTML='<div>Обнаружены достижения за прошедший год!</div>'+next('Посмотреть достижения')}
else if(stage===2||stage===4){
let isStat=stage===4,total=isStat?7:count(),idx=Math.min(total,Math.floor(t/interval()))
if(step!==idx){
step=idx;let special=isStat?idx===6:idx===5
let reward=$('#reward'),group=$('#collection')
if(idx===total){ready=true;tone('legend');burst(.5,.42,110)
reward.innerHTML=isStat?'<h1>Обновление успешно установлено!</h1>Новые возможности разблокированы!':'<h1>Отличная работа, '+esc(nickname())+'!</h1>'
fit(reward.querySelector('h1'));if($('.actor'))$('.actor').classList.add('jump')
if(d.manual)$('.foot').innerHTML=next()
}else{
tone(special?'legend':isStat?'stat':'reward',idx);burst(isStat?.5:.68,.4,special?160:60)
if($('.actor'))$('.actor').animate([{translate:'0 0'},{translate:'0 -3vh'},{translate:'0 0'}],550)
reward.className=special?'special':''
reward.innerHTML=isStat?pic(stats[idx][0],'item')+'<h2>'+stats[idx][1]+'</h2><div class="number"></div>':medal(idx)+'<h2>'+esc(special?'Легендарное достижение':d.titles[idx])+'</h2><div>'+esc(special?d.feat:reasons[idx])+'</div>'
group.innerHTML=Array.from({length:idx+1},(_,i)=>pic(isStat?stats[i][0]:i)).join('')}}
if(isStat&&!ready){let k=Math.min(1,(t%interval())/1150);$('.number').textContent='+'+(idx===6?'∞':Math.floor(stats[idx][2]*(1-(1-k)**3)))}
if(ready&&!d.manual&&t>total*interval()+(isStat?3400:2500))go(stage+1)}
else if(stage===3){
if(!flashed&&t>820){flashed=true;tone('fall');burst(.61,.73,100,true);world.animate([{translate:'0 -6px'},{translate:'0 6px'},{translate:'0 0'}],220)}
if(clicks===3&&!d.manual&&t-opened>2500)go(4)}
else if(stage===6&&t>fire){fire=t+820+Math.random()*800;burst(Math.random()*.86+.07,.08+Math.random()*.34,100,false,true);tone('boom')}}
const flakes=Array.from({length:190},()=>[Math.random(),Math.random(),Math.random()*2.2+.65]),particles=[]
let last=performance.now(),slow=0,w,h,clock=0
const snow=$('#snow').getContext('2d'),fx=$('#fx').getContext('2d')
function fit(el){
el.style.fontSize=''
let limit=el.matches('.giftTitle')?2:1,sz=parseFloat(getComputedStyle(el).fontSize)
while(el.scrollHeight>sz*1.35*limit&&sz>14){sz-=1;el.style.fontSize=sz+'px'}
}
function resize(){all('h1').forEach(fit);w=snow.canvas.width=fx.canvas.width=innerWidth;h=snow.canvas.height=fx.canvas.height=innerHeight}
resize();addEventListener('resize',resize)
function burst(x,y,n,ice=false,rocket=false){
let col=['#ff628e','#74f5ff','#fff3ae','#af91ff'][Math.floor(Math.random()*4)]
for(let i=0;i<n;i++){
let a=Math.random()*6.28,v=(Math.random()+.2)*h*.24
particles.push({x:x*w,y:y*h,vx:v*Math.cos(a),vy:v*Math.sin(a)-(rocket?0:h*.12),life:1,color:ice?'#fff':rocket?col:i%3?'#ffd166':'#fffad4',size:ice?Math.random()*11:Math.random()*4+1,rocket})}}
function frame(now){
requestAnimationFrame(frame);let dt=Math.min(.09,(now-last)/1000);last=now;if(paused)return
if(dt>.033)slow=Math.min(100,slow+1);else slow=Math.max(0,slow-.1)
clock+=dt
if(stage>=0){elapsed+=dt*1000;tick();let target=stage===5?.15:stage===0&&elapsed>11500?.16:stage===6?.69:.44;music.volume+=(target-music.volume)*dt*2}
snow.clearRect(0,0,w,h);fx.clearRect(0,0,w,h)
for(let i=0;i<(slow>35||w<700?68:190);i++){
let f=flakes[i];f[1]=(f[1]+dt*f[2]*(stage===5?.016:.034))%1
snow.beginPath();snow.fillStyle='rgba(245,253,255,'+(.34+f[2]*.18)+')';snow.arc(f[0]*w+Math.sin(i+clock)*14,f[1]*h,f[2],0,6.29);snow.fill()
if(i<38&&w/h>1.45){snow.fillStyle='rgba(255,215,100,'+(.5+.5*Math.sin(i+clock*3))+')';snow.fillRect(w*(.83+Math.sin(i*37)*.13*i/38),h*(.15+.52*i/38),4,4)}}
for(let i=particles.length-1;i>=0;i--){
let p=particles[i];p.life-=dt*(p.rocket?.69:.9);if(p.life<0){particles.splice(i,1);continue}
fx.globalAlpha=p.life;fx.fillStyle=fx.strokeStyle=p.color;fx.beginPath();fx.moveTo(p.x,p.y);p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*h*(p.rocket?.13:.5);fx.lineTo(p.x,p.y);fx.lineWidth=p.size;fx.stroke();fx.beginPath();fx.arc(p.x,p.y,p.size*.63,0,6.29);fx.fill()}
fx.globalAlpha=1
if([1,2,4,6].includes(stage)&&slow<35){
let cx=stage===2?w*(w<h?.5:.68):w*.5,cy=h*(stage===2&&w<h?.28:stage===4?.27:stage===2?.41:.6)
for(let i=0;i<8;i++){
let a=i*Math.PI/4+clock*.45,r=Math.min(w*.32,h*(stage===2||stage===4?.21:.28))
star3D(cx+r*Math.cos(a),cy+r*.68*Math.sin(a),(.7+Math.sin(clock*2+i)*.3)*Math.min(w,h)*.019,clock*2+i)
}}
}
function star3D(x,y,r,angle){
let cs=Math.cos(angle),sn=Math.sin(angle)
function point(u,v,z){let depth=z*cs-u*sn,k=r*5/(5-depth);return [x+k*(u*cs+z*sn),y+v*k,depth]}
let rim=Array.from({length:10},(_,i)=>{let a=i*Math.PI/5,l=i%2?.46:1;return point(Math.sin(a)*l,-Math.cos(a)*l,0)})
let faces=[]
for(let sign of [1,-1])for(let i=0;i<10;i++){
let a=point(0,0,.32*sign),b=rim[i],c=rim[(i+1)%10]
faces.push({a,b,c,z:a[2]+b[2]+c[2],light:52+28*Math.cos(angle+i*1.67)})}
for(let {a,b,c,light} of faces.sort((u,v)=>u.z-v.z)){
fx.beginPath();fx.moveTo(a[0],a[1]);fx.lineTo(b[0],b[1]);fx.lineTo(c[0],c[1]);fx.closePath()
fx.fillStyle='hsl(44 100% '+light+'%)';fx.fill()}
}
async function postcard(){
await Promise.all([document.fonts.ready,...Object.values(assets).map(i=>i.decode())])
let c=document.createElement('canvas'),g=c.getContext('2d');c.width=1920;c.height=1080
g.drawImage(assets.town,0,0,1920,1080)
let grad=g.createLinearGradient(0,0,1800,0);grad.addColorStop(0,'#041636f5');grad.addColorStop(.55,'#08214ecf');grad.addColorStop(1,'#122f5811');g.fillStyle=grad;g.fillRect(0,0,1920,1080)
for(let i=0;i<300;i++){g.fillStyle='#fffb';g.beginPath();g.arc(Math.random()*1920,Math.random()*1080,Math.random()*3,0,7);g.fill()}
g.shadowColor='#081843';g.shadowBlur=22;g.drawImage(assets['heroes'+d.hero],1210,133,440,880)
g.textAlign='center'
function line(s,y,size,color='#fff',font='russo-one'){do{g.font=size--+'px '+font}while(g.measureText(s).width>1040);g.fillStyle=color;g.fillText(s,615,y)}
line('С НОВЫМ '+d.year+' ГОДОМ,',225,76);line(nickname().toUpperCase()+'!',367,122,'#ffdb6a')
line('Пусть каждый день приносит радость,',475,46,'white','nunito');line('новые открытия и смелые идеи!',535,46,'white','nunito')
for(let i=0;i<count();i++)g.drawImage(assets['items'+i],615+(i-(count()-1)/2)*160-65,610,130,130)
if(d.feat)for(let [i,s] of (d.feat.match(/.{1,46}(?:\s|$)|.{1,46}/gu)||[]).entries())line(s,807+i*42,37,'#ffdb6a','nunito')
line('Твой тренер, '+d.coach,977,42,'white','nunito')
try{download(c.toDataURL(),'Открытка-'+d.year+'.png')}catch{notice('Для скачивания откройте сайт через HTTP')}}
function init(){
if(location.hash.startsWith('#data=')){try{
let str=location.hash.slice(6).replaceAll('-','+').replaceAll('_','/')
let o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(str),x=>x.charCodeAt(0))))
if(!o.name||!valid(clean(o)))throw Error()
guest=true;stage=-2;d=clean(o);d.manual=false;world.className='pan';main.className='game';main.innerHTML='<section class="center intro">'+title()+btn('start','Начать приключение','play','gold')+'</section>';return
}catch{notice('Не удалось прочитать ссылку. Проверьте её целиком.')}}
editor()}
init();requestAnimationFrame(frame)
window.addEventListener('hashchange',()=>location.reload())
