import {foes,trackFor,adapt,plan,extra,stamina,habits,changeRound,mix,waiting,rules} from './rivals.mjs'
import {choices,pursue} from './combo.mjs'
import {pia,actions,moves,legal,shift,effective} from './moves.mjs'

export {foes}
export const intents = {guard:'ガード',step:'踏み込み',jab:'ジャブ',pair:'ワンツー',back:'離脱'}
export const signals=['前足に体重が乗る','肩がわずかに沈む','グローブが少し下がる','息を止める','後ろ足のかかとが浮く','目線が胸に落ちる']
const openings=[
  ['パリーが大きい','外からリード','head'],
  ['頭を外へ逃がす','ボディへ返す','body'],
  ['下がり際に手が落ちる','踏み込んで前手','head'],
  ['肘が浮く','脇へフック','body']
]
const probeNames={feel:'ジャブ',finger:'指先',fake:'前足',body:'ボディ',place:'下段'}
// A counter must also be a move this opponent can actually show in the cue log.
function counterFor(s,d) {
  const odd=s.style.type%2
  if(s.foe==='bull') return 'hooks'
  if(s.foe==='kicker') return d===4?'pair':odd?'low':'front'
  if(s.foe==='wrestler') return 'jab'
  if(s.foe==='king' || s.foe==='mirror') return d<3?'low':'pair'
  return odd?'jab':'pair'
}
const finishes={
  jab:[['左が下がる','戻りに前手','head'],['肘が開く','脇へ返す','body']],
  pair:[['右の戻りが遅い','外からフック','head'],['打ち終わりが高い','胴へ返す','body']],
  step:[['踏み込みが深い','ストップヒット','body'],['前に顎が出る','前手で止める','head']]
}
const original=Object.keys(intents)
for(const [key,[name]] of Object.entries(extra)) intents[key]=name
const clamp=(x,max=1)=>Math.max(0,Math.min(max,x))
export function random(seed) {
  return () => {
    let t=seed=seed+0x6D2B79F5|0
    t=Math.imul(t^t>>>15,t|1)
    t^=t+Math.imul(t^t>>>7,t|61)
    return ((t^t>>>14)>>>0)/4294967296
  }
}
function shuffle(a,r) {
  a=[...a]
  for(let i=a.length-1;i>0;i--) {
    const j=Math.floor(r()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function drawStyle(pad,r) {
  const type=pad?0:Math.floor(r()*4), boxes={}
  const fav=['finger','body','place','feel'][type]
  for(const m of actions.filter(m=>m.group==='probe')) for(const d of m.reach) {
    const n=r()
    const base=pad?({feel:-1,place:0,body:1,fake:1,finger:1}[m.id])
      : n<(m.id===fav ? 0.73:d===4 ? 0.2:.39)?1:n<(d===4 ? 0.39:.62)?0:-1
    for (const guard of ['high','low']) {
      const exposed=guard==='low' && ['feel','finger'].includes(m.id)
      boxes[m.id+'@'+d+'/'+guard]=!pad && exposed && base===0 ? 1 : base
    }
  }
  const order=shuffle(pad?signals.map(c=>c.replace('グローブ','ミット')):signals,r)
  const cues=Object.fromEntries(original.map((a,i)=>[a,order[i]]))
  const holes=Object.fromEntries(Object.entries(finishes).map(([a,pair])=>[a,pair[+(r()<.5)]]))
  return {boxes,type,cues,holes,press:r()*.2-.1,jabRate:.42+r()*.32}
}
export function start(seed,foe='boxer') {
  const r=random(seed)
  const s={seed,foe,style:drawStyle(foe==='pad',r),turn:0,d:2,hp:100,enemy:stamina[foe],maxEnemy:stamina[foe],
    score:0,against:0,fatigue:0,wind:0,guard:'high',steal:false,outside:false,
    broken:false,open:false,bonus:false,phase:'play',hand:[],pending:null,
    closed:{},notes:{},records:{},history:[],cuts:[],last:null}
  s.track=trackFor(foe)
  s.advanced=foe!=='boxer' && foe!=='pad'
  s.reachLog={}
  if(s.advanced) adapt(s,r)
  if(foe==='mirror') for(const id in s.style.cues) s.style.cues[id]=s.style.cues[id].replace('グローブ','拳')
  habits(s,r)
  s.recoveries={}
  prepare(s)
  return s
}
export const round=s=>Math.min(3,1+Math.floor(s.turn/8))
export const breath=s=>s.fatigue>=65?'息が荒い':s.fatigue>=38?'息が弾む':'息は静か'
export const weight=(s,c)=>(.24+1.12*clamp((s.fatigue-17)/60)+(s.broken ? (s.last?.follow ? .32:.84):0))*(c.dull ? 0.53:1)
export const heat=(s,c)=>weight(s,c)>=.95?'強':weight(s,c)>=.55?'中':'弱'
export const boxKey=(s,id)=>id+'@'+effective(s)+'/'+s.guard
function repeated(s,id) {
  return s.history.slice(-3).filter(h=>h.id===id).length>=(s.foe==='king'?1:2)
}
function prepare(s) {
  const r=random(s.seed+Math.imul(s.turn+1,7919))
  const {d,style,history:h}=s, pad=s.foe==='pad'
  const p=r(), last=h.at(-1)
  let a='guard'
  s.predict=null
  if(s.foe==='king' && s.turn && s.turn%8===0 && s.adapted!==s.turn){
    s.adapted=s.turn
    changeRound(s)
  }
  if(s.advanced) a=plan(s,p,r)
  else if(d<3) {
    if(p<(d===2 ? 0.81:.67)+style.press || last?.id==='out') a='step'
  } else if(p<(pad ? 0.29:.54)+style.press) a=r()<style.jabRate?'jab':'pair'
  else if(p>.88) a=d===3 && r()<.6?'step':'back'
  if(pad && s.turn<3) a=['step','step','guard'][s.turn]
  if(s.lured && !s.predict && ['guard','back'].includes(a)) a=d<3?'step':'jab'
  const overplay=s.d>=3 && last?.d>=3 && ['kicker','wrestler','king'].includes(s.foe) && last?.group==='hit' && last.id===h.at(-2)?.id
  s.lesson=pad && s.turn===6
  const lie=s.lesson || overplay || (!pad && s.foe!=='mirror' && last?.group==='probe' && h.at(-2)?.id===last.id)
    || (s.foe==='king' && last?.group==='card')
  s.main=a
  s.intent=mix(s,a)
  if(s.foe==='wrestler' && a==='jab'){
    s.cue=[style.cues.shoot,style.cues.jab]
    return
  }
  s.cue=lie ? [style.cues[a],style.cues[a==='guard'?'step':'guard']].sort() : [style.cues[a]]
}
function remember(s,ev) {
  if(ev.d>=2.5 && !ev.lured && s.style.mix[s.main]) s.style.mix[s.main].seen++
  const k=s.cue.join(' ＋ ')
  const rec=s.records[k]??={}
  rec[s.intent]=(rec[s.intent]||0)+1
  if(ev.reached!==undefined){
    const log=s.reachLog[ev.intent]??={hit:[],short:[],changed:false}
    const list=ev.reached?log.hit:log.short
    if(!list.includes(ev.d)) list.push(ev.d)
    if(log.hit.some(d=>log.short.some(m=>d<=m))) log.changed=true
  }
  s.history.push(ev)
  s.last=ev
}
function award(s,ev,key,kind,route,reach,count,target) {
  if(s.closed[key]) return
  const routeId=[kind,...route].join('/')
  if(s.closed[routeId]) return
  const existing=s.hand.find(c=>c.routeId===routeId || c.keys.includes(key))
  if(existing) {
    const again=existing.keys.includes(key)
    existing.count+=again?1:count
    if(!again) existing.keys.push(key)
    existing.reach=[...new Set([...existing.reach,...reach])].sort((a,b)=>a-b)
    if(again && ev.group==='probe') existing.dull=true
    ev.detail=existing.dull?'同じ穴を見られ、札が鈍った':'同じ癖を再確認'
    return
  }
  const [why,how,part]=route
  const source=probeNames[ev.id] || intents[ev.intent]
  const when=kind==='攻め'?'守りを狙う':kind==='迎え'?'攻め・入りに':intents[target]+'に'
  const card={key,keys:[key],routeId,kind,why,how,part,source,reach,count,dull:false,target,when}
  ev.found=card
  if(s.hand.length===3) s.pending=card
  else s.hand.push(card)
}
export function discard(s,i) {
  if(!s.pending || !Number.isInteger(i) || i<0 || i>3) throw Error('捨てる札を選ぶ')
  if(i<3) s.hand[i]=s.pending
  s.pending=null
}
export function resume(s) {
  if(s.phase!=='rest'||s.pending) throw Error('休憩中のみ')
  s.phase='play'
}
function probe(s,ev,m,read,attack) {
  const k=boxKey(s,m.id), d=effective(s), type=s.style.type
  const n=s.notes[k]??={name:m.name,d,guard:s.guard,plus:0,zero:0,minus:0}
  const held=s.hand.find(c=>c.keys.includes(k))
  if(held) held.dull=true
  let v=s.style.boxes[k]
  if(s.fatigue>=65 && v===0) v=1
  const offset={fake:s.foe==='pad'&&d===3?3:0,finger:1,body:2,feel:3,place:2}[m.id]
  const route=openings[(type+offset)%openings.length]
  if(v===1 && s.closed[['攻め',...route].join('/')]) s.closed[k]=true
  // With all three openings exposed, more fishing gives the boxer time to adjust.
  if(s.foe==='boxer' && s.hand.length===3 && s.history.slice(-5).filter(e=>e.group==='probe').length>=2) read=true
  if(read || s.closed[k]) v=-1
  ev.box=v
  n[v===1?'plus':v===0?'zero':'minus']++
  n.value=v
  if(v===1) {
    ev.title='＋ 当たりの箱'
    ev.detail=route[0]
    ev.dealt=m.id==='fake'?0:2
    award(s,ev,k,'攻め',route,m.id==='fake'?m.reach:[d],n.plus)
  } else if(v===0) {
    ev.title='0 空'
    ev.detail='守りは動かない'
  } else {
    const target=counterFor(s,d)
    ev.title='− 返された'
    ev.detail=s.closed[k]?'使った筋は閉じた':read?'繰り返しを読まれた':intents[target]+'で返す'
    // Outside punching range the counter threatens the next beat.
    if(s.d>=3 || attack) ev.taken=16
    else {
      ev.title='− 返しの構え'
      ev.exposed=true
    }
    if(n.minus>=2 && (!held || held.kind==='返し')){
      const reach=target==='hooks'?[4]:['jab','pair'].includes(target)?[3,4]:[Math.max(d,2.5)]
      award(s,ev,k,'返し',[intents[target]+'で返す','誘ってかわす','head'],reach,n.minus,target)
    }
  }
  if(attack && v!==-1) ev.taken=v===1?10:13
}
function strike(s,ev,m,read,attack,enter,r) {
  const id=m.id, base=pia[id]
  const bypass=base && !read && repeated(s,base) && !s.history.slice(-3).some(h=>h.id===id)
  const pressure=s.history.slice(-5).filter(h=>h.group==='hit').length>=2
  const block=['side','oblique'].includes(id) && (enter||s.intent==='shoot') && (!pressure || !s.advanced || r()<.35)
  const bull=s.foe==='bull' && ((s.outside && id==='lead') || (s.retreat && id==='side'))
  const trap=id==='trap' && (s.scooped || s.guard==='high'||s.intent==='shoot'||s.d===5)
  const escape=s.d===5 && id==='elbow'
  const mirror=s.foe==='mirror' && s.intent==='bait' && id==='lead'
  const special=mirror||block||bull||trap||escape||bypass
  const covered=read||pressure
  const chance=(covered ? 0.025:attack ? 0.27:enter ? 0.50:.16)+s.fatigue*.0013+(s.outside ? 0.28:0)+(s.broken ? 0.23:0)
  const land=!read && (special || r()<chance)
  ev.bypass=!!bypass
  ev.title=land?(s.outside?'外から一打！':'有効打！'):covered?'読まれた':'守られた'
  ev.detail=s.outside?'外を取った単発':m.name
  if(land) {
    ev.dealt=Math.round(m.power*(1+s.fatigue*.005)*(s.outside?1.25:1)*(s.bonus?1.35:1))
    if(ev.window==='気の緩み' && ev.way.startsWith('S')) ev.dealt+=4
    if(mirror) ev.dealt+=rules.mirror.counter
    if(bypass) ev.dealt+=s.foe==='kicker' && id==='split'?12:6
    if(trap && s.scooped) ev.dealt+=10
    if(bull || (block && s.foe==='wrestler')) ev.dealt+=6
    ev.break=m.power>=10 || s.outside || special
    if(special){
      ev.halt=true
      ev.title=bypass?'読みを外した！':block?'入りを止めた！':trap?'手を制した！':'迎えた！'
      return
    }
  }
  if(attack || (!land && s.d>=3 && s.intent==='guard' && r()<(covered ? 0.97:.63)))
    ev.taken=land?6:covered?16:12
}
function waitMove(s,ev,m,read,attack,enter) {
  const camp=s.foe==='king' && s.d===2.5 && s.history.length>=2 &&
    s.history.slice(-2).every(h=>h.group==='wait' && h.d===s.d)
  const passive=!s.advanced && waiting(s) && s.d>=3 && !s.history.slice(-8).some(e=>e.group==='probe'||e.group==='card')
  if(camp || passive || s.intent==='delay'){
    ev.title='待ちを読まれた'
    ev.taken=camp && s.intent!=='delay'?32:rules[s.foe].cost
    return
  }
  if(read) {
    ev.title='待ちを読まれた'
    if(s.d>=3) ev.taken=14
    return
  }
  if(m.id==='lure') {
    ev.title='誘いをかけた'
    ev.taken=attack?8:0
    ev.lure=true
    return
  }
  if(!attack && !enter) {
    if(s.d>=2.5 && waiting(s) && !s.lured && s.foe!=='mirror') {
      ev.title='待ちを読まれた'
      ev.taken=14
      return
    }
    ev.title=m.id==='stop'?'空振り':'動きを見送った'
    ev.exposed=m.id==='stop'
    return
  }
  const stop=m.id==='stop', kick=['low','front'].includes(s.intent)
  const mismatch=(kick && !['stop','pendulum'].includes(m.id)) ||
    (m.id==='pendulum'&&!kick) || (s.intent==='shoot'&&!['stop','push','scoop'].includes(m.id)) ||
    (m.id==='catch' && s.intent!=='jab')
  if(mismatch && !s.lured){
    ev.title='受けが合わない'
    ev.taken=14
    return
  }
  ev.title=stop?'截った！':'受けて崩した！'
  ev.break=!stop || s.intent==='pair'
  ev.dealt=stop?(enter?3:5):0
  if(m.id==='pendulum') ev.dealt=rules[s.foe].pendulum ?? 10
  if(m.id==='catch') ev.dealt=8
  if(attack && ['snap','roll','weave'].includes(m.id)) ev.dealt=2
  if(ev.dealt && s.intent==='stride' && s.reachLog.stride?.changed) ev.dealt+=20
  if(s.lured) {
    ev.dealt+=13
    ev.way='ABD'
    ev.title='誘いに乗った！'
  }
  if(stop && s.advanced && s.d>=2.5){
    ev.dealt+=s.foe==='bull'?rules.bull.stop:s.intent==='stride'?14:kick?5:3
  }
  if(stop){
    ev.halt=true
    if(['起こり','途中'].includes(ev.window)) ev.dealt+=2
  } else if(ev.dealt && ev.window==='引き際') ev.dealt+=4
  if(enter && ev.dealt) ev.halt=true
  if(!stop && ev.dealt && !s.lured) ev.title='受けて返した！'
  if(m.id==='scoop') ev.scoop=true
  if(ev.dealt && !s.lured) ev.way=['pendulum','catch'].includes(m.id)?'ABC':'SDA'
  ev.detail=s.style.holes[s.intent][0]
  const key='wait/'+s.intent
  const n=s.notes[key]??={name:intents[s.intent],observed:0}
  n.observed++
  award(s,ev,key,'迎え',s.style.holes[s.intent],enter||kick||s.d===2.5?[2.5,3,4]:[3,4],n.observed)
}
// The previous beat is public. Only resolution reveals the current entry or wind-up.
function opportunity(s,attack,enter) {
  if((s.turn && s.turn%8===0) || s.last?.taken) return '気の緩み'
  if(enter || s.intent==='shoot' || s.intent==='stride') return '途中'
  if(s.last?.reached && !s.last.halt) return '引き際'
  return attack?'起こり':null
}
function attacks(intent,turn){
  return !(intent==='stride' && turn<8) && !['guard','step','back','bait'].includes(intent)
}
export function matchesCard(c,intent,turn){
  if(c.kind==='攻め') return true
  if(c.kind==='返し') return intent===c.target
  return intent==='step' || attacks(intent,turn)
}
function spend(s,ev,index,r) {
  const [c]=s.hand.splice(index,1)
  // Leave the weakened card visible before a third consecutive cut.
  if(s.advanced && s.last?.group==='card') for(const other of s.hand) other.dull=true
  const matched=matchesCard(c,s.intent,s.turn)
  const delayed=s.foe==='wrestler' && s.intent==='delay' && c.kind==='迎え'
  const success=matched && !delayed && r()<Math.min(.97,.86+.05*(c.count-1)-(c.dull ? 0.24:0))
  ev.used=c
  const initiative=c.kind==='攻め'
  const power=initiative ? 26+(s.intent==='guard'?4:0)+(ev.window==='気の緩み'?6:0)
    : c.kind==='返し'?34:ev.window==='引き際'?32:26
  ev.dealt=success?Math.round(power*weight(s,c)):0
  if(success && !initiative) ev.halt=true
  if(matched) ev.way=!initiative && (s.lured || c.kind==='返し')?'ABD':'SDA'
  const rushed=weight(s,c)<.65 && s.d>=3 && s.intent!=='back' && s.intent!=='step'
  ev.taken=rushed?16:success?0:s.d>=3?15:0
  ev.title=success?(rushed?'受け流された':'穴を射抜いた！'):'見切られた'
  ev.detail=rushed?'浅い。返しを受けた':c.how
  if(delayed) ev.detail='フェイントで迎えを外された'
  if(!matched){
    ev.title='空振り'
    ev.detail=c.kind==='返し'?intents[c.target]+'は来なかった':'相手は入らなかった'
    ev.taken=ev.reached?10:0
    ev.exposed=true
  }
  for(const key of c.keys) s.closed[key]=true
  s.closed[c.routeId]=true
  s.cuts.push({round:round(s),beat:s.turn%8+1,kind:c.kind,how:c.how,dealt:ev.dealt})
}
// Resolve one simultaneous beat. State belongs to one match, with no shared random stream.
export function play(s,id) {
  const index=s.hand.findIndex(c=>c.key===id), card=s.hand[index]
  const m=card?{group:'card',id,name:card.how,reach:card.reach,pose:card.part==='body'?'body':'punch'}:moves[id]
  if(s.phase!=='play' || s.pending || !m || !legal(s,m)) throw Error('この拍では選べない '+id)
  const {group}=m, pad=s.foe==='pad', a=s.intent
  const shallow=a==='stride' && round(s)===1
  const attack=attacks(a,s.turn)
  const enter=a==='step', read=(!pad || group==='wait') && repeated(s,id)
  s.follow=null
  const r=random(s.seed+Math.imul(s.turn+1,104729))
  const ev={id,group,predict:s.predict,lured:s.lured,name:m.name,pose:m.pose,intent:a,d:s.d,cue:s.cue,dealt:0,taken:0,detail:''}
  if(attack||shallow) ev.reached=attack
  ev.window=opportunity(s,attack,enter)
  ev.way=group!=='hit'?null:pia[id]?'PIA':id==='trap'?'HIA':s.outside?'SAA':'SDA'
  let delta=enter?1:a==='back'?-1:0
  if(group==='probe') probe(s,ev,m,read,attack)
  if(group==='hit') strike(s,ev,m,read,attack,enter,r)
  if(group==='wait') {
    waitMove(s,ev,m,read,attack,enter)
    if(ev.break && (id==='push'||id==='scoop')) delta=s.d===4?0:1
  }
  if(group==='card') spend(s,ev,index,r)
  if(group==='foot') {
    ev.title=({in:'一歩、前へ',out:'距離を取る',steal:'間合いを盗んだ',circle:'外を取った',bounce:'息を整えた'})[id]
    if(id==='in') delta=1
    if(id==='out') {
      // When retreat becomes predictable the boxer cuts off the exit.
      delta=enter?0:-1
      if(read && enter) {
        delta=1
        ev.title='退き際を読まれた'
      } else if(enter) ev.title='追われて間合いは同じ'
    }
    if(attack) ev.taken=id==='out' && !read?9:a==='pair'?16:12
  }
  if(s.advanced) {
    if(id==='out' && s.track[0]===1) {
      delta=-1
      ev.title=s.d===2?'金網際に詰まった':'距離を取る'
    }
    if(s.d===1) {
      delta=2
      if(id!=='circle') ev.taken=18
      ev.title='金網際から押された'
    }
    if(a==='hooks' && ev.taken) ev.taken+=11
    if(s.foe==='bull' && enter && s.d>=2.5 && !ev.halt && !ev.break && !ev.dealt && group!=='wait')
      ev.taken=Math.max(ev.taken,13)
    if(a==='stride') {
      ev.detail=shallow?'踏み込みが浅い。届かない':'深く踏み込んだ！'
      if(!shallow) {
        delta=0
        if(ev.taken) ev.taken+=16
      }
    }
    if(a==='shoot' && !ev.halt && !ev.break && (!ev.dealt||group==='probe')){
      delta=5
      ev.taken=26
      ev.title='組まれた！'
    }
    if(a==='pin'){
      const escape=!read && (id==='push'||ev.dealt)
      delta=escape?-2:0
      ev.title=escape?'押さえを抜けた！':'押さえ込み'
      ev.taken=escape?0:17
    }
    if(s.predict===group){
      ev.title='癖を先回りされた'
      ev.detail=intents[a]
      ev.dealt=0
      ev.taken=rules.mirror.cost+(s.history.slice(-6).filter(h=>h.group===group).length>=4?rules.mirror.bias:0)
      ev.break=ev.lure=ev.scoop=ev.halt=false
    }
    if(read && s.d>=2.5) ev.taken=Math.max(20,ev.taken)
    if(s.foe==='wrestler' && s.d===3 && a==='jab' && ev.taken) ev.taken+=8
  }
  const recent=s.history.slice(-5)
  const pressing=recent.filter(h=>h.group==='hit').length>=2
  if(group==='hit' && pressing && !ev.bypass && s.d!==5 && (s.advanced || !s.history.slice(-8).some(e=>e.group==='probe'||e.group==='card'))){
    ev.dealt=0
    ev.break=ev.halt=false
    ev.title='連打を読まれた'
    ev.taken=Math.max(ev.taken,pad?40:17)
  }
  if(pad && group==='probe' && recent.filter(h=>h.group==='probe').length>=3) {
    ev.title='探りを読まれた'
    ev.taken=29
  }
  if(ev.halt && delta>0) delta=0
  if(group==='wait' && !ev.dealt) ev.way=null
  if(ev.way && ev.dealt && ev.window) ev.timing=ev.window+(id==='stop'?'を截った':'を打った')
  if(s.lesson) ev.truth='本当は「'+s.style.cues[a]+'」→ '+intents[a]
  if(ev.used) s.cuts.at(-1).dealt=ev.dealt
  if(ev.taken && s.outside && r()<.58) ev.taken=0
  if(ev.taken && s.open) ev.taken+=4
  if(pad) {
    ev.taken=Math.ceil(ev.taken*.55)
    if(group==='hit' && !ev.dealt && !s.broken && !s.cuts.length) ev.taken=Math.max(17,ev.taken)
    if(group==='card' && weight(s,ev.used)<.65) ev.taken=Math.max(16,ev.taken)
    if(group==='probe') s.fatigue+=21
  }
  if(s.wind>=6 && ev.taken) ev.taken+=2
  s.wind=clamp(s.wind+(id==='bounce'?-5:group==='hit'?2:-1),8)
  s.d=shift(s.d,delta,s.track)
  if(s.d===5 && a!=='shoot' && a!=='pin') s.d=4
  s.retreat=id==='out'
  s.lured=!!ev.lure
  s.scooped=!!ev.scoop
  s.outside=id==='circle'
  s.steal=id==='steal'
  s.guard=a==='pair'||a==='back'?'low':'high'
  s.broken=!!ev.break
  s.bonus=ev.break && ['slip','roll'].includes(id)
  s.open=!!ev.exposed
  s.score+=ev.dealt
  s.against+=ev.taken
  s.enemy=Math.max(0,s.enemy-ev.dealt)
  s.hp=clamp(100-s.against,100)
  s.fatigue=clamp(s.fatigue+1+(attack?1:0)+ev.dealt*(id==='shovel'||ev.used?.part==='body' ? 0.65:.22)+(id==='body'?4:0),100)
  const limit=rules[s.foe].dullAfter
  if(limit && group==='wait' && waiting(s)){
    for(const c of s.hand) if(c.kind==='迎え' && c.count>=limit) c.dull=true
  }
  remember(s,ev)
  s.turn++
  if(s.hp && s.enemy) s.follow=choices(ev,r)
  finish(s)
  return ev
}
// Old single-beat callers decline the optional chain by simply playing on.
export function follow(s,id) {
  const result=pursue(s,id)
  if(!s.enemy || !s.hp || s.turn===24) finish(s)
  else prepare(s)
  return result
}
function finish(s){
  if(!s.enemy || !s.hp || s.turn===24) {
    s.phase='end'
    s.winner=(!s.hp || !s.enemy)?Math.sign(s.hp-s.enemy):Math.sign(s.score-s.against)
    s.pending=null
  } else {
    if(s.turn%8===0) {
      s.phase='rest'
      s.fatigue=clamp(s.fatigue+9,100)
      s.wind=0
    }
    prepare(s)
  }
}
