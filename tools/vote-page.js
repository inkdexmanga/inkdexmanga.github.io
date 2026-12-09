// /vote/: Manga of the Month. Reads data/votes/YYYY-MM.json (written by tools/vote.js).
const fs = require('fs'), path = require('path');
const VOTE_URL = t => 'https://github.com/inkdexmanga/inkdexmanga.github.io/issues/new?title=' + encodeURIComponent('[Vote] ' + t) + '&body=' + encodeURIComponent('My Manga of the Month vote. Just press "Create" (or "Submit new issue") and the Inkdex bot counts it in about a minute.\n\nOne vote per account per month; voting again moves your vote.');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthName = k => MONTHS[+k.slice(5) - 1] + ' ' + k.slice(0, 4);
function tally(root, key) {
  const f = path.join(root, 'data', 'votes', key + '.json');
  if (!fs.existsSync(f)) return [];
  const c = {};
  for (const s of Object.values(JSON.parse(fs.readFileSync(f, 'utf8')))) c[s] = (c[s] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
function prevKey(k) { let y = +k.slice(0, 4), m = +k.slice(5) - 1; if (!m) { m = 12; y--; } return y + '-' + String(m).padStart(2, '0'); }
module.exports = ({ OFF, page, esc, SITE, root }) => {
  const rel = '../', url = SITE + 'vote/';
  const BY = Object.fromEntries(OFF.map(m => [m.slug, m]));
  const now = new Date().toISOString().slice(0, 7);
  const cur = tally(root, now).filter(([s]) => BY[s]);
  // Winners of past months, newest first.
  const dir = path.join(root, 'data', 'votes');
  const past = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).map(f => f.replace('.json', '')).filter(k => /^\d{4}-\d\d$/.test(k) && k < now).sort().reverse()
    .map(k => [k, tally(root, k).filter(([s]) => BY[s])[0]]).filter(x => x[1]);
  const total = cur.reduce((a, [, n]) => a + n, 0), top = cur[0] ? cur[0][1] : 1;
  const rows = cur.slice(0, 15).map(([s, n], i) => `<li><span class="vr">${i + 1}</span><a href="${rel}manga/${s}/"><img src="${rel}covers/${s}.svg" alt="" width="44" height="66" loading="lazy"></a><div><a href="${rel}manga/${s}/"><b>${esc(BY[s].title)}</b></a><div class="vbar"><i style="width:${Math.max(4, Math.round(n / top * 100))}%"></i></div></div><span class="vn">${n}</span><a class="vplus" href="${esc(VOTE_URL(BY[s].title))}" target="_blank" rel="noopener" aria-label="Vote for ${esc(BY[s].title)}">+1</a></li>`).join('');
  const body = `<style>
.vt{max-width:720px;margin:0 auto}.vt .sub{opacity:.85}
.vpick{border:3px solid var(--edge,#111);border-radius:18px;padding:16px;background:var(--card,#fff);box-shadow:5px 5px 0 var(--edge,#111);margin:16px 0}
.vf{display:flex;gap:8px;position:relative;flex-wrap:wrap}.vf input{flex:1 1 220px;font:inherit;font-size:16px;padding:12px;border:3px solid var(--edge,#111);border-radius:12px;background:var(--bg,#fff);color:inherit}
.vbtn,.vplus{font:inherit;font-weight:900;border:3px solid var(--edge,#111);border-radius:12px;padding:11px 16px;background:var(--red,#d93216);color:#fff;text-decoration:none;cursor:pointer;display:inline-block}
.vsug{position:absolute;left:0;right:0;top:100%;z-index:5;background:var(--card,#fff);border:3px solid var(--edge,#111);border-radius:12px;max-height:240px;overflow:auto;margin-top:4px}.vsug[hidden]{display:none}.vsug button{display:block;width:100%;text-align:left;font:inherit;padding:9px 12px;border:0;background:none;color:inherit;cursor:pointer}.vsug button:hover,.vsug button:focus{background:rgba(217,50,22,.14)}
.vlist{list-style:none;padding:0;margin:0;display:grid;gap:8px}.vlist li{display:grid;grid-template-columns:28px 44px 1fr auto auto;gap:10px;align-items:center;border:2px solid var(--edge,#111);border-radius:12px;padding:8px;background:var(--card,#fff)}
.vlist li:first-child{border-width:3px;box-shadow:4px 4px 0 #f2a900}.vlist img{width:44px;height:auto;aspect-ratio:2/3;border:2px solid #111;border-radius:4px;display:block}.vlist a{color:inherit;text-decoration:none}
.vr{font-weight:900;font-size:20px;text-align:center}.vn{font-weight:900;font-size:18px}.vplus{padding:6px 10px;font-size:14px}
.vbar{height:10px;background:rgba(127,127,127,.2);border-radius:6px;margin-top:6px;overflow:hidden}.vbar i{display:block;height:100%;background:linear-gradient(90deg,#d93216,#f2a900);border-radius:6px}
.vmeta{display:flex;gap:18px;flex-wrap:wrap;font-weight:800;margin:6px 0 12px}.vwin{display:flex;gap:10px;flex-wrap:wrap;list-style:none;padding:0}.vwin li{border:2px solid var(--edge,#111);border-radius:12px;padding:8px 12px;background:var(--card,#fff)}
</style>
<div class="vt">
<p class="crumb"><a href="${rel}">Inkdex</a> / Manga of the Month</p>
<h1 class="d">🗳️ Manga of the <span>Month</span></h1>
<p class="sub">Vote for the manga you can't stop thinking about. One vote per person each month; the winner gets crowned on Inkdex.</p>
<div class="vpick"><h2 class="d" style="margin-top:0">Cast your vote</h2>
<div class="vf"><label for="vIn" style="position:absolute;left:-9999px">Manga title</label><input id="vIn" autocomplete="off" placeholder="Type a manga title..."><a class="vbtn" id="vGo" href="#" target="_blank" rel="noopener" aria-disabled="true">Vote</a><div class="vsug" id="vSug" hidden></div></div>
<p class="note" style="margin-bottom:0">Votes are counted with a free GitHub account (it keeps it to one vote per person). Tap <b>Vote</b>, then press <b>Create</b> on GitHub. The bot counts it in about a minute.</p></div>
<h2 class="d" id="vH">${monthName(now)} standings</h2>
<div class="vmeta" id="vMeta"><span>🗳️ ${total} vote${total === 1 ? '' : 's'}</span><span id="vLeft"></span></div>
${rows ? `<ol class="vlist">${rows}</ol>` : `<p class="lede" id="vEmpty">No votes yet this month. Be the first, and your pick goes straight to #1!</p>`}
${past.length ? `<h2 class="d">Past winners</h2><ul class="vwin">${past.slice(0, 12).map(([k, [s, n]]) => `<li>🏆 <b>${monthName(k)}</b>: <a href="${rel}manga/${s}/">${esc(BY[s].title)}</a> (${n} vote${n === 1 ? "" : "s"})</li>`).join('')}</ul>` : ''}
<p style="margin-top:22px"><a href="${rel}tier-list/">🏆 Make your tier list</a> · <a href="${rel}daily/">🎯 Daily game</a> · <a href="${rel}me/">⭐ My Inkdex</a></p>
</div>
<script>(()=>{const T=${JSON.stringify(OFF.map(m => m.title))},$=s=>document.querySelector(s),BUILT='${now}';
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const U=t=>${JSON.stringify(VOTE_URL('XX'))}.replace(encodeURIComponent('XX'),encodeURIComponent(t));
const set=t=>{$('#vIn').value=t;$('#vSug').hidden=true;$('#vGo').href=U(t);$('#vGo').removeAttribute('aria-disabled');$('#vGo').textContent='Vote for '+t};
$('#vIn').addEventListener('input',()=>{const q=norm($('#vIn').value);$('#vGo').setAttribute('aria-disabled','true');$('#vGo').textContent='Vote';const ex=T.find(t=>norm(t)===q);if(ex){set(ex);return}if(!q){$('#vSug').hidden=true;return}const m=T.filter(t=>norm(t).includes(q)).slice(0,8);$('#vSug').innerHTML=m.map(t=>'<button type="button" data-t="'+E(t)+'">'+E(t)+'</button>').join('');$('#vSug').hidden=!m.length});
$('#vSug').addEventListener('click',e=>{const b=e.target.closest('button');if(b)set(b.dataset.t)});
$('#vGo').addEventListener('click',e=>{if($('#vGo').getAttribute('aria-disabled')){e.preventDefault();$('#vIn').focus();$('#vIn').placeholder='Pick a manga first...'}});
const q=new URLSearchParams(location.search).get('m');if(q){const t=T.find(x=>norm(x)===norm(q));if(t)set(t)}
const d=new Date(),end=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1),days=Math.ceil((end-d)/864e5);$('#vLeft').textContent='⏳ '+days+' day'+(days===1?'':'s')+' left to vote';
if(d.toISOString().slice(0,7)!==BUILT){$('#vH').textContent='Final results for last month';$('#vLeft').textContent='A new month has started: votes you cast now count toward this month.'}})()</script>`;
  return page({ title: 'Manga of the Month: Vote for the Best Manga | Inkdex', desc: `Vote for the Manga of the Month on Inkdex. See live standings for ${monthName(now)} and past winners. One vote per person, free.`, url, rel, body, jsonld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Inkdex Manga of the Month', url }] });
};
module.exports.VOTE_URL = VOTE_URL;
