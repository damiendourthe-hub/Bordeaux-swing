import {Group,Texture,NoColorSpace} from 'three'
import {loadPack} from './delivery.js'
import {perf} from './perf.js'

async function painting(name,bytes,map=new Texture()){
  // ImageBitmap applies the UV flip at decode time. Sample the painting's
  // display RGB and straight alpha directly in the scene shaders.
  const image=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{
    imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'
  })
  map.image=image
  map.name=name
  map.flipY=false
  map.colorSpace=NoColorSpace
  map.needsUpdate=true
  return map
}

export async function load(progress=()=>{},low=false,targets={}){
  const file=await loadPack(__SCENE_PARTS__,progress)
  const fetched=perf.span('scene download')
  const size=new DataView(file).getUint32(0,true)
  const {paintings}=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size)))
  let offset=4+size,finished=0
  const maps=paintings.map(([name,length])=>{
    const bytes=new Uint8Array(file,offset,length)
    offset+=length
    return painting(name,bytes,targets[name]).then(map=>{
      progress(.71+.15*++finished/paintings.length)
      return map
    })
  })

  const asset={scene:new Group()}
  const [sky,...others]=await Promise.all(maps)
  const art=Object.fromEntries(others.map(map=>[map.name,map]))
  progress(1)
  perf.span('scene decode',fetched)
  return {asset,sky,art}
}
