import {build} from 'esbuild'
import {readFile,writeFile,access} from 'node:fs/promises'
const license=await readFile('node_modules/three/LICENSE','utf8')
for(const [name,title] of [['studio','Model Playground'],['course','Sukkah Adventure 3D']]){
 if(!await access('src/'+name+'.js').then(()=>true).catch(()=>false))continue
 const result=await build({entryPoints:['src/'+name+'.js'],bundle:true,loader:{'.png':'dataurl','.jpg':'dataurl','.css':'text'},minify:true,write:false,define:{OFFLINE:'true'}})
 let html=await readFile('src/'+name+'.html','utf8')
 html=html.replace('<script src="/'+name+'.js"></script>',()=>'<script>/* '+license+' */\n'+result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')+'</script>')
 await writeFile(title+'.html',html)
 console.log(title+' built')
}
