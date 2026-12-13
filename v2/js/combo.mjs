// Each choice names its change of line. The player sees only the collapse and the choices.
const routes={
  lead:['ストレートリード','中央へ・着地前に後ろ足で押す','中央が空いた','punch'],
  back:['バックフィスト','上へ・プッシュで近づく','後ろへ下がった','punch'],
  cross:['リアクロス → フック','反対側へ・直線から弧へ','頭が外へ流れた','cross'],
  elbow:['リードエルボー','内へ・二歩で帯4へ','前に折れた','elbow',4],
  kick:['フックキック → バックステップ','下へ・蹴って離れ、追いを待つ','ガードが上がった','kick',2.5],
  shovel:['シャベルフック → フック','下から上へ','肘が浮いた','body'],
  snap:['ストレートリード','引いた頭を戻して中央へ','中央が空いた','punch'],
  roll:['リアクロス','肩を返して反対側へ','頭が外へ流れた','cross'],
  hook:['リードフック','外から回す','正面を固めた','hook']
}
const directions=[['後ろへ下がった','正面を固めた'],['頭が外へ流れた','ガードが上がった'],['前に折れた','肘が浮いた','中央が空いた']]
const chains={
  lead:['cross','elbow','shovel'],hookkick:['lead','shovel','hook'],side:['back','cross','elbow'],
  backfist:['kick','cross','elbow'],weave:['shovel','hook'],snap:['snap','hook'],roll:['roll','shovel'],
  shovel:['hook','cross'],hook:['shovel','elbow'],elbow:['shovel','hook'],upper:['hook','cross']
}
export function choices(ev,r) {
  const single=ev.group==='hit' && ['SDA','SAA'].includes(ev.way)
  const counter=['snap','roll','weave'].includes(ev.id) && ev.way!=='ABD'
  if(!(counter && ev.break) && !(ev.dealt && (single || ev.group==='card'))) return null
  const ids=chains[ev.id]??(ev.d>=4 || ev.used?.part==='body'?['hook','cross']:['back','kick','elbow'])
  return {collapse:routes[ids[Math.floor(r()*ids.length)]][2],
    options:ids.map(id=>({id,name:routes[id][0],line:routes[id][1]}))}
}
export function chaseRead(s){
  const recent=s.history.slice(-6,-1)
  return recent.filter(h=>h.follow && h.group!=='card').length>=2 ||
    (recent.some(h=>h.follow) && recent.filter(h=>h.group==='hit').length>=2 && s.last.group==='wait')
}
export function pursue(s,id) {
  const {follow:f,last:e}=s
  if(!f?.options.some(opt=>opt.id===id)) throw Error('追撃を選ぶ')
  const [name,,,pose,to]=routes[id]
  const index=f.options.findIndex(o=>routes[o.id][2]===f.collapse)
  const reverse=s.style.reverse===directions.findIndex(group=>group.includes(f.collapse))
  const target=f.options[(index+Number(reverse))%f.options.length]
  const learned=chaseRead(s)
  const hit=!learned && id===target.id
  const rec=s.recoveries[f.collapse]??={same:0,reverse:0}
  rec[reverse?'reverse':'same']++
  const dealt=hit?8:0, taken=learned?30:!hit && ['wrestler','king','mirror'].includes(s.foe)?8:0
  const result={name,pose,d:s.d,dealt,taken,break:hit,way:'ABC',title:learned?'追撃を読まれた':hit?'連携！':taken?'返された':'立て直された',detail:reverse?'逆へ立て直した':name,reverse}
  e.follow=result
  e.way='ABC'
  e.dealt+=dealt
  e.taken+=taken
  s.broken=hit
  s.retreat=hit && id==='kick'
  if(hit && to) s.d=to
  s.score+=dealt
  s.against+=taken
  s.enemy=Math.max(0,s.enemy-dealt)
  s.hp=Math.max(0,100-s.against)
  s.fatigue=Math.min(100,s.fatigue+dealt*.22)
  s.follow=null
  return result
}
