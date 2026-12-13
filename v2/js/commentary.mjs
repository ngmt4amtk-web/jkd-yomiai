import {intents,heat,matchesCard} from './engine.mjs'
import {groups,legal} from './moves.mjs'

export const short={feint:'半拍ずらし',split:'中段のふり→下段',trap:'手を制して打つ',lure:'誘う',pendulum:'ペンデュラム',catch:'キャッチ→蹴り',place:'置きの下段蹴り'}
const cardWords={
  'パリーが大きい':'払う手が大きい','外からリード':'外側から前手で打つ',
  'ボディへ返す':'胴に打ち返す','下がり際に手が落ちる':'下がると手が落ちる',
  '踏み込んで前手':'一歩出て前手で打つ','脇へフック':'横から脇を打つ',
  '戻りに前手':'戻る時に前手で打つ','脇へ返す':'脇に打ち返す',
  '外からフック':'外側から横に打つ','打ち終わりが高い':'打った後に手が高い',
  '胴へ返す':'胴に打ち返す','ストップヒット':'出てくる所を打つ',
  '前進で顎が浮く':'出ると顎が上がる','入りに前手':'前進を前手で止める',
  '戻りに横蹴り':'戻る時に横から蹴る','起こりを截つ':'動き始めを止める',
  '掌で離す':'手のひらで押し離す','重心が流れる':'体が前に流れる',
  '外から前手':'外側から前手で打つ','半拍ずらす':'少し遅らせて打つ'
}
export const cardText=text=>cardWords[text]??text
export function when(c,compact=false){
  if(c.kind==='攻め') return compact?'相手が守る時に':'相手が守っている時に'
  if(c.kind==='返し') return compact?'相手の'+intents[c.target]+'に':'相手が'+intents[c.target]+'を出す時に'
  return '相手が来る時に'
}
export const counts=rec=>Object.entries(rec).map(([a,n])=>intents[a]+n+'回').join('・')
const ranked=rec=>Object.entries(rec).sort((a,b)=>b[1]-a[1])
// 迎え札の対象でも、フェイントと押さえ込みには待ちを勧めない。
const incoming=(a,turn)=>!!a&&a!=='delay'&&a!=='pin'&&matchesCard({kind:'迎え'},a,turn)
export function second(s){
  const rows=Object.entries(s.records).filter(([cue])=>!cue.includes(' ＋ '))
  if(!rows.length) return 'まだ単独の気配を見ていない。まず「覗く」で反応を探ろう。'
  const [cue,rec]=rows.sort((a,b)=>ranked(b[1])[0][1]-ranked(a[1])[0][1])[0]
  const [a]=ranked(rec)[0]
  const coming=incoming(a,s.turn)
  const advice=a==='stride'&&!coming?'第1ラウンドの突きは浅い。「覗く」で反応を確かめよう。':
    s.foe==='king'?'休憩で癖が変わる。もう一度、反応を確かめよう。':
    coming?'また来ると読んだら「待つ」で迎えよう。':
    a==='guard'?'また守りそうなら攻め札を狙おう。':'次は「覗く」で反応を確かめよう。'
  return '「'+cue+'」の後は'+counts(rec)+'。'+advice
}
// Only use observations available before the choice. Never peek at s.intent.
export function suggest(s,waitId){
  if(s.d===5) return '組まれている。「待つ」で押し離すか「打つ」で抜けよう。'
  if(s.d===1) return '金網際だ。「間合い」から「回る」で逃げよう。'
  if(s.cue.length>1) return '片方は嘘。攻めが来ると読むなら「待つ」、迷ったら「覗く」。'
  const rec=s.records[s.cue[0]]
  const [[a,n]=[],next]=rec?ranked(rec):[]
  const recent=s.history.slice(-3)
  const repeats=id=>recent.filter(e=>e.id===id).length>=(s.foe==='king'?1:2)
  const coming=incoming(a,s.turn)
  const card=a&&s.hand.find(c=>legal(s,c)&&heat(s,c)!=='弱'&&matchesCard(c,a,s.turn)&&
    (c.kind!=='攻め'||a==='guard')&&(c.kind!=='迎え'||coming))
  if(card) return intents[a]+'と読むなら「'+card.kind+'札」。今は効きが'+heat(s,card)+'。'
  if(s.d===2&&!s.steal&&!coming){
    if(repeats('fake')) return '同じふりは読まれる。「間合い」で一歩近づこう。'
    return 'まだ遠い。「覗く」で踏み込むふりをして反応を見よう。'
  }
  if(s.broken&&(s.d>2||s.steal)) return '相手が崩れた。「打つ」で今の隙を狙おう。'
  if(a==='stride'&&!coming) return '今の踏み込み突きは浅い。「覗く」で反応を見よう。'
  if(s.lured) return '誘った直後だ。「待つ」で攻めを迎えよう。'
  if(s.history.slice(-5).filter(e=>e.group==='wait').length>=3)
    return '待ち続けると読まれる。「間合い」から「回る」で変化をつけよう。'
  if(coming&&n> (next?.[1]??0)){
    if(repeats('stop')) return '同じ待ち方は読まれる。「間合い」で回ってみよう。'
    return 'また'+intents[a]+'なら「待つ」'+(waitId==='stop'?'で先回りしよう。':'。技名からストップヒットを選ぼう。')
  }
  if(s.history.slice(-5).filter(e=>e.group==='probe').length>=3)
    return '何度も覗くと読まれる。「間合い」で回り、次の一打を強くしよう。'
  if(a==='guard'&&s.history.slice(-5).filter(e=>e.group==='hit').length<2)
    return 'また守るなら「打つ」で狙おう。連打は読まれやすい。'
  return '「覗く」で反応を探ろう。上の技名を押すと別の技に替えられる。'
}

function probeReason(e){
  if(e.box===1) return '隙あり。'+(e.found?cardText(e.found.why):'守りが動いた')+'。'
  if(e.box===0) return '反応なし。守りを崩せなかった。'
  if(e.exposed&&!e.taken) return '返された。遠くて届かなかったが、次に隙が残る。'
  const reason=e.detail.endsWith('で返す')?'探りに合わせて'+e.detail.slice(0,-3)+'で返された':'探りを読まれて返された'
  return reason+'。'
}
function reason(e,before,after){
  if(e.predict===e.group) return '同じ行動の癖を読まれ、先回りされた。'
  if(e.d===1) return e.taken?'金網際で逃げ場を失った。':'金網際を抜けた。'
  if(e.intent==='pin') return after.d===5?'押さえを抜けられなかった。':'押さえを抜けて離れた。'
  if(e.intent==='shoot'&&after.d===5) return (e.group==='probe'?probeReason(e):'')+'飛び込みを止められず、組まれた。'
  if(e.intent==='stride'&&e.exposed&&!incoming(e.intent,before.turn)&&(e.used?.kind==='迎え'||e.id==='stop'))
    return '踏み込みが浅く、届かない突きを迎えて空振り。次に隙が残る。'
  if(e.used){
    const c=e.used
    if(!matchesCard(c,e.intent,before.turn)){
      const target=c.kind==='返し'?intents[c.target]:'攻め'
      return target+'を待って空振り。'+(e.taken?'別の攻めが当たった。':'次に隙が残る。')
    }
    const power=heat(before,c)
    const why=c.dull?'札が鈍り':before.broken?'相手が崩れ':power==='弱'?'相手が元気で':'相手が疲れ'
    const hit=e.intent==='guard'?'守りの隙に命中。':'札が当たった。'
    const miss=e.detail.includes('フェイント')?'フェイントで外された。':'札を見切られた。'
    const timing=e.timing==='気の緩みを打った'?'気の緩みを打った。':''
    return why+'、効きは'+power+'。'+timing+(e.dealt?hit:miss)+(e.taken?'直後の隙に反撃された。':'')
  }
  if(e.group==='probe'){
    let line=probeReason(e)
    if(e.title==='探りを読まれた') line+='覗きすぎて反撃された。'
    else if(e.taken&&e.box!==-1) line+='探っている間に攻め込まれた。'
    if(e.detail.includes('鈍った')) line+='同じ所を覗き、札が鈍った。'
    return line
  }
  if(e.group==='foot'){
    const movement=after.d===e.d?'間合いは同じ。':'間合いが'+e.d+'から'+after.d+'に変わった。'
    return (e.taken?'移動中に攻め込まれた。':e.id==='circle'?'回って次の一打が強くなる。':e.id==='steal'?'次だけ一歩近くから届く。':'')+movement
  }
  if(e.group==='wait'){
    if(e.taken) return e.title==='受けが合わない'?'選んだ受けが相手の攻めに合わなかった。':
      e.lure?'誘った隙を突かれた。':e.intent==='delay'?'フェイントに釣られた。':'待ち方を読まれて反撃された。'
    if(e.lure) return '誘いをかけた。次は待って返す機会。'
    if(e.exposed) return '相手が来ず空振り。次はあなたに隙が残る。'
    if(e.halt) return '入ってくるところを迎え撃った。'
    if(e.break) return '攻めを受けて相手を崩した。'
    return e.title==='待ちを読まれた'?'待ち方を読まれた。':'攻めが来なかった。'
  }
  if(e.dealt) return (e.halt?'先に当てて動きを止めた。':e.intent==='guard'?'守りを破って命中。':'一打が届いた。')+(e.taken?'同時に相手の攻めも届いた。':'')
  if(e.title.includes('読まれた')) return '繰り返しを読まれた。'+(e.taken?'打ち終わりに反撃された。':'')
  return e.taken?'攻めを止められず、打ち終わりを狙われた。':'守られて当たらなかった。'
}
function points(e){
  return (e.dealt?'あなたに'+e.dealt+'点。':'')+(e.taken?'相手に'+e.taken+'点。':'')
}
export function describe(e,before,after){
  const move=e.used?e.used.kind+'札（'+cardText(e.used.how)+'）':groups[e.group]+'（'+(short[e.id]||e.name)+'）'
  const counter=e.intent==='guard'&&e.taken?'から反撃':''
  const actions='あなた：'+move+'／相手：'+intents[e.intent]+counter
  const gain=e.found?e.found.kind+'の札を手に入れた。'+when(e.found)+'切ると効く。':''
  const truth=e.truth?e.truth.replace('→ ','で')+'。':''
  return {actions,outcome:'→ '+truth+reason(e,before,after)+points(e)+gain}
}
export function describeFollow(e,prior){
  const why=e.title==='追撃を読まれた'?'追撃を読まれた。':e.dealt?'崩れを突いた。':e.taken?'追撃を返された。':'立て直されて外れた。'
  return {actions:prior.actions+'／追撃：'+e.name,outcome:prior.outcome+why+points(e)}
}
