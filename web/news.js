const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let feed,edition,archive,latestEdition,team='all';
const params=new URLSearchParams(location.search);
for(const [param,key]of [['id','article'],['season','season'],['week','week']])if(!params.has(param)&&document.body.dataset[key])params.set(param,document.body.dataset[key]);
const page=document.body.dataset.page||location.pathname.split('/').pop().replace('.html','')||'index';
let view=page==='index'?(params.get('view')||'headlines'):page,standingMode=params.get('mode')||'division';
let gameTab=params.get('tab')||'recap',playFilter='all',quarterFilter='all',archiveSearch='';
const rec=r=>r?`${r.w}–${r.l}${r.t?`–${r.t}`:''}`:'—';
const T=k=>feed.teams[k];
const logo=k=>`<img src="${esc(T(k)?.logoUrl)}" alt="" width="32" height="32">`;
const sprite=p=>`<img class="sprite" src="${esc(p?.icon||`assets/sprites/${p?.speciesId}.png`)}" alt="${esc(p?.species||p?.name||'')}" width="48" height="48" loading="lazy">`;
const author=id=>feed.authors.find(a=>a.id===id)||feed.authors.at(-1);
const periodLabel = week => week === 0 ? 'Preseason' : `Week ${week}`;
const articleUrl=a=>`articles/s${a.season??edition.season}/w${a.week??edition.week}/${encodeURIComponent(a.id)}.html`;
const gameUrl=(g,tab='recap')=>`game.html?season=${edition.season}&week=${edition.week}&game=${encodeURIComponent(g.gid)}&tab=${tab}`;
const gameOf=id=>edition.games.find(g=>g.gid===id);
const articleOf=id=>edition.articles.find(a=>a.id===id);
const scoreLine=(g,side,full=false)=>{const k=g[side],score=g[side==='home'?'hs':'as'],other=g[side==='home'?'as':'hs'];return `<div class="score-line ${score>other?'winner':''}">${logo(k)}<span class="${full?'team-name':''}">${esc(full?T(k).name:T(k).abbr)}</span><b>${score}</b></div>`;};
const miniScore=g=>`<div class="mini-score">${logo(g.away)}<span>${esc(T(g.away).abbr)}</span><b>${g.as}</b><span class="versus">–</span><b>${g.hs}</b><span>${esc(T(g.home).abbr)}</span>${logo(g.home)}<small>FINAL${g.ot?' / OT':''}</small></div>`;
function articleArt(a,featured=false){if(a.art)return `<img src="${esc(a.art.src)}" alt="${esc(a.art.alt)}" loading="${featured?'eager':'lazy'}" ${featured?'fetchpriority="high"':''} width="1672" height="941">`;const clubs=a.teams?.length?a.teams.slice(0,3):(a.type==='power'?['goldenrod','mossdeep','saffron']:a.type==='draft'?['rustboro']:['sunyshore','cinnabar']);return `<div class="editorial-cover ${esc(a.type)}"><span class="cover-label">${esc(author(a.author).column)}</span><div>${clubs.map(logo).join('')}</div><b>${esc(a.theme||({power:'THE PECKING ORDER',column:'THE BIG PICTURE',preview:'THE WEEK AHEAD',draft:'THE NEXT CLASS'})[a.type]||'INDIGO FOOTBALL')}</b><span>PSPN · WEEK ${a.week||edition.week}</span></div>`;}
function updateLink(a){
 const update=a.body?.find(b=>b.type==='h2'&&b.update);
 return update?`<a class="kicker" href="${articleUrl(a)}#update">Updated · ${esc(update.text)} →</a>`:'';
}
function storyCard(a,i=2){const g=a.game?gameOf(a.game):null;return `<article class="story"><a class="art-link" href="${articleUrl(a)}" aria-label="Read ${esc(a.title)}">${articleArt(a,i===0)}</a><div class="story-copy"><span class="kicker">${esc(a.coverStory?'Cover story · Week '+(a.week+1):a.type==='recap'?'Game report':author(a.author).column)}</span><a class="headline-button" href="${articleUrl(a)}"><${i<2?'h2':'h3'}>${esc(a.title)}</${i<2?'h2':'h3'}></a><p>${esc(a.dek)}</p>${updateLink(a)}<div class="byline"><strong>${esc(author(a.author).name)}</strong><span>•</span><span>${Math.max(1,Math.ceil(a.wordCount/220))} MIN READ</span></div>${g?miniScore(g):''}</div></article>`;}
function preseasonHeadlines() {
 const articles = edition.articles.filter(a => team === 'all' || !a.teams.length || a.teams.includes(team));
 const cover = articles.find(a => a.id === 'season-preview');
 const groups = [
  ['Club previews', a => a.id.startsWith('preview-')],
  ['Around the league', a => a.type === 'draft' || a.type === 'power' || a.id === 'contention-cycle'],
  ['Opinion', a => a.type === 'column']
 ];
 return (cover ? storyCard(cover, 0) : '') + groups.map(([heading, include]) => {
  const stories = articles.filter(include);
  return stories.length ? `<section><div class="section-divider"><h2>${heading}</h2></div><div class="feature-grid">${stories.map(story => storyCard(story)).join('')}</div></section>` : '';
 }).join('');
}
function inMarquee(a) {
 return a.previewFor || (a.seriesName && edition.articles.some(other=>other.previewFor && other.seriesName===a.seriesName));
}
function seriesLinks(a) {
 if(!a.seriesName)return '';
 const related=edition.articles.filter(other=>other.seriesName===a.seriesName && other.id!==a.id);
 if(!related.length)return '';
 return `<nav class="series-links" aria-label="More in this series">
  <strong>More from the ${esc(a.seriesName)}</strong>
  ${related.map(story=>`<a href="${articleUrl(story)}">${esc(story.title)} →</a>`).join('')}
 </nav>`;
}
function marqueePreviews(articles) {
 const previews=articles.filter(inMarquee);
 if(!previews.length)return '';
 const cards=previews.map(a=>{
  const [away,home]=a.teams;
  const label=a.previewFor ? T(away).name+' at '+T(home).name : author(a.author).column;
  return `<a class="marquee-card" href="${articleUrl(a)}">
   <img src="${esc(a.art.src)}" alt="${esc(a.art.alt)}" width="1672" height="941">
   <div class="marquee-copy">
    <span class="marquee-fixture">${esc(label)}</span>
    <h3>${esc(a.title)}</h3>
    <div><span class="marquee-read">${a.previewFor ? "Read the full preview" : "Read the story"} →</span><small>${Math.ceil(a.wordCount/220)} min read</small></div>
   </div>
  </a>`;
 }).join('');
 const name=previews[0].seriesName;
 const title=name && previews.every(a=>a.seriesName===name) ? name : 'Marquee previews';
 return `<section class="marquee-previews" aria-label="${esc(title)}">
  <h2>${esc(title)} <span>Week ${edition.week+1}</span></h2>
  <div class="marquee-grid">${cards}</div>
 </section>`;
}
function fullPreviewLink(m) {
 if(!m.gid)return '';
 const feature=edition.articles.find(a=>a.previewFor===m.gid);
 return feature?`<a class="full-preview-link" href="${articleUrl(feature)}">Full preview · ${esc(feature.title)} →</a>`:'';
}
function renderHeadlines(){if(edition.week===0)return preseasonHeadlines();const leads=edition.stories.map(s=>articleOf(s.id)).filter(Boolean).filter(a=>team==='all'||a.teams.includes(team));const extras=edition.articles.filter(a=>a.type!=='recap'&&(team==='all'||!a.teams.length||a.teams.includes(team)));const features=extras.filter(a=>a.coverStory||!inMarquee(a));const headline=features.filter(a=>a.frontPageOrder<0).sort((a,b)=>a.frontPageOrder-b.frontPageOrder);const promoted=features.filter(a=>!headline.includes(a)&&a.type==='feature'&&a.frontPageOrder<1);const launch=promoted.filter(a=>a.id==='feature-staff-brackets-s1-w18');const supporting=promoted.filter(a=>!launch.includes(a));const remaining=features.filter(a=>!promoted.includes(a)&&!headline.includes(a));return headline.map(storyCard).join('')+launch.map(storyCard).join('')+(headline.some(a=>a.coverStory) ? marqueePreviews(extras.filter(a=>!a.coverStory))+leads.slice(0,1).map(storyCard).join('') : leads.slice(0,1).map(storyCard).join('')+marqueePreviews(extras))+supporting.map(storyCard).join('')+leads.slice(1,2).map(storyCard).join('')+`<div class="story-grid">${leads.slice(2).map(storyCard).join('')}</div>`+(remaining.length?`<div class="section-divider"><span>BEYOND THE SCORE</span><h2>${edition.nextGames.length?'Opinion. Perspective. The week ahead.':'Season reviews. Awards. The next class.'}</h2></div><div class="feature-grid">${remaining.map(storyCard).join('')}</div>`:'');}
function renderScores(){if(edition.week===0)return '<section class="panel"><h2>Opening week awaits</h2><p>Season 2 scores will appear after the opening games.</p></section>';const games=edition.games.filter(g=>team==='all'||g.home===team||g.away===team);return `<div class="panel"><p class="muted">Week ${edition.week} · ${games.length} games · Away team listed first</p><div class="scores-grid">${games.map(g=>`<a class="game-card" href="${gameUrl(g)}"><small>FINAL${g.ot?' / OT':''}</small>${scoreLine(g,'away',true)}${scoreLine(g,'home',true)}<span class="game-card-link">Game center →</span></a>`).join('')}</div></div>`;}
function clinchBadge(r){const label={X:"Clinched playoff berth",Y:"Clinched division",Z:"Clinched conference top seed and first-round bye"}[r.clinch];return ["X","Y","Z"].includes(r.clinch)?`<span class="division-tag" title="${label}" aria-label="${label}">${r.clinch}</span>`:"";}
function standingsTable(keys){return `<div class="table-scroll"><table class="data-table standings-table"><thead><tr><th>TEAM</th><th>W</th><th>L</th><th>T</th><th>PCT</th><th>PF</th><th>PA</th><th>DIFF</th><th>HOME</th><th>AWAY</th><th>DIV</th><th>CONF</th><th>STRK</th></tr></thead><tbody>${keys.map(k=>{const r=edition.standings.find(r=>r.key===k);return `<tr class="${r.playoffSeed&&r.playoffSeed<=7?'playoff-row':''}"><td><span class="seed-number">${r.playoffSeed||'–'}</span>${logo(k)}<b>${esc(T(k).name)}</b>${clinchBadge(r)}</td><td><b>${r.w}</b></td><td>${r.l}</td><td>${r.t}</td><td>${((r.w+r.t*.5)/(r.w+r.l+r.t||1)).toFixed(3)}</td><td>${r.pf}</td><td>${r.pa}</td><td>${r.pf-r.pa>0?'+':''}${r.pf-r.pa}</td><td>${rec(r.home)}</td><td>${rec(r.road)}</td><td>${rec(r.division)}</td><td>${rec(r.conference)}</td><td>${esc(r.streak)}</td></tr>`;}).join('')}</tbody></table></div>`;}
function renderStandings(){if(edition.week===0)return '<section class="panel"><h2>Opening standings</h2><p>All 32 teams enter the season at 0–0.</p></section>'+feed.divisions.map(d=>`<section class="panel"><h3>${esc(d.name)}</h3>${standingsTable(edition.divisions[d.key])}</section>`).join('');let groups=[];if(standingMode==='division')groups=feed.divisions.map(d=>({title:d.name,keys:edition.divisions[d.key]}));else if(standingMode==='league')groups=[{title:'Indigo Football League',keys:edition.standings.map(r=>r.key)}];else groups=feed.conferences.map(c=>({title:c.name+' Conference',keys:edition.conferenceOrder?.[c.key]||[...edition.playoffSeeds[c.key],...edition.standings.filter(r=>T(r.key).conf===c.key&&!edition.playoffSeeds[c.key].includes(r.key)).map(r=>r.key)]}));return `<div class="panel standings-controls"><div class="toggle" aria-label="Standings view">${[['division','Division'],['conference','Conference'],['wildcard','Wild card'],['league','League']].map(([id,label])=>`<button data-standing="${id}" class="${standingMode===id?'active':''}" aria-pressed="${standingMode===id}">${label}</button>`).join('')}</div><p class="muted">Through Week ${edition.week} · Seed numbers show the current playoff field. X = clinched playoff berth; Y = clinched division; Z = clinched top seed and first-round bye. Seven clubs per conference advance; the top seed earns a bye.${standingMode==='league'?' League view sorts by winning percentage, then point differential.':''}</p></div>`+groups.map(g=>{if(standingMode!=='wildcard')return `<section class="panel"><h3>${esc(g.title)}</h3>${standingsTable(g.keys)}</section>`;const div=g.keys.filter(k=>edition.standings.find(r=>r.key===k).place===1),wc=g.keys.filter(k=>!div.includes(k));return `<section class="panel"><h3>${esc(g.title)}</h3><h4>Division leaders</h4>${standingsTable(div)}<h4>Wild-card race</h4>${standingsTable(wc)}<p class="muted">Seeds 5–7 hold the wild-card places.</p></section>`;}).join('');}
function quarterTable(g){if(!g.quarters)return'';return `<table class="quarter-table"><thead><tr><th></th>${g.quarters.away.map((_,i)=>`<th>${i<4?i+1:'OT'}</th>`).join('')}<th>T</th></tr></thead><tbody>${['away','home'].map(side=>`<tr><th>${esc(T(g[side]).abbr)}</th>${g.quarters[side].map(n=>`<td>${n}</td>`).join('')}<td><b>${g[side==='home'?'hs':'as']}</b></td></tr>`).join('')}</tbody></table>`;}
function gameHeader(g){return `<div class="game-scoreboard"><a href="scores.html?season=${edition.season}&week=${edition.week}" class="game-back">← Week ${edition.week} scores</a><div class="scoreboard-inner"><div class="score-club">${logo(g.away)}<span>${esc(T(g.away).name)}<small>${rec(edition.standings.find(r=>r.key===g.away))} · ${g.gid.includes('-indigo-')?'NEUTRAL SITE':'AWAY'}</small></span><b>${g.as}</b></div><div class="final-label">FINAL${g.ot?' / OT':''}${quarterTable(g)}</div><div class="score-club home"><b>${g.hs}</b><span>${esc(T(g.home).name)}<small>${rec(edition.standings.find(r=>r.key===g.home))} · ${g.gid.includes('-indigo-')?'DESIGNATED HOME':'HOME'}</small></span>${logo(g.home)}</div></div></div><nav class="game-tabs" aria-label="Game coverage">${[['recap','Recap'],['box','Box Score'],['plays','Play-by-Play'],['stats','Team Stats']].filter(([id])=>!g.honors||id==='recap'||id==='stats'||(id==='box'&&g.boxScore)||(id==='plays'&&g.plays)).map(([id,label])=>`<a class="${gameTab===id?'active':''}" href="${gameUrl(g,id)}">${label}</a>`).join('')}</nav>`;}
function gameLeaders(g){if(!g.boxScore)return'';const groups=[['Passing','YDS','pass yards'],['Rushing','YDS','rush yards'],['Receiving','YDS','rec yards']];return `<section class="panel leaders"><h3>Game leaders</h3><div class="leader-grid">${groups.map(([category,key,label])=>`<div class="leader-category"><h4>${category}</h4>${['away','home'].map(side=>{const group=g.boxScore[g[side]].find(x=>x.category===category),r=group?.rows.reduce((a,b)=>Number(b.values[key])>Number(a?.values[key]??-Infinity)?b:a,null);if(!r)return'';const p=g.playerIdentities[r.pid];return `<div class="leader-player">${sprite(p)}<span><b>${esc(r.name)}</b><small>${esc(T(g[side]).abbr)} · #${r.number}</small></span><strong>${esc(r.values[key])}<small>${label}</small></strong></div>`;}).join('')}</div>`).join('')}</div></section>`;}
function renderBox(g){if(!g.boxScore)return '<div class="panel"><h3>Box score</h3><p>The full game report will follow.</p></div>';const categories=[...new Set(Object.values(g.boxScore).flatMap(s=>s.map(c=>c.category)))];return categories.map(category=>`<details class="panel box-section" ${category==='Passing'?'open':''}><summary><h3>${esc(category)}</h3><span class="box-toggle" aria-hidden="true"></span></summary><div class="box-pair">${['away','home'].map(side=>{const group=g.boxScore[g[side]].find(x=>x.category===category);if(!group)return'';return `<div><h4>${logo(g[side])}${esc(T(g[side]).name)}</h4><div class="table-scroll"><table class="data-table"><thead><tr><th>PLAYER</th>${group.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${group.rows.map(r=>`<tr><td class="player-name">${sprite(g.playerIdentities[r.pid])}<span>${esc(r.name)}<small>#${r.number} · ${esc(g.playerIdentities[r.pid]?.species)}</small></span></td>${group.columns.map(c=>`<td>${esc(r.values[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;}).join('')}</div></details>`).join('');}
function renderPlays(g){if(!g.plays)return '<div class="panel"><h3>Play-by-play</h3><p>The full game report will follow.</p></div>';
 const visible=g.plays.filter(p=>(quarterFilter==='all'||String(p.quarter)===quarterFilter)&&(playFilter==='all'||playFilter==='scoring'&&p.scoring||playFilter==='turnovers'&&p.turnover));
 const groups=[];for(const p of visible){const key=p.drive==null?'special-'+p.id:'drive-'+p.drive;if(groups.at(-1)?.key!==key)groups.push({key,drive:(g.drives||[]).find(d=>d.id===p.drive),plays:[]});groups.at(-1).plays.push(p);}
 return `<section class="panel"><div class="play-controls"><div class="toggle">${[['all','All plays'],['scoring','Scoring'],['turnovers','Turnovers']].map(([id,label])=>`<button data-play-filter="${id}" class="${playFilter===id?'active':''}">${label}</button>`).join('')}</div><label>Quarter <select id="quarter-filter"><option value="all">All</option>${[...new Set(g.plays.map(p=>p.quarter))].map(q=>`<option value="${q}" ${quarterFilter===String(q)?'selected':''}>${q>4?'OT':'Q'+q}</option>`).join('')}</select></label></div><p class="muted">${visible.length} plays · Chronological order</p><div class="play-list">${groups.map(group=>{const d=group.drive,rows=group.plays.map(p=>`<div class="play ${p.scoring?'scoring':''} ${p.turnover?'turnover':''}"><div class="play-clock"><b>${p.quarter>4?'OT':'Q'+p.quarter}</b>${esc(p.clock)}<small>${esc(p.situation||'')}</small></div><div><p>${esc(p.text)}</p>${p.score?`<div class="play-score">${Object.entries(p.score).map(([k,v])=>`${esc(T(k)?.abbr||k)} <b>${v}</b>`).join(' <span>–</span> ')}</div>`:''}</div></div>`).join('');return d?`<details class="drive" open><summary>${d.team?logo(d.team):''}<strong>${esc(T(d.team)?.abbr||'')}</strong><b>${esc(d.result)}</b><span>${d.playCount} plays · ${d.yards} yards · ${esc(d.duration)}</span></summary>${rows}</details>`:rows;}).join('')}</div></section>`;}
function renderTeamStats(g){if(!g.teamStats)return '<div class="panel"><h3>Team stats</h3><p>The full game report will follow.</p></div>';return `<section class="panel"><h3>Team statistics</h3>${g.honors?`<p class="muted">Players of the game · Offense <b>${esc(g.honors.offense)}</b> · Defense <b>${esc(g.honors.defense)}</b></p>`:''}<div class="team-stats-header"><span>${logo(g.away)}${esc(T(g.away).abbr)}</span><span>${logo(g.home)}${esc(T(g.home).abbr)}</span></div><div class="team-stats">${g.teamStats.map(s=>{const a=parseFloat(s.away),h=parseFloat(s.home),total=a+h,ratio=Number.isFinite(total)&&total>0?Math.max(0,Math.min(100,100*a/total)):50;return `<div class="comparison"><div><b>${esc(s.away)}</b><span>${esc(s.label)}</span><b>${esc(s.home)}</b></div><div class="comparison-bar"><i style="width:${ratio}%;background:${T(g.away).colors[0]}"></i><i style="width:${100-ratio}%;background:${T(g.home).colors[0]}"></i></div></div>`;}).join('')}</div></section>`;}
function playoffBoard(block) {
  const conf = feed.conferences.find(c => c.key === block.conference);
  const current = edition.playoffSeeds[conf.key];
  const rows = new Map(block.rows.map(row => [row.team, row]));
  const city = key => esc(T(key).name.slice(0, T(key).name.lastIndexOf(' ')));
  const entry = (key, seed, projected) => {
    const record = projected ? rows.get(key) : edition.standings.find(r => r.key === key);
    const role = seed === 1 ? 'Bye' : seed <= 4 ? 'Home' : 'Away';
    return `<div class="field-team"><b>${seed}</b>${logo(key)}<strong>${city(key)}</strong>
      <span>${rec(record)}</span><small>${role}</small></div>`;
  };
  function field(seeds, projected) {
    const last = block.firstWeek + block.rows[0].games.length - 1;
    const label = projected ? `Projected after Week ${last}` : `Through Week ${block.firstWeek - 1}`;
    const pairs = [[1], [7,2], [6,3], [5,4]];
    return `<div class="field-half"><div class="field-label">${label}</div>
      ${pairs.map(pair => `<div class="field-match">${pair.map(n => entry(seeds[n-1], n, projected)).join('')}</div>`).join('')}
      </div>`;
  }
  function gameCell(game) {
    if (!game) return '<td><span class="idle">Bye</span></td>';
    const opponent = T(game.opponent);
    const pick = game.win ? 'W' : 'L';
    const label = [game.win ? 'Win' : 'Loss', game.home ? 'vs.' : 'at', opponent.name].join(' ');
    return `<td><span class="pick-${pick}" title="${esc(label)}" aria-label="${esc(label)}">
      <b>${pick}</b>${game.home ? '' : '@'}${esc(opponent.abbr)}</span></td>`;
  }
  const schedule = block.rows.map(row => {
    const start = edition.standings.find(r => r.key === row.team);
    return `<tr><th scope="row">${logo(row.team)}${city(row.team)}</th><td>${rec(start)}</td>
      ${row.games.map(gameCell).join('')}<td>${rec(row)}</td></tr>`;
  }).join('');
  const weeks = block.rows[0].games.map((_, i) => `<th scope="col">${block.firstWeek+i}</th>`).join('');
  return `<figure class="post-board">
    <figcaption><strong>${esc(conf.name)}</strong><span>Wild-card weekend</span></figcaption>
    <div class="field-pair">${field(current, false)}${field(block.forecast, true)}</div>
    <div class="field-key">No. 1 rests. Each pair shows the visitor above the host.</div>
    <div class="run-title"><strong>How they finish</strong><span>W win &nbsp; L loss &nbsp; @ away</span></div>
    <table aria-label="${esc(conf.name)} predictions by week">
      <thead><tr><th scope="col">Team</th><th scope="col">Now</th>${weeks}<th scope="col">Final</th></tr></thead>
      <tbody>${schedule}</tbody>
    </table></figure>`;
}

function articleBody(a){const jump=(a.id==='feature-staff-brackets-s1-w18'||a.body.filter(b=>b.type==='h2').length>=12)?`<nav class="article-jump" aria-label="Jump to an article section">${a.body.flatMap((b,i)=>b.type==='h2'?[`<a href="${articleUrl(a)}#section-${i}">${esc(b.text.split(' — ')[0])}</a>`]:[]).join(' · ')}</nav>`:'';return `<div class="prose">${jump}${a.body.map((b,i)=>{
 if(b.type==='playoffBoard')return playoffBoard(b);
 if(b.type==='figure'&&b.expand)return `<figure class="article-figure"><a href="${esc(b.src)}" aria-label="Open full-size chart"><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy"></a><figcaption>${esc(b.caption)}</figcaption></figure>`;
 if(b.type==='figure')return `<figure class="article-figure"><img src="${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy" decoding="async">${b.caption?`<figcaption>${esc(b.caption)}</figcaption>`:''}</figure>`;
 if(b.type==='table')return `<section class="article-data" aria-label="${esc(b.title)}"><h2>${esc(b.title)}</h2>${b.description?`<p>${esc(b.description)}</p>`:''}<table><thead><tr>${b.columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.cells.map((c,i)=>`<td data-label="${esc(b.columns[i])}">${i===0&&r.team?logo(r.team):''}${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`;
 if(b.type==='flowchart'&&b.nodes){
  const root=b.nodes.find(n=>!b.edges.some(e=>e.to===n.id));
  const branch=(id,label='')=>{const n=b.nodes.find(n=>n.id===id),edges=b.edges.filter(e=>e.from===id);return `<li>${label?`<span class="branch-label">${esc(label)}</span>`:''}<div class="${b.team?'post-node':'branch-card'} flow-${esc(n.tone)}"><b>${esc(n.label)}</b><span>${esc(n.text)}</span></div>${edges.length?`<ul>${edges.map(e=>branch(e.to,e.label)).join('')}</ul>`:''}</li>`;};
  if(b.team)return `<figure class="post-tree"><figcaption>${logo(b.team)}<strong>${esc(b.title)}</strong></figcaption><ul class="branch-root">${branch(root.id)}</ul></figure>`;
  return `<figure class="article-flow article-tree"><figcaption><strong>${esc(b.title)}</strong>${b.description?`<span>${esc(b.description)}</span>`:''}</figcaption><ul class="branch-root">${branch(root.id)}</ul></figure>`;
 }
 if(b.type==='flowchart')return `<figure class="article-flow"><figcaption><strong>${esc(b.title)}</strong>${b.description?`<span>${esc(b.description)}</span>`:''}</figcaption><ol>${b.steps.map(s=>`<li class="flow-${esc(s.tone||'neutral')}"><b>${esc(s.label)}</b><span>${esc(s.text)}</span></li>`).join('')}</ol></figure>`;
 if(b.type==='h2')return `<h2 id="${b.update?'update':'section-'+i}">${esc(b.text)}</h2>`;
 if(b.type==='quote'){
  const paragraphs=b.text.replace(/^[“"]|[”"]$/g,'').split('\n\n');
  return `<blockquote>${paragraphs.map((p,j)=>`<p>“${esc(p)}${j===paragraphs.length-1?'”':''}</p>`).join('')}<cite>— ${esc(b.speaker)}</cite></blockquote>`;
 }
 return `<p>${b.inline?b.inline.map(run=>run.strong?`<strong>${esc(run.text)}</strong>`:run.em?`<em>${esc(run.text)}</em>`:esc(run.text)).join(''):esc(b.text)}</p>`;
 }).join('')}</div>`;}
function renderRankings(a){return(a.rankings||[]).map(r=>`<section class="ranking-item"><div class="ranking-heading"><span class="rank-number">${r.rank}</span>${logo(r.team)}<div><h2>${esc(T(r.team).name)}</h2><span>${rec(edition.standings.find(x=>x.key===r.team))}${r.previous?` · Previous: ${r.previous}`:''}</span></div>${r.previous?`<span class="rank-movement ${r.previous-r.rank>0?'up':'down'}">${r.previous===r.rank?'—':r.previous>r.rank?'▲ '+(r.previous-r.rank):'▼ '+(r.rank-r.previous)}</span>`:''}</div><strong class="theme-label">${esc(r.themeLabel)}</strong><p>${esc(r.text)}</p><small>${esc(r.lastResult||'')}${r.nextOpponent?' · Next: '+esc(r.nextOpponent):''}</small></section>`).join('');}
function previewPicks(m){
 const game=edition.predictions?.find(g=>g.gid===m.gid);if(!game?.picks.length)return'';
 const awayVotes=game.picks.filter(p=>p.away>p.home).length,homeVotes=game.picks.length-awayVotes;
 return `<section class="picks-board" aria-label="${esc(T(m.away).name)} ${m.neutral?'versus':'at'} ${esc(T(m.home).name)} panel picks"><header class="picks-heading">${logo(m.away)}<h3>Game preview picks</h3>${logo(m.home)}</header><div class="pick-cards">${game.picks.map(p=>{
  const winner=p.away>p.home?m.away:m.home,winScore=Math.max(p.away,p.home),loseScore=Math.min(p.away,p.home),writer=author(p.author);
  return `<div class="pick-card" aria-label="${esc(writer.name)} picks ${esc(T(winner).name)}, ${esc(T(m.away).abbr)} ${p.away} to ${esc(T(m.home).abbr)} ${p.home}"><div class="pick-choice" style="--pick-color:${esc(T(winner).colors[0])}">${logo(winner)}<b class="pick-score">${winScore}–${loseScore}</b><span class="pick-winner">${esc(T(winner).abbr)} TO WIN</span></div><div class="pick-author">${esc(writer.name)}</div>${p.reason?`<p class="pick-reason">${esc(p.reason)}</p>`:''}</div>`;
 }).join('')}</div><p class="pick-split"><b>${awayVotes===game.picks.length||homeVotes===game.picks.length?'Unanimous call':'A divided desk'}</b><span>${esc(T(m.away).abbr)} ${awayVotes} <i>–</i> ${homeVotes} ${esc(T(m.home).abbr)}</span></p></section>`;
}
function renderMatchups(a){if(!a.matchups?.length)return '';return marqueePreviews(edition.articles)+a.matchups.map(m=>`<section class="preview-matchup"><h2>${logo(m.away)}${esc(T(m.away).name)}${m.awayRecord?` (${esc(m.awayRecord)})`:''} <span>${m.neutral?'vs':'at'}</span> ${logo(m.home)}${esc(T(m.home).name)}${m.homeRecord?` (${esc(m.homeRecord)})`:''}</h2>${m.matchup?`<div class="matchup-label">${esc(m.matchup)}</div>`:''}<p>${esc(m.analysis)}</p>${fullPreviewLink(m)}${m.awayKey&&m.homeKey?`<div class="keys-grid"><div><h3>${esc(T(m.away).abbr)}: Key to the game</h3><p>${esc(m.awayKey)}</p></div><div><h3>${esc(T(m.home).abbr)}: Key to the game</h3><p>${esc(m.homeKey)}</p></div></div>`:''}${previewPicks(m)}</section>`).join('');}
function renderProspects(a){return(a.prospects||[]).map(p=>`<section class="prospect-card"><div class="prospect-heading"><span class="rank-number">${p.rank}</span>${sprite(p)}<div><h2>${esc(p.name)}</h2><strong>${esc(p.university?.name)}</strong><small>${esc(p.position)} · Age ${p.age} · ${esc(p.university?.conference)}</small></div></div><div class="combine-strip"><span><b>${p.combine.forty}s</b>40-yard</span><span><b>${p.combine.bench}</b>Bench</span><span><b>${p.combine.vertical}″</b>Vertical</span><span><b>${p.combine.cone}s</b>3-cone</span></div><p>${esc(p.analysis)}</p><p class="prospect-concern"><b>The question:</b> ${esc(p.concern)}</p><p><b>Projection:</b> ${esc(p.projection)}</p></section>`).join('');}
function panelRecord(){
 if(!edition.pickRecords)return'';
 const season=edition.panelSeason,hasSeason=season?.gradedGames>0;
 const rows=hasSeason?season.records:edition.pickRecords;
 const hasTies=rows.some(r=>r.ties)||edition.pickRecords.some(r=>r.ties);
 const record=r=>r?`${r.correct}–${r.incorrect}${hasTies?`–${r.ties||0}`:''}`:'—';
 const weeks=season?.gradedWeeks||[];
 const coverage=hasSeason?`Season ${season.season} through Week ${season.throughWeek} · ${season.gradedGames} completed games with published picks (Week ${weeks[0]}${weeks.length>1?`–${weeks.at(-1)}`:''}).`:'';
 return `<section class="panel panel-scorecard"><span class="kicker">PANEL SCORECARD · WEEK ${edition.week}</span><h2>${hasSeason?'Weekly results & season standings':'This week’s panel results'}</h2>${coverage?`<p class="muted">${esc(coverage)}</p>`:''}<div class="table-scroll"><table class="data-table"><thead><tr><th>WRITER</th><th>WEEK ${edition.week} ${hasTies?'W–L–T':'W–L'}</th><th>WEEK ${edition.week} CLOSEST</th>${hasSeason?`<th>SEASON ${hasTies?'W–L–T':'W–L'}</th><th>SEASON CLOSEST</th>`:''}</tr></thead><tbody>${rows.map(r=>{const weekly=edition.pickRecords.find(w=>w.author===r.author);return `<tr><td>${esc(author(r.author).name)}</td><td>${record(weekly)}</td><td>${weekly?.closestBonuses??'—'}</td>${hasSeason?`<td><b>${record(r)}</b></td><td>${r.closestBonuses}</td>`:''}</tr>`}).join('')}</tbody></table></div><p class="muted">${esc(edition.pickRecordMethod)}</p><div class="panel-calls">${(edition.panelSelections||[]).map(x=>{const l=edition.predictions.find(g=>g.gid===x.lock),u=edition.predictions.find(g=>g.gid===x.upset);const call=g=>{const p=g.picks.find(p=>p.author===x.author);return esc(T(p.away>p.home?g.away:g.home).name)+` ${p.away}–${p.home}`};return `<p><b>${esc(author(x.author).name)}</b> · Lock: ${call(l)} · ${x.upsetWatch?'Closest call':'Upset'}: ${call(u)}</p>`}).join('')}</div></section>`;
}
function predictionsTable(showReasons=true){if(!edition.predictions?.length)return'';const authors=feed.authors.filter(a=>edition.predictions[0].picks.some(p=>p.author===a.id));return panelRecord()+`<section class="panel predictions-panel"><span class="kicker">THE PSPN PANEL</span><h2>Week ${edition.week+1}: ${edition.predictions[0].retrospective?'Reconstructed picks':'Make the call'}</h2>${edition.predictions[0].retrospective?'<p class="muted">These picks were made after the games and are excluded from the panel standings.</p>':''}<p class="muted">Five writers. Every game. Scores follow the matchup order shown.</p><div class="table-scroll"><table class="data-table predictions-table"><thead><tr><th>MATCHUP</th>${authors.map(a=>`<th>${esc(a.name)}</th>`).join('')}</tr></thead><tbody>${edition.predictions.map(g=>`<tr><td>${logo(g.away)}${esc(T(g.away).abbr)} ${edition.articles.some(a=>a.matchups?.some(m=>m.gid===g.gid&&m.neutral))?'vs':'@'} ${logo(g.home)}${esc(T(g.home).abbr)}</td>${authors.map(a=>{const p=g.picks.find(p=>p.author===a.id);return `<td><b>${esc(T(p.away>p.home?g.away:g.home).abbr)}</b><small>${p.away}–${p.home}</small>${showReasons&&p.reason?`<small class="pick-reason">${esc(p.reason)}</small>`:''}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div></section>`;}
function renderArticle(a,withGame=true){if(!a)return '<div class="panel"><h2>Article not found</h2><a href="archive.html">Browse the archive →</a></div>';const g=gameOf(a.game);document.title=a.title+' | PSPN';return (g&&withGame?gameHeader(g):'')+`<article class="long-article${author(a.author).column==='The Poke’s Tribune'?' tribune':''}"><header class="article-heading"><a class="kicker" href="index.html?view=${a.type==='column'?'columns':a.type==='power'?'rankings':a.type==='feature'?'preview':a.type==='recap'?'headlines':a.type}&season=${edition.season}&week=${edition.week}">${esc(author(a.author).column)}</a><h1>${esc(a.title)}</h1><p class="article-dek">${esc(a.dek)}</p>${updateLink(a)}<div class="article-byline"><span class="author-initials">${esc(author(a.author).initials || author(a.author).name.split(' ').map(n=>n[0]).join(''))}</span><span><b>${esc(author(a.author).name)}</b><small>Season ${a.season} · ${periodLabel(a.week)} · ${Math.max(1,Math.ceil(a.wordCount/220))} min read</small></span><button id="copy-link" class="copy-link" title="Copy permanent article link">Copy link ↗</button></div></header>${a.art?`<img class="article-image" src="${esc(a.art.src)}" alt="${esc(a.art.alt)}" width="1672" height="941">${a.art.caption?`<p class="hero-caption">${esc(a.art.caption)}</p>`:''}`:''}<div class="article-content">${articleBody(a)}${renderRankings(a)}${renderMatchups(a)}${renderProspects(a)}${seriesLinks(a)}</div><div class="article-end"><b>PSPN</b><a href="archive.html">More from the archive →</a></div></article>`+(a.type==='preview'?predictionsTable(!a.matchups?.length):'')+(g?gameLeaders(g):'');}
function renderGame(){const g=gameOf(params.get('game'));if(!g)return'<div class="panel">Game not found. <a href="scores.html">View scores</a></div>';document.title=`${T(g.away).abbr} ${g.as}–${g.hs} ${T(g.home).abbr} | PSPN`;return gameHeader(g)+(gameTab==='box'?gameLeaders(g)+renderBox(g):gameTab==='plays'?renderPlays(g):gameTab==='stats'?renderTeamStats(g):(edition.articles.some(a=>a.game===g.gid)?renderArticle(edition.articles.find(a=>a.game===g.gid),false):`<section class="panel"><h2>${esc(T(g.away).name)} ${g.as}–${g.hs} ${esc(T(g.home).name)}</h2><p>${esc(T(g.as>g.hs?g.away:g.home).name)} take the Week ${edition.week} victory.</p><p>${esc(T(g.away).name)}: ${rec(edition.standings.find(r=>r.key===g.away))} · ${esc(T(g.home).name)}: ${rec(edition.standings.find(r=>r.key===g.home))}</p><a class="text-link" href="standings.html">See the playoff picture →</a></section>`));}
function pdfButton(issue){
 if(!issue?.pdf)return '';
 const {src,bytes}=issue.pdf;
 const label=`Download PDF for Season ${issue.season}, ${periodLabel(issue.week)}`;
 return `<a class="issue-download" href="${esc(src)}" download="${esc(src.split('/').pop())}" aria-label="${esc(label)}">
  <svg aria-hidden="true" width="19" height="22" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
   <path d="M2 1h10l6 6v16H2zM12 1v6h6M5.5 12h9M5.5 16h9"/>
  </svg>
  <span>Download PDF</span><small>${(bytes/1e6).toFixed(1)} MB</small>
 </a>`;
}
function renderArchive(){const query=archiveSearch.toLowerCase();return `<section class="panel archive-controls"><h2>Every week has a story.</h2><p>The complete PSPN edition archive.</p><label class="archive-search">Search articles <input id="archive-search" type="search" value="${esc(archiveSearch)}" placeholder="Team, headline or topic"></label></section><div id="archive-results">${archive.editions.map(e=>{const list=e.articles.filter(a=>(team==='all'||a.teams.includes(team))&&(!query||(a.title+' '+a.type).toLowerCase().includes(query)));if(!list.length)return'';return `<section class="panel archive-edition"><div class="archive-edition-title"><h2>${esc(e.title)}</h2><a href="index.html?season=${e.season}&week=${e.week}">Open edition →</a>${pdfButton(e)}</div>${list.map(a=>`<a class="archive-article" href="${articleUrl({...a,season:e.season,week:e.week})}"><span>${esc(a.type)}</span><h3>${esc(a.title)}</h3><small>${esc(author(a.author).name)} · ${Math.max(1,Math.ceil(a.wordCount/220))} min read</small></a>`).join('')}</section>`;}).join('')}</div>`;}
function renderAuthors(){const bios=Object.fromEntries(feed.authors.filter(a=>a.bio).map(a=>[a.id,a.bio]));return `<div class="author-grid">${feed.authors.filter(a=>bios[a.id]).map(a=>`<section class="panel author-card"><div class="author-initials">${a.name.split(' ').map(x=>x[0]).join('')}</div><span class="kicker">${esc(a.column)}</span><h2>${esc(a.name)}</h2><small>${esc(a.role)}</small><p>${esc(bios[a.id])}</p>${edition.articles.filter(x=>x.author===a.id).map(x=>`<a class="text-link" href="${articleUrl(x)}">${esc(x.title)} →</a>`).join('')}</section>`).join('')}</div>`;}
function renderUniversities(){return `<section class="panel"><span class="kicker">COLLEGE FOOTBALL</span><h2>The road to the IFL starts here.</h2><p>136 programs. Ten regional conferences. The next generation of Indigo Football League players.</p><a class="text-link" href="index.html?view=draft">Read the Rook Board →</a></section>`+feed.universities.map(c=>`<details class="panel college-conference" open><summary><span>${esc(c.name)}</span><small>${c.schools.length} programs · ${esc(c.region)}</small></summary><div class="college-grid">${c.schools.map(s=>`<div><b>${esc(s.name)}</b><span>${esc(s.city)}</span></div>`).join('')}</div></details>`).join('');}
function renderContent(){if(view==='headlines')return renderHeadlines();if(view==='scores')return renderScores();if(view==='standings')return renderStandings();if(view==='article')return renderArticle(articleOf(params.get('id')));if(view==='game')return renderGame();if(view==='archive')return renderArchive();if(view==='authors')return renderAuthors();if(view==='universities')return renderUniversities();const type={rankings:'power',columns:'column',preview:'preview',draft:'draft'}[view];const list=edition.articles.filter(a=>a.type===type||(view==='preview'&&a.type==='feature'));return marqueePreviews(list)+list.filter(a=>!inMarquee(a)).map(storyCard).join('')+(view==='preview'?predictionsTable():'')+(list.length?'':'<div class="panel">Coverage for this edition is in the archive.</div>');}
function render(){
 document.body.classList.toggle('wide-view',['article','game','standings','archive','authors','universities'].includes(view));
 $('#edition-label').textContent=`SEASON ${String(edition.season).padStart(2,'0')} / ${edition.week===0?'PRESEASON':'WEEK '+String(edition.week).padStart(2,'0')}`;
 if(edition.week===0) $('#edition-title').textContent='The preseason issue.';
 const issue=archive.editions.find(e=>e.season===edition.season&&e.week===edition.week);
 const download=view==='archive'?'':pdfButton(issue);
 $('#edition-meta').classList.toggle('has-download',Boolean(download));
 $('#edition-meta').innerHTML=download||`<strong>THE ROAD TO THE INDIGO BOWL</strong><br>${edition.week===latestEdition.week&&edition.season===latestEdition.season?'THIS WEEK IN THE IFL':'FROM THE ARCHIVE'}`;
 $('#section-title').textContent=({headlines:'Top stories',scores:'The scoreboard',standings:'League standings',rankings:'Power rankings',columns:'The big picture',preview:'The week ahead',draft:'The Rook Board',archive:'The archive',authors:'Our writers',universities:'College football',article:'',game:'Game center'})[view]??'League coverage';
 $('.filter-label').hidden=['article','game','standings','authors','universities'].includes(view);
 $('#ticker').innerHTML=edition.stories.map(s=>{const g=gameOf(s.game);return `<a class="tick" href="${gameUrl(g)}" aria-label="${esc(T(g.away).name)} ${g.as}, ${esc(T(g.home).name)} ${g.hs}, final"><small>FINAL${g.ot?' / OT':''}</small>${scoreLine(g,'away')}${scoreLine(g,'home')}</a>`;}).join('');
 document.querySelectorAll('.navigation a').forEach(a=>a.classList.toggle('active',a.dataset.view===view));
 document.querySelectorAll('a[href="scores.html"],a[href^="standings.html"],.navigation a:not([data-view="archive"])').forEach(a=>{const url=new URL(a.href);url.searchParams.set('season',edition.season);url.searchParams.set('week',edition.week);a.href=url.href;});
 $('#teams').innerHTML=`<button class="clear-team" data-team="all">All clubs</button>`+(edition.clubhouse || [...new Set(edition.stories.flatMap(s=>s.teams))].filter(k=>['mossdeep','sunyshore','rustboro','ecruteak','goldenrod','saffron'].includes(k))).map(k=>`<button class="team-choice ${team===k?'active':''}" data-team="${k}">${logo(k)}<span>${esc(T(k).name)}<small>${rec(edition.standings.find(r=>r.key===k))}</small></span></button>`).join('');
 $('#next-title').textContent=edition.nextGames.length?`On deck · Week ${edition.week+1}`:'On deck · The offseason';
 const scheduled=new Set(edition.nextGames.flatMap(g=>[g.away,g.home])),playoffRound=edition.nextGames.some(g=>/-wildcard-|-divisional-|-conference-|-bowl-|-indigo-/.test(g.gid)),byePool=playoffRound?(edition.nextGames.some(g=>g.gid.includes('-wildcard-'))?Object.values(edition.playoffSeeds).map(s=>s[0]):[]):Object.keys(feed.teams),byes=edition.nextGames.length?byePool.filter(k=>!scheduled.has(k)):[];
 $('#upcoming').innerHTML=edition.nextGames.map(g=>`<div class="upcoming-game">${logo(g.away)}${esc(T(g.away).abbr)}<span>${g.gid.includes('-indigo-')?'vs':'@'}</span>${esc(T(g.home).abbr)}${logo(g.home)}</div>`).join('')+(!edition.nextGames.length?'<p class="muted">The season is complete. Staff decisions, re-signing, free agency and the draft are ahead.</p>':'')+(byes.length?`<p class="muted bye-list"><b>BYE</b><br>${byes.map(k=>esc(T(k).abbr)).join(' · ')}</p>`:'');
 $('#headlines').innerHTML=edition.articles.slice(0,8).map(a=>`<a class="headline-item" href="${articleUrl(a)}"><small>${esc(author(a.author).column)}</small>${esc(a.title)}</a>`).join('');
 $('#mini-standings').innerHTML=feed.conferences.map(c=>`<h3 class="conference-label">${esc(c.name)}</h3><table class="mini-table"><tbody>${edition.playoffSeeds[c.key].map((k,i)=>`<tr><td><span class="small-seed">${i+1}</span>${logo(k)}${esc(T(k).abbr)}</td><td>${rec(edition.standings.find(r=>r.key===k))}</td></tr>`).join('')}</tbody></table>`).join('');
 $('#notes').innerHTML=edition.notes.slice(0,7).map(n=>`<div class="note"><div class="note-type">${n.type==='injury'?'INJURY REPORT':'ROSTER WATCH'}</div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div>`).join('')||'<p class="muted">All eyes on the week ahead.</p>';
 if(edition.week===0){
  $('#ticker').setAttribute('aria-label','Club season previews');
  $('#ticker').innerHTML=edition.articles.filter(a=>a.id.startsWith('preview-')).map(a=>`<a class="tick" href="${articleUrl(a)}"><small>SEASON PREVIEW</small><div class="score-line">${logo(a.teams[0])}<b>${esc(T(a.teams[0]).abbr)}</b></div></a>`).join('');
  $('#next-title').textContent='Opening week';
  $('#upcoming').innerHTML='<p class="muted">The opening schedule is still to come.</p>';
  $('#mini-standings').closest('section').hidden=true;
  if(view==='preview')$('#section-title').textContent='Season previews';
 }
 $('#content').innerHTML=renderContent();
}
async function load(){try{
 const results=await Promise.all([fetch('edition.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('The edition could not be loaded.');return r.json();}),fetch('archive.json',{cache:'no-cache'}).then(r=>r.json())]);feed=results[0];archive=results[1];latestEdition={season:feed.season,week:feed.latestWeek};
 const season=Number(params.get('season'))||feed.season,week=params.has('week')?Number(params.get('week')):feed.latestWeek;
 if(season!==feed.season||week!==feed.latestWeek){const saved=archive.editions.find(e=>e.season===season&&e.week===week);if(saved){feed=await fetch(saved.file).then(r=>r.json());}}
 edition=feed.editions.find(e=>e.season===season&&e.week===week)||feed.editions[0];
 $('#week').innerHTML=archive.editions.map(e=>`<option value="${e.season}:${e.week}" ${e.season===edition.season&&e.week===edition.week?'selected':''}>S${e.season} · ${periodLabel(e.week)}</option>`).join('');
 $('#team-filter').innerHTML='<option value="all">All teams</option>'+Object.values(feed.teams).sort((a,b)=>a.name.localeCompare(b.name)).map(t=>`<option value="${t.key}">${esc(t.name)}</option>`).join('');render();
 if(view==='article'&&location.hash==='#update')document.getElementById('update')?.scrollIntoView();
 }catch(error){$('#content').innerHTML=`<div class="panel"><h2>The desk is unavailable</h2><p>${esc(error.message)}</p><button onclick="location.reload()">Try again</button></div>`;}}
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-team],[data-standing],[data-play-filter],#copy-link');if(!b)return;if(b.dataset.team){team=b.dataset.team;$('#team-filter').value=team;if(!['headlines','scores','archive'].includes(view))view='headlines';render();}if(b.dataset.standing){standingMode=b.dataset.standing;const url=new URL(location);url.searchParams.set('mode',standingMode);history.replaceState({},'',url);render();}if(b.dataset.playFilter){playFilter=b.dataset.playFilter;$('#content').innerHTML=renderGame();}if(b.id==='copy-link'){try{await navigator.clipboard.writeText(location.href);b.textContent='Link copied ✓';}catch{b.textContent='Copy the address above';}}});
document.addEventListener('change',ev=>{if(ev.target.id==='team-filter'){team=ev.target.value;render();}if(ev.target.id==='week'){const [s,w]=ev.target.value.split(':');location.href=`index.html?season=${s}&week=${w}`;}if(ev.target.id==='quarter-filter'){quarterFilter=ev.target.value;$('#content').innerHTML=renderGame();}});
document.addEventListener('input',ev=>{if(ev.target.id==='archive-search'){archiveSearch=ev.target.value;const temp=document.createElement('div');temp.innerHTML=renderArchive();$('#archive-results').innerHTML=temp.querySelector('#archive-results').innerHTML;}});
load();
