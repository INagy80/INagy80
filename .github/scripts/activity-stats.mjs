import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { calendar, draw } from './activity.mjs';

const format = n => n.toLocaleString('en-US');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const stamp = date => new Intl.DateTimeFormat('en-GB',{day:'numeric', month:'short',year:'numeric',timeZone:'UTC'}).format(Date.parse(date));
const text = (x,y,label,size=15,color='#e7effe',weight=500,anchor='start') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escape(String(label))}</text>`;
const mint = '#84f1d8', gold = '#ffbf77', muted = '#a0b6d2';
function panel(w,h,title,contents) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<title>${escape(title)}</title>
<style>text{font-family:system-ui,-apple-system,Segoe UI,sans-serif}
@media (prefers-reduced-motion:no-preference){
.draw{animation:appear 1.4s ease-out both}
@keyframes appear{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.spark{animation:glow 2.4s ease-in-out infinite alternate}
@keyframes glow{from{opacity:.55}to{opacity:1}}}</style>
<rect x=".75" y=".75" width="${w-1.5}" height="${h-1.5}" rx="16" stroke="#293e5b" fill="#0b172a"/>
${text(23,35,title,19,'#f1f6ff',680)}
${contents}
</svg>\n`;
}
function streaks(days) {
  let run = 0, longest = 0, end, total = 0;
  for (const d of days) {
    total += d.count;
    run = d.count ? run + 1 : 0;
    if (run > longest) { longest=run; end=d.date; }
  }
  return {total,current:run,longest,end};
}
function streakCard(days) {
  const {total,current,longest,end} = streaks(days);
  const items = [[78,format(total),'Contributions'],[205,current,'Current streak'],[331,longest,'Best streak']];
  return panel(410,204,'Contribution streaks',
    `<path d="M141 75v62M268 75v62" stroke="#2b405b"/>
    <circle cx="205" cy="92" r="32" fill="#122842" stroke="${gold}" stroke-width="2.5" stroke-dasharray="179 23" transform="rotate(-70 205 92)"/>
    <path class="spark" fill="${gold}" d="M205 45c1 6-7 9-7 16 0 11 15 11 15 0 0-3-1-6-4-8 1 4-1 5-2 5 2-6 0-10-2-13Z"/>`+
    items.map(([x,v,label],i)=>text(x,102,v,28,i===1?gold:mint,700,'middle')+text(x,148,label,13,'#c7d7e9',520,'middle')).join('')+
    text(205,183,`Since ${stamp(days[0].date)}${end?'   ·   Best run ended '+stamp(end):''}`,12,muted,450,'middle'));
}
function overviewCard({stars,commits,pr,issues,repos,year}) {
  const rows = [['Public repositories',repos],['Stars earned',stars],[`Public commits in ${year}`,commits],['Pull requests opened',pr],['Issues opened',issues]];
  const glyphs=['M0 0h12v13H0zM3 0v13','M6 -1l2 5 5 .4-4 3.5 1 5L6 10l-4 3 1-5-4-3.5L4 4Z','M-1 6H2a4 4 0 1 0 8 0 4 4 0 1 0-8 0M10 6h3','M1 0v12m5-9h3q3 0 3 3v6M9 0 6 3l3 3','M6 0a6 6 0 1 0 .1 0M6 6h.1'];
  return panel(410,204,'Ibrahim Sayed on GitHub',
    rows.map(([k,v],i)=>`<path d="${glyphs[i]}" transform="translate(25 ${55+i*28})" stroke="${i===1?gold:mint}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`+text(51,67+i*28,k,15,'#c5d5e9')+text(382,67+i*28,format(v),16,mint,700,'end')).join(''));
}
function languagesCard(bytes) {
  const palette = {'Python':'#5eaafa','HTML':'#ff8059','C++':'#ff78ae',Java:'#edb069',TypeScript:'#53d5c6',SCSS:'#cc9fff',Dockerfile:'#95b8ef'};
  const entries = Object.entries(bytes).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
  const total = entries.reduce((s,[,n])=>s+n,0);
  assert(total>0,'Missing public repository languages');
  if (entries.length>8) entries.splice(7,Infinity,['Other',entries.slice(7).reduce((s,[,n])=>s+n,0)]);
  let w=0,bar='',legend='';
  entries.forEach(([k,n],i)=>{
    const fill=palette[k]||['#76f2ab','#8fb6fb','#edb069','#ed8ad1','#8997ef'][i%5];
    const x=24+i%2*228,y=107+Math.floor(i/2)*28;
    const length=432*n/total;
    bar+=`<rect x="${w}" width="${length+.05}" height="12" fill="${fill}"/>`;
    w+=length;
    legend+=`<circle cx="${x+5}" cy="${y-5}" r="5" fill="${fill}"/>`+text(x+18,y,k,15)+text(x+204,y,(100*n/total).toFixed(2)+'%',14,muted,500,'end');
  });
  return panel(480,144+Math.ceil(entries.length/2)*28,'Most used languages',
    `<g transform="translate(24 56)"><g class="draw">${bar}</g></g>`+legend+
    text(24,120+Math.ceil(entries.length/2)*28,'By code size in my public repositories, excluding forks',13,muted));
}
// Hosted runners share the anonymous API quota. Use the job's built-in
// token only at the API origin, never for the public calendar.
export function requestHeaders(url,token) {
  const headers = {'Accept-Language':'en','User-Agent':'INagy80-profile'};
  if(token && new URL(url).origin==='https://api.github.com') {
    headers.Authorization = 'Bearer '+token;
  }
  return headers;
}
async function refresh(out,fixtures) {
  async function get(url,key) {
    if (fixtures) return readFileSync(join(fixtures,key),'utf8');
    const headers = requestHeaders(url,process.env.GITHUB_TOKEN);
    for(let i=0;i<3;i++) {
      const response = await fetch(url,{headers,redirect:headers.Authorization?'error':'follow',signal:AbortSignal.timeout(20000)});
      if (response.ok) return response.text();
      if (response.status < 500 || i===2) throw Error(`GitHub returned ${response.status} for ${key}`);
      await new Promise(resolve=>setTimeout(resolve,1500));
    }
  }
  const api = async (path,key)=>JSON.parse(await get('https://api.github.com/'+path,key+'.json'));
  const base = 'https://github.com/users/INagy80/contributions';
  const recent = calendar(await get(base,'current.html'));
  const last = recent.days.at(-1).date, year=+last.slice(0,4);
  const user=await api('users/INagy80','user');
  assert.equal(user.login,'INagy80');
  const since=user.created_at.slice(0,10);
  let history=[];
  for(let y=+since.slice(0,4); y<year; y++) {
    const end = `${y}-12-31`;
    const annual=calendar(await get(`${base}?from=${y}-01-01&to=${end}`,y+'.html'),Date.parse(end));
    assert.equal(annual.days[0].date,`${y}-01-01`);
    assert.equal(annual.days.at(-1).date,end);
    history.push(...annual.days.filter(d=>d.date>=since));
  }
  history.push(...recent.days.filter(d=>d.date>=`${year}-01-01`));
  assert.equal(history.length,1+(Date.parse(last)-Date.parse(since))/86400000);
  const repos=[];
  for(let i=1;i<=Math.ceil(user.public_repos/100);i++) {
    repos.push(...await api(`users/INagy80/repos?type=owner&per_page=100&page=${i}`,i===1?'repos':'repos-'+i));
  }
  assert.equal(repos.length,user.public_repos);
  const languages = Object.create(null);
  let stars=0;
  for(const repo of repos) {
    assert(repo.owner.login==='INagy80' && !repo.private && /^[\w.-]+$/.test(repo.name));
    if(repo.fork) continue;
    stars+=repo.stargazers_count;
    const counts=await api(`repos/INagy80/${repo.name}/languages`,'lang-'+repo.name);
    for(const [k,v] of Object.entries(counts)) {
      assert(Number.isSafeInteger(v) && v>=0);
      languages[k]=(languages[k]||0)+v;
    }
  }
  async function count(key,filter) {
    const query=encodeURIComponent('author:INagy80 '+filter);
    const result=await api(`search/${key==='commits'?'commits':'issues'}?q=${query}&per_page=1`,key);
    assert(result.incomplete_results===false && Number.isSafeInteger(result.total_count));
    return result.total_count;
  }
  const commits=await count('commits',`author-date:${year}-01-01..${last}`);
  const pr=await count('pr','type:pr'), issues=await count('issues','type:issue');
  const charts = {
    snake:draw(recent),streak:streakCard(history),languages:languagesCard(languages),
    overview:overviewCard({stars,commits,pr,issues,repos:repos.length,year})
  };
  mkdirSync(out,{recursive:true});
  for(const [key,svg] of Object.entries(charts)) writeFileSync(join(out,key+'.svg'),svg);
  console.log({through:last,calendar:recent.total,active:recent.days.filter(d=>d.count).length,...streaks(history),commits,stars,pr,issues});
}
export { streaks, languagesCard };
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  await refresh(process.argv[2],process.argv[3]);
