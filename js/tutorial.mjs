// ミット持ちの第1ラウンド。追撃は「追わずに構える」を選ぶ。
export const tutorialSeed=4
const script=[
  ['fake','まず「覗く」。踏み込むふりで、相手の反応を見よう。'],
  ['stop','同じ気配で前は踏み込んだ。「待つ」で迎えよう。'],
  ['place','初めての気配。「覗く」で下段への反応を見よう。'],
  ['in','「間合い」で一歩近づこう。3ならジャブも届く。'],
  ['feel','前はガード。「覗く」で今度はジャブへの反応を探ろう。'],
  ['fake@2/high','ガードが2回。相手も疲れた。効きが強い「攻め札」を押そう。'],
  ['stop','気配が二つ。片方は嘘。札は外すと失うので、まず「待つ」で踏み込みかを試そう。'],
  ['lead','嘘の方に乗せられた。二つ出たら外れもある。本当の気配はガードが続いた。「打つ」で守りを破ろう。']
]
export function lesson(s){
  if(s.foe!=='pad'||s.turn>=script.length) return null
  const [id,tip]=script[s.turn]
  return {id,tip}
}
