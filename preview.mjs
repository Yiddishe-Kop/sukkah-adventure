import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const paths={'/':'studio','/studio.js':'studio','/play':'course','/course.js':'course'}
const server=http.createServer(async(req,res)=>{
 const loc=new URL(req.url,'http://127.0.0.1').pathname
 const name=Object.hasOwn(paths,loc)&&paths[loc]
 if(!name){res.writeHead(404);res.end();return}
 try{
 const js=loc.endsWith('.js')
 const data=js?(await build({entryPoints:['src/'+name+'.js'],bundle:true,loader:{'.png':'dataurl','.jpg':'dataurl','.css':'text'},write:false})).outputFiles[0].contents:await readFile('src/'+name+'.html')
 res.writeHead(200,{'Content-Type':js?'text/javascript; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(data)
 } catch(e){res.writeHead(503);res.end('This scene is being built.')}
})
server.listen(Number(process.env.PORT||4177),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
