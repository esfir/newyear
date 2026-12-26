'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],main=$('main'),modal=$('dialog'),nav=$('nav'),world=$('#world')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pic=(i,c='')=>'<img alt="" class="'+c+'" src="a/items'+i+'.webp">'
const btn=(a,t,i='',c='',label='')=>'<button type="button" data-do="'+a+'" class="'+c+'" '+(label?'title="'+label+'" aria-label="'+label+'"':'')+'>'+(icons[i]||'')+t+'</button>'
const small=(a,i,t)=>btn(a,'',i,'square',t)
const titles=['Покорение сложных задач','Генератор идей','Жажда открытий','Большой шаг вперёд','Сила упорства']
const base={name:'',nick:'',girl:false,hero:0,coach:'',male:false,subject:'Программирование',feat:'',wish:'',year:'2027',music:true,sound:true,manual:false,old:false,intro:'',letter:'',titles}
const read=k=>{try{return JSON.parse(localStorage[k])}catch{return null}}
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{notice('Хранилище браузера недоступно')}}
const clean=o=>{
let d={...base}
for(let k in base)if(typeof base[k]==='string'&&typeof o?.[k]==='string')d[k]=o[k].slice(0,4000)
else if(typeof base[k]==='boolean')d[k]=o?.[k]??base[k] ? true:false
d.hero=Number(o?.hero===1);d.titles=titles.map((v,i)=>typeof o?.titles?.[i]==='string'&&o.titles[i].trim()?o.titles[i].slice(0,65):v)
return d}
let demo=false,d=clean(read('winterCoach')),list=(read('winterList')||[]).map(clean),keep=!!read('winterList'),edit=-1,guest=false,stage=-1,toastTimer,muted=false
const nickname=()=>d.nick.trim()||d.name.trim()
function notice(s){(modal.open?modal:document.body).append($('#toast'));$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3500)}
function persist(){if(!guest)save('winterCoach',Object.fromEntries(['coach','year','subject','male','music','sound','manual','titles'].map(k=>[k,d[k]])))}
function storeList(){save('winterList',keep?list:null)}
function greeting(){
let a=d.girl?'а':'',n=nickname(),intro=d.intro.trim()||'Я очень рад'+(d.male?'':'а')+', что '+(d.old?'мы с тобой продолжаем заниматься вместе и в этом году сделали столько интересного!':'в этом году мы с тобой познакомились и провели столько интересных занятий вместе!')
let body=d.letter.trim()||[n+', с Новым годом!',intro,`Мне было здорово наблюдать за тем, как ты узнавал${a} что-то новое, придумывал${a} свои идеи, экспериментировал${a} и справлял${d.girl?'ась':'ся'} с задачами, которые поначалу казались непростыми.`,'В новом году я желаю тебе побольше весёлых приключений, настоящих друзей, невероятных открытий и, конечно же, исполнения самых заветных желаний!','Пусть у тебя будет много поводов улыбаться, гордиться собой и говорить «Ура, у меня получилось!»','Продолжай мечтать, пробовать и удивлять этот мир своими идеями!','Я в тебя верю!'].join('\n\n')
let p=body.split(/\n+/).filter(Boolean)
if(d.wish.trim())p.splice(Math.max(1,p.length-1),0,d.wish)
return [...p,'Твой тренер, '+d.coach].map((s,i)=>'<p style="--i:'+i+'">'+esc(s)+'</p>').join('')}
function field(k,l,ph='',area=false,max=50,required=false){
let tag=area?'textarea':'input'
return '<label>'+l+'<'+tag+' data-key="'+k+'" maxlength="'+max+'" placeholder="'+esc(ph)+'" '+(required?'required ':'')+(k==='year'?'inputmode="numeric" pattern="[0-9]{4}" ':'')+(area?'>'+esc(d[k])+'</textarea>':'value="'+esc(d[k])+'">')+'</label>'}
const toggle=(k,l)=>'<label class="toggle">'+l+'<input type="checkbox" data-key="'+k+'" '+(d[k]?'checked':'')+'></label>'
function valid(v=d){if(!v.name.trim()||!v.subject.trim()||!v.coach.trim()||!/^\d{4}$/.test(v.year)){notice('Укажите имя, тренера, направление и год из четырёх цифр');return false}return true}
function editor(){document.body.append($('#toast'));
stage=-1;music.pause();nav.innerHTML='';document.body.className='editor';world.className='';modal.close()
main.innerHTML=`<header><div class="brand">${pic(12)}<div>Обновление <b>${esc(d.year)}</b></div></div><div class="actions">${btn('list','Ученики','users')}${small('audio',muted?'volume-x':'volume-2','Звук (M)')}${small('full','maximize','Во весь экран (F)')}</div></header>
<section class="desk"><form class="panel"><div class="row heading"><h2>Настройка поздравления</h2>${small('settings','sliders-horizontal','Дополнительные настройки')}</div>
<div class="pair">${field('name','Имя ребёнка','Имя',false,32,true)}${field('nick','Ласковое обращение','Необязательно',false,32)}</div>
<div class="pair"><div>Пол ребёнка<div class="sex">${btn('boy','Мальчик','mars',!d.girl?'chosen':'')}${btn('girl','Девочка','venus',d.girl?'chosen':'')}</div></div>${field('coach','Имя тренера','Имя',false,32,true)}</div>
${field('subject','Направление занятий','Например, шахматы',false,70,true)}
${field('feat','Персональное достижение','Например, создание первой игры',false,120)}
${field('wish','Личное пожелание','Напишите пару тёплых слов…',true,700)}
${btn('start','Запустить поздравление','play','gold')}
<div class="pair tools">${btn('preview','Предпросмотр','eye')}${btn('copy','Скопировать ссылку','link-2')}</div>
${btn('nextKid','Следующий ученик','user-round-plus','plain')}</form>
<div class="showcase"><div class="viewer">${small('switch','chevron-left','Сменить героя')}<div class="pedestal"><div class="ring"></div><img class="avatar" alt="Герой"></div>${small('switch','chevron-right','Сменить героя')}</div><div class="caption"><div class="ornament">Персонаж</div><h1></h1><div id="course"></div></div></div></section>`
$('form').onsubmit=e=>e.preventDefault();sync()
}
function sync(){if(stage!==-1||!$('.avatar'))return
$('.avatar').src='a/heroes'+d.hero+'.webp';$('.caption h1').textContent=d.name||'Игрок';fit($('.caption h1'));$('#course').textContent=d.subject;$('.brand b').textContent=d.year
all('.sex button').forEach((el,i)=>el.classList.toggle('chosen',!!i===d.girl))}
function popup(title,html){document.body.append($('#toast'));modal.innerHTML='<div class="row heading"><h2>'+title+'</h2>'+small('close','x','Закрыть')+'</div>'+html;modal.showModal();modal.scrollTop=0;modal.onclose=()=>document.body.append($('#toast'))}
function settings(){popup('Дополнительные настройки',`<div class="pair">${field('year','Наступающий год','2027',false,4,true)}<label>Пол тренера<select data-key="male"><option value="0">Женский</option><option value="1" ${d.male?'selected':''}>Мужской</option></select></label></div>${toggle('music','Фоновая музыка')}${toggle('sound','Звуковые эффекты')}${toggle('manual','Ручная смена сцен')}${toggle('old','Занимаемся уже несколько лет')}${field('intro','Вступление','Автоматически',true,400)}
<details><summary>Текст поздравления</summary>Пустое поле оставляет автоматический текст. Пожелание и подпись добавятся отдельно.${btn('template','Вставить текущий текст','pencil')}${field('letter','Свой текст','Автоматически',true,4000)}</details>
<details><summary>Названия достижений</summary>${titles.map((v,i)=>'<input aria-label="Награда '+(i+1)+'" data-key="title'+i+'" maxlength="65" value="'+esc(d.titles[i])+'">').join('')}</details>
${btn('preview','Предпросмотр письма','eye')}${btn('close','Готово','check','gold')}`)}
function pupils(){popup('Ученики',`${btn('add',edit>=0?'Сохранить изменения':'Добавить текущего ученика','save','gold')}${toggle('keep','Хранить список в этом браузере')}${list.map((v,i)=>'<div class="student"><div>'+esc(v.name)+'<small>'+esc(v.subject)+'</small></div>'+['play','pencil','copy','link-2','trash-2'].map((n,j)=>small('student:'+i+':'+j,n,['Запустить','Редактировать','Дублировать','Скопировать ссылку','Удалить'][j])).join('')+'</div>').join('')||'<p>Заполните форму и добавьте первого ученика.</p>'}<div class="pair">${btn('import','Импорт JSON','upload')}${btn('export','Экспорт JSON','download')}</div><input hidden type="file" accept=".json" id="file">`)
$('[data-key=keep]').checked=keep
$('#file').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data)||!data.every(x=>typeof x?.name==='string'&&valid(clean(x))))throw Error();list.push(...data.map(clean));storeList();pupils()}catch{notice('Проверьте файл JSON')}}}
function download(href,name){let a=document.createElement('a');a.href=href;a.download=name;a.click()}
// v1 stores only non-default options. Keep field order and defaults stable.
const linkKeys=['name','coach','nick','subject','feat','wish','year','intro','letter']
const flagKeys=['girl','hero','male','old','music','sound']
const utf8=new TextEncoder(),readUTF8=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
function compactText(text){
  // At character boundaries 80..BF are unused in UTF-8. Map А..я there.
  const bytes=[]
  for(const ch of text){
    const code=ch.codePointAt(0)
    if(code<128)bytes.push(code)
    else if(code>=1040&&code<=1103)bytes.push(code-912)
    else bytes.push(...utf8.encode(ch))
  }
  return bytes
}
function expandText(bytes){
  const out=[]
  for(let i=0;i<bytes.length;){
    const c=bytes[i++]
    if(c>=128&&c<192)out.push(...utf8.encode(String.fromCharCode(c+912)))
    else{
      out.push(c)
      let n=c<128?0:c<224?1:c<240?2:3
      if(i+n>bytes.length)throw Error('Incomplete character')
      while(n--)out.push(bytes[i++])
    }
  }
  return readUTF8.decode(Uint8Array.from(out))
}
function encodeLink(data){
  const flags=flagKeys.reduce((n,k,i)=>n|(Number(data[k]!==base[k])<<i),0)
  const fields=linkKeys.map(k=>data[k]===base[k]?'':data[k])
  fields.push(...data.titles.map((v,i)=>v===titles[i]?'':v))
  while(fields.length&&!fields.at(-1))fields.pop()
  const raw=[flags]
  for(const field of fields){
    const bytes=compactText(field)
    if(bytes.length<128)raw.push(bytes.length)
    else raw.push(128+(bytes.length>>8),bytes.length&255)
    raw.push(...bytes)
  }
  const bytes=Uint8Array.from(raw)
  const packed=bytes.length>45?linkCompression.deflateSync(bytes):bytes
  const zip=packed.length<bytes.length
  return (zip?'#z1':'#v1')+btoa(String.fromCharCode(...(zip?packed:bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function decodeLink(hash){
  const legacy=hash.startsWith('#data=')
  const str=hash.slice(legacy?6:3).replaceAll('-','+').replaceAll('_','/')
  if(str.length>300000)throw Error('Invalid length')
  let bytes=Uint8Array.from(atob(str),c=>c.charCodeAt(0))
  if(legacy)return JSON.parse(readUTF8.decode(bytes))
  if(hash.startsWith('#z1'))bytes=linkCompression.inflateSync(bytes,{out:new Uint8Array(196608)})
  if(!bytes.length||bytes[0]>63||bytes.length>=196608)throw Error('Invalid data')
  const data={...base,titles:[...titles]}
  flagKeys.forEach((k,i)=>{if(bytes[0]&(1<<i))data[k]=k==='hero'?1:!base[k]})
  for(let i=0,pos=1;pos<bytes.length;i++){
    let n=bytes[pos++]
    if(n>=128)n=(n-128)*256+bytes[pos++]
    if(!Number.isFinite(n)||pos+n>bytes.length||i>=linkKeys.length+titles.length)throw Error('Invalid field')
    if(!n)continue
    const value=expandText(bytes.subarray(pos,pos+n))
    if(i<linkKeys.length)data[linkKeys[i]]=value
    else data.titles[i-linkKeys.length]=value
    pos+=n
  }
  return data
}
async function share(v){
if(!valid(v))return
let data={...v,manual:false,name:v.name.trim().split(/\s/)[0],coach:v.coach.trim().split(/\s/)[0],nick:v.nick.trim().split(/\s/)[0]}
let link=location.href.split('#')[0]+encodeLink(data)
try{await navigator.clipboard.writeText(link);notice(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)?'Ссылка скопирована. Для отправки откройте опубликованный сайт.':'Ссылка скопирована. Данные в ней не зашифрованы.')}catch{prompt('Скопируйте ссылку. Данные не зашифрованы.',link)}}
document.oninput=e=>{let el=e.target,k=el.dataset.key;if(!k)return
if(k==='nick')demo=false;if(k==='name'&&demo){demo=false;d.nick='';$('[data-key=nick]').value=''}
if(k==='keep'){keep=el.checked;storeList();return}
if(k.startsWith('title'))d.titles[k[5]]=el.value.trim()||titles[k[5]]
else d[k]=el.type==='checkbox'?el.checked:k==='male'?!!+el.value:el.value
persist();sync()}
document.onclick=e=>{let el=e.target.closest('button');if(!el)return
let [a,i,j]=el.dataset.do.split(':');tone('tap')
switch(a){
case 'boy':case 'girl':d.girl=a==='girl';d.hero=+d.girl;sync();break
case 'switch':d.hero=1-d.hero;sync();break
case 'nextKid':demo=false;Object.assign(d,{name:'',nick:'',feat:'',wish:'',intro:'',letter:'',old:false});edit=-1;editor();$('input').focus();break
case 'copy':share(d);break
case 'settings':settings();break
case 'preview':popup('Предпросмотр письма','<article>'+greeting()+'</article>'+btn('start','Запустить поздравление','play','gold'));break
case 'template':{let div=document.createElement('div');div.innerHTML=greeting();let p=[...div.children].slice(0,-1).map(x=>x.textContent);if(d.wish.trim())p.splice(-2,1);d.letter=p.join('\n\n');$('[data-key=letter]').value=d.letter;break}
case 'close':document.body.append($('#toast'));modal.close();break
case 'list':pupils();break
case 'add':if(valid()){if(edit<0)edit=list.length;list[edit]=clean(d);storeList();pupils();notice('Сохранено')}break
case 'student':{demo=false;let v=list[i];if(j==3)return share(v)
if(j==2){list.splice(+i+1,0,clean(v));edit=+i+1;d=clean(v);storeList();editor();notice('Копия создана. Измените данные и сохраните в списке.');break}
if(j==4){if(confirm('Удалить ученика из списка?')){list.splice(i,1);edit=-1;storeList();pupils()}break}
d=clean(v);edit=+i;editor();if(j==0)start();break}
case 'import':$('#file').click();break
case 'export':download('data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(list,null,2)),'students.json');break
default:control(a)}}
