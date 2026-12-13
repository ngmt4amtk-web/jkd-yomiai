import {bands,ranges} from './moves.mjs'

export const profiles={
  pad:['瀬野 灯','稽古','ミット持ち','構えた両手で、箱の読み方を伝える。'],
  boxer:['朔 玄馬','ボクシング','待ちの名人','探りに合わせ、鋭い右を返す。'],
  bull:['荒瀬 岳','ブルファイター','前進の重戦車','顎を上げて詰め、金網まで追う。'],
  kicker:['七瀬 弦','キックボクシング','鉄の脛','遠くから蹴る。狙いは足の戻り。'],
  wrestler:['岩城 豪','レスリング','組みの壁','膝が沈めば、胴へ飛び込む。'],
  king:['黒江 迅','総合','無差別の王者','一度見せた間合いさえ、罠にする。'],
  mirror:['鏡野 澪','截拳道','鏡','同門。あなたの多い手を先に読む。']
}
export const foes=Object.fromEntries(Object.entries(profiles).map(([k,p])=>[k,p[0]]))
export function trackFor(foe) {
  if(foe==='bull') return bands.slice(0,-1)
  if(foe==='wrestler') return bands.slice(1)
  return ['king','mirror'].includes(foe)?bands:ranges
}
export const extra={
  delay:['フェイントから打撃','視線だけが走る','戻りが遅れる','半拍ずらす'],
  hooks:['フック連打','顎が上がる','前進で顎が浮く','入りに前手'],
  low:['下段蹴り','腰が開く','足の戻りが遅い','戻りに横蹴り'],
  front:['前蹴り','前膝が浮く','蹴る前に開く','起こりを截つ'],
  shoot:['胴への飛び込み','膝が沈む','頭が下がる','下段で止める'],
  pin:['押さえ込み','肩が密着する','前手が塞がる','掌で離す'],
  stride:['踏み込み突き','後ろ足が伸びる','重心が流れる','外から前手'],
  intercept:['ストップヒット','前手が伸びる','戻りが低い','角度を変える'],
  bait:['誘い','胸が開く','構えが緩む','間をずらす']
}
export function adapt(s,r) {
  const {style,foe}=s
  for(const [id,[,cue,why,how]] of Object.entries(extra)){
    style.cues[id]=cue
    style.holes[id]=[why,how,id==='shoot'?'body':'head']
  }
  if(foe==='bull'){
    style.cues.step='顎が上がる'
    style.cues.hooks='両肩が前に出る'
    style.holes.step=style.holes.hooks
  }
  if(foe==='kicker'){
    const slow=r()<.5
    style.cues.low=slow?'前足が浮く':'腰が開く'
    style.holes.low=style.holes.front=style.holes[slow?'low':'front']
  }
  if(foe==='wrestler' && r()<.5) style.cues.shoot='目線が下がる'
}
// Select before input. A mirror never sees this beat's choice.
export function plan(s,p,r) {
  const {d,foe,history:h}=s
  if(d===5) return 'pin'
  if(d<2.5) return 'step'
  if(foe!=='mirror' && waiting(s) && !s.lured &&
     !h.slice(-rules[foe].gap).some(e=>e.intent==='delay')) return 'delay'
  const attack=p<.8+s.style.press
  if(foe==='bull') return d===4?'hooks':p<.93||s.retreat?'step':'guard'
  if(foe==='kicker') {
    if(d===4) return p<.6?'back':'pair'
    return attack?(r()<.6?'low':'front'):d===3?'back':'guard'
  }
  if(foe==='wrestler'){
    if(d<3) return p<.9?'step':'guard'
    return p<.67?'shoot':p<.92?'jab':'guard'
  }
  if(foe==='mirror'){
    const counts={}
    const last=h.at(-1)
    const miss=last?.predict && last.group!==last.predict?last.predict:null
    for(const e of h.slice(-6).reverse()) if(e.group!==miss) counts[e.group]=(counts[e.group]||0)+1
    const recent=h.slice(-6).map(e=>e.group)
    const loop=recent.length===6 && recent[0]===recent[4] && recent[1]===recent[5] && recent[2]!==miss
    const most=loop?recent[2]:Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]
    if(most && (loop || miss || counts[most]>=3 || (recent.length===2 && counts[most]===2))){
      s.predict=most
      return {probe:'intercept',wait:'bait',foot:'low',hit:'intercept',card:'intercept'}[most]
    }
    return attack?(d===2.5?'low':r()<.5?'pair':'shoot'):'step'
  }
  if(p<s.style.feint) return 'delay'
  if(d===2.5) return p<s.style.feint+s.style.stride?'stride':r()<.7?'low':'step'
  return p<.26?'shoot':p<.58?'pair':p<.77?'front':p<.92?'back':'guard'
}

// Secondary actions are fixed at the draw. Advance the cadence only on
// resolved beats, since a follow-up can cause the next plan to be rebuilt.
export const variation={pad:0,boxer:2,bull:3,kicker:4,wrestler:5,king:6,mirror:6}
export const stamina={pad:100,boxer:100,bull:115,kicker:120,wrestler:116,king:125,mirror:155}
export function habits(s,r){
  const t=s.style
  t.mix={}
  const alternatives={
    step:['guard'],guard:['step'],back:['jab','step'],jab:['guard','step'],pair:['back','guard'],
    hooks:['guard','jab'],low:['guard','step'],front:['guard','step'],shoot:['jab','guard'],
    stride:['low','step'],bait:['low','step'],intercept:['low','step'],delay:['step','guard']
  }
  for(const id of Object.keys(t.cues)){
    const options=alternatives[id]
    if(options) t.mix[id]={other:options[Math.floor(r()*options.length)],phase:Math.floor(r()*20),seen:0}
  }
  // The first prediction demonstrates the response before feinting.
  for(const id of ['intercept','bait']) if(t.mix[id]) t.mix[id].phase=6+Math.floor(r()*14)
  if(['wrestler','king','mirror'].includes(s.foe)) t.reverse=Math.floor(r()*3)
  if(s.foe==='king'){
    t.stride=.72
    t.feint=.05
    t.changes=[0,1].map(()=>['cues','stride','feint'][Math.floor(r()*3)])
  }
}
export function changeRound(s){
  const t=s.style, change=t.changes[s.turn/8-1]
  if(change==='cues') [t.cues.stride,t.cues.low]=[t.cues.low,t.cues.stride]
  if(change==='stride') t.stride=t.stride> .5 ? .38:.72
  if(change==='feint') t.feint=t.feint> .1 ? .05:.24
}
export function mix(s,main){
  const pair=s.style.mix[main], rate=variation[s.foe]
  if(!pair || !rate || s.d<2.5 || s.lured) return main
  return (pair.phase+pair.seen*rate)%20<rate?pair.other:main
}
export function waiting(s){
  const h=s.history.slice(-5)
  return h.length>=rules[s.foe].from && h.filter(e=>e.group==='wait').length>=.6*h.length
}

export const rules={
  pad:{from:5,cost:55},boxer:{from:5,cost:18},
  bull:{stop:18,from:4,cost:16,gap:1},
  kicker:{from:3,cost:24,gap:1,pendulum:19,dullAfter:3},
  wrestler:{from:5,cost:5,gap:2,dullAfter:2},
  king:{from:4,cost:12,gap:1,pendulum:17,dullAfter:3},
  mirror:{counter:32,bias:18,from:3,cost:28,pendulum:42,dullAfter:3}
}
