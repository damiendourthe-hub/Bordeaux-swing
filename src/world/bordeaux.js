import {ShapeUtils,Vector2} from 'three'
import {palace,square} from './bourse.js'
import {Batch} from './batch.js'
import data from './bordeaux.json' with {type:'json'}

const street=-19.2, water=-22.2
const stone=color=>({kind:'stone',color})
const walls=[0xdac29e,0xcab497,0xe0cdb0,0xcebba8,0xe7d2ab].map(stone)
const tiles=[0xa95d46,0xba7155,0x936051,0x655e63,0xbd8061].map(color=>({kind:'ceramic',color}))
const trim=stone(0xf0ddba),glass={kind:'glass',color:0x374458}
const blue={kind:'plain',color:0x236478}

function decode(poly){
  return poly.map(r=>{
    const points=[]
    for(let i=0;i<r.length;i+=2)points.push(new Vector2(r[i]/10,r[i+1]/10))
    return points
  })
}

function surface(batch,rings,y,style){
  const vertices=rings.flat().map(p=>[p.x,y,p.y])
  for(const [a,b,c] of ShapeUtils.triangulateShape(rings[0],rings.slice(1)))
    batch.tri(vertices[a],vertices[c],vertices[b],style)
}

// Even-odd scanlines retain courtyards. A one-metre strip overhangs
// the sampled footprint by at most half a metre in the Z direction.
function crossings(rings,z){
  const xs=[]
  for(const ring of rings){
    let a=ring.at(-1)
    for(const b of ring){
      if((a.y>z)!==(b.y>z))xs.push(a.x+(z-a.y)*(b.x-a.x)/(b.y-a.y))
      a=b
    }
  }
  return xs
}

function building(ctx,b,[height,,poly],index){
  const rings=decode(poly),h=height/10,top=street+h
  const bourse=rings[0].some(p=>p.x>226&&p.x<320&&Math.abs(p.y)<60)
  const wall=walls[index%walls.length]
  surface(b,rings,top,bourse?{kind:'zinc',color:0x555666}:tiles[(index*3)%tiles.length])
  const zs=rings[0].map(p=>p.y), min=Math.min(...zs),max=Math.max(...zs)
  const n=Math.ceil(max-min),depth=(max-min)/n
  for(let i=0;i<n;i++){
    const z=min+(i+.5)*depth,xs=crossings(rings,z).sort((a,b)=>a-b)
    for(let j=0;j<xs.length;j+=2){
      const x=xs[j],w=xs[j+1]-x
      if(w>.01)ctx.solid(x+w/2,street+h/2,z,w,h,depth)
    }
  }
  const floors=Math.floor(h/3.2)
  for(const ring of rings){
    let a=ring.at(-1)
    for(const end of ring){
      const w=end.distanceTo(a),yaw=Math.atan2(end.y-a.y,a.x-end.x)
      const x=(a.x+end.x)/2,z=(a.y+end.y)/2
      // Continuous faces for wall running and line attachments.
      ctx.solid(x,street+h/2,z,w,h,.12,{yaw})
      b.push(x,street,z,yaw)
      const panel=(l,r,bottom,y,d,style)=>b.quad([l,bottom,d],[r,bottom,d],[r,y,d],[l,y,d],style)
      panel(-w/2,w/2,0,h,0,wall)
      panel(-w/2,w/2,h-.28,h,.035,trim)
      if(bourse)palace(b,w,h)
      const bays=bourse?0:Math.floor(w/3)
      for(let j=0;j<bays;j++){
        const u=w*((j+.5)/bays-.5)
        for(let k=0;k<floors;k++){
          const y=(k+.5)*h/floors
          panel(u-.62,u+.62,y-.95,y+.95,.045,glass)
        }
      }
      b.pop()
      a=end
    }
  }
}

export function bordeaux(ctx){
  const b=new Batch(),river=data.river.map(decode)
  ctx.credit=data.source+' · '+data.extracted
  ctx.bounds=[['x',-592,1],['x',592,-1],['z',-499,1],['z',499,-1]]
  ctx.startRoof=data.start.map(n=>n/10)
  ctx.startRoof[1]+=street
  ctx.waterAt=(x,z)=>river.some(r=>crossings(r,z).filter(v=>v>x).length%2)
  for(const p of data.land)surface(b,decode(p),street-.04,stone(0xc5b69d))
  for(const p of data.pools){
    const rings=decode(p)
    if(rings[0][0].x>300)square(ctx,b,street,water,rings[0])
    else surface(b,rings,street+.01,blue)
  }
  // Extend only the river backdrop to the bridge, clipped from the same IGN layer.
  surface(b,decode([[8516,310,9462,1207,9922,1713,9958,1856,10155,2019,11750,3984,12500,4719,
    12500,8000,9782,8000,8802,6997,8202,6488,7284,5481,5930,3792,5930,-5001,6058,-5001,
    6272,-3850,6834,-2157,7575,-834,8479,261,8438,313]]),water,blue)
  for(const p of river){
    surface(b,p,water,blue)
    for(const ring of p){
      let a=ring.at(-1)
      for(const q of ring){
        b.quad([a.x,water,a.y],[q.x,water,q.y],[q.x,street,q.y],[a.x,street,a.y],stone(0x918376))
        a=q
      }
    }
  }
  for(const road of data.roads){
    // A two-metre visual stroke for paths without a recorded width.
    const r=(road[0]||20)/20
    for(let j=3;j<road.length;j+=2){
      const x=road[j-2]/10,z=road[j-1]/10,dx=road[j]/10-x,dz=road[j+1]/10-z
      const length=Math.hypot(dx,dz)
      if(!length)continue
      b.push(x,street,z,Math.atan2(-dz,dx))
      b.quad([-.1,0,r],[length+.1,0,r],[length+.1,0,-r],[-.1,0,-r],{kind:'asphalt',color:0x746e70})
      b.pop()
    }
  }
  b.build(ctx,{name:'Bordeaux · quais et rues'})
  let batch=new Batch()
  data.buildings.forEach((row,i)=>{
    building(ctx,batch,row,i)
    if(i%200===199||i===data.buildings.length-1){
      batch.build(ctx,{name:'Bordeaux · îlots'})
      batch=new Batch()
    }
  })
}
