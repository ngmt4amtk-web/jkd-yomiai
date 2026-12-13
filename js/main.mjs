import {chaseRead} from './combo.mjs'
import {profiles} from './rivals.mjs'
import {help,catalogue,displayDetail} from './guide.mjs'
import {lesson,tutorialSeed} from './tutorial.mjs'
import {short,counts,cardText,when,suggest,second,describe,describeFollow} from './commentary.mjs'
import {start,play,follow,resume,discard,round,heat,breath,signals,foes,intents} from './engine.mjs'
import {moves,groups,actions,ways,bands,labels,legal,bandText,effective} from './moves.mjs'
import {arena,animator} from './art.mjs'

const app=document.querySelector('#app'), sheet=document.querySelector('#sheet')
const $=sel=>document.querySelector(sel)
let s, last, preferred={}, busy=false, frame, draw
const wins=new Set()
const saved=key=>{if(wins.has(key))return true;try{return localStorage.getItem('jkd.'+key)}catch{return null}}
function save(key){wins.add(key);try{localStorage.setItem('jkd.'+key,'1')}catch{/* storage may be disabled */}}
const paths={
  probe:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  foot:'M2 12H22M7 7L2 12L7 17M17 7L22 12L17 17',
  hit:'M14 2L4 14H11L10 22L20 9H13Z',
  wait:'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12L11 15L16 9',
  note:'M4 3H20V21H4ZM8 3V21M11 8H17M11 12H17',
  arrow:'M3 12H21M14 5L21 12L14 19',
  close:'M5 5L19 19M5 19L19 5',
  back:'M14 5L7 12L14 19',
  pulse:'M1 13H6L10 5L14 20L18 10L20 13H23'
}
function icon(name){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`}
function button(action,text,cls='',attrs=''){
  return `<button class="${cls}" data-do="${action}" ${attrs}>${text}</button>`
}
const primary=(action,text)=>button(action,text+icon('arrow'),'primary')
const tag=text=>`<div class="tag">${text}</div>`
const ink=won=>`<svg class="ink" viewBox="0 0 230 230" aria-hidden="true">
<g fill="#bc281b" transform="rotate(-32 115 115)">
<path d="M221 115Q223 28 133 12Q185 17 204 47Q166 -2 100 7Q6 13 7 120Q10 210 112 218Q192 223 215 148L211 153L217 136L209 145L211 136L202 147L202 137L195 146L197 136Q166 210 87 186Q18 159 39 88Q57 31 122 33Q203 36 221 115Z"/>
<path d="M159 206Q71 243 21 165Q50 224 117 223Q146 218 159 206M48 68Q138 -16 203 80Q146 -9 48 68M15 58Q41 12 82 9Q32 17 15 58"/>
<path d="M29 160L17 149L29 174L26 162L50 181M160 194L203 159L189 178L202 168L175 193" />
<circle cx="12" cy="71" r="3"/><circle cx="201" cy="187" r="2"/><circle cx="9" cy="84" r="1.3"/>
</g>${won?`<g class="seal" transform="translate(182 32) rotate(11)">
<rect x="-16" y="-16" width="32" height="32" rx="3" stroke="#ffdb83" stroke-width="2" fill="#7c2315"/>
<rect x="-13" y="-13" width="26" height="26" rx="1" stroke="#eec174" fill="none"/>
<text y="8" fill="#ffe3a0" text-anchor="middle" font-size="21" font-weight="900" font-family="serif">極</text></g>`:''}</svg>`
function readPose() {
  const pose=s.cue.map(c=>{
    const index=signals.indexOf(c.replace(/^(ミット|拳)/,'グローブ'))
    return index<0?c:index
  })
  if(s.d===5) pose.push('pin')
  if(s.guard==='low') pose.push('low')
  return pose
}
function idle() {
  draw(s?.d??2,s?.fatigue??0,s?readPose():[])
  frame=requestAnimationFrame(idle)
}
function mount(html,name) {
  cancelAnimationFrame(frame)
  app.className=name
  app.innerHTML=html
  app.scrollTop=0
  if($('.arena')) {
    draw=animator($('.arena'))
    idle()
  }
}
function title() {
  s=null
  const beaten=Object.keys(foes).filter(saved)
  const stamps=beaten.length>2?`勝利済　${beaten.length} / 7`:beaten.map(k=>foes[k]+' 済').join('　')
  const done=saved('tutorial')
  mount(`<div class="titleArt">${ink(saved('mirror'))}<h1>截拳道</h1>${tag('相手の動きを読む')}</div>
  ${arena()}<div class="begin"><p>相手は動く前に小さなクセ（気配）を見せる。気配を覚えて先回りしよう。<br><strong>相手の体力を0にするか、3ラウンド（各8拍）で与えたダメージの合計（得点）が多ければ勝ち。</strong></p>
  ${done?primary('choose','挑む'):primary('start:pad','まず稽古で覚える')}
  ${done?button('start:pad','もう一度稽古する','secondary'):button('choose','挑む','secondary')}  <nav>${button('help',icon('probe')+'遊び方')}${button('book',icon('note')+'技の帳')}</nav><div class="stamps">${stamps}${saved('mirror')?'　鏡を制覇':''}</div></div>`,'title')
}
function appendix(book){
  mount(`<header>${button('title',icon('back'),'square','aria-label="題へ戻る"')}<h2>${book?'技の帳':'遊び方'}</h2></header>
    ${book?catalogue():help(icon)}`,book?'book':'guide')
}
function choose() {
  const order=Object.keys(profiles)
  mount(`<header>${button('title',icon('back'),'square','aria-label="題へ戻る"')}<h2>王者への道</h2></header>
    <p>全3ラウンド ・ 各8拍　勝つと次の相手へ</p>
    <div class="list">${order.map((k,i)=>{
      const [name,style,alias,line]=profiles[k],locked=i>1&&!saved(order[i-1])
      if(locked && k==='mirror') return ''
      return button('start:'+k,`<span class="portrait">${arena(k)}</span><span>
        <small>${style}　${alias}</small><b>${name}</b>${saved(k)?'<em>勝</em>':''}
        <span>${k==='pad'?'光るボタンで最初の8拍を練習。':line}</span></span>${locked?'<i>未開放</i>':icon('arrow')}`,'versus',locked?'disabled':'')
    }).join('')}</div>`,'choose')
  document.querySelectorAll('.portrait .arena').forEach(el=>animator(el)(2,0,[]))
  cancelAnimationFrame(frame)
}
function metrics() {
  return `<div class="meters">${[s.hp,s.enemy].map((hp,i)=>
    `<div><div class="names">${i?foes[s.foe]:'あなた'}<small>得点 ${i?s.against:s.score}</small><b>体力 ${hp}</b></div><div class="bar"><div style="width:${i?100*hp/s.maxEnemy:hp}%"></div></div></div>`
  ).join('')}</div>`
}
function card(c,action='',extra='') {
  const power=heat(s,c), step=lesson(s)
  const playing=action.startsWith('move:'), guided=playing&&step?.id===c.key
  const disabled=playing&&(!legal(s,c)||step&&!guided)
  const content=`<span class="cardTop"><b>${c.kind}札</b><small class="powerLabel">効き ${power}</small></span>
    <span class="when">${when(c,true)}</span>
    <span class="route">${cardText(c.why)}<strong>${cardText(c.how)}</strong></span>
    <span class="origin"><span>元 ${c.source}</span><span>${c.count}回</span></span>
    <span class="reach">間合い ${bandText(c.reach)} <small>${extra||(c.dull?'鈍り':'')}</small></span>`
  const cls='card power'+power+(guided?' guided':'')
  return action?button(action,content,cls,disabled?'disabled':''):`<div class="${cls}">${content}</div>`
}
function hand(active) {
  return `<div class="hand">${[0,1,2].map(i=>{
    const c=s.hand[i]
    return c?card(c,active?'move:'+c.key:''):'<div class="empty"><i>◇</i></div>'
  }).join('')}</div>`
}
function options(group) {
  const all=actions.filter(m=>m.group===group)
  const usable=all.filter(m=>legal(s,m))
  const pref=preferred[group]
  const def=usable.find(m=>m.id===pref)??usable[0]
  return {def,usable,all}
}
const verbs={probe:'反応を見る',foot:'近づく／離れる',hit:'当てに行く',wait:'来たら返す'}
function controls() {
  const step=lesson(s)
  return `<div class="controls">${Object.keys(verbs).map(g=>{
    const foot=g==='foot', guided=step&&moves[step.id]?.group===g
    const def=guided?moves[step.id]:options(g).def
    const label=!def?g==='hit'?'遠い。間合いで近づく':'今は使えない':foot&&!guided?'足さばき':short[def.id]||def.name
    const action=def&&(!foot||guided)?'move:'+def.id:'menu:'+g
    return `<div>${button('menu:'+g,label+(step?'':' ▾'),'picker',step?'disabled':'')}
    ${button(action,'<b>'+groups[g]+'</b><small>'+verbs[g]+'</small>','action '+g+(guided?' guided':''),!def||step&&!guided?'disabled':'')}</div>`
  }).join('')}</div>`
}
function distance(){
  const d=effective(s)
  const line={1:'1で回って逃げよう',2:'2ではまだ遠い',2.5:'2.5で長い技だけ届く',3:'3でジャブも届く',4:'4で肘も届く',5:'5で押すか肘で打つ'}[d]
  const reach=(s.steal?'次は':'')+line
  return `<div class="distance"><b>間合い</b> 大きいほど近い。${d===2.5?'':'2.5は長い技だけ。'}${reach}</div>
    <div class="bands" style="--steps:${s.track.length}">${s.track.map(d=>`<div class="${d===s.d?'here ':''}${d===2.5?'long':''}"><b>${d}</b>${labels[bands.indexOf(d)]}</div>`).join('')}</div>`
}
function cues(){
  const dual=s.cue.length>1
  return `<div class="signals ${dual?'dual':''}">${s.cue.map(cue=>{
    const rec=s.records[cue]
    const seenTogether=Object.keys(s.records).some(key=>key.split(' ＋ ').includes(cue))
    const line=rec?'この気配の後：'+counts(rec):seenTogether?'単独で出た記録はまだない。':'初めて見る気配。何が来るかまだ分からない。'
    return `<div class="cue"><span class="mark">気配</span><strong>${cue}</strong><span class="record">${line}</span></div>`
  }).join('')}</div>`
}
const lines=()=>`<span>${last.actions}</span><strong>${last.outcome}</strong>`
const lastLine=(cls='last')=>last?`<div class="${cls}" aria-live="polite">${lines()}</div>`:''
const quit=()=>button('quit','やめる','quit','aria-label="やめて題へ戻る"')
function match() {
  const step=lesson(s), tip=step?.tip||suggest(s,options('wait').def?.id)
  const guard=s.guard==='high'?'高い構え。手を押さえやすい':
    s.foe==='pad'?'低い構え。ミットの反応は同じ':'低い構え。顔への探りが通りやすい'
  const state=[s.d===5?'組まれた':s.d===1?'金網際':'',s.scooped?'今なら手を押さえやすい':'',s.lured?'誘いの直後':'',s.outside?'回ったので次の一打が強い':'',s.broken?'相手が崩れ、札の効きが上がる':'',s.open?'隙が残り、次に受けるダメージが増える':''].filter(Boolean)
  mount(`<header class="hud"><div><b>${step?'稽古・第1ラウンド':'第'+'一二三'[round(s)-1]+'ラウンド'}</b><span>${s.turn%8+1} <small>/ 8 拍</small></span></div>
  ${step?'<small>光る所を押そう</small>':button('notes',icon('note')+'読みノート','noteButton')}${quit()}</header>
  <div class="goal">相手の体力を0にするか、3ラウンドの合計得点で上回ろう</div>
  ${metrics()}
  <div class="stage">${arena(s.foe)}
    <div class="condition"><span class="wind">${icon('pulse')}${breath(s)}｜荒いほど札が効く</span><span class="states">${state.map(t=>`<i>${t}</i>`).join('')}</span></div>
    <div class="result" aria-live="polite"></div></div>
  ${lastLine()}<div class="rangeInfo">${distance()}</div>
  <div class="tell">${cues()}<p class="tip">${tip}</p></div>
  <div class="tray"><div class="handTitle">手札 <span>${s.hand.length} / 3</span><small>相手は${guard}</small></div>${hand(true)}</div>
  ${controls()}`,'match')
}
function notebook(){
  const records=Object.entries(s.records).map(([cue,rec])=>{
    const n=Object.values(rec).reduce((a,b)=>a+b,0)
    return `<li>${cue.replace(' ＋ ',' と ')}<br><strong>→ ${n}回中　${counts(rec)}</strong></li>`
  })
  const recover=Object.entries(s.recoveries).map(([cue,n])=>
    `<li>${cue}<br><strong>→ ${n.same+n.reverse}回中　そのまま${n.same}・逆へ${n.reverse}</strong></li>`)
  const reactions=Object.entries(s.notes).map(([k,n])=>`<li>${n.name} ${n.d?'間合い'+n.d:''} ${n.guard?(n.guard==='low'?'低い構え':'高い構え'):''}
    <strong>${n.observed?'迎え '+n.observed+'回':'隙あり'+n.plus+'回・反応なし'+n.zero+'回・返された'+n.minus+'回'}${s.closed[k]?'　使用済み':''}</strong></li>`)
  return `<h3>気配と行動</h3><ul>${records.join('')||'まだ記録はない'}</ul>
    ${recover.length?`<h3>崩れと立て直し</h3><ul class="recoveries">${recover.join('')}</ul>`:''}
    <h3>技が届いた間合い</h3><ul>${Object.entries(s.reachLog).map(([k,v])=>
      `<li>${intents[k]}　${v.short.length?'届かず '+v.short.join('・'):''}
      <strong>${v.hit.length?'届いた '+v.hit.join('・'):''}</strong>${v.changed?'<b class="doubt">？ 射程が変わった</b>':''}</li>`).join('')||'まだ記録はない'}</ul>
    <h3>覗いた反応と迎え撃った回数</h3><ul>${reactions.join('')||'まだ記録はない'}</ul>`
}
function show(heading,html,locked=false) {
  sheet.innerHTML=`<header><h2>${heading}</h2>${locked?'':button('close',icon('close'),'square','aria-label="閉じる"')}</header><div class="scroll">${html}</div>`
  sheet.showModal()
  sheet.querySelector('.scroll').scrollTop=0
}
function menu(g) {
  const {def,usable,all}=options(g)
  const foot=g==='foot'
  const row=m=>button((foot?'move:':'select:')+m.id,
    `<span>${def===m&&!foot?'✓ ':''}${m.name}<b>${bandText(m.id==='out'&&s.track[0]===1?[2,...m.reach]:m.reach)}</b></span><small>${displayDetail(m)}</small>`,'row',legal(s,m)?'':'disabled')
  const rank=m=>m===def?0:['trap','feint','split','lure','scoop','pendulum','oblique'].includes(m.id)?1:2
  usable.sort((a,b)=>rank(a)-rank(b))
  const more=usable.slice(4)
  show(groups[g]+(foot?'を動かす':'技を選ぶ'),`
    <p class="legend">${foot?'選ぶとすぐに1拍進みます。':'技を替えたら「'+groups[g]+'」で実行します。'} 数字は使える間合いです。</p>
    ${(foot?all:usable.slice(0,4)).map(row).join('')}
    ${!foot&&more.length?`<details><summary>ほかの技（${more.length}）</summary>${more.map(row).join('')}</details>`:''}
    ${foot?'':all.filter(m=>!legal(s,m)).map(row).join('')}`)
}
const coach=()=>`<blockquote><b>セコンド</b>${second(s)}</blockquote>`
function rest() {
  mount(`<div class="report"><header>${tag('第'+(round(s)-1)+'ラウンド終了')}${quit()}</header><h2>休憩</h2>
    ${metrics()}${lastLine()}<div class="breath">${icon('pulse')} 相手の${breath(s)}</div>
    ${coach()}${s.foe==='pad'&&s.turn===8?'<p>ここからは自由に選べます。上の技名で技を替え、下のボタンで実行。札は直接押すと使えます。</p>':''}<h3>手札</h3>${hand(false)}
    <h2 class="sub">読みノート</h2>${notebook()}</div>
    ${primary('resume','第'+round(s)+'ラウンドへ')}`,'rest')
}
function breakdown(){
  const attacks=s.history.filter(e=>e.way && ways[e.way])
  const types=[['SDA / SAA','単発'],['ABC','連携'],['HIA','手を制す'],['PIA','技をずらす'],['ABD','誘い']]
  return `<h3>五つの攻め筋 <small>攻めた${attacks.length}拍</small></h3>
    ${types.map(([key,label])=>{
      const n=attacks.filter(e=>key.includes(e.way)).length
      const pct=attacks.length?Math.round(n*100/attacks.length):0
      return `<div class="ratio wayRatio">${label}（${key}）<span><i style="width:${pct}%"></i></span><b>${pct}%</b></div>`
    }).join('')}`
}
function review() {
  const pad=s.foe==='pad'
  if(pad) save('tutorial')
  if(s.winner===1) save(s.foe)
  const probes=s.history.filter(e=>e.group==='probe')
  const result=s.winner>0?'勝利':s.winner<0?'敗北':'引き分け'
  const verdict=s.winner>0?'勝ち':s.winner<0?'負け':'引き分け'
  const finish=!s.hp||!s.enemy?`KO${verdict}（第${Math.ceil(s.turn/8)}R 第${(s.turn-1)%8+1}拍）`:'判定'+verdict
  mount(`<div class="report">${tag('振り返り')}<h2 class="verdict">${result}</h2>
  <div class="decision">${finish}<br>得点　あなた ${s.score} 対 ${s.against} ${foes[s.foe]}</div>
  ${lastLine()}
  ${pad?`<section class="recap"><h3>次は待ちの名人に挑もう</h3>
    <p>相手の体力を0にするか、3ラウンド（各8拍）の合計ダメージで上回れば勝ち。気配と記録を見比べ、来るなら待ち、守るなら攻め札を狙おう。</p>
    ${primary('start:boxer','待ちの名人に挑む')}</section>`:''}
  ${breakdown()}
  ${coach()}<h3>覗いた結果　${probes.length}回</h3>
  <div class="totals">${[1,0,-1].map((v,i)=>`<b>${['隙あり','反応なし','返された'][i]} ${probes.filter(e=>e.box===v).length}</b>`).join('')}</div>
  <h3>切った札</h3><ul>${s.cuts.map(c=>`<li>${c.round}R 第${c.beat}拍　${c.kind}札　${cardText(c.how)} <strong>${c.dealt?c.dealt+'点':'外れ'}</strong></li>`).join('')||'<li>札を切らずに終わった</li>'}</ul>
  <h3>行動の割合</h3>${Object.entries(groups).map(([k,v])=>{
    const pct=Math.round(100*s.history.filter(e=>e.group===k).length/s.turn)
    return `<div class="ratio">${v}<span><i style="width:${pct}%"></i></span><b>${pct}%</b></div>`
  }).join('')}</div>${primary('title','題へ戻る')}`,'review')
}
function next(){
  if(s.follow){
    const {collapse,options}=s.follow
    const record=s.recoveries[collapse]
    const hint=chaseRead(s)?'追撃を警戒している。':record?`前の立て直し　そのまま${record.same}・逆へ${record.reverse}`:''
    show('追撃',`${lastLine('summaryBeat')}<div class="chain"><p>${collapse}。続けてどこを狙う？</p>${hint?`<div class="warning">${hint}</div>`:''}
      ${options.map(o=>button('follow:'+o.id,`<span>${o.name}</span><small>${o.line.replace('帯4','間合い4')}</small>`,'row')).join('')}
      ${button('pass','追わずに構える','pass')}</div>`,true)
    return
  }
  if(s.phase==='rest') rest()
  else if(s.phase==='end') review()
  else match()
  if(s.pending) show('1枚を選んで捨てる',`${lastLine('summaryBeat')}<div class="discard">${[...s.hand,s.pending].map((c,i)=>card(c,'discard:'+i,i===3?'新しい札':'' )).join('')}</div>`,true)
}
function resolve(id,chain=false) {
  busy=true
  app.inert=true
  cancelAnimationFrame(frame)
  const guided=lesson(s)
  const before={turn:s.turn,fatigue:s.fatigue,broken:s.broken,last:s.last}
  const cues=readPose()
  const ev=chain?follow(s,id):play(s,id), el=$('.result')
  last=chain?describeFollow(ev,last):describe(ev,before,s)
  if(guided) s.follow=null
  el.className='result'
  el.classList.add(ev.box===-1||ev.taken&&!ev.dealt?'bad':ev.found||ev.dealt?'good':'plain')
  el.innerHTML=lines()
  const to=$('.hand').children[s.pending?2:Math.max(0,s.hand.length-1)].getBoundingClientRect()
  const t0=performance.now(), duration=matchMedia('(prefers-reduced-motion: reduce)').matches?120:1450
  let flew=false
  function animate(t) {
    const p=Math.min(1,(t-t0)/duration)
    draw(s.d,s.fatigue,cues,ev,p)
    if(p>.39) el.classList.add('on')
    if(ev.found && duration>120 && p>.49 && !flew) {
      flew=true
      const dot=document.createElement('i')
      dot.className='fly'
      document.body.append(dot)
      const start=$('.spark').getBoundingClientRect()
      const x=start.x+start.width/2, y=start.y+start.height/2
      const anim=dot.animate([{transform:`translate(${x}px,${y}px)`},
        {transform:`translate(${to.x+to.width/2}px,${to.y+to.height/2}px) scale(.4)`}],
        {duration:435,easing:'cubic-bezier(.6,0,.85,.5)'})
      anim.onfinish=()=>dot.remove()
    }
    if(p<1) frame=requestAnimationFrame(animate)
    else {busy=false;app.inert=false;next()}
  }
  frame=requestAnimationFrame(animate)
}
sheet.oncancel=e=>{if(s?.pending||s?.follow)e.preventDefault()}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(!btn||busy||btn.disabled)return
  const [cmd,key]=btn.dataset.do.split(':')
  if(sheet.open) sheet.close()
  switch(cmd) {
    case 'title':title();break
    case 'quit':
      if(s.foe==='pad'||window.confirm('試合をやめて題へ戻りますか？　この試合の途中経過は残りません。')) title()
      break
    case 'help':appendix(false);break
    case 'book':appendix(true);break
    case 'follow':resolve(key,true);break
    case 'pass':s.follow=null;next();break
    case 'choose':choose();break
    case 'start':s=start(key==='pad'?tutorialSeed:crypto.getRandomValues(new Uint32Array(1))[0],key);preferred={};last=null;match();break
    case 'notes':show('読みノート',notebook());break
    case 'menu':menu(key);break
    case 'select':
      preferred[moves[key].group]=key
      $('.controls').outerHTML=controls()
      $('.tip').textContent=suggest(s,options('wait').def?.id)
      break
    case 'move':resolve(key);break
    case 'discard':discard(s,Number(key));next();break
    case 'resume':resume(s);match();break
  }
})
title()
