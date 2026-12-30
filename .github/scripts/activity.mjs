import assert from 'node:assert/strict';

const dayMs = 86_400_000;
const iso = time => new Date(time).toISOString().slice(0, 10);
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]+)"`))?.[1];

// Read the signed-out calendar. Never request private events or repository names.
// If GitHub changes its markup, fail before replacing the published chart.
export function calendar(html, today = Date.now()) {
  assert(html.includes('data-graph-url="/users/INagy80/contributions"'), 'Unexpected profile');
  const heading = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\b/i);
  assert(heading, 'Missing contribution total');
  const total = Number(heading[1].replaceAll(',', ''));
  const tips = new Map();
  for (const [, tag, value] of html.matchAll(/<tool-tip\b([^>]*)>\s*(No|[\d,]+) contributions? on /gi)) {
    const id = attr(tag, 'for');
    assert(id && !tips.has(id), 'Missing or duplicate day label');
    tips.set(id, value === 'No' ? 0 : Number(value.replaceAll(',', '')));
  }
  const days = [];
  for (const [td] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = attr(td, 'data-date');
    const level = Number(attr(td, 'data-level'));
    const count = tips.get(attr(td, 'id'));
    const week = Number(attr(td, 'data-ix'));
    assert.equal(date, iso(Date.parse(date)), 'Expected an ISO day');
    assert(Number.isInteger(count) && count >= 0, 'Missing contribution count');
    assert(Number.isInteger(level) && level >= 0 && level <= 4, 'Invalid level');
    assert.equal(level === 0, count === 0, 'Unexpected activity level');
    days.push({date, count, level, week, row: new Date(date).getUTCDay()});
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  assert(days.length >= 365 && days.length <= 372 && days.length === tips.size, 'Incomplete year');
  const start = Date.parse(days[0].date);
  for (const [i, day] of days.entries()) {
    assert.equal(day.date, iso(start + i * dayMs), 'Missing or duplicate date');
    assert.equal(day.week, Math.floor((days[0].row + i) / 7), 'Wrong calendar column');
  }
  assert([iso(today), iso(today - dayMs)].includes(days.at(-1).date), 'Stale calendar');
  assert.equal(days.reduce((n, d) => n + d.count, 0), total, 'Daily counts differ from the profile');
  return { total, days };
}

// Breadth-first search for the nearest remaining contribution. The one-cell
// margin allows turns even along the sides of a dense calendar.
function chase(days, length = 7) {
  const food = new Map(days.filter(d => d.count).map(d => [[d.week,d.row].join(), d]));
  const meals = new Map();
  const max = days.at(-1).week + 1;
  const path = [[-1, 3]];
  const directions = [[1,0],[0,-1],[0,1],[-1,0]];
  while (food.size) {
    const queue = [[path.at(-1)]];
    const blocked = new Set(path.slice(-length).map(String));
    let found = false;
    for (let i=0; i<queue.length && !found; i++) {
      const route = queue[i], [x,y] = route.at(-1);
      for (const [dx,dy] of directions) {
        const next = [x+dx,y+dy], key = String(next);
        if (next[0] < -1 || next[0] > max || next[1] < -1 || next[1] > 7 || blocked.has(key)) continue;
        blocked.add(key);
        if (food.has(key)) {
          path.push(...route.slice(1), next);
          meals.set(food.get(key).date,path.length-1);
          food.delete(key);
          found = true;
          break;
        }
        queue.push([...route,next]);
      }
    }
    // When the head is boxed in, advance into a free cell as the tail moves.
    // Always permit a wider turn outside the grid if necessary.
    if (!found) {
      const escape = directions.map(([dx,dy])=>[path.at(-1)[0]+dx,path.at(-1)[1]+dy])
        .find(p=>!path.slice(1-length).some(q=>String(p)===String(q)));
      assert(escape && path.length < 20000, 'Snake cannot turn');
      path.push(escape);
      const hit = food.get(String(escape));
      if (hit) { meals.set(hit.date,path.length-1); food.delete(String(escape)); }
    }
  }
  return {path, meals};
}

function draw({ total, days }) {
  const cols = days.at(-1).week + 1, left = 34, top = 96, width = 64 + cols*20;
  const x = week => left + week*20;
  const y = row => top + row*20;
  const palette = ['#192d47','#105546','#11815e','#24b781','#63e897'];
  const body = ['#ffbd67','#ffdb95','#a6fff0','#71ecdc','#51c9cc','#479fba','#467fab'];
  const {path,meals} = chase(days,body.length);
  const speed = 103, pause = 16, steps = path.length + pause + 29;
  const pct = i => (100*(i+pause)/steps).toFixed(4)+'%';
  const timing = `${speed*steps}ms linear infinite`;
  const format = opts => new Intl.DateTimeFormat('en-GB',{...opts,timeZone:'UTC'});
  const ending = format({day:'numeric', month:'short',year:'numeric'}).format(Date.parse(days.at(-1).date));
  const months = days.filter(d => d.date.endsWith('-01') && d.week <= cols - 3)
    .map(d => `<text x="${x(d.week)}" y="71">${format({month:'short'}).format(Date.parse(d.date))}</text>`).join('');
  const rules = [], meter = [];
  let progress = 0;
  const byDay = new Map(days.map(d=>[d.date,d]));
  for (const [date,i] of meals) {
    const d = byDay.get(date), w = (width-2*left)*d.count/total;
    meter.push(`<rect x="${(left+progress).toFixed(2)}" y="261" width="${(w+.2).toFixed(2)}" height="6" fill="${palette[d.level]}" id="m${i}"/>`);
    progress += w;
    rules.push(`#d${i}{animation:a${i} ${timing}}#m${i}{animation:b${i} ${timing}}
@keyframes a${i}{0%,${pct(i-.65)}{fill:${palette[d.level]}}${pct(i-.25)}{fill:#fff4af}${pct(i)},99%{fill:${palette[0]}}}
@keyframes b${i}{0%,${pct(i-.1)}{opacity:0}${pct(i)},100%{opacity:1}}`);
  }
  const cells = days.map(d => `<rect class="l${d.level}" x="${x(d.week)}" y="${y(d.row)}" data-date="${d.date}" data-count="${d.count}" width="16" height="16" rx="4" fill="${palette[d.level]}"${d.count?` id="d${meals.get(d.date)}"`:''}/>`).join('\n');
  const travel = [], turn = [];
  let angle = 0;
  for (const [i,[col,row]] of path.entries()) {
    travel.push(`${pct(i)}{transform:translate(${x(col)+8}px,${y(row)+8}px)}`);
    if (i===path.length-1) break;
    const [nx,ny] = path[i+1];
    const a = Math.atan2(ny-row,nx-col)*180/Math.PI;
    if (a===angle) continue;
    angle=a;
    turn.push(`${pct(i)}{transform:rotate(${a}deg)}`);
  }
  const head = `<g id="face"><path d="M9 0H15l3 -2m-3 2 3 2" stroke="#ff8776" stroke-width="2.4" fill="none"/>
<rect x="-12" y="-11" width="25" height="22" rx="9" fill="${body[0]}" stroke="#102039" stroke-width="1.5"/>
<path d="M-5 -7h7" stroke="#fff1bc" stroke-width="2" stroke-linecap="round"/>
<circle cx="5" cy="-4.8" r="2.5"/><circle cx="5" cy="4.8" r="2.5"/></g>`;
  // Half-step links keep the tail connected through tight turns.
  const segments = Array.from({length:body.length*2-1},(_,n)=>{
    const i=n/2, r=10-i*.85, fill=body[Math.ceil(i)];
    const bit=i%1===0
      ? `<rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" rx="${r*.77}" fill="${fill}"/>`
      : `<circle r="${r*.92}" fill="${fill}"/>`;
    return `<g class="snake" style="animation-delay:${i*speed}ms">${i ? bit : head}</g>`;
  }).reverse().join('');
  const title = `${total.toLocaleString('en-US')} contributions`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="290" viewBox="0 0 ${width} 290" role="img" aria-labelledby="name description">
<title id="name">INagy80 · ${title}</title>
<desc id="description">GitHub calendar from ${days[0].date} through ${ending}. A snake collects ${meals.size} active days. The bar grows by each day's contribution count.</desc>
<style>
text{font:16px ui-monospace,monospace;fill:#9eb3ce}
.head{font:bold 25px system-ui,sans-serif;fill:#f4f8ff}
.days{font:18px system-ui,sans-serif;fill:#7feada}
.snake,.meter{visibility:hidden}
@media (prefers-reduced-motion:no-preference){
.meter{visibility:visible}
.snake{animation:travel ${timing}}
#face{animation:turn ${speed*steps}ms steps(1,end) infinite}
@keyframes turn{0%{transform:rotate(0)}${turn.join('')}}
@keyframes travel{
0%,${pct(-2)}{visibility:hidden;opacity:0;transform:translate(5px,164px)}
${pct(0)}{visibility:visible;opacity:1}
${travel.join('\n')}
${pct(path.length-1)}{opacity:1}
${pct(path.length+2)},100%{visibility:hidden;opacity:0;transform:translate(${x(path.at(-1)[0])+8}px,${y(path.at(-1)[1])+8}px)}
}
${rules.join('\n')}
}
</style>
<rect width="${width}" height="290" fill="#0b172a" rx="18"/>
<text class="head" x="${left}" y="41">${title}</text>
<text class="days" text-anchor="end" x="${width-left}" y="41">${meals.size} active days · ${ending}</text>
${months}
${cells}
<g class="meter"><rect x="${left}" y="261" width="${width-2*left}" height="6" rx="3" fill="#192d47"/>${meter.join('')}</g>
${meals.size?segments:''}
</svg>\n`;
}

export { chase, draw };
