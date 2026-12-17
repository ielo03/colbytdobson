import {readFileSync} from 'node:fs'
import Handlebars from 'handlebars'
import {projects,featured} from './portfolio.mjs'

export const read = name => readFileSync(new URL(name,import.meta.url),'utf8')
const origin = 'https://colbytdobson.com'
const pages = new Map([
  ['/', ['Colby Dobson | Software Engineer & Researcher','San Francisco software engineer and research assistant working on machine learning and embedded systems. Explore my projects, tools, and research.']],
  ['/resume',['Résumé | Colby Dobson','My education, work experience, projects, and technical skills in software engineering, embedded systems, and machine learning.']],
  ['/questionablecocktails/about',['About Questionable Cocktails | Colby Dobson','The project proposal, user stories, architecture, and team behind Questionable Cocktails.']],
  ...featured.map(item=>[item.url,[item.name+' | Colby Dobson',item.summary]]),
  ...projects.map(item=>['/projects/'+item.slug,[item.name+' | Colby Dobson',item.summary]])
])
export const paths=[...pages.keys()]
export const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...paths,'/colby-dobson-resume.pdf','/colby-dobson-resume.html'].map(path=>'  <url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>'
const meta=Handlebars.compile(`<title>{{title}}</title>
<meta name="description" content="{{description}}">
<link rel="canonical" href="{{url}}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Colby Dobson">
<meta property="og:title" content="{{title}}">
<meta property="og:description" content="{{description}}">
<meta property="og:url" content="{{url}}">
<meta property="og:image" content="{{image}}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{{alt}}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{title}}">
<meta name="twitter:description" content="{{description}}">
<meta name="twitter:image" content="{{image}}">
<meta name="twitter:image:alt" content="{{alt}}">`)
export function metadata(path){
  const [title,description]=pages.get(path)
  return meta({title,description,url:origin+path,image:origin+'/assets/social.jpg',alt:'Colby Dobson, Software Engineer & Researcher. Pixel art of the Golden Gate Bridge at twilight.'})
}
const home=Handlebars.compile(read('home.hbs'))
const partials={
  scene:'<span class="scene" data-art="{{sprite}}" aria-hidden="true"><canvas class="art" width="180" height="85"></canvas><canvas class="art daylight" width="180" height="85"></canvas></span>',
  arrow:'<svg aria-hidden="true"><use href="#arrow"/></svg>',
  copy:'<svg aria-hidden="true"><use href="#copy-icon"/></svg>'
}
export function renderHome(path='/'){
  const page=home({projects,featured,metadata:metadata(path)},{partials})
  return page.replace(/(href|src)="(?!https?:|mailto:|#|\/)/g,'$1="/')
}
