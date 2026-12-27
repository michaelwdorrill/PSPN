// Standalone PSPN repository build: Node built-ins only. Never reads league exports.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'public');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?list(path.join(dir,e.name)):[path.join(dir,e.name)]);
const forbidden=new Set(['human','humanCount','control','tier','tier0','xp','seed','vary','contract','staff','dev','aging','cap','potential','fid','sourceSchool','sourceUrls','privateEvidence','privateEditorialRules','favorites','rivals','volume','canonApproval','favorite','leastFavorite','biasStrength','pickProfile','voice']);
function audit(o){if(!o||typeof o!=='object')return;for(const[k,v]of Object.entries(o)){assert(!forbidden.has(k),`Non-public field: ${k}`);audit(v);}}
const latest=read(path.join(root,'content/latest.json')),editions=list(path.join(root,'content/editions')).filter(f=>f.endsWith('.json')).map(file=>({file,data:read(file)}));
assert(editions.length,'No editions');fs.mkdirSync(out,{recursive:true});fs.cpSync(path.join(root,'web'),out,{recursive:true});
const shell=fs.readFileSync(path.join(root,'web/index.html'),'utf8'),archive={schema:1,editions:[]};let articles=0;
for(const {data}of editions){audit(data);assert.equal(data.editions.length,1);const e=data.editions[0],rel=`editions/season-${e.season}/week-${e.week}.json`,dest=path.join(out,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(data)+'\n');
 if(e.season===latest.season&&e.week===latest.week)fs.writeFileSync(path.join(out,'edition.json'),JSON.stringify(data)+'\n');
 const pdfPath=`issues/PSPN-S${e.season}-W${e.week}.pdf`;
 const pdfFile=path.join(root,'web',pdfPath);
 const pdf=fs.existsSync(pdfFile)?{src:pdfPath,bytes:fs.statSync(pdfFile).size}:null;
 if(pdf)assert.equal(fs.readFileSync(pdfFile).toString('ascii',0,5),'%PDF-',pdfPath);
 if(e.season===2&&[3,4].includes(e.week)){
  const reviewed=read(path.join(root,`content/articles/articles-s2-w${e.week}.json`));
  assert.deepEqual(e.articles,reviewed.articles);
  assert(pdf,'Approved issue PDF is missing');
  const reports=e.articles.filter(a=>a.type==='recap');
  assert.equal(reports.length,e.week===3?9:8);
  assert(reports.every(a=>a.wordCount>=1250&&e.games.some(g=>g.gid===a.game)&&e.stories.some(s=>s.id===a.id&&s.game===a.game)));
  assert(e.articles.every(a=>a.art?.src&&a.art.alt));
  const art=e.articles.flatMap(a=>[a.art,...a.body.filter(b=>b.type==='figure')]);
  assert.equal(new Set(art.map(p=>p.src)).size,e.week===3?34:30);
  assert.equal(e.predictions.length,e.nextGames.length);
  assert(e.predictions.every(g=>Boolean(g.retrospective)===(e.week===3)));
  if(e.week===4)assert(!e.pickRecords,'Reconstructed picks are ungraded');
 }
 // Full panel copy and linked marquee previews began in Season 2, Week 6.
 const fullPanel=e.season>2 || (e.season===2 && e.week>=6);
 if(fullPanel && e.week>0 && e.week<18){
  const slate=e.articles.find(a=>a.type==='preview');
  const features=e.articles.filter(a=>a.previewFor);
  const weekId=`s${e.season}-w${e.week}`;
  assert.deepEqual(e.predictions,read(path.join(root,`content/predictions/predictions-${weekId}.json`)).games);
  assert.deepEqual(e.articles,read(path.join(root,`content/articles/articles-${weekId}.json`)).articles);
  for(const game of e.nextGames){
   const matchup=slate?.matchups.find(m=>m.gid===game.gid);
   const panel=e.predictions.find(p=>p.gid===game.gid)?.picks;
   assert(matchup?.awayKey?.trim()&&matchup.homeKey?.trim(),`Missing team keys for ${game.gid}`);
   assert(panel?.length===5&&new Set(panel.map(p=>p.author)).size===5&&panel.every(p=>p.reason?.trim()),`Missing panel blurbs for ${game.gid}`);
   if(e.clubhouse.includes(game.away)&&e.clubhouse.includes(game.home)){
    assert.equal(features.filter(a=>a.previewFor===game.gid).length,1,`Expected one full preview for ${game.gid}`);
   }
  }
  for(const a of features){
   const game=e.nextGames.find(g=>g.gid===a.previewFor);
   assert(game&&a.type==='feature'&&a.art?.src&&a.art.alt,`Invalid full preview ${a.id}`);
   assert.deepEqual(a.teams,[game.away,game.home],`Preview teams out of order for ${a.id}`);
  }
 }
 archive.editions.push({season:e.season,week:e.week,...(pdf?{pdf}:{}),title:`Season ${e.season} · ${e.week===0?'Preseason':'Week '+e.week}`,file:rel,articles:e.articles.map(({id,title,type,author,teams,wordCount})=>({id,title,type,author,teams,wordCount}))});
 for(const a of e.articles){assert(/^[a-z0-9-]+$/.test(a.id));const target=path.join(out,`articles/s${e.season}/w${e.week}/${a.id}.html`);let html=shell.replace('<head>','<head><base href="../../../">').replace('<body>',`<body data-page="article" data-article="${escape(a.id)}" data-season="${e.season}" data-week="${e.week}">`).replace(/<title>.*?<\/title>/,`<title>${escape(a.title)} | PSPN</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${escape(a.dek)}"><meta property="og:title" content="${escape(a.title)}"><meta property="og:description" content="${escape(a.dek)}"><meta property="og:type" content="article">`);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);articles++;}
}
assert(fs.existsSync(path.join(out,'edition.json')),'Latest edition is missing');archive.editions.sort((a,b)=>b.season-a.season||b.week-a.week);fs.writeFileSync(path.join(out,'archive.json'),JSON.stringify(archive,null,2)+'\n');fs.writeFileSync(path.join(out,'.nojekyll'),'');
const current=read(path.join(out,'edition.json')),e=current.editions[0];
// Keep the shared icon when a new weekly export brings its own artwork.
const {teamMarks}=read(path.join(root,'content/canon/world.json'));
for(const [key,mark] of Object.entries(teamMarks)){
 assert.equal(current.teams[key]?.logoUrl,mark.icon,`Check the approved ${key} logo path`);
 const svg=fs.readFileSync(path.join(out,mark.icon),'utf8').replaceAll('\r\n','\n');
 assert.equal(createHash('sha256').update(svg).digest('hex'),mark.iconSha256,`Restore the approved ${key} badge or register its replacement in world.json`);
}
const recaps=e.articles.filter(a=>a.type==='recap');
assert.equal(recaps.length,e.stories.length);
if(e.week>=5)assert(e.articles.every(a=>a.art?.src),'Every current article requires bound cover artwork');
if(e.season===2&&[1,2].includes(e.week)){
 const reviewed=read(path.join(root,`content/articles/articles-s2-w${e.week}.json`));
 assert.deepEqual(e.articles,reviewed.articles,'Edition must match the reviewed article source');
 assert.equal(e.articles.length,e.week===1?17:14);
 assert.equal(recaps.length,e.week===1?8:7);
 assert(recaps.every(a=>e.games.some(g=>g.gid===a.game)&&e.stories.some(s=>s.id===a.id&&s.game===a.game)));
 assert(e.articles.every(a=>a.art?.src&&a.art?.alt));
}else{
 assert(recaps.every(a=>a.wordCount>=(e.week>=5?800:1300)),'Featured recaps must be complete');
}
// Michael's S1 W21 commission replaces rankings, columns and the separate slate
// article with five individual Bowl previews, led by Tessa's neutral analysis.
if(e.season===2&&e.week===0){
 const previews=e.articles.filter(a=>a.id.startsWith('preview-'));
 assert.equal(e.articles.length,16);
 assert.equal(e.articles[0].id,'season-preview');
 assert.deepEqual(new Set(previews.map(a=>a.teams[0])),new Set(e.clubhouse));
 assert.equal(previews.length,9);
 assert(previews.every(a=>a.wordCount>=1400 && a.wordCount<=1650));
 assert.equal(e.articles.filter(a=>a.type==='column').length,3);
 assert.equal(e.articles.find(a=>a.type==='power').rankings.length,32);
 assert(e.articles.every(a=>a.art?.src && a.art?.alt));
 assert.equal(e.nextGames.length,0);
}else if(e.season===1&&e.week===21){
 const previews=e.articles.filter(a=>/^feature-indigo-/.test(a.id));
 assert.equal(e.articles.length,9);assert.equal(previews.length,5);
 assert.deepEqual(new Set(previews.map(a=>a.author)),new Set(['mara-voss','ellis-quill','dorian-pike','rowan-vale','tessa-wren']));
 assert(previews.find(a=>a.author==='tessa-wren').frontPageOrder<0,'Tessa must lead the issue');
 assert(!e.articles.some(a=>['column','power'].includes(a.type)));
 assert(previews.every(a=>a.wordCount>=1100),'Each Bowl preview must be substantial');
}else if(e.season===1&&e.week===22){
 assert.equal(e.articles.length,10,'Season-end commission requires ten articles');
 assert.equal(e.nextGames.length,0);assert.equal(e.predictions.length,0);
 assert.equal(e.articles.find(a=>a.type==='power').rankings.length,32);
 const mock=e.articles.find(a=>a.id==='draft-first-round-s1-w22');
 assert(mock&&mock.focus==='top32');assert.equal(mock.body.filter(b=>b.type==='h2').length,32);
 assert(e.articles.some(a=>a.id==='awards-season-s1-w22'));
 for(const c of ['kj','hs'])assert.equal(e.articles.find(a=>a.id===`feature-conference-${c}-s1-w22`).teams.length,16);
}else{
 assert.equal(e.articles.filter(a=>a.type==='column').length,3);
 const ranked=e.articles.find(a=>a.type==='power')?.rankings;assert(ranked,'Power ranking is required');
 if(e.week>=19&&e.nextGames.length){const remaining=new Set(e.nextGames.flatMap(g=>[g.home,g.away]));assert.deepEqual(new Set(ranked.map(r=>r.team)),remaining,'Postseason ranking must cover every remaining team once');assert.equal(ranked.length,remaining.size);}else assert.equal(ranked.length,32);
}
if(e.week!==0&&!(e.season===1&&e.week===22))assert(e.articles.some(a=>a.type==='preview'&&a.matchups.length===e.nextGames.length));assert(e.articles.some(a=>a.type==='draft'));assert(e.predictions.every(g=>g.picks.length===5));
for(const {data}of editions){const str=JSON.stringify(data);for(const m of str.matchAll(/assets\/[a-zA-Z0-9/._-]+\.(?:svg|png|webp|jpg)/g))assert(fs.existsSync(path.join(out,m[0])),`Missing asset ${m[0]}`);}
assert(!fs.readFileSync(path.join(out,'news.js'),'utf8').includes('fetch(\'/'),'Paths must work below a Pages repository prefix');
const canon=read(path.join(root,'content/canon/characters.json')),schools=read(path.join(root,'content/canon/universities.json')).conferences.flatMap(c=>c.schools.map(s=>s.id));assert.equal(new Set(schools).size,136);assert(Object.values(canon.players).every(p=>schools.includes(p.university)&&p.nature));
console.log(JSON.stringify({ok:true,editions:archive.editions.length,articles,currentArticles:e.articles.length,characters:Object.keys(canon.players).length,output:'public'},null,2));
