import {actions,groups,bandText,pia,ways,bands,labels} from './moves.mjs'

export const seconds=[
  '危ない箱も、返しの準備があれば開けられる。',
  '当てに行くな。覗け。まずは反応を見るんだ。',
  'いい札も元気なうちは受け流される。疲れか崩れを待て。',
  'まず2枚。どちらを切るか、息と間合いで決めよう。',
  '当たりは一度取ると空になる。同じ筋は二度通らない。',
  '截とは、相手が入る瞬間を止めること。起こり、動きの途中、引き際、気の緩みを見よう。',
  '2.5は長い一打だけが届く帯。相手のジャブはまだ届かない。',
  '遠すぎると反応はない。深すぎると返される。'
]
export function help(icon) {
  const steps=[
    ['probe','覗いて、箱を開ける','＋ 穴が開く　0 守るだけ　− 返される'],
    ['note','癖を見つけて、手札に','＋は1回、同じ−は2回。待っても札になる。'],
    ['pulse','朱が強く、気配が合う拍に切る','疲れと崩れが好機。同じ箱を覗くと鈍る。'],
    ['wait','気配が二つなら、どちらかが嘘','読みノートで、前に見た動きと照らそう。']
  ]
  return `<div class="learn">${steps.map(([sym,t,d])=>`<section>${icon(sym)}<div><b>${t}</b><p>${d}</p></div></section>`).join('')}
    <details class="timing"><summary>札の切り時と四つの機会</summary>
      <p>攻め札は自分から仕掛け、守りの癖を突く。返し札は札に書かれた技だけ、迎え札は相手の攻めか入りに合う。返し・迎えの拍を読み違えると次の拍に隙が残る。</p>
      <ul><li><strong>起こり</strong>　気配から攻めの準備を読み、ストップヒット。</li>
      <li><strong>途中</strong>　踏み込み中もストップヒットが強い。截てば距離は詰まらない。</li>
      <li><strong>引き際</strong>　空を切った後の戻り。続く攻めに迎え札か受けからの返しを合わせる。</li>
      <li><strong>気の緩み</strong>　休憩明けの一拍と相手が当てた直後。攻め札と単発が強い。</li></ul>
      <p>待ち続けると迎え札が鈍る相手もいる。組みの壁はフェイントで迎え札を外す。</p>
    </details>
    <h3>距離の帯</h3><div class="bands compact">${bands.map((d,i)=>`<div class="${d===2.5?'long here':''}"><b>${d}</b>${labels[i]}</div>`).join('')}</div>
    <p>2.5は長い武器だけが届く。帯5では組まれる。</p>
    <h3>五つの攻め筋</h3>
    ${[['SDA / SAA','単発。外を取れば角度がつく。'],['ABC','当てたら方向を変えて追撃。'],['HIA','近くで手を制す。'],['PIA','読まれた技をずらして通す。'],['ABD','誘って、次の拍に迎え撃つ。']].map(([k,t])=>`<div class="key"><b>${k}</b>${t}</div>`).join('')}
    <p class="tip">下のボタンで1拍。技名 ▾ で技を替える。</p></div>`
}
export function use(m) {
  if(pia[m.id]) return 'PIA'
  if(['trap','scoop'].includes(m.id)) return 'HIA'
  if(m.group==='hit') return 'SDA / SAA → ABC'
  if(m.group==='probe') return '札 → ABC'
  if(m.group==='foot') return m.id==='circle'?'SAA':'間合い → SDA'
  if(['snap','weave','roll','pendulum','catch'].includes(m.id)) return 'ABC / ABD'
  return m.id==='lure'?'ABD':'SDA / ABD'
}
export function catalogue() {
  return `<div class="catalogue"><p class="legend">${Object.entries(ways).map(([k,v])=>k+' '+v).join('　')}</p>
    ${['hit','wait','probe','foot'].map(g=>`<h3>${groups[g]}</h3>
      <ul>${actions.filter(m=>m.group===g).map(m=>`<li><strong>${m.name}</strong><small>帯 ${m.id==='out'?'2〜4':bandText(m.reach)}　${use(m)}</small>${m.detail}</li>`).join('')}</ul>`).join('')}
    <h3>セコンドの言葉</h3>${seconds.map(t=>`<blockquote>${t}</blockquote>`).join('')}</div>`
}
