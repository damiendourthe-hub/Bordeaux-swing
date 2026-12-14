import {readFile} from 'node:fs/promises'
import worker from '../worker/index.js'

// Keep the scene outside the static output. The Worker validates the
// request and authenticates the original path during encryption.
export default async function handler(req,res){
  const block=req.query.block
  if(req.method!=='POST'||typeof block!=='string'||!/^([0-9a-f]{16})-\d+$/.test(block)){
    return res.status(404).end()
  }
  const headers=new Headers()
  for(const name of ['origin','content-length'])if(req.headers[name])headers.set(name,req.headers[name])
  const request=new Request('https://'+req.headers.host+'/scene/'+block,{
    method:'POST',headers,body:req,duplex:'half'
  })
  const response=await worker.fetch(request,{ASSETS:{
    async fetch(){
      try{return new Response(await readFile('out/private-scene/'+block))}
      catch{return new Response(null,{status:404})}
    }
  }})
  res.writeHead(response.status,Object.fromEntries(response.headers))
  res.end(Buffer.from(await response.arrayBuffer()))
}

export const config={api:{bodyParser:false}}
