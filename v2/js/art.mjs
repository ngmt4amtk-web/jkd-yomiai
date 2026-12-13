// Each limb uses absolute angles from the downward axis. Local outlines are
// drawn once and transformed about shoulder, elbow, hip and knee joints.
const limb=(name,x,y,angle,body)=>'<g data-joint="'+name+'" transform="translate('+x+' '+y+') rotate('+angle+')">'+body+'</g>'
const path=(fill,d,stroke='none',width=1)=>`<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`
const black='#090d15'
const edge=(col,d)=>path(col,d,black,3)
const line=(col,d,w=1.5)=>path('none',d,col,w)
function person(box,foe='') {
  const pad=foe==='pad',bull=foe==='bull',slim=foe==='kicker',wall=foe==='wrestler',king=foe==='king'
  const grey=foe==='mirror'
  const cloth=grey?'#ced6dc':'#222e40', hi=grey?'#f9f6ec':'#526479', light=grey?'#74849b':'#97b1bf'
  const fold=grey?'#758399':black, back=grey?'#97a6b8':'#151e2c'
  const width=bull?1.23:wall?1.2:slim ? .82:1
  const scale=(part,x,y=1)=>`<g transform="scale(${x} ${y})">${part}</g>`
  const palette={bull:['#9e341e','#fb9c38','#551822'],kicker:['#107469','#65caba','#103942'],
    wrestler:['#3c4da3','#85abff','#1d2657'],king:['#242a36','#f9cf72','#11141f']}
  const skin=bull?'#ad6141':king?'#a75a3c':slim?'#e59a66':box?'#c67c54':'#e6a374', shade=bull||king?'#683125':box?'#85422e':'#aa593e', rim=box?'#ffce99':'#ffe1b7'
  const [red,sun,dark]=palette[foe]??(pad?['#314156','#8fa7b8','#121923']:['#c9271a','#ff5b34','#651724'])
  function leg(front) {
    const id=front?'f':'b'
    const trim=king?sun:'#f3e5c8'
    const shorts=slim?
      edge(front?red:dark,'M-16 -7L15 -7L25 18L15 15L17 23L-21 28L-24 17Z')+
      line(sun,'M-20 19L-17 24L12 20L10 10L20 14',3)+path(dark,'M-11 -2L4 4L-6 7L2 16L-12 13Z'):
      wall?edge(front?red:dark,'M-15 -8H15L14 18L-15 21Z')+line(sun,'M-14 16L12 14',3):
      edge(front?red:dark,'M-16 -6L16 -6L17 19L21 31L-14 36L-19 18Z')+
      path(trim,'M11 0L15 9L18 30L14 31L9 12Z M-13 31L17 27L18 30L-13 34Z')+
      path(dark,'M-14 2L5 9L-3 8L3 21L-9 15L-14 22Z')
    const thigh=box?
      edge(front?skin:shade,'M-13 -4L12 -6Q19 9 10 42L9 53L-7 55L-12 45L-15 19Z')+
      path(shade,'M-12 29L8 28L-3 36L-5 46L3 51L-8 50Z')+
      shorts:
      edge(front?cloth:back,'M-15 -9L14 -7L17 10L14 25L17 38L12 54L-8 58L-15 44L-14 33L-18 15Z')+
      path(fold,'M-12 1L7 22L-5 17L8 38L-7 29L0 49L-12 42Z')+
      path(hi,'M8 -3L15 10L12 25L15 38L9 32L6 16L11 21Z M10 41L-2 36L14 46L8 52Z')
    const shin=box?
      edge(front?skin:shade,'M-8 -3L7 -4L9 10L5 44L-6 45L-10 22L-11 12Z')+
      path(shade,'M-8 0L-2 5L-6 17L2 30L-4 40L-10 20Z')+
      (slim?edge(dark,'M-11 4L10 3L8 31L6 45L-7 45L-12 14Z')+
        path(red,'M-5 6L8 5L5 40L-2 42Z')+line('#b0f8e7','M-9 10L8 9M-7 30L6 28M-6 36L5 34',3):
      edge('#eee9d8','M-8 26L7 24L7 47L-7 48Z')+line(red,'M-7 31L7 29M-7 35L7 33',2)):
      edge(front?cloth:back,'M-10 -4L11 -4L14 9L10 27L13 37L8 47L-10 47L-13 37L-10 30L-16 12Z')+
      path(fold,'M-10 0L9 13L-4 9L3 30L-6 26L4 38L-8 34L-12 15Z')+
      path(hi,'M10 2L12 10L6 23L6 12L-1 5Z M8 28L11 37L-1 40L6 35Z')
    const shoe=edge(box?'#202334':'#101927','M-8 -7L7 -7L12 0L25 5L26 10L-11 10Z')+
      path('#e3dfca','M-10 7L25 7L24 10L-10 10Z M1 -3L6 -4L12 3L8 3Z')+
      line(box?sun:hi,'M-7 -3L-2 3L3 3',2)
    return limb(id+'th',0,0,0,scale(thigh,slim?1:width)+limb(id+'sh',0,52,0,scale(shin,slim ? .91:width)+limb(id+'ft',0,50,0,shoe)))
  }
  const hair=bull?edge('#372525','M-14 3Q-26 -27 2 -23Q14 -22 14 -14L3 -16L-10 -7Z')+line('#856254','M-13 -14L-6 -19L4 -20',2):
    wall?edge('#15182a','M-13 3L-20 -3L-17 -9L-21 -14L-15 -19L-16 -24L-8 -23L-3 -28L3 -24L11 -25L17 -16L1 -14L-7 -6Z'):
    slim?edge('#102026','M-13 4L-23 -6L-19 -14L-27 -15L-9 -25L6 -28L15 -21L17 -10L5 -16L0 -10L-4 -14L-9 -2Z')+
      line(sun,'M-19 -11L13 -19',3)+path(red,'M-16 -12L-37 -17L-31 -11L-42 -7L-20 -7L-33 3Z',black,2):
    king?edge('#161721','M-13 5L-18 -2L-17 -15L-24 -24L-6 -22L10 -27L16 -19L12 -14L-3 -13L-8 -4Z')+
      path('#4f4b49','M-18 -20L8 -23L0 -19Z M-16 -12L-6 -10L-12 -4Z')+line(sun,'M-16 -8L-10 -6',1.5):
    pad?edge('#50302a','M-11 5L-22 -6L-19 -21L-6 -26L14 -22L19 -13L8 -16L10 -10L0 -14L-6 -1Z')+
      path('#a16949','M-17 -18L-5 -24L10 -20L0 -20L-12 -13Z'):
    edge('#101522',box?'M-13 5L-18 -6L-17 -19L-12 -24L4 -26L16 -21L15 -13L4 -14L-2 -9L-4 0L-9 -3Z':
    'M-12 9L-19 -2L-22 -13L-17 -11L-21 -19L-13 -17L-14 -25L-6 -22L4 -29L3 -25L16 -26L13 -21L22 -20L16 -14L19 -11L8 -12L2 -6L-1 -10L-5 2L-9 -3Z')+
    path(hi,box?'M-16 -17L-11 -22L5 -24L13 -20L-3 -21Z':'M-15 -16L-9 -18L-11 -22L-5 -19L4 -24L1 -20L13 -23L8 -18L-5 -16L-12 -9Z')
  const face=edge(skin,'M-13 -18L10 -19L15 -8L14 -3L19 3L15 5L15 11L12 16L1 15L-4 23L-17 15L-10 5Z')+
    path(shade,'M-11 -4L8 -9L3 0L10 3L5 8L14 12L2 12L-2 18L-11 15Z')+
    path(rim,'M9 -13L13 -9L13 -4L11 -5Z M12 0L17 3L12 3Z M8 5L13 4L10 8Z')+
    path(black,'M3 -5L15 -3L13 -1L9 0Z M10 9L16 8L14 10Z')+
    path('white','M8 -2L11 -1L10 0Z')+
    hair+
    (wall?path(shade,'M-4 -2Q-16 -10 -14 2Q-9 12 -4 4Z',black,2)+line(rim,'M-10 2Q-12 -4 -7 -1',2):
      path(skin,'M-5 0Q-12 -6 -10 1L-6 5Z'))+
    (bull?path('#29191a','M-7 2L3 9L8 8L11 11L16 10L14 20L7 23L-4 17Z',black,2)+
      path(black,'M5 8L12 5L16 6L15 8Z')+line('#975736','M3 14L8 18L12 16'):'' )
  const jersey=pad||king
  const jacket=jersey?
    edge(red,'M-16 -68L0 -72L21 -62L26 -42L18 -17L21 -3L-21 -3L-19 -23L-27 -46Z')+
    path(dark,'M-22 -53L8 -32L-6 -35L15 -18L-5 -23L4 -8L-19 -10Z')+
    line(sun,'M-15 -65Q-1 -53 12 -66M-15 -54L-6 -47L15 -53',3)+
    (king?path(sun,'M8 -45L16 -40L11 -30L4 -38Z M-18 -33L-10 -25L-18 -16Z'):''):
    wall?edge(red,'M-17 -68L-7 -70Q2 -34 21 -59L26 -52L18 -21L21 9L-21 9L-18 -24L-26 -46Z')+
      path(dark,'M-22 -42L7 -22L-9 -24L11 -8L-17 -10Z')+line(sun,'M-6 -67Q3 -32 22 -56M-18 -15L17 -6',3):''
  const trunk=box?
    edge(skin,'M-15 -68L2 -74L22 -61L26 -39L18 -18L18 4L-19 4L-17 -22L-27 -47Z')+
    path(shade,'M-18 -62L4 -56L-6 -50L0 -35L20 -39L17 -33L6 -30L14 -27L3 -24L12 -19L-3 -10L-14 -16L-24 -41Z')+
    path(rim,'M1 -60L15 -62L23 -50L20 -43L17 -53Z M20 -37L15 -20L13 -31Z')+
    edge(red,'M-19 -12L18 -11L22 15L-23 15Z')+
    path(king?sun:'#f2e9d4','M-18 -11L18 -10L18 -2L-19 -3Z')+path(dark,'M-7 -10H6V-3H-7Z')+jacket:
    edge(cloth,'M-18 -66L1 -74L19 -62L24 -40L17 -21L24 5L7 12L-1 5L-27 11L-19 -13L-23 -31L-26 -54Z')+
    path(fold,'M-22 -54L-5 -44L-15 -42L12 -18L-9 -21L9 -12L-17 -14Z M-17 -4L-23 8L0 1L17 5L14 -8Z')+
    path(hi,'M-14 -64L-4 -69L18 -61L20 -52L-3 -61L-10 -50Z M18 -48L21 -39L14 -26L5 -35L15 -33Z')+
    line('#b0c3cd','M-16 -65L-3 -71L15 -61M10 -58L7 -35L10 -18')+
    line('#cfcec0','M3 -51H13M2 -43H12M2 -35H12',2)+
    path('#10121a','M-19 -17L18 -14L18 -7L-21 -10Z')+
    path('#bd3827','M-20 -15L17 -12L16 -10L-20 -13Z')
  function arm(front) {
    const id=front?'f':'b'
    const upper=box?
      edge(front?skin:shade,'M-11 -4Q-4 -16 8 -9L12 5L10 16L12 25L7 37L-7 39L-10 22L-14 10Z')+
      path(shade,'M-11 0L-1 9L9 9L-4 15L-1 27L7 33L-7 34L-12 12Z')+
      path(rim,'M0 -9L7 -6L9 4L5 2Z M9 15L10 25L6 22Z'):
      edge(front?cloth:back,'M-12 -6L-3 -12L10 -9L14 3L11 16L14 29L9 39L-10 39L-14 27L-11 18L-15 9Z')+
      path(fold,'M-11 -3L10 13L-5 9L9 29L-10 20L-9 30L-13 24Z')+
      path(hi,'M-8 -9L0 -11L9 -7L11 3L5 0L-4 -5Z M10 18L12 29L1 24Z')+
      line(light,'M-10 -7L-3 -11L6 -9')
    const sleeve=jersey?edge(front?red:dark,'M-14 -3Q-11 -18 6 -12L12 -5L15 14L-14 19Z')+
      line(sun,'M-12 14L12 10',3)+path(pad?'#69869b':'#60553e','M-9 -6L0 -11L8 -5L0 -7Z'):''
    const fore=edge(skin,'M-7 -4L7 -3L10 9L5 33L-5 34L-10 12Z')+
      path(shade,'M-7 -1L-2 11L4 20L-3 30L-9 11Z')+
      (box?'':edge(cloth,'M-9 -3L10 -3L12 11L8 21L-10 21L-12 12Z')+path(hi,'M9 2L10 13L-4 8L5 9Z')+
      edge('#eceadc','M-11 16L10 15L9 23L-10 24Z'))
    const mitt=edge('#222e40','M-9 -11H9L10 10L-8 12Z')+
      line('#e0c8a2','M-8 -6H9',3)+
      edge('#a13821','M-5 -4Q-13 1 -11 19Q-10 32 1 32L8 31Q17 25 15 6Q13 -6 4 -6Z')+
      edge('#e9d7ac','M4 -5Q-5 -3 -3 17Q-2 33 8 31Q17 28 16 9Q15 -7 4 -5Z')+
      path('#293448','M5 -2Q-1 0 0 16Q1 30 8 28Q15 25 13 8Q12 -3 5 -2Z')+
      line('#a5c1ca','M6 1Q2 6 5 21',1)
    const openGlove=edge(skin,'M-8 0L8 -1L11 10L6 17L-6 15L-10 8Z')+
      line(black,'M-4 9L-5 14M1 9L0 15M6 8L5 14')+
      edge(dark,'M-9 -10L8 -10L9 -3L13 4L8 10L-9 8L-11 2L-8 -3Z')+
      path(red,'M-9 1L5 -2L10 4L5 7L-6 5Z')+line(sun,'M-7 -7L7 -7M-5 1L2 5L6 1',2)
    const hand=pad?mitt:king||wall?openGlove:box?
      edge(red,'M-9 -10L9 -10L10 -2Q19 4 13 14L7 20H-7Q-17 18 -14 4L-9 -2Z')+
      path(dark,'M-9 -6L7 -2L-5 2L-5 10L4 17L-9 16L-13 7Z')+
      path(sun,'M2 2Q16 6 9 13L1 16L7 9Z')+line('#ffccb0','M10 8L8 12L5 14',2)+
      line('#fff3d8','M-8 -7L8 -7',3)+line(black,'M-9 2Q-2 0 1 8'):
      edge(skin,'M-5 -3L6 -3L10 3L8 10L2 14L-6 12L-9 6Z')+
      path(shade,'M-6 0L3 5L-2 11L-6 10Z')+line(black,'M-6 2L1 6L6 5M-4 10L1 11')
    return limb(id+'up',front?13:-13,front?-55:-54,0,scale(upper+sleeve,wall?1.38:width)+
      limb(id+'lo',0,35,0,scale(fore,width)+limb(id+'hand',0,33,0,scale(hand,bull?1.2:1,bull?1.16:1))))
  }
  const neck=bull||wall?edge(shade,'M-14 -83L10 -80L13 -66L23 -60L2 -49L-21 -59L-15 -66Z'):''
  return leg(false)+leg(true)+limb('torso',0,0,0,arm(true)+scale(trunk,width)+neck+limb('head',4,-80,0,scale(face,bull||wall?1.08:1))+arm(false))
}
const stance=[0,0,8,4,-46,4,19,40,-58,-138,-16,-151]
const boxer=[0,0,12,3,-41,-8,21,38,-37,-166,-13,-166]
const poses={
  pin:[4,18,36,-5,-60,7,30,56,-64,-105,-58,-91],
  shoot:[22,24,46,-21,-67,13,31,68,-75,-83,-49,-101],
  punch:[19,0,17,-6,-61,18,27,50,-94,-90,-28,-158],
  cross:[21,2,22,-10,-54,10,30,52,-30,-166,-94,-90],
  hook:[13,-4,16,-6,-52,6,25,46,-79,-116,-12,-163],
  elbow:[22,1,23,-5,-58,13,29,47,-105,-205,-20,-152],
  body:[16,12,26,-12,-64,7,30,53,-78,-68,-11,-164],
  kick:[9,-12,-22,15,-104,-95,7,16,-48,-144,40,22],
  low:[9,-10,-15,11,-82,-57,7,18,-50,-141,36,20],
  step:[12,6,16,-6,-62,6,17,51,-61,-143,-24,-151],
  back:[-14,2,-13,13,-35,-23,28,40,-33,-150,-6,-152],
  guard:[-4,5,16,11,-49,4,20,46,-27,-174,-23,-179],
  dodge:[-3,14,31,-11,-62,8,24,58,-37,-173,4,-147],
  bounce:[0,-13,6,4,-38,3,18,37,-42,-135,-14,-147],
  hit:[-13,6,-16,-19,-35,-16,26,40,-25,-108,21,-102],
  broken:[-17,15,-27,-13,-49,-18,23,57,-28,-58,37,-42]
}
function rig(g,box) {
  const j=Object.fromEntries([...g.querySelectorAll('[data-joint]')].map(n=>[n.dataset.joint,n]))
  const rot=(name,x,y,a)=>j[name].setAttribute('transform',`translate(${x} ${y}) rotate(${a})`)
  return function draw(x,y,scale,pose,t,breathing,cue=[]) {
    const idle=[...(box?boxer:stance)]
    if(box) {
      const type=g.dataset.foe
      if(type==='pad') {idle[8]=-55;idle[9]=-151;idle[10]=-16;idle[11]=-118}
      if(type==='wrestler'){idle[1]+=12;idle[2]+=12;idle[9]+=36;idle[11]+=41}
      if(type==='bull'){idle[2]+=6;idle[4]-=10;idle[9]+=23;idle[11]=-115}
      if(type==='kicker'){idle[2]-=13;idle[4]-=8;idle[5]+=18}
      if(type==='mirror') idle.splice(0,12,...stance)
      if(cue.includes('pin')) idle.splice(0,12,...poses.pin)
      if(cue.includes('膝が沈む')){idle[1]+=7;idle[4]-=10}
      if(cue.includes('顎が上がる')) idle[3]-=13
      if(cue.includes('目線が下がる')) idle[3]+=15
      if(cue.includes('low')) {idle[1]+=4;idle[9]+=14;idle[11]+=10}
      if(cue.includes(0)) {idle[0]+=6;idle[2]+=4}
      if(cue.includes(1)) {idle[1]+=5;idle[2]+=3}
      if(cue.includes(2)) idle[9]+=26
      if(cue.includes(4)) idle[7]+=8
      if(cue.includes(5)) idle[3]+=13
    }
    const a=idle.map((v,i)=>v+((poses[pose]||idle)[i]-v)*t)
    const [dx,dy,lean,head,ft,fs,bt,bs,fu,fl,bu,bl]=a
    g.setAttribute('transform',`translate(${x+dx*scale*(box?-1:1)} ${y+dy*scale}) scale(${box?-scale:scale} ${scale})`)
    rot('torso',0,-breathing,lean)
    rot('head',4,-80,head)
    for(const [id,th,sh,up,lo] of [['f',ft,fs,fu,fl],['b',bt,bs,bu,bl]]) {
      rot(id+'th',id==='f'?7:-7,0,th)
      rot(id+'sh',0,52,sh-th)
      rot(id+'ft',0,50,-sh+(id==='f' && ['kick','low'].includes(pose)?-50*t:0))
      rot(id+'up',id==='f'?13:-13,id==='f'?-55:-54,up-lean)
      rot(id+'lo',0,35,lo-up)
    }
  }
}
export function arena(foe='boxer') {
  return `<div class="arena"><svg class="fighters" viewBox="0 0 390 300" aria-hidden="true">
    <defs><radialGradient id="shadow"><stop stop-opacity=".94"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>
    <g fill="url(#shadow)"><ellipse rx="96" ry="10"/><ellipse rx="96" ry="10"/></g>
    <g class="hero">${person(false)}</g><g class="rival" data-foe="${foe}">${person(foe!=='mirror',foe)}</g>
    <g class="spark" opacity="0"><circle r="14" fill="#fd431b"/><path d="M-43 13L-6 -2L-10 -19L1 -7L37 -15L7 2L8 19L-1 6Z" fill="#ffefb5"/></g>
    </svg></div>`
}
export function animator(stage) {
  const you=rig(stage.querySelector('.hero'),false), foe=rig(stage.querySelector('.rival'),true)
  const shadows=stage.querySelectorAll('ellipse'),spark=stage.querySelector('.spark')
  return (d,fatigue,cue,ev=null,p=0)=>{
    const t=performance.now()/1000, b=Math.sin(t*3)
    const space={1:253,2:217,2.5:177,3:146,4:114,5:85}
    const progress=p*p*(3-2*p)
    const gap=ev?space[ev.d]+(space[d]-space[ev.d])*progress:space[d]
    const x=(390-gap)/2, y=175, scale=.96
    shadows.forEach((e,i)=>e.setAttribute('transform',`translate(${i?390-x:x} 264)`))
    const motion={delay:'cross',low:'low',front:'kick',hooks:'hook',shoot:'shoot',pin:'pin',step:'step',back:'back',pair:'cross',jab:'punch',stride:'punch',intercept:'punch'}
    const rival=ev?.break?'broken':ev?.dealt?'hit':motion[ev?.intent]||(ev?.taken?'punch':'guard')
    const wave=(center)=>Math.max(0,1-Math.abs(p-center)/.38)**2*(3-2*Math.max(0,1-Math.abs(p-center)/.38))
    const recoil=ev?.taken && !ev.dealt
    const a=ev?wave(.42):0, h=ev?wave(.56):0
    const move=recoil?wave(.28)*Math.min(1,Math.max(0,(.52-p)*8)):a
    const lunge=ev && ['punch','body','kick','low','cross','hook','elbow'].includes(ev.pose)?Math.max(0,gap-(ev.pose==='kick'?135:121))*move*.73:0
    you(x+lunge,y,scale,recoil&&p>.52?'hit':ev?.pose,recoil&&p>.52?wave(.76)*Math.min(1,(p-.52)*8):move,b*1.4)
    foe(390-x-(rival==='punch'?Math.max(0,gap-130)*a*.7:0),y,scale,rival,['hit','broken'].includes(rival)?h:a,
      cue.includes(3)?0:Math.sin(t*(3+fatigue*.024))*(1.3+fatigue*.047),cue)
    spark.setAttribute('opacity',(ev?.found||ev?.used)?Math.min(1,h*2):0)
    spark.setAttribute('transform',`translate(${366-x} ${(ev?.found||ev?.used)?.part==='head'?101:148}) scale(${.6+h*.6})`)
  }
}
