import {build} from 'esbuild'
import {mkdir,rm,readFile,writeFile,copyFile} from 'node:fs/promises'
import {basename,resolve,relative} from 'node:path'
import sharp from 'sharp'

// Only the game is a web entry point. The local studio uses the same models.
const out='dist/assets'
const [template,license]=await Promise.all([
  readFile('src/course.html','utf8'),readFile('node_modules/three/LICENSE','utf8')
])
await rm('dist',{recursive:true,force:true})
await mkdir(out,{recursive:true})

// External content-addressed art keeps later regions off the critical path.
// Leave the downloadable family picture in its original JPEG format.
const pictures={
  name:'pictures',
  setup(builder){
    builder.onResolve({filter:/\.(png|jpg)$/},args=>{
      if(basename(args.path)==='arrival.jpg')return
      const file=resolve(args.resolveDir,args.path)
      // Relative module IDs keep the bundle hash stable across checkouts.
      const id=relative(process.cwd(),file).replaceAll('\\','/')
      return {path:id.replace(/\.(png|jpg)$/,'.webp'),namespace:'art',pluginData:file}
    })
    builder.onLoad({filter:/.*/,namespace:'art'},async({pluginData:file})=>{
      const contents=await sharp(file).webp({quality:file.endsWith('.png')?91:88,effort:5}).toBuffer()
      return {contents,loader:'file'}
    })
  }
}
const result=await build({
  entryPoints:['src/course.js'],outdir:out,entryNames:'[name]-[hash]',assetNames:'[name]-[hash]',
  bundle:true,publicPath:'/assets',plugins:[pictures],loader:{'.jpg':'file','.css':'text'},
  minify:true,metafile:true,banner:{js:'/* '+license+' */'}
})
const outputs=Object.keys(result.metafile.outputs)
const url=pattern=>'/assets/'+basename(outputs.find(path=>pattern.test(path)))
const script=url(/\/course-[\w-]+\.js$/)
const host=process.env.VERCEL_PROJECT_PRODUCTION_URL||process.env.VERCEL_URL
const origin=host?'https://'+new URL('https://'+host).host:''
const head=[
  '<link rel="icon" type="image/png" href="/lamb.png">',
  '<link rel="apple-touch-icon" href="/lamb.png">',
  '<link rel="preload" as="script" href="'+script+'">',
  '<meta property="og:type" content="website">',
  '<meta property="og:title" content="Sukkah Adventure · The Road to Jerusalem">',
  '<meta property="og:description" content="Build a Sukkah, rescue a baby dove and lead your little lamb to Jerusalem. Explore 18 levels in this family platform game.">',
  '<meta property="og:image" content="'+origin+'/village.jpg">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta property="og:image:alt" content="The boy waves in his sunny village in the Jerusalem hills.">',
  '<meta name="twitter:card" content="summary_large_image">'
]
if(origin)head.push('<link rel="canonical" href="'+origin+'/">')
const html=template.replace('</head>',head.join('\n')+'\n</head>')
  .replace('<!-- mascot -->','<img src="/lamb.png" alt="">')
  .replace('src="/course.js"',`src="${script}" onerror="document.getElementById('loading-title').hidden=true;document.getElementById('load-error').hidden=false"`)
await Promise.all([
  writeFile('dist/index.html',html),
  copyFile('src/thumbs/lamb.png','dist/lamb.png'),
  copyFile('art/village.jpg','dist/village.jpg')
])
console.log('Built Sukkah Adventure in dist/ with '+outputs.length+' cacheable files.')
