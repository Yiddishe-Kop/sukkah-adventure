import {createServer} from 'node:http'
import {readFile,access} from 'node:fs/promises'
import {extname} from 'node:path'

await access('dist/index.html').catch(()=>{throw Error('Run npm run build before previewing the release.')})
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'}
const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname
  const path=['/','/play','/play/'].includes(pathname)?'/index.html':pathname
  if(/^\/(assets\/)?[\w-]+\.(js|html|webp|png|jpg)$/.test(path)){
    const data=await readFile('dist'+path).catch(()=>null)
    if(data){
      res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-cache'})
      return res.end(data)
    }
  }
  res.writeHead(404)
  res.end('Not found')
})
server.listen(Number(process.env.PORT||4179),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
