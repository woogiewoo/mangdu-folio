const get=s=>document.querySelector(s)
function back(e){
 e?.preventDefault()
 if(parent===window) location.href='../../index.html'
 else parent.postMessage('exit-preview','*')
}
document.querySelectorAll('a.return').forEach(a=>a.onclick=back)
get('header button').onclick=back
const from=new URLSearchParams(location.search).get('from')
const next=get('footer button')
if(get('.photo') && parent===window){
 next.textContent='Graphic 목록으로 ↑'
 next.onclick=()=>location.href='../../index.html#grid/graphic'
}else{
 next.onclick=()=>parent===window?location.href='../../index.html#project/cafe/picks':parent.postMessage('next-case','*')
}
const dialog=get('dialog'),canvas=get('#canvas')
function toggleSize(){
 const large=canvas.classList.toggle('large')
 get('#size').textContent=large?'화면 맞춤':'더 크게'
 canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2
 canvas.scrollTop=(canvas.scrollHeight-canvas.clientHeight)/2
}
canvas.onclick=toggleSize
get('#size').onclick=toggleSize
get('#done').onclick=()=>dialog.close()
document.querySelectorAll('[data-zoom]').forEach(btn=>btn.onclick=()=>{
 const img=btn.querySelector('img')
 canvas.classList.remove('large')
 canvas.replaceChildren(img.cloneNode())
 canvas.scrollTo(0,0)
 get('#size').textContent='더 크게'
 get('.tools span').textContent=img.alt
 dialog.showModal()
})
const captions=['앞뒤 표지','1–2쪽','3–4쪽','5–6쪽','7–8쪽','9–10쪽','11–12쪽']
const spreads=[
 ['창업자의 초상','기존 아트북의 구도를 참고해 붉은 표지에 창업자의 흑백 초상을 놓았습니다. 접히는 부분의 줄무늬에는 명암을 줘 움푹 파인 듯 표현했습니다.'],
 ['매장의 붉은색','책을 열면 창업자의 얼굴 옆에 프레데릭 말의 로고가 보입니다. 아래에는 같은 붉은색이 반복되는 매장 사진을 놓았습니다.'],
 ['인물과 공간','인물의 표정과 손에 눈이 가는 흑백 사진 옆에 매장 안을 보여주는 컬러 사진을 배치했습니다.'],
 ['병이 만들어지기까지','펼침면 위쪽에는 향수병 스케치와 매장 그림을 나란히 놓고, 아래에는 작업하는 손과 제품 사진을 이어 붙였습니다.'],
 ['라벨에 적힌 이름','창업자의 이야기 옆에 ‘카날 플라워’의 라벨을 확대해 놓았습니다. 제품명 위에 적힌 조향사 도미니크 로피옹의 이름이 보입니다.'],
 ['조향사와 향수','왼쪽에 대화를 나누는 두 사람의 그림과 조향사들의 초상을 모았습니다. 맞은편에는 향수병 한 개를 크게 놓았습니다.'],
 ['그림으로 떠올리는 향','향수병만으로 짐작하기 어려운 향의 개성을 상상할 수 있도록 브랜드의 일러스트를 두 페이지에 걸쳐 크게 펼쳤습니다.']
]
let page=0
function setPage(n){
 page=(n+7)%7
 get('#current').src='spread-'+(page+1)+'.jpg'
 get('#current').alt=captions[page]
 get('.reader h2').textContent=spreads[page][0]
 get('.reader p').textContent=spreads[page][1]
 get('#page').textContent='0'+(page+1)+' / 07　'+captions[page]
 document.querySelectorAll('#pages button').forEach((button,i)=>button.setAttribute('aria-current',i===page))
}
if(get('#pages')){
 captions.forEach((name,i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<img src="spread-'+(i+1)+'.jpg" alt="'+name+'">'
 btn.onclick=()=>setPage(i)
 get('#pages').append(btn)
 })
 setPage(page)
 get('#prev').onclick=()=>setPage(page-1)
 get('#next').onclick=()=>setPage(page+1)
}
addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape')back(e)
 if(get('#pages')&&['ArrowLeft','ArrowRight'].includes(e.key))setPage(page+(e.key==='ArrowRight'?1:-1))
})

if(get('#pages')){
 get('.anchor').onclick=e=>{
  e.preventDefault()
  get('#book').scrollIntoView({block:'start'})
  get('.viewer .spread').focus({preventScroll:true})
 }
 let start
 const spread=get('.viewer .spread')
 spread.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 spread.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return
  const t=e.changedTouches[0], delta=t.clientX-start.clientX
  if(Math.abs(delta)>48 && Math.abs(delta)>Math.abs(t.clientY-start.clientY)*1.6){
   if(e.cancelable)e.preventDefault()
   setPage(page+(delta<0?1:-1))
  }
  start=null
 },{passive:false})
}
