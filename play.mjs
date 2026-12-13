import {begin,play,guide,tells,roster,goal} from './spar.mjs'
import {mount} from './ring.mjs'

const $=id=>document.getElementById(id)
const buttons=Array.from(document.querySelectorAll('[data-act]'))
const learned=new Set()
const ids=Object.keys(roster)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const preferences='jkd-spar-1'
let saved={}
try { saved=JSON.parse(localStorage.getItem(preferences))||{} } catch {}
$('tips').checked=saved.tips!==false
const save=()=>{
  try {localStorage.setItem(preferences,JSON.stringify({tips:$('tips').checked,won:[...won]}))} catch {}
}
const won=new Set(Array.isArray(saved.won)?saved.won:[])
let s,draw,move,started,impactShown,deadline,gesture,count=0
const paused=()=>$('options').open||$('finish').open||document.hidden
const live=()=>$('auto').checked
const time=()=>s.id==='boxer'?1900:s.id==='king'||s.id==='mirror'?1100:1450
const resetClock=()=>{
  deadline=performance.now()+time()
  $('clock').hidden=!live()
  $('clock').firstElementChild.style.transform='scaleX(1)'
}
function score(you,foe){
  $('you').textContent=you
  $('them').textContent=foe
  for(const [id,n] of [['mine',you],['theirs',foe]]){
    $(id).innerHTML=Array.from({length:goal},(_,i)=>i<n?'<i class="on"></i>':'<i></i>').join('')
  }
}
function prompt(){
  const assist=$('tips').checked&&!learned.has(s.cue)
  const first=!s.turn&&!live()&&assist
  $('pointer').hidden=!first
  const [title,,help]=tells[s.cue]
  $('cue').textContent=first?'相手をタップして打とう':title
  const act=guide(s)
  const gestures={back:'左にスワイプ',in:'右にスワイプ',hit:'相手をタップ'}
  $('hint').textContent=first?'先に5本当てたら勝ち':assist?gestures[act]:['遠い','届く','近い'][s.range]
  if(assist&&!first&&help!==gestures[act]){
    const b=document.createElement('b')
    b.textContent=help+'　'
    $('hint').prepend(b)
  }
  for(const btn of buttons){
    btn.classList.toggle('suggest',assist&&btn.dataset.act===act)
    btn.classList.remove('pressed')
  }
  $('footer').textContent=live()?'実戦モード　·　相手も時間で動く':'左右にスワイプで移動　·　タップで打つ'
}
function beginMatch(id){
  gesture=move=null
  count++
  s=begin(id)
  if(!won.size) learned.clear()
  $('name').textContent=roster[id][0]
  $('impact').textContent=''
  draw=mount($('scene'),id)
  score(0,0)
  prompt()
  resetClock()
  draw(s,0)
}
function finish(){
  const win=s.end==='win'
  if(win){won.add(s.id);save()}
  $('outcome').textContent=win?'WIN':'LOSE'
  $('verdict').textContent=win?'あなたの勝ち':'相手の勝ち'
  $('score').innerHTML=s.you+' − <span>'+s.foe+'</span>'
  $('next').hidden=!win
  $('next').textContent='次は '+roster[nextId()][0]+' と対戦'
  $('finish').showModal()
}
function nextId(){return ids[(ids.indexOf(s.id)+1)%ids.length]}
function act(key){
  if(move||s.end||paused()) return
  move=play(s,key)
  if(!move)return
  count++
  started=performance.now()
  impactShown=false
  $('impact').textContent=''
  $('pointer').hidden=true
  for(const b of buttons){
    b.classList.remove('suggest')
    b.classList.toggle('pressed',b.dataset.act===key)
  }
}
function contact(){
  impactShown=true
  score(move.next.you,move.next.foe)
  $('impact').dataset.point=move.point
  $('impact').textContent=move.result+(move.point>0?'　あなた +1':move.point<0?'　相手 +1':'')
  $('stage').classList.toggle('hurt',move.point<0)
}
function frame(t){
  requestAnimationFrame(frame)
  if(paused()) return
  if(move){
    const p=Math.max(0,Math.min(1,(t-started)/(reduced.matches?290:move.point?565:440)))
    if(!impactShown&&p>=.32)contact()
    if(!reduced.matches)draw(s,t,move,p)
    if(p===1){
      if(move.action===guide(s)) learned.add(s.cue)
      else learned.delete(s.cue)
      s=move.next
      move=null
      $('stage').classList.remove('hurt')
      draw(s,0)
      if(s.end){finish();return}
      prompt()
      resetClock()
    }
  } else if(!s.end){
    if(!reduced.matches)draw(s,t)
    if(live()){
      const left=Math.max(0,(deadline-t)/time())
      $('clock').firstElementChild.style.transform='scaleX('+Math.min(1,left)+')'
      if(!left) act('wait')
    }
  }
}
const stage=$('stage')
stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||move||paused())return
  stage.setPointerCapture(e.pointerId)
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId,count}
})
stage.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return
  const g=gesture
  gesture=null
  if(g.count!==count)return
  const dx=e.clientX-g.x,dy=e.clientY-g.y
  if(Math.abs(dy)>Math.max(24,Math.abs(dx)))return
  act(Math.abs(dx)<24?'hit':dx>0?'in':'back')
})
stage.addEventListener('pointercancel',()=>{gesture=null})
for(const b of buttons){
  b.onpointerdown=e=>{if(e.isPrimary&&e.button===0)act(b.dataset.act)}
  b.onclick=e=>{if(e.detail===0)act(b.dataset.act)}
}
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||paused())return
  if(e.code==='Escape'){openMenu();return}
  if(e.code==='Space'&&e.target.closest('button:focus-visible'))return
  const key={ArrowRight:'in',ArrowLeft:'back',Space:'hit',KeyA:'back',KeyD:'in',KeyJ:'hit'}[e.code]
  if(key){e.preventDefault();act(key)}
})
function openMenu(){
  gesture=null
  $('roster').replaceChildren()
  for(const id of ids){
    const b=document.createElement('button')
    b.innerHTML=roster[id][0]+(won.has(id)?' ✓':'')+'<small>'+roster[id][1]+'</small>'
    b.classList.toggle('current',s.id===id)
    b.onclick=()=>{beginMatch(id);$('options').close()}
    $('roster').append(b)
  }
  $('options').showModal()
}
$('tips').onchange=()=>learned.clear()
$('menu').onclick=openMenu
$('options').onclose=()=>{
  save()
  if(s.end){finish();return}
  if(!move)prompt()
  resetClock()
}
$('finish').oncancel=e=>e.preventDefault()
$('retry').onclick=()=>{$('finish').close();beginMatch(s.id)}
$('next').onclick=()=>{$('finish').close();beginMatch(nextId())}
$('change').onclick=()=>{$('finish').close();openMenu()}
document.addEventListener('visibilitychange',()=>{
  gesture=null
  if(document.hidden&&live()&&!$('options').open&&!$('finish').open)openMenu()
  resetClock()
})
beginMatch('boxer')
requestAnimationFrame(frame)
