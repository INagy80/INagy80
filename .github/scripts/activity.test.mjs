import { test } from 'node:test';
import assert from 'node:assert/strict';
import { streaks, languagesCard, requestHeaders } from './activity-stats.mjs';
import { calendar, draw, chase } from './activity.mjs';

test('only REST requests to the GitHub API receive the job token',()=>{
  const rest='https://api.github.com/users/INagy80';
  assert.equal(requestHeaders(rest,'fixture').Authorization,'Bearer fixture');
  assert.equal(requestHeaders(rest,undefined).Authorization,undefined);
  for(const url of [
    'https://github.com/users/INagy80/contributions',
    'https://api.github.com.example.org/',
    'http://api.github.com/'
  ]) assert.equal(requestHeaders(url,'fixture').Authorization,undefined);
});

const start = Date.UTC(2025, 0, 5);
const today = start + 367 * 86400000;
// GitHub lays out rows by weekday. Use synthetic cells, with one active day.
const rows = Array.from({ length: 368 }, (_, i) => {
  const date = new Date(start + i * 86400000).toISOString().slice(0, 10);
  return `<td data-ix="${Math.floor(i / 7)}" data-date="${date}" id="d${i}" data-level="${i===8?3:0}"></td>
    <tool-tip for="d${i}">${i===8?'7':'No'} contributions on test day.</tool-tip>`;
}).reverse().join('');
const html = `<h2 id="js-contribution-activity-description">7 contributions</h2>
  <div data-graph-url="/users/INagy80/contributions">${rows}</div>`;

test('one cell per day, exact GitHub intensities and calendar positions', () => {
  const data = calendar(html, today);
  assert.equal(data.total, 7);
  assert.equal(data.days.length, 368);
  assert.deepEqual(data.days[8], {date:'2025-01-13', level:3, count:7, week:1, row:1});
  const svg = draw(data);
  assert.equal([...svg.matchAll(/data-date=/g)].length, 368);
  assert.match(svg, /class="l3" x="54" y="116" data-date="2025-01-13" data-count="7"/);
  assert.match(svg, /prefers-reduced-motion:no-preference/);
  assert.doesNotMatch(svg, /<script|<foreignObject|href=/);
});

test('reject incomplete, duplicate, inconsistent, foreign or stale calendars', () => {
  for (const bad of [
    html.replace('data-date=', 'missing='),
    html.replace('2025-01-06','2025-01-05'),
    html.replace('7 contributions', '9 contributions'),
    html.replace('data-level="3"', 'data-level="0"'),
    html.replace('INagy80', 'another-profile'),
    html.replace('for="d8"', 'for="d1000"'),
    html.replace('data-ix="5"', 'data-ix="8"')
  ]) assert.throws(() => calendar(bad, today));
  assert.throws(() => calendar(html, today + 3 * 86400000));
});

test('chase collects each active cell once without crossing its body',()=>{
  let seed=1214;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  for (const density of [0,.03,.25,.5,.75,1]) {
    const days=Array.from({length:368},(_,i)=>({date:String(i),week:Math.floor(i/7),row:i%7,count:rand()<density?5:0}));
    const {path,meals}=chase(days);
    assert.equal(meals.size,days.filter(d=>d.count).length);
    const targets = new Map(days.filter(d=>d.count).map(d=>[[d.week,d.row].join(),d.date]));
    path.forEach(([x,y],i)=>{
      assert(x>=-1&&x<=53&&y>=-1&&y<=7);
      if(i)assert.equal(Math.abs(x-path[i-1][0])+Math.abs(y-path[i-1][1]),1);
      const key=[x,y].join();
      assert(!path.slice(Math.max(0,i-6),i).some(p=>String(p)===key));
      if(targets.has(key)){
        assert.equal(meals.get(targets.get(key)),i);
        targets.delete(key);
      }
    });
    assert.equal(targets.size,0);
  }
});
test('pursuit adapts to where the active cells are',()=>{
  const days=[{date:'near',week:1,row:3,count:4},{date:'far',week:2,row:6,count:2}];
  const route=chase(days);
  assert.equal(route.meals.get('near'),2);
  assert.equal(route.meals.get('far'),6);
  days[0].row=0;
  days[1].row=3;
  assert.equal(chase(days).meals.get('far'),3);
});
test('streak totals span years and reset with a gap',()=>{
  const days=[1,1,1,0,9].map((count,i)=>({date:new Date(Date.UTC(2025,11,30+i)).toISOString().slice(0,10),count}));
  assert.deepEqual(streaks(days),{current:1,longest:3,total:12,end:'2026-01-01'});
  assert.equal(streaks(days.slice(0,4)).current,0);
});
test('language percentages derive from bytes and escape SVG text',()=>{
  const svg=languagesCard({'C++':40,'A & B':10});
  assert.match(svg,/A &amp; B/);
  assert.match(svg,/80\.00%/);
  assert.match(svg,/20\.00%/);
  assert.throws(()=>languagesCard({}));
});
