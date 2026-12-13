import {arena} from './v2/js/art.mjs'

// Angular keyframes in the same skeleton as the original characters.
// Hip X/Y, torso, head, front and rear thigh/shin, front and rear upper arm/forearm.
const pose={
  corner:[7,5,21,-4,-55,7,24,50,-62,-154,-35,-144],
  dodge:[9,24,36,-19,-68,8,24,61,-40,-152,-7,-149],
  ready:[0,0,8,4,-46,4,19,40,-58,-138,-16,-151],
  opening:[0,1,8,2,-41,-8,21,38,-34,-104,-3,-113],
  rush:[4,9,28,-9,-59,10,24,52,-48,-147,-9,-160],
  jab:[2,2,15,1,-45,2,18,42,-71,-118,-22,-170],
  grab:[8,18,41,-13,-62,4,31,60,-47,-85,-25,-82],
  chamber:[-4,-4,-9,12,-112,13,12,20,-25,-155,-28,-162],
  guard:[-4,5,16,11,-49,4,20,46,-27,-174,-23,-179],
  far:[0,0,12,3,-41,-8,21,38,-37,-166,-13,-166],
  step:[9,5,14,-4,-60,13,21,49,-58,-146,-15,-153],
  back:[-12,3,-13,12,-32,-20,28,42,-29,-154,-8,-153],
  punch:[17,1,18,-6,-59,15,26,50,-95,-98,-28,-158],
  cross:[18,2,22,-10,-54,10,30,52,-30,-166,-99,-97],
  hook:[10,0,18,-4,-52,6,25,46,-75,-124,-12,-164],
  shoot:[20,22,46,-21,-67,13,31,68,-74,-85,-49,-101],
  kick:[9,-11,-22,15,-104,-95,7,16,-48,-144,40,22],
  hit:[-10,4,-13,-14,-35,-16,26,40,-25,-108,21,-102]
}
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const mix=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const start=c=>pose[c==='kick'?'chamber':c]
const space=[242,174,125]

function rig(node,shadow,dir){
  const bones=Object.fromEntries(Array.from(node.querySelectorAll('[data-joint]'),n=>[n.dataset.joint,n]))
  const rot=(name,x,y,a)=>bones[name].setAttribute('transform',`translate(${x} ${y}) rotate(${a})`)
  return (x,frame,breathe,lift)=>{
    const [dx,dy,lean,head,ft,fs,bt,bs,fu,fl,bu,bl]=frame
    const scale=.99
    node.setAttribute('transform',`translate(${x+dx*dir} ${242+dy-lift}) scale(${dir*scale} ${scale})`)
    shadow.setAttribute('transform',`translate(${x} 336) scale(.84 1)`)
    rot('torso',0,-breathe,lean)
    rot('head',4,-80,head)
    for(const [id,th,sh,up,lo] of [['f',ft,fs,fu,fl],['b',bt,bs,bu,bl]]){
      rot(id+'th',id==='f'?7:-7,0,th)
      rot(id+'sh',0,52,sh-th)
      rot(id+'ft',0,50,-sh+(id==='f'?Math.min(0,th+70):0))
      rot(id+'up',id==='f'?13:-13,id==='f'?-55:-54,up-lean)
      rot(id+'lo',0,35,lo-up)
    }
  }
}

export function mount(stage,id){
  stage.innerHTML=arena(id)
  const svg=stage.querySelector('svg')
  svg.setAttribute('viewBox','0 0 390 400')
  const [a,b]=svg.querySelectorAll('ellipse')
  const hero=rig(svg.querySelector('.hero'),a,1)
  const foe=rig(svg.querySelector('.rival'),b,-1)
  const spark=svg.querySelector('.spark')
  spark.innerHTML+='<path stroke="#fff6ce" stroke-width="2" d="M-17 -17l-14 -16M-14 16l-16 15M17 -13l20 -15M10 16l11 15M0 -20l-3 -18"/>'
  return function draw(s,t,ev,p=0){
    const prep=start(s.cue)
    const breath=Math.sin(t*.004)
    let left=pose.ready,right=prep,gap=space[s.range],shift=s.cue==='corner'?-34:0,lift=0
    let flash=0
    if(ev){
      const out=smooth((p-.47)/.53)
      const approach=smooth(p/.34)
      const drive=approach*(1-out)
      const contact=smooth((p-.08)/.25)*(1-smooth((p-.41)/.39))
      const recoil=smooth((p-.32)/.14)*(1-smooth((p-.53)/.37))
      const closing=ev.action==='in'&&ev.point===0
      // Actual separation at impact is independent from the camera settling after a touch.
      let target=gap
      if(ev.point>0) target=ev.pose==='hook'?120:ev.pose==='cross'?139:152
      else if(ev.point<0) target=ev.enemy==='kick'?158:ev.enemy==='shoot'?114:145
      else if(ev.action==='back') target=ev.enemy?216:242
      else if(closing) target=space[ev.next.range]
      if(ev.enemy==='kick' && closing) target=112
      if(s.cue==='guard'&&ev.action==='hit') target=163
      gap=mix(mix(gap,target,approach),space[ev.next.range],out)
      shift=mix(shift,ev.next.cue==='corner'?-34:0,smooth(p))
      shift+=(s.cue==='corner'?0:s.cue==='rush'?-24:ev.action==='back'?-15:ev.action==='in'?15:0)*drive
      lift=(closing||ev.action==='back'?5:1)*Math.sin(approach*Math.PI)
      left=blend(left,pose[ev.pose]||left,ev.point<0?contact*.35:contact)
      right=blend(prep,pose[ev.enemy]||prep,ev.enemy==='kick'&&closing?contact*.24:contact)
      if(ev.point>0) right=blend(right,pose.hit,recoil)
      if(ev.point<0) left=blend(left,pose.hit,recoil)
      right=blend(right,start(ev.next.cue),smooth((p-.65)/.35))
      if(ev.point){
        flash=smooth((p-.30)/.04)*(1-smooth((p-.36)/.23))
        const x=195+shift+ev.point*(gap/2-19)
        const y=ev.enemy==='kick'||ev.enemy==='shoot'?207:170
        spark.setAttribute('transform',`translate(${x} ${y}) scale(${.75+2*Math.max(0,p-.3)})`)
      }
    } else if(s.cue!=='opening'&&s.cue!=='far'){
      right=blend(pose.far,prep,.91+.09*breath)
    }
    hero(195-gap/2+shift,left,breath*1.7,lift)
    foe(195+gap/2+shift,right,Math.sin(t*.005)*1.9,0)
    spark.setAttribute('opacity',flash)
  }
}
