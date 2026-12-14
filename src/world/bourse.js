const limestone={kind:'stone',color:0xe9cc99}, ivory={kind:'stone',color:0xffe6b9}
const shadow={kind:'stone',color:0x967154}, slate={kind:'zinc',color:0x414759}
const glass={kind:'glass',color:0x283244},bronze={kind:'iron',color:0x365353}

// The three wings bordering the square. Keep the IGN roofline and fit
// the arcades, piano nobile and attic to the existing wall segments.
export function palace(b,w,h){
  const half=w/2, bays=Math.max(1,Math.round(w/4.15)), step=w/bays
  const band=(y,t,d,style)=>b.box(0,y,0,w,t,d,style)
  band(3,6,.14,limestone)
  band(h-1.8,3.6,.15,slate)
  for(const y of [.5,5.8,6.3,12.6,h-4,h-3.6])band(y,.28,.58,ivory)
  if(w<2.6)return
  for(let i=0;i<bays;i++){
    const x=-half+step*(i+.5),r=step*.33
    b.box(x,2,.08,2*r,4,.06,glass)
    for(let j=0;j<10;j++){
      const point=k=>[x+r*Math.cos(k*Math.PI/10),4+r*Math.sin(k*Math.PI/10),.12]
      b.tri([x,4,.12],point(j),point(j+1),glass)
      b.beam(point(j),point(j+1),.19,.18,ivory)
    }
    for(const [y,height,width] of [[9.25,4.85,1.9],[14.5,2,1.6],[h-2.05,1.65,1.15]]){
      b.box(x,y,.09,width+.4,height+.35,.14,ivory)
      b.box(x,y,.18,width,height,.04,glass)
      b.box(x,y,.22,.07,height,.06,limestone)
      b.box(x,y+.22,.22,width,.09,.06,limestone)
    }
    for(const side of [-1,1]){
      const u=x+side*(step/2-.23)
      b.box(u,11,.12,.43,9.3,.28,limestone)
      b.box(u,h-4.55,.14,.56,.4,.36,ivory)
    }
    b.box(x,7.45,.32,step,.09,.08,bronze)
    for(let k=0;k<10;k++)b.box(x+step*(k/10-.5),6.94,.32,.045,1,.05,bronze)
  }
  if(w>10){
    const span=Math.min(8,half),y=h-3.65
    b.tri([-span,y,.32],[span,y,.32],[0,h-.6,.32],limestone)
    for(const side of [-1,1])b.beam([side*span,y,.35],[0,h-.6,.35],.32,.34,ivory)
    b.sphere(0,y+1,.38,.8,.86,.22,shadow,12,6)
  }
}

export function square(ctx,b,street,water,mirror){
  // Fontaine des Trois Grâces, simplified basin and bronze group.
  const x=268,z=-1
  b.push(x,street,z)
  const disc=(y,r,h,style)=>b.rod([0,y,0],[0,y+h,0],r,style,48)
  disc(0,7,.28,shadow)
  disc(.28,6.6,.48,ivory)
  disc(.76,6.1,.03,0x68aabc)
  disc(.79,2,.85,limestone)
  disc(1.64,1.35,1.45,bronze)
  disc(3.09,2.4,.28,bronze)
  for(let i=0;i<3;i++){
    b.push(0,0,0,i*Math.PI*2/3)
    b.rod([0,3.37,.85],[0,5.8,.56],.68,bronze,10,.4)
    b.sphere(0,6.05,.56,.34,.43,.34,bronze)
    b.pop()
  }
  disc(6.5,1.56,.23,bronze)
  b.pop()
  ctx.solid(x,street+.38,z,14,.76,14,{r:7,tag:'prop',grip:false})
  ctx.solid(x,street+3.75,z,4,6,4,{r:2,tag:'prop',grip:false})

  // Align the coping and reflected streaks with the surveyed pool.
  const [a,c,d,e]=mirror
  const center=a.clone().add(c).add(d).add(e).multiplyScalar(.25)
  const w=a.distanceTo(c),length=c.distanceTo(d)
  b.push(center.x,street,center.y,Math.atan2(c.y-a.y,a.x-c.x))
  b.box(0,-.015,0,w+2,.09,length+2,slate)
  b.box(0,.035,0,w,.02,length,{kind:'glass',color:0x7bc7d7})
  for(let i=0;i<140;i++){
    const u=Math.sin(i*37),v=Math.sin(i*73)
    b.box(u*w*.41,.05,v*length*.48,1+.85*v,.006,.12+.07*u,i%3?0xbde2e4:0xf9d7bb)
  }
  b.pop()

  // Pale parapet along the BD TOPO quay.
  const bank=[[451.9,143],[434.1,108.9],[423.5,86.2],[411.9,53.7],[400.2,16.1],[396,3.1],[375.2,-62.9],[350.5,-144.5],[338.3,-185.4]]
  for(let i=1;i<bank.length;i++){
    const [x,z]=bank[i-1],[u,v]=bank[i]
    b.beam([x,street,z],[u,street,v],.35,1.25,ivory)
  }

  // Pont de pierre, distant scenery outside the playable boundary.
  // Axis from IGN troncon_de_route.18102728 and .18917445.
  const dx=376,dz=-323,span=Math.hypot(dx,dz)/17
  b.push(654,water,505,Math.atan2(-dz,dx))
  const brick={kind:'brick',color:0xad5941}
  for(let i=0;i<17;i++){
    b.push((i+.5)*span,0,0)
    b.box(0,9,0,span,.85,15,limestone)
    b.box(-span/2,4,0,4,9,16,brick)
    for(let j=0;j<12;j++){
      const arch=k=>[(span/2-2)*Math.cos(k*Math.PI/12),2+5.6*Math.sin(k*Math.PI/12),-7]
      const a=arch(j),c=arch(j+1)
      b.quad(a,c,[c[0],8.6,-7],[a[0],8.6,-7],brick)
      b.beam(a,c,.55,.55,ivory)
    }
    b.pop()
  }
  b.pop()
}
