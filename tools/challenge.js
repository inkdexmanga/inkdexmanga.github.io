// Weekly Studio challenge: a new comic theme every Monday (UTC), worked out in the browser
// so it rotates with no rebuild. Entries tick "weekly challenge" on the submission form.
const THEMES = [
  ['A cat who wants to be a samurai', 'Make a short comic about a cat training to become a samurai.'],
  ['The last day of summer', 'Two friends, one last summer day. What happens?'],
  ['My weird superpower', 'Your hero has the most useless superpower ever. Show it off.'],
  ['Lost in a convenience store', 'Something strange happens at 3am in a convenience store.'],
  ['The new kid is a ghost', 'A transfer student who might not be alive.'],
  ['Robot learns to cook', 'A robot tries to make dinner for the first time.'],
  ['Rivals become partners', 'Two rivals are forced to work together.'],
  ['A dragon in the city', 'A tiny dragon gets loose in a big city.'],
  ['The worst first date', 'Everything goes wrong on a first date.'],
  ['Training montage', 'Show a hero training, panel by panel, until they finally win.'],
  ['Monster under the bed', 'The monster under the bed is scared of the kid.'],
  ['Time loop Tuesday', 'Someone keeps living the same Tuesday over and over.'],
  ['Delivery to another world', 'A delivery driver ends up in a fantasy world.'],
  ['The final boss is my teacher', 'Your teacher turns out to be the final boss.'],
  ['Silent comic', 'Tell a whole story with no words at all.'],
  ['Rainy day', 'A story that only happens because it rained.'],
  ['Sports showdown', 'The last 10 seconds of a big game.'],
  ['Haunted vending machine', 'A vending machine that gives more than snacks.'],
  ['Space road trip', 'Friends on a road trip across the galaxy.'],
  ['Pet detective', 'A pet solves a mystery at home.'],
  ['Villain\'s day off', 'What does the villain do on a day off?'],
  ['The secret café', 'A café that only appears for people who need it.'],
  ['Magic school exam', 'The hardest exam at a school for magic.'],
  ['One-page horror', 'A scary story in just one page.'],
];
const WEEK0 = Date.UTC(2026, 10, 30); // a Monday
const weekNo = (t = Date.now()) => Math.floor((t - WEEK0) / (7 * 864e5));
const current = (t) => { const n = weekNo(t), th = THEMES[((n % THEMES.length) + THEMES.length) % THEMES.length]; return { n, key: 'w' + n, title: th[0], text: th[1] }; };
// Small browser script that fills any [data-challenge] element with this week's theme.
const clientJS = (rel) => `<script>(()=>{const T=${JSON.stringify(THEMES)},W0=${WEEK0},n=Math.floor((Date.now()-W0)/6048e5),t=T[((n%T.length)+T.length)%T.length],end=new Date(W0+(n+1)*6048e5),d=Math.max(1,Math.ceil((end-Date.now())/864e5));
document.querySelectorAll('[data-challenge]').forEach(el=>{el.querySelector('[data-c-title]').textContent=t[0];const x=el.querySelector('[data-c-text]');if(x)x.textContent=t[1];const l=el.querySelector('[data-c-left]');if(l)l.textContent=d+' day'+(d>1?'s':'')+' left';el.hidden=false});
document.querySelectorAll('[data-cweek]').forEach(li=>{if(li.dataset.cweek!=='w'+n)li.remove()});document.querySelectorAll('[data-centries]').forEach(s=>{s.hidden=!s.querySelector('li')})})()</script>`;
module.exports = { THEMES, current, clientJS, weekNo };
