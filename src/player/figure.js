import {Bone,Quaternion} from 'three'
import {V,Y,TAU,sin,cos,smooth,ribbon,FACE,HAND,DENIM} from './atelier.js'

const digits=['index','middle','ring','pinky','thumb']

// Bind coordinates in the same millimetre A-pose as the clothing patterns.
export function rig(scene){
  const bones=[], points=new Map()
  function add(name,parent,x,y,z){
    const bone=new Bone()
    bone.name=name
    const p=V(x,y,z)
    points.set(bone,p)
    bone.position.copy(p).sub(points.get(parent)||V()).multiplyScalar(.001)
    parent.add(bone)
    bones.push(bone)
    return bone
  }
  const root=add('root',scene,0,0,0)
  const hip=add('hip',root,0,937,0)
  const waist=add('spine_01',hip,0,1030,0)
  const back=add('spine_02',waist,0,1150,-12)
  const chest=add('spine_03',back,0,1290,-14)
  const neck=add('neck',chest,0,1440,0)
  add('head',neck,0,1510,0)
  for(const s of [1,-1]){
    const side=s>0?'_l':'_r'
    const limb=(name,parent,x,y,z)=>add(name+side,parent,s*x,y,z)
    const thigh=limb('upperleg',hip,94,920,0)
    const shin=limb('lowerleg',thigh,96,503,24)
    limb('lowerleg_twist',shin,96,310,-6)
    const foot=limb('foot',shin,95,96,-35)
    limb('ball',foot,95,31,94)
    const shoulder=limb('shoulder',chest,39,1380,-10)
    const arm=limb('upperarm',shoulder,176,1390,0)
    const elbow=limb('lowerarm',arm,378,1188,-16)
    const hand=limb('hand',elbow,558,1008,18)
    digits.forEach((digit,i)=>{
      let parent=hand
      const length=[1,1.08,.99,.84,.83][i]
      for(let j=1;j<=4;j++){
        const d=(i===4?30:62)+(j-1)*21*length
        parent=limb(digit+(j===4?'_end':'_0'+j),parent,558+d,1008-d,48-i*19+(i===4?90:0))
      }
    })
  }
  scene.updateMatrixWorld(true)
  return bones
}

export function figure({joint,ellipsoid,panel,put}){
  const skin=0xb95841
  const face={n:32,m:24,extra:p=>[p.x,p.y]}
  ellipsoid([0,1607,16],[85,114,96],'head',skin,FACE,face)
  ellipsoid([0,1480,4],[51,88,52],'neck',skin,FACE,face)
  ellipsoid([0,899,0],[167,108,113],'hip',0x312e54,DENIM)
  for(const s of [1,-1]){
    const k=s>0?'_l':'_r'
    const rows=[[207,39,-29],[291,47,-16],[380,58,1],[453,53,18],[505,56,24],
      [551,59,21],[660,71,12],[775,85,5],[862,89,0],[938,78,0]]
    panel(24,rows.length-1,(u,v,i,j)=>{
      const [y,r,z]=rows[j],x=r*sin(u*TAU)
      const w=y>775?ribbon('upperleg'+k,'hip',smooth(775,938,y)):
        ribbon('lowerleg'+k,'upperleg'+k,smooth(452,554,y))
      return put(V(s*96+x,y,z+r*1.14*cos(u*TAU)),w,0x312e54,DENIM,[u,v],[s*x,y])
    },{closed:true})
    function segment(name,end,width,depth){
      const a=joint(name+k),b=joint(end+k)
      const q=new Quaternion().setFromUnitVectors(Y,b.clone().sub(a).normalize())
      ellipsoid(a.clone().lerp(b,.5),[width,a.distanceTo(b)*.5+7,depth],name+k,skin,HAND,
        {q,n:12,m:8,extra:[-7,0,-8,0]})
    }
    segment('hand','middle_01',23,42)
    for(const d of digits){
      segment(d+'_01',d+'_02',10,10)
      segment(d+'_02',d+'_03',9,9)
      segment(d+'_03',d+'_end',8,8)
    }
  }
}
