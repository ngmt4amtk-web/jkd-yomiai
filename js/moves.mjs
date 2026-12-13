export const bands = [1,2,2.5,3,4,5]
export const ranges = bands.slice(1,-1)
export const labels = ['圏外','遠間','ロング','ミドル','クローズ','接触']
export const groups = {probe:'覗く',foot:'間合い',hit:'打つ',wait:'待つ',card:'手札'}
export const moves = {}
const long = [2.5,3], mid = [3], near = [4]
function add(group, entries) {
  for (const [id,name,reach,detail,pose='punch',power=0] of entries)
    moves[id]={id,group,name,reach,detail,pose,power}
}
add('probe',[
  ['feel','探りのジャブ',mid,'短い前手で返しを見る。'],
  ['finger','フィンガージャブ',long,'指先が届く、いちばん遠い手。'],
  ['fake','踏み込みのふり',[2,2.5,3],'前足で一歩入る気配を見せる。','step'],
  ['body','ボディへの探り',[3,4],'胴に触れ、守りが下がるかを見る。','body'],
  ['place','置きの下段サイドキック',long,'前足を置き、入り方を見る。','low']
])
add('foot',[
  ['in','詰める',[1,2,2.5,3],'プッシュステップで一帯近くへ。','step'],
  ['steal','盗む',[1,2,2.5,3],'スティールステップ。次の一拍だけ一帯近くから届く。','step'],
  ['out','下がる',[2.5,3,4],'バックステップで一帯遠くへ。','back'],
  ['circle','回る',bands.slice(0,-1),'カービングステップ。次の単発を外から強く打てる。','dodge'],
  ['bounce','弾む',bands.slice(0,-1),'バウンスステップで様子を見る。息が少し戻る。','bounce']
])
add('hit',[
  ['lead','ストレートリード',long,'後ろ足の回転で前手をまっすぐに。','punch',9],
  ['backfist','バックフィスト',long,'小さな弧を描く。軌道の短さが速さ。','punch',8],
  ['hookkick','フックキック',long,'前足の甲で当て、構えに戻る。','kick',11],
  ['side','下段サイドキック',long,'踵を低く置いて踏み込みを止める。','low',10],
  ['groin','グローインキック',long,'構えを保ったまま遠くから足を伸ばす。','low',9],
  ['jab','ジャブ',mid,'短く止めてリズムを作る。','punch',7],
  ['cross','リアクロス',mid,'後ろ手の直突き。拳からつま先まで一直線。','cross',12],
  ['screw','コークスクリューフック',mid,'腕をまっすぐ出し、途中で肘を跳ね上げる。','hook',11],
  ['shovel','シャベルフック',near,'脇を締め、足の回転で斜め上へすくう。','body',11],
  ['hook','リードフック',near,'足、腰、前手の順に回す。','hook',10],
  ['upper','アッパーカット',near,'下から真上へ突き抜ける。','hook',12],
  ['elbow','リードエルボー',[4,5],'距離を詰め、体ごとぶつかる。','elbow',13],
  ['oblique','オブリークキック',long,'後ろ重心で前足の裏を押し出す。前進を止めて崩す。','low',5],
  ['trap','手を制して打つ（トラップ）',[4,5],'前手を押さえ、動けない間に打つ。高い構えと組みに。','punch',12],
  ['feint','フェイント→本打（半拍ずらし）',long,'読まれたストレートリードを半拍遅らせる。','punch',7],
  ['split','中段フックキックのふり→下段サイドキック',long,'同じ膝の形から分け、読まれた下段を通す。','low',8]
])
add('wait',[
  ['stop','ストップヒット',ranges,'入る瞬間を前手で止める。動かなければ空振り。','punch'],
  ['snap','スナップバック',ranges,'足を残し、頭を引いてすぐ戻す。','back'],
  ['slip','スリッピング',ranges,'上体をずらし、次の一打に重さを乗せる。','dodge'],
  ['roll','ショルダーロール',ranges,'肩で滑らせ、返しのクロスにつなぐ。','guard'],
  ['push','ショビング',[2.5,3,4,5],'掌で押して入る。接触からは押し離す。','punch'],
  ['scoop','スクーピング',[3,4],'腕に指を掛け、接触を残して崩す。次のトラップが強くなる。','guard'],
  ['lure','誘う（わざと標的を見せる）',ranges,'次の拍に攻めを引き出し、待って返す。','back'],
  ['pendulum','ペンデュラムシャッフル→サイドキック',long,'上体を残して足を入れ替え、蹴りの戻りに横蹴りを返す。','low'],
  ['weave','ボブ＆ウィーブ',[3,4],'膝でＵ字を描いて潜り、反対側へ。手を先に出す。','dodge'],
  ['duck','ダッキング',[3,4],'膝を抜いて真下へ。下げすぎると膝の的。','dodge'],
  ['catch','キャッチ→グローインキック',[3,4],'ジャブを掌で受け、入られた分だけ下がって蹴り返す。','low']
])
export const pia={feint:'lead',split:'side'}
export const ways={SDA:'単一直接',SAA:'単一角度',ABC:'連携',HIA:'手を制す',PIA:'段階的',ABD:'誘い'}
export const actions=Object.values(moves)
export const bandText = a => a.length===1 ? String(a[0]) : bands.indexOf(a.at(-1))-bands.indexOf(a[0])===a.length-1 ? a[0]+'〜'+a.at(-1) : a.join('・')
export const shift = (d,n,track=ranges) => track[Math.min(track.length-1,Math.max(0,track.indexOf(d)+n))]
export const effective = s => shift(s.d,+s.steal,s.track)
export function legal(s,m) {
  if(m.id==='trap' && s.d<4) return false
  if(m.id==='out' && s.d===2) return s.track?.[0]===1
  return m.reach.includes(m.group==='foot'?s.d:effective(s))
}
