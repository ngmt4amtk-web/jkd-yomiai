import {actions,groups,bandText,pia,ways} from './moves.mjs'

export function displayDetail(m) {
  return m.detail.replaceAll('一帯近くへ','一段階近くへ').replaceAll('一帯近くから','一段階近くから').replaceAll('一帯遠くへ','一段階遠くへ')
}
export function help(icon) {
  const sections=[
    ['pulse','勝ち方','相手の体力を0にすれば勝ちです。3ラウンド、各8拍が終わるまで決着しなければ、与えたダメージの合計が得点になり、得点の高い方が勝ちます。'],
    ['wait','1拍の流れ','相手の気配と間合いを見て、下のボタンから行動を選びます。1回行動すると1拍が進み、相手も動いて結果が表示されます。'],
    ['probe','4つのボタン','「覗く」は相手の反応を探り、「間合い」は距離を変えます。「打つ」は攻撃、「待つ」は相手の動きに合わせます。上の技名から使う技を変えられます。間合いの技は選ぶとすぐ実行されます。'],
    ['note','気配と読みノート','気配は相手が動く前のクセで、試合ごとに変わります。下の記録で「踏み込み」が多ければ、「待つ」で迎えるチャンスです。二つ出たら片方は嘘です。読みノートには二つ同時に出たときの記録も残ります。'],
    ['probe','札','覗いて隙があれば攻め札、同じ条件で2回返されると返し札、迎え撃つと迎え札を得ます。守りには攻め札、指定の技には返し札、攻めや踏み込みには迎え札を、札の間合いで一度だけ使えます。',
      '「元」は見つけたきっかけで、確かめた回数が多いほど当たりやすい一方、同じ所を覗き直すと札が鈍ります。相手の息は疲れの目安で、息が荒いほど札がよく効き、相手が崩れた時も効きが増します。'],
    ['pulse','間合い','数字が大きいほど近くなります。2.5（ロング）では長い技だけが届き、普通のジャブはまだ届きません。5は接触する距離です。']
  ]
  return `<div class="learn">${sections.map(([sym,t,...paragraphs])=>`<section>${icon(sym)}<div><b>${t}</b>${paragraphs.map(p=>`<p>${p}</p>`).join('')}</div></section>`).join('')}
    <details class="timing"><summary>札の切り時と四つの機会</summary>
      <p>攻め札は自分から仕掛け、守りの癖を突く。返し札は札に書かれた技だけ、迎え札は相手の攻めか入りに合う。返し・迎えの拍を読み違えると次の拍に隙が残る。</p>
      <ul><li><strong>起こり</strong>　気配から攻めの準備を読み、ストップヒット。</li>
      <li><strong>途中</strong>　踏み込み中もストップヒットが強い。截てば距離は詰まらない。</li>
      <li><strong>引き際</strong>　空を切った後の戻り。続く攻めに迎え札か受けからの返しを合わせる。</li>
      <li><strong>気の緩み</strong>　休憩明けの一拍と相手が当てた直後。攻め札と単発が強い。</li></ul>
      <p>待ち続けると迎え札が鈍る相手もいる。組みの壁はフェイントで迎え札を外す。</p>
    </details>
    <details><summary>もっと知りたい人へ</summary><h3>五つの攻め筋</h3>
    ${[['単発','一つの技で打つ。外を取れば角度がつく。'],['連携','当てたら方向を変えて追撃する。'],['手を制す','近くで相手の手を押さえて打つ。'],['段階的な攻め','読まれた技をずらして通す。'],['誘い','相手を誘い、次の拍に迎え撃つ。']].map(([k,t])=>`<div class="key"><b>${k}</b>${t}</div>`).join('')}</details></div>`
}
function use(m) {
  if(pia[m.id]) return 'PIA'
  if(['trap','scoop'].includes(m.id)) return 'HIA'
  if(m.group==='hit') return 'SDA / SAA → ABC'
  if(m.group==='probe') return '札 → ABC'
  if(m.group==='foot') return m.id==='circle'?'SAA':'間合い → SDA'
  if(['snap','weave','roll','pendulum','catch'].includes(m.id)) return 'ABC / ABD'
  return m.id==='lure'?'ABD':'SDA / ABD'
}
export function catalogue() {
  return `<div class="catalogue"><p class="legend">${Object.entries(ways).map(([k,v])=>v+'（'+k+'）').join('　')}</p>
    ${['hit','wait','probe','foot'].map(g=>`<h3>${groups[g]}</h3>
      <ul>${actions.filter(m=>m.group===g).map(m=>`<li><strong>${m.name}</strong><small>間合い ${m.id==='out'?'2〜4':bandText(m.reach)}　${use(m).replace(/[A-Z]+/g,k=>ways[k]+'（'+k+'）')}</small>${displayDetail(m)}</li>`).join('')}</ul>`).join('')}</div>`
}
