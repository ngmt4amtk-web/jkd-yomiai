// One decision per exchange. 0 = outside, 1 = long, 2 = close.
// Select the next tell only after contact. The current tell is binding.
export const goal=5
export const roster={
  boxer:['朔 玄馬','ボクシング',['jab','guard','jab','rush']],
  bull:['荒瀬 岳','突進型',['rush','rush','jab','guard']],
  kicker:['七瀬 弦','キックボクシング',['kick','jab','kick','rush']],
  wrestler:['岩城 豪','レスリング',['grab','rush','grab','guard']],
  king:['黒江 迅','総合格闘技',['kick','grab','rush','jab','guard']],
  mirror:['鏡野 澪','截拳道',['jab','guard','rush','kick']]
}
export const tells={
  opening:['ガードが下がった','hit','相手をタップ'],
  corner:['背中がフェンスについた','in','懐に入って抜けよう'],
  far:['まだ届かない','in','一歩、近づこう'],
  rush:['相手が踏み込んでくる','hit','出てくるところに合わせよう'],
  jab:['相手の拳が来る','back','下がってかわそう'],
  guard:['相手がガードを固めた','in','懐に入ろう'],
  grab:['相手が組みに来る','back','一歩引こう'],
  kick:['相手が蹴ろうとしている','in','蹴りが伸びる前に入ろう']
}
export const guide=s=>tells[s.cue][1]
export function begin(id='boxer'){
  if(!Object.hasOwn(roster,id)) throw new Error('Unknown opponent')
  return {id,range:1,cue:'opening',you:0,foe:0,turn:0,end:null,last:null}
}

export function play(s,action,dice=Math.random){
  if(s.end||!['hit','in','back','wait'].includes(action)) return null
  const {cue,range,id}=s
  const hit=action==='hit', enter=action==='in', back=action==='back'
  const next={...s,turn:s.turn+1,last:action}
  const ev={next,action,pose:hit?'punch':enter?'step':back?'back':'',enemy:'',result:'',point:0}
  function set(r,c,text){
    next.range=r
    next.cue=c
    ev.result=text
  }
  function threat(){
    if(hit && s.last==='hit') return id==='mirror'?'jab':'guard'
    if(id==='mirror' && s.last===action) return enter?'grab':'rush'
    const pool=roster[id][2]
    return pool[Math.floor(dice()*pool.length)]
  }
  function score(ours,text){
    ev.point=ours?1:-1
    if(ours) next.you++
    else next.foe++
    if(next.you===goal || next.foe===goal) next.end=ours?'win':'loss'
    // A clean touch creates space. Keep the first few exchanges legible.
    if(ours && next.you===1 && id==='boxer') set(1,'jab',text)
    // After being countered the opponent resets outside your reach.
    else if(ours && (s.last==='back'||(next.you===2 && id==='boxer'))) set(0,'far',text)
    else if(!ours && hit) {
      const c=id==='wrestler'?'grab':id==='kicker'?'kick':next.foe%2?'guard':'jab'
      set(1,c,text)
    }
    else if(!ours && enter) set(1,'jab',text)
    else if(!ours) set(0,'far',text)
    else {
      const c=threat()
      set(c==='rush'?0:1,c,text)
    }
  }
  switch(cue){
    case 'corner':
      if(enter){
        ev.pose='dodge'
        ev.enemy='punch'
        set(2,'opening','横に抜けた')
      }else{
        ev.enemy='punch'
        if(back) ev.pose='guard'
        score(false,back?'もう下がれなかった':'追い詰められた')
      }
      break
    case 'far':
      if(enter) set(1,'opening','間合いに入った')
      else if(back){
        ev.enemy='step'
        set(1,'corner','追い詰められた')
      }else {
        ev.enemy='step'
        set(1,hit?'jab':'rush',hit?'空振り。遠すぎた':'相手が距離を詰めた')
      }
      break
    case 'opening':
      if(hit){
        ev.pose=range===2?'hook':s.last==='back'?'cross':'punch'
        score(true,range===2?'懐からフック':s.last==='back'?'かわして打ち返した':'先に当てた')
      } else if(back) set(0,'far','距離を取った')
      else set(enter?2:range,threat(),'相手が構え直した')
      break
    case 'rush':
      if(hit){
        ev.enemy='step'
        score(true,'踏み込みを止めた')
      } else {
        ev.enemy='punch'
        if(back && s.last==='back') set(1,'corner','下がりすぎた')
        else if(back) set(1,'opening','踏み込みをかわした')
        else score(false,'踏み込みを許した')
      }
      break
    case 'guard':
      ev.enemy='guard'
      if(enter) set(2,'opening','ガードの内側に入った')
      else if(back) set(0,'rush','相手を誘い出した')
      else set(1,'jab',hit?'ガードされた':'相手が動き出した')
      break
    case 'kick':
      ev.enemy='kick'
      if(enter) set(2,'opening','蹴りの内側に入った')
      else if(back) set(0,'far','蹴りをかわした')
      else score(false,'蹴りが先に届いた')
      break
    case 'jab':
    case 'grab':
      ev.enemy=cue==='jab'?'punch':'shoot'
      if(back) set(1,'opening',cue==='jab'?'パンチをかわした':'組みつきをかわした')
      else score(false,cue==='jab'?'相手の拳が先に届いた':'組みつかれた')
      break
  }
  return ev
}
