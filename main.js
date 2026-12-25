const $=s=>document.querySelector(s), modal=$('dialog'), q=$('#query')
const paths={heart:'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',book:'M5 21V3H19V21L12 16Z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15L21 21',add:'M12 4V20M4 12H20',left:'M15 5L8 12 15 19',right:'M9 5L16 12 9 19',down:'M6 9L12 15 18 9',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',list:'M4 5H20M4 12H20M4 19H20',play:'M6 3L21 12 6 21Z',star:'M10 4Q11 13 19 14Q11 15 10 23Q9 15 1 14Q9 13 10 4ZM19 1V8M16 4H22'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
$('#search').insertAdjacentHTML('afterbegin',icon('search'))
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='',id='',label='')=>'<button type="button" class="'+c+'" data-a="'+a+'" data-id="'+esc(id)+'" title="'+label+'">'+t+'</button>'
let data=[],slide=0,more=false,list=false,sortMode='name'
try{if(localStorage.getItem('sortMode')==='rating')sortMode='rating'}catch{}
const byName=(a,b)=>String(a.title??'').localeCompare(String(b.title??''),'zh-CN',{numeric:true,sensitivity:'base'})
const find=id=>data.find(x=>String(x.id)===String(id))
const tags=x=>'<div class="tags">'+x.tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'
const selectedTags=new Set()
function render(){
 let items=data
 const matchesSearch=x=>[x.title,...x.altTitles,...x.tags].join(' ').toLowerCase().includes(q.value.trim().toLowerCase())
 const score=x=>x.rating!=null&&x.rating!==''?Number(x.rating):-1
 const featured=data.filter(x=>x.coverPath).sort((a,b)=>(!!b.liked-!!a.liked)||(score(b)-score(a))).slice(0,5)
 updateHero(q.value?[]:featured)
 let all=items.flatMap(x=>x.tags),unique=[...new Set(all)].sort((a,b)=>all.filter(t=>t===b).length-all.filter(t=>t===a).length)
 for(const tag of selectedTags)if(!unique.includes(tag))selectedTags.delete(tag)
 const active=[...selectedTags]
 const visible=unique.filter((t,i)=>more||i<8||selectedTags.has(t))
 const filters=$('#filters')
 filters.innerHTML='<div class="filter-tags">'+['',...visible].map(t=>{
  const chosen=t?selectedTags.has(t):!active.length
  return btn('tag',esc(t||'全部'),chosen?'on':'',t,t?'可多选，作品需包含所有已选标签':'清空标签筛选')
 }).join('')+'</div>'+(unique.length>8?btn('more',(more?'收起':'更多')+icon('down')):'')
 for(const button of filters.querySelectorAll('[data-a="tag"]')){
  button.setAttribute('aria-pressed',button.classList.contains('on'))
 }
 filters.querySelector('[data-a="more"]')?.setAttribute('aria-expanded',more)
 items=items.filter(x=>matchesSearch(x)&&active.every(t=>x.tags.includes(t))).sort((a,b)=>sortMode==='rating'?(score(b)-score(a))||byName(a,b):byName(a,b))
 $('h2').innerHTML='我的收藏 <small>'+items.length+'</small>'
 $('#sorts').innerHTML=btn('sort','按名称',sortMode==='name'?'on':'','name','按名称排序')+btn('sort','按评分',sortMode==='rating'?'on':'','rating','按评分排序')
 for(const button of $('#sorts').querySelectorAll('[data-a="sort"]'))button.setAttribute('aria-pressed',button.classList.contains('on'))
 $('#views').innerHTML=btn('view',icon('grid'),list?'':'on',0,'网格')+btn('view',icon('list'),list?'on':'',1,'列表')
 const key=JSON.stringify([list,sortMode,items.map(i=>i.id)])
 const changed=key!==$('#grid').dataset.key
 $('#grid').dataset.key=key
 $('#grid').className=list?'list':''
 $('#grid').innerHTML=items.map(x=>'<article tabindex="0" data-a="detail" data-id="'+x.id+'">'+cover(x,'card')+'<div class="body"><h3 title="'+esc(x.title)+'">'+esc(x.title)+'</h3><div class="row">'+x.tags.slice(0,3).map(t=>'<span>'+esc(t)+'</span>').join(' · ')+'</div></div></article>').join('')||'<div class="empty">'+(active.length?'没有匹配的作品，请减少筛选标签或调整搜索词':q.value?'没有找到匹配的作品':'暂无作品')+'</div>'
 if(changed && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  Array.from($('#grid').children).slice(0,12).forEach((card,i)=>{
   card.animate([{opacity:0,transform:'translateY(15px) scale(.97)'},{opacity:1,transform:'none'}],
    {duration:380,delay:i*24,fill:'backwards',easing:'cubic-bezier(.18,.78,.3,1)'})
  })
 }
}
const scoreBadge=(x,cls='')=>x.rating!=null&&x.rating!==''?'<span class="score '+cls+'" title="Bangumi 评分">'+icon('star')+(cls.includes('left')?'Bangumi ':'')+Number(x.rating).toFixed(1)+'</span>':''
function cover(x,mode){return '<div class="cover">'+(x.coverPath?'<img src="'+x.coverPath+'">':icon('book'))+(mode==='card'?scoreBadge(x):mode==='detail'?scoreBadge(x,'left'):'')+'</div>'}
function show(html,closable=true){
 modal.innerHTML=(closable?btn('close','×','close','','关闭'):'')+'<div class="scroll">'+html+'</div>'
 if(!modal.open)modal.showModal()
 stopAuto()
 modal.querySelector('.scroll').scrollTop=0
 const focusEl=modal.querySelector('.close')||modal.querySelector('button,a')
 if(focusEl)focusEl.focus({preventScroll:true})
}
let outside=false
function onBackdrop(e){
 const r=modal.getBoundingClientRect()
 return e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
modal.addEventListener('pointerdown',e=>{outside=onBackdrop(e)})
modal.addEventListener('click',e=>{
 if(outside && onBackdrop(e))modal.close()
 outside=false
})
function detail(x){
 const links=x.links.map(l=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(l.url)+'">'+esc(l.name)+' ↗</a>').join(' ')
 show(cover(x,'detail')+'<div class="pad"><h2>'+esc(x.title)+'</h2><p>'+esc(x.altTitles.join(' / '))+'</p>'+tags(x)+'<p>'+esc(x.description)+'</p>'+links+'</div>')
}
document.onclick=async e=>{
 let b=e.target.closest('[data-a]');if(!b)return
 let {a,id}=b.dataset,x=find(id)
 switch(a){
 case 'tag':
  if(!id)selectedTags.clear()
  else if(!selectedTags.delete(id))selectedTags.add(id)
  break
 case 'sort':
  sortMode=id==='rating'?'rating':'name'
  try{localStorage.setItem('sortMode',sortMode)}catch{}
  break
 case 'view':list=!!+id;break
 case 'slide':return changeSlide(+id,b.closest('.arrows')?(b===b.parentNode.firstChild?-1:1):Math.sign(+id-slide))
 case 'more':more=!more;break
 case 'close':return modal.close()
 case 'detail':return detail(x)

 }
 render()
}
document.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('article'))e.target.click()}
q.oninput=render
fetch('./library.json').then(r=>r.json()).then(rows=>{data=rows;render()}).catch(()=>alert('收藏数据加载失败'))

document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const control=e.target.closest('#search,#sorts,#views,.glass,.arrows button,.heart,.close')
 if(control)control.style.setProperty('--light',(e.clientX-control.getBoundingClientRect().left)+'px')
})

const hero=$('#hero')
let slides=[],drag=null,motion=null,neighbor=null,anims=[],autoTimer=null,heroHover=false
const AUTO_MS=5000
function pane(x){
 const el=document.createElement('div')
 el.className='pane'
 el.innerHTML='<img src="'+x.coverPath+'"><div><small>'+icon('star')+'收藏精选</small><h1>'+esc(x.title)+'</h1><p>'+esc(x.altTitles[0])+'</p>'+tags({...x,tags:x.tags.slice(0,4)})+'</div>'
 return el
}
function stopAuto(){clearTimeout(autoTimer);autoTimer=null}
function scheduleAuto(){
 stopAuto()
 if(slides.length<2||heroHover||drag||motion||document.hidden||modal.open)return
 autoTimer=setTimeout(()=>{
  if(slides.length<2||heroHover||drag||motion||document.hidden||modal.open)return
  changeSlide((slide+1)%slides.length,1)
 },AUTO_MS)
}
function cancelAnims(){
 anims.forEach(a=>a.cancel())
 anims=[]
 motion=null
}
function resetPaneStyles(el){
 el.style.opacity=''
 el.style.transform=''
 const img=el.querySelector('img')
 if(img){img.style.transform='';img.style.filter=''}
 const copy=el.querySelector('img+div')
 if(copy){
  copy.style.opacity=''
  copy.style.transform=''
  copy.querySelectorAll(':scope>*').forEach(node=>{node.style.opacity='';node.style.transform=''})
 }
}
function updateHero(next){
 const key=JSON.stringify(next)
 if(key===hero.dataset.key)return
 hero.dataset.key=key
 stopAuto()
 cancelAnims()
 drag=neighbor=null
 slides=next
 slide%=slides.length||1
 hero.replaceChildren()
 if(!slides.length)return
 hero.append(pane(slides[slide]))
 if(slides.length<2)return
 hero.insertAdjacentHTML('beforeend','<div class="arrows">'+btn('slide',icon('left'),'',(slide+slides.length-1)%slides.length,'上一部')+btn('slide',icon('right'),'',(slide+1)%slides.length,'下一部')+'</div><div class="dots">'+slides.map((s,i)=>btn('slide','',i===slide?'on':'',i,'第 '+(i+1)+' 部')).join('')+'</div>')
 scheduleAuto()
}
function position(offset,dir,target){
 if(!neighbor || neighbor.index!==target || neighbor.dir!==dir){
  neighbor?.el.remove()
  const el=pane(slides[target])
  el.inert=true
  hero.firstChild.after(el)
  neighbor={el,index:target,dir}
 }
 const progress=Math.min(1,Math.abs(offset)/Math.max(1,hero.clientWidth))
 const current=hero.firstChild
 const curImg=current.querySelector('img')
 const curCopy=current.querySelector('img+div')
 const nextImg=neighbor.el.querySelector('img')
 const nextCopy=neighbor.el.querySelector('img+div')
 current.style.opacity='1'
 curImg.style.transform='translateX('+(-dir*progress*2.5)+'%) scale('+(1+progress*.08)+')'
 curImg.style.filter='blur('+(progress*8)+'px)'
 curCopy.style.opacity=String(Math.max(0,1-progress*1.65))
 curCopy.style.transform='translateY('+(-progress*14)+'px) translateX('+(offset*.08)+'px)'
 neighbor.el.style.opacity=String(progress)
 nextImg.style.transform='translateX('+(dir*(1-progress)*2.5)+'%) scale('+(1+(1-progress)*.08)+')'
 nextImg.style.filter='blur('+((1-progress)*8)+'px)'
 nextCopy.style.opacity=String(Math.max(0,(progress-.3)/.7))
 nextCopy.style.transform='translateY('+((1-progress)*18)+'px)'
}
function changeSlide(target,dir,offset=0){
 if(motion||drag||target===slide)return
 stopAuto()
 position(offset,dir,target??neighbor.index)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const duration=reduced?0:720
 const easing='cubic-bezier(.22,.76,.24,1)'
 const current=hero.firstChild
 const next=neighbor.el
 const commit=target!==null
 const curImg=current.querySelector('img')
 const curCopy=current.querySelector('img+div')
 const nextImg=next.querySelector('img')
 const nextCopy=next.querySelector('img+div')
 const play=(el,frames,opts)=>{const a=el.animate(frames,{duration,easing,fill:'forwards',...opts});anims.push(a);return a}
 motion=play(next,[{opacity:next.style.opacity||0},{opacity:commit?1:0}])
 if(commit){
  play(curImg,[{transform:curImg.style.transform,filter:curImg.style.filter},{transform:'translateX('+(-dir*2.5)+'%) scale(1.08)',filter:'blur(8px)'}])
  play(nextImg,[{transform:nextImg.style.transform,filter:nextImg.style.filter},{transform:'translateX(0%) scale(1)',filter:'blur(0px)'}])
  play(curCopy,[{opacity:curCopy.style.opacity||1,transform:curCopy.style.transform||'none'},{opacity:0,transform:'translateY(-12px)'}],{duration:reduced?0:280,easing:'cubic-bezier(.4,0,1,1)'})
  nextCopy.style.opacity='1'
  nextCopy.style.transform='none'
  const items=[...nextCopy.querySelectorAll(':scope>*')]
  items.forEach((node,i)=>{
   play(node,[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0px)'}],{duration:reduced?0:480,delay:reduced?0:90+i*55,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'})
  })
 }else{
  play(curImg,[{transform:curImg.style.transform,filter:curImg.style.filter},{transform:'translateX(0%) scale(1)',filter:'blur(0px)'}])
  play(nextImg,[{transform:nextImg.style.transform,filter:nextImg.style.filter},{transform:'translateX('+(dir*2.5)+'%) scale(1.08)',filter:'blur(8px)'}])
  play(curCopy,[{opacity:curCopy.style.opacity||0,transform:curCopy.style.transform||'none'},{opacity:1,transform:'none'}],{duration:reduced?0:360})
  play(nextCopy,[{opacity:nextCopy.style.opacity||0,transform:nextCopy.style.transform||'none'},{opacity:0,transform:'translateY(18px)'}],{duration:reduced?0:240})
 }
 motion.onfinish=()=>{
  const keep=commit?next:current
  const drop=commit?current:next
  if(commit)slide=target
  cancelAnims()
  drop.remove()
  keep.inert=false
  resetPaneStyles(keep)
  neighbor=null
  hero.querySelectorAll('.dots button').forEach((b,i)=>b.classList.toggle('on',i===slide))
  const arrows=hero.querySelectorAll('.arrows button')
  arrows[0].dataset.id=(slide+slides.length-1)%slides.length
  arrows[1].dataset.id=(slide+1)%slides.length
  scheduleAuto()
 }
}
hero.onpointerdown=e=>{
 if(!e.isPrimary||e.button||motion||!slides.length||e.target.closest('button'))return
 stopAuto()
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
}
hero.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||slides.length<2)return
 const dx=e.clientX-drag.x
 if(!drag.dir){
  if(Math.abs(dx)<6)return
  if(Math.abs(dx)<Math.abs(e.clientY-drag.y)){drag=null;scheduleAuto();return}
  hero.setPointerCapture(e.pointerId)
 }
 drag.dir=dx>0?-1:1
 drag.offset=Math.sign(dx)*Math.min(Math.abs(dx),hero.clientWidth)
 drag.target=(slide+slides.length+drag.dir)%slides.length
 position(drag.offset,drag.dir,drag.target)
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 const d=drag
 drag=null
 if(!d.dir){
  if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6&&slides[slide]){detail(slides[slide]);return}
  scheduleAuto()
  return
 }
 const distance=Math.abs(d.offset)
 const commit=e.type==='pointerup'&&(distance>Math.min(140,hero.clientWidth*.22)||(distance>32&&distance/(e.timeStamp-d.time)>.48))
 changeSlide(commit?d.target:null,d.dir,d.offset)
}
hero.onpointerenter=e=>{if(e.pointerType==='mouse'){heroHover=true;stopAuto()}}
hero.onpointerup=hero.onpointercancel=hero.onlostpointercapture=release
hero.onpointerleave=e=>{
 if(e.pointerType==='mouse'){
  heroHover=false
  if(!drag?.dir)drag=null
  scheduleAuto()
 }
}
document.addEventListener('visibilitychange',scheduleAuto)
modal.addEventListener('close',scheduleAuto)