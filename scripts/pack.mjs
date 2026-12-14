import {writeFile,mkdir} from 'node:fs/promises'
import sharp from 'sharp'

async function pack(){
  const paintings=[],images=[]
  async function add(name,path){
    if(paintings.some(([key])=>key===name))throw Error('Duplicate painting '+name)
    const image=await sharp(path).webp({quality:96,alphaQuality:100,smartSubsample:true}).toBuffer()
    paintings.push([name,image.length])
    images.push(image)
    console.log(name,Math.round(image.length/1024)+' KiB')
  }
  await add('sundown','art/sundown.webp')
  await add('east','art/east.webp')
  await add('flight','art/flight.webp')
  const index=Buffer.from(JSON.stringify({paintings}))
  const header=Buffer.alloc(4)
  header.writeUInt32LE(index.length)
  const pack=Buffer.concat([header,index,...images])
  await mkdir('out',{recursive:true})
  await writeFile('out/pack.bin',pack)
  console.log('Scene',Math.round(pack.length/1024)+' KiB')
}

await pack()
