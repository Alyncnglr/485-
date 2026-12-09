{
/* ---------- Edit here: speaker names for each part (leave '' to hide) ---------- */
const SPEAKERS = ['', '', '', '', ''];
/* Target talk time per part, in seconds (total 11:15) */
const PARTS = [
  {name: 'The case', target: 120},
  {name: 'Problems', target: 135},
  {name: 'Strategy', target: 150},
  {name: 'Alternatives', target: 135},
  {name: 'Recommendations', target: 135}
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const slides = $$('.slide');
const stops = $$('.stop');
const firstOfPart = [1, 2, 3, 4, 5].map(p => slides.findIndex(s => s.dataset.part == p));
let cur = 0;

/* speaker names */
$$('.slide').forEach(s => {
  const n = SPEAKERS[s.dataset.part - 1];
  const el = $('.spk', s);
  if (el && n) el.textContent = '· ' + n;
});
stops.forEach((b, i) => { if (SPEAKERS[i]) b.title = SPEAKERS[i]; });

/* ---------- counters ---------- */
const fmt = (v, d) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
function countUp(el) {
  const end = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0);
  const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  if (reduce) return;
  const t0 = performance.now(), dur = 1100;
  const tick = t => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3;
    el.textContent = pre + fmt(end * e, d) + suf;
    if (k < 1) requestAnimationFrame(tick); else el.textContent = pre + fmt(end, d) + suf;
  };
  requestAnimationFrame(tick);
}

/* ---------- active slide ---------- */
function setActive(i) {
  cur = i;
  const s = slides[i];
  if (!s.classList.contains('on')) {
    s.classList.add('on');
    $$('[data-count]', s).forEach(countUp);
  }
  const p = +s.dataset.part - 1;
  stops.forEach((b, k) => {
    b.classList.toggle('now', k === p);
    b.classList.toggle('done', k < p);
  });
  const line = $('#line');
  const a = stops[0].offsetLeft + 8, z = stops[4].offsetLeft + 8;
  const frac = slides.length > 1 ? i / (slides.length - 1) : 0;
  $('#fill').style.width = Math.max(0, (z - a) * frac) + 'px';
  $('#count').textContent = (i + 1) + ' / ' + slides.length;
  renderNotes();
}
const watch = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) setActive(slides.indexOf(e.target)); });
}, {rootMargin: '-50% 0px -50% 0px', threshold: 0});
slides.forEach(s => watch.observe(s));

function go(i) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  slides[i].scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
}
stops.forEach((b, k) => b.addEventListener('click', () => go(firstOfPart[k])));
$$('[data-go]').forEach(b => {
  if (b.classList.contains('stop')) return;
  b.addEventListener('click', () => document.getElementById(b.dataset.go)?.scrollIntoView({behavior: 'smooth'}));
});

/* ---------- timer ---------- */
const spent = [0, 0, 0, 0, 0];
let running = false, last = 0;
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function drawTimer() {
  const b = $('#timerBtn');
  const total = spent.reduce((a, c) => a + c, 0);
  const p = +slides[cur].dataset.part - 1;
  if (!running && total === 0) { b.textContent = 'Timer 0:00'; b.className = 'tbtn'; return; }
  b.textContent = 'Part ' + (p + 1) + ' ' + mmss(spent[p]) + ' / ' + mmss(PARTS[p].target) + ' · ' + mmss(total) + (running ? '' : ' (paused)');
  b.className = 'tbtn ' + (spent[p] > PARTS[p].target || total > 900 ? 'over' : running ? 'live' : '');
}
function toggleTimer() { running = !running; last = performance.now(); drawTimer(); }
function resetTimer() { spent.fill(0); running = false; drawTimer(); }
setInterval(() => {
  if (!running) return;
  const now = performance.now();
  spent[+slides[cur].dataset.part - 1] += (now - last) / 1000;
  last = now;
  drawTimer();
}, 250);
$('#timerBtn').addEventListener('click', toggleTimer);

/* ---------- notes ---------- */
const notes = $('#notes');
function renderNotes() {
  const s = slides[cur], n = $('aside.note', s);
  const p = +s.dataset.part - 1;
  const h = $('h1, h2', s)?.textContent || '';
  $('#notesBody').innerHTML = '<h3>Part ' + (p + 1) + ' · ' + PARTS[p].name + ' · slide ' + (cur + 1) +
    (n?.dataset.sec ? ' · about ' + n.dataset.sec + ' s' : '') + '</h3><p style="opacity:.75;margin:0 0 8px">' +
    h.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])) + '</p>' + (n ? n.innerHTML : '');
}
const toggleNotes = () => notes.classList.toggle('open');
$('#notesBtn').addEventListener('click', toggleNotes);
$('#notesX').addEventListener('click', toggleNotes);

/* ---------- Q&A backup answers ---------- */
const QA = [
  ['Why is EUDR compliance your first recommendation?', 'Because its date is fixed: it applies from 30 December 2026 and the Commission confirmed in May 2026 that there would be no further delay. In-scope products without plot geolocation cannot be placed on the EU market. Unilever already has the building blocks (55,000+ mapped smallholder plots, direct palm sourcing, verification protocols), so the extra cost is mainly data integration. The course lesson is Philips/Ericsson: being unprepared for a known event is the worst case.'],
  ['Why not simply stop selling sachets?', 'Emerging markets generate 59% of turnover and the sachet is how low-income consumers buy. If Unilever stopped, consumers would switch to competitors\' sachets, so the waste would move rather than fall. We prefer an affordable alternative: refill priced below the sachet per millilitre, sold through Shakti and Shikhar.'],
  ['What is wrong with sustainability credits?', 'Credits support certified farmers and scale quickly, but in our assessment they do not link a physical shipment to a plot, which EUDR due diligence needs. Of the 81% certified key crop volume, 19 points are credits, so only about 62% is physically certified.'],
  ['Where do 62% and 149,000 hectares come from?', '62% = 81% certified minus 19 points of credits. Regenerative agriculture: 254,000 ha since 2021 means about 51,000 ha a year; to reach 1 million ha by 2030 Unilever needs about (1,000,000 - 254,000) / 5 = 149,000 ha a year. Both are our calculations from Unilever\'s 2025 figures.'],
  ['How does postponement reduce inventory?', 'Demand for the common base is the sum of all regional variants, and aggregate demand is easier to forecast than each variant (risk pooling, Ch. 5 and 6). You keep less safety stock for the base and differentiate late, close to demand. Pepsi Bottling Group cut raw material inventory from $201m to $195m and made 12.3m more cases available within two years (Ch. 11).'],
  ['Will consumers actually use refill?', 'Unilever\'s own pilots: refill machines in Sri Lanka offer savings of up to 20%, and about 43% of users return in Bangladesh. The problems were cost (door-to-door was too costly) and servicing machines. That is why we use low-tech counter-top units, existing channels and a stage-gate before scaling.'],
  ['Recycled plastic costs more than virgin. Why rely on it?', 'From 2030 the PPWR requires recycled content in plastic packaging, so Unilever needs a secure supply anyway. We recommend a portfolio: long-term contracts, capacity reservation or options, and spot buys, like HP\'s flash memory strategy (Ch. 4, 9), plus redesign to reduce plastic per use.'],
  ['What do Box A, B and C mean?', 'The course CSR framework (Ch. 14). Box A: good for business but bad for society, where regulation and labelling matter. Box B: good for society but costly for business, where incentives matter. Box C: good for both, firms invest on their own. Our goal is to move each challenge from A or B towards C.'],
  ['What if regulation outside the EU stays slow?', 'Formal plastics treaty talks are not expected before March 2027. That is why our plan uses actions that pay off under current rules: EU compliance, cheaper refill, lower inventory, stable recycled plastic supply.'],
  ['How do you pay for this?', 'Three ways: postponement (R3) releases working capital through lower inventory; stage-gates in R2 stop spending where refill does not work; risk-based prioritisation in R1 avoids auditing every supplier equally. Unilever\'s productivity programme had already delivered €670m of an €800m savings target by end-2025.'],
  ['Which sources besides Unilever did you use?', 'A peer-reviewed study on Unilever (Cheng, 2026), S&P Global on recycled plastic prices, Gartner\'s supply chain ranking, the Ellen MacArthur Foundation progress report, a PwC case study for WBCSD, a 2025 book on sachets (Chaudhuri) and Greenpeace\'s analysis, plus EU and law firm sources on the regulations and our course slides.'],
  ['How does this case connect to Türkiye?', 'Unilever\'s 2025 human rights due diligence programme includes suppliers in Türkiye, and the PPWR applies to non-EU companies that place packaging on the EU market. European rules therefore reach supply chains in our own country.']
];
$('#qaList').innerHTML = QA.map(([q, a]) => '<details><summary>' + q + '</summary><p>' + a + '</p></details>').join('');
const qa = $('#qa');
const openQA = () => { if (qa.open) qa.close(); else qa.showModal(); };
$('#qaBtn').addEventListener('click', openQA);
$('#qaBtn2').addEventListener('click', openQA);
$('#qaX').addEventListener('click', () => qa.close());

/* ---------- keyboard ---------- */
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (qa.open && k !== 'q' && k !== 'Q') return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); go(cur - 1); }
  else if (k === 'Home') { e.preventDefault(); go(0); }
  else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  else if (k === 'n' || k === 'N') toggleNotes();
  else if (k === 't' || k === 'T') toggleTimer();
  else if (k === 'r' || k === 'R') resetTimer();
  else if (k === 'q' || k === 'Q') openQA();
  else if (k === 'f' || k === 'F') {
    try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } catch (err) {}
  }
});

/* ---------- EUDR countdown ---------- */
{
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((new Date(2026, 11, 30) - today) / 86400000);
  $('#eudr').textContent = days > 1 ? '(' + days + ' days from today)' : days === 1 ? '(tomorrow)' : days === 0 ? '(today)' : '(now in force)';
}

/* ---------- knot ---------- */
const KNOT = {
  rw: ['The sachet links regional preferences and plastic', 'The same low-cost sachet that makes a shampoo affordable for a rural consumer in India or Indonesia is one of the hardest packaging formats to recycle or replace. Flexible packaging is only 15% reusable, recyclable or compostable.'],
  sr: ['Regional variety creates new inputs upstream', 'WiMI adapts formulations, tastes and fragrances by region. Each local variant also creates a new upstream product to plan, source and forecast, so complexity on the shelf becomes complexity in the supply base.'],
  sw: ['Both depend on systems outside Unilever\'s control', 'Smallholder farms on one side, collection and recycling infrastructure on the other. Both started as Box A problems in the course framework, and both now face EU rules with fixed dates: the EUDR from 30 December 2026 and PPWR requirements from 2030.'],
  core: ['Volume growth can cancel efficiency gains', 'A peer-reviewed study of Unilever calls this "decoupling failure": gains per unit are offset by growth in absolute volume. Unilever targets at least 2% volume growth in 2026, so plastic and raw material per unit must fall faster than volume grows.']
};
const knotSel = g => {
  $$('#knot .lk').forEach(x => x.classList.toggle('sel', x === g));
  const [h, p] = KNOT[g.dataset.k];
  $('#explain').innerHTML = '<h3>' + h + '</h3><p>' + p + '</p>';
};
$$('#knot [data-k]').forEach(g => {
  g.addEventListener('click', () => knotSel(g));
  g.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); knotSel(g); } });
});

/* ---------- plastic scoreboard ---------- */
const SCORE = [
  {l: 'Virgin plastic cut vs 2019', s: 'Revised: −30% by 2026, −40% by 2028', goal: 50, y: {2023: 18, 2025: 29}, f: v => '−' + v + '%'},
  {l: 'Recycled plastic in packaging', s: 'Goal kept: 25% by 2025', goal: 25, y: {2023: 22, 2025: 25}, f: v => v + '%'},
  {l: 'Reusable, recyclable or compostable', s: 'Revised: rigids 2030, flexibles 2035', goal: 100, y: {2023: 53, 2025: 57}, f: v => v + '%'},
  {l: 'Collected and processed vs sold', s: 'Goal kept: more than 100% by 2025', goal: 100, y: {2023: null, 2025: 111}, f: v => v + '%'}
];
$('#score').innerHTML = SCORE.map(r => '<div class="row"><div class="lab">' + r.l + '<small>' + r.s + '</small></div>' +
  '<div class="track"><i></i><u style="left:calc(' + r.goal + '% - 2px)"></u></div><b class="val num"></b></div>').join('');
function setYear(yr) {
  $$('[data-yr]').forEach(b => b.setAttribute('aria-pressed', b.dataset.yr == yr));
  $$('#score .row').forEach((row, k) => {
    const v = SCORE[k].y[yr];
    $('i', row).style.width = v == null ? '0' : Math.min(100, v) + '%';
    $('.val', row).textContent = v == null ? 'n/a' : SCORE[k].f(v);
  });
}
$$('[data-yr]').forEach(b => b.addEventListener('click', () => setYear(b.dataset.yr)));
setYear(2023);
const scoreWatch = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { setTimeout(() => setYear(2025), reduce ? 0 : 700); scoreWatch.disconnect(); } });
}, {rootMargin: '-40% 0px -40% 0px'});
scoreWatch.observe($('#s9'));

/* ---------- CSR boxes ---------- */
const BOX = {
  def: ['Deforestation-free sourcing: Box A → Box C', 'It began as a regulation and NGO issue. Now traceability protects EU market access and reduces supply risk, so it creates business value.'],
  pla: ['Plastic and recycling: still Box A', 'Collection, sorting and recycling sit outside the company. Progress depends on public policy such as the PPWR and mandatory EPR schemes, which Unilever itself calls for. Credits for certification sit here too: they do not give physical traceability.'],
  sml: ['Smallholder development: Box C', 'Like Nestlé\'s Moga milk district, investing in suppliers creates business value. Mapping plots also produces the geolocation data the EUDR requires. The gap is scale.'],
  reg: ['Regenerative farming and living incomes: Box B', 'They benefit society but cost the business more, so they need incentives, price premiums or partners to become self-sustaining. The pace must roughly triple.']
};
$$('#box .chip').forEach(c => c.addEventListener('click', () => {
  $$('#box .chip').forEach(x => x.setAttribute('aria-pressed', x === c));
  const [h, p] = BOX[c.dataset.b];
  $('#boxText').innerHTML = '<h3>' + h + '</h3><p>' + p + '</p>';
}));

/* ---------- alternatives ---------- */
const PROB = {1: ['Sourcing', 'g'], 2: ['Plastic', 'c'], 3: ['Regional', '']};
const ALTS = [
  {t: 'Build refill into the existing route-to-market', p: [2, 3], i: 'Refill and container return become part of the normal delivery round in India and Indonesia.', ex: 'Coca-Cola returnables: about 16% of volume in 2020, 14% in 2024', b: 'Removes sachets at the source; Sri Lankan refill machines save consumers up to 20%.', r: 'Door-to-door was too costly and machines hard to maintain; hygiene and quality trust.', tm: '1–3 years'},
  {t: 'Concentrated and redesigned formats', p: [2], i: 'Concentrated formulas and mono-material or paper-based flexibles: less packaging per use.', ex: 'Concentrated detergents: 64% less water, lighter bottles; IKEA designs "with its next use in mind"', b: 'Works through existing channels; packaging is 14% and distribution 12% of a typical consumer good\'s carbon footprint.', r: 'Consumer acceptance, R&D time; paper flexibles still need collection.', tm: '1–3 years'},
  {t: 'Postponement and a hybrid central–regional network', p: [3, 2], i: 'Common base made centrally (push); fragrance, blend or pack size added late near each cluster (pull).', ex: 'Pepsi Bottling Group with S&OP; our Green Organics hybrid model', b: 'Keeps WiMI\'s local relevance with less inventory; easier to offer refill-friendly packs.', r: 'Reformulation, flexible lines, quality control at more sites.', tm: '1–2 years'},
  {t: 'Risk-based traceability and portfolio procurement', p: [1, 2], i: 'Rank supplier nodes by impact of failure; protect the critical ones with dual sourcing, buffers and portfolio contracts.', ex: 'Ford\'s risk exposure: ~61% of sites had no profit impact; HP\'s portfolio contracts', b: 'Scarce verification effort goes where it matters; stable cost and supply of recycled plastic for the PPWR.', r: 'Contract premiums; reliable data from multi-tier suppliers.', tm: 'under 1 year'},
  {t: 'Supplier development and shared-value contracts', p: [1], i: '"Sourcing districts": training, plot mapping and long-term contracts with a premium for verified production.', ex: 'Nestlé Moga: 180 farmers (1961) → 95,000 farmers (2005)', b: 'Physical traceability, less reliance on credits, secure supply, better livelihoods.', r: 'Long payback, premium cost, farmers selling to other buyers.', tm: '3+ years'}
];
$('#alts').innerHTML = ALTS.map((a, k) => '<button class="alt" aria-expanded="false" data-p="' + a.p.join(' ') + '">' +
  '<span class="tags">' + a.p.map(x => '<span class="tag ' + PROB[x][1] + '">' + PROB[x][0] + '</span>').join('') + '</span>' +
  '<h3>' + (k + 1) + '. ' + a.t + '</h3><p>' + a.i + '</p><p><b style="color:var(--ink)">Example:</b> ' + a.ex + '</p>' +
  '<span class="more"><p><b>Benefit:</b> ' + a.b + '</p><p><b>Risk:</b> ' + a.r + '</p><p><b>Time to impact:</b> ' + a.tm + '</p></span></button>').join('');
$$('#alts .alt').forEach(c => c.addEventListener('click', () => c.setAttribute('aria-expanded', c.getAttribute('aria-expanded') !== 'true')));
$$('[data-f]').forEach(b => b.addEventListener('click', () => {
  $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('#alts .alt').forEach(c => c.classList.toggle('dim', b.dataset.f !== 'all' && !c.dataset.p.split(' ').includes(b.dataset.f)));
}));

/* ---------- recommendations roadmap ---------- */
const RECS = [
  {k: 'R1', t: 'EUDR plot-level traceability', a: 0, z: 6, lead: 'Procurement and sustainability',
   act: 'Confirm plot geolocation for all in-scope EU volumes from 30 Dec 2026, starting from the 55,000+ mapped plots. Rank supplier nodes (palm derivatives, soy, cocoa, paper) by time-to-recover and time-to-survive; add a second source or buffer stock for the most critical. Report physical certification separately from credits and cut the credit share every year.',
   why: 'The deadline is fixed and products without plot geolocation cannot enter the EU. Unilever already has the building blocks, so the extra cost is mostly data integration. Ford\'s risk exposure ranking shows how to focus on the few suppliers that matter (Ch. 13). Done well, Box A becomes Box C.',
   kpi: 'Share of in-scope EU volume with plot geolocation; physically certified share of key crops', base: 'About 62% of key crop volume certified without credits'},
  {k: 'R2', t: 'Refill through Shakti, Shikhar and Indonesia', a: 6, z: 24, lead: 'Hindustan Unilever and Unilever Indonesia sales teams',
   act: '12-month pilot in two WiMI clusters, one urban and one rural: Shakti entrepreneurs and Shikhar stores run low-cost counter-top refill units based on the Bangladesh design. Price below the sachet per millilitre; plan rounds with Shikhar data. Stage-gate: scale only where cost per litre and repeat purchases meet thresholds, then set a public reuse target.',
   why: 'It attacks the sachet in the channel where it is sold, using 136,000 Shakti entrepreneurs and 500,000+ connected stores. Unilever\'s pilots show consumers value affordability, convenience and dosage control, and low-tech machines are easier to service. It follows the course steps: start small, monitor, scale (Ch. 14).',
   kpi: 'Sachets displaced; cost per litre vs sachet; repeat-customer rate', base: 'About 6 t of plastic a year saved in Indonesia; 43% repeat users in Bangladesh'},
  {k: 'R3', t: 'Postponement and SKU governance', a: 6, z: 18, lead: 'Supply chain planning and R&D',
   act: 'Redesign regional variants (tea blends, fragrances, detergent formulas) as a common base plus late regional customisation. A new variant must cover its complexity cost; slow movers are reviewed every year; clusters coordinate through a joint S&OP process.',
   why: 'Aggregating demand at the base improves forecasts and cuts inventory while the final product stays local (Ch. 5, 6). Pepsi Bottling Group shows gains in inventory and availability at the same time (Ch. 11). The savings help fund R1 and R2.',
   kpi: 'SKUs per cluster; forecast error; inventory days', base: 'Not publicly reported'},
  {k: 'R4', t: 'Recycled plastic portfolio and flexibles', a: 0, z: 12, lead: 'Packaging procurement and R&D',
   act: 'Buy recycled plastic through long-term contracts with recyclers, capacity reservation or option contracts, and spot purchases for peaks. Link collection (already 111%) to recyclers that return material for Unilever packs. Focus packaging R&D on paper-based and mono-material flexibles and concentrated formats.',
   why: 'Recycled plastic drives the virgin plastic cut, but in 2025 it cost significantly more than virgin plastic in Asia and the US. HP\'s portfolio strategy limits both price and shortage risk (Ch. 4, 9). Flexibles at 15% are the biggest gap before the PPWR\'s 2030 requirements.',
   kpi: 'Share of recycled plastic under long-term contract; flexibles that are reusable, recyclable or compostable', base: '25% recycled content; flexibles at 15%'},
  {k: 'R5', t: 'Absolute indicators linked to incentives', a: 12, z: 36, lead: 'Executive leadership and sustainability',
   act: 'Report absolute virgin plastic tonnes, sachets sold and hectares added each year next to the percentage targets, and link part of Business Group management incentives to two or three of them.',
   why: 'Relative gains can be cancelled out by volume growth (Cheng, 2026), and Unilever guides for at least 2% volume growth in 2026. Regenerative farming needs about 149,000 ha a year against about 51,000 so far. Gartner gives ESG a 20% weight in its ranking.',
   kpi: 'Virgin plastic tonnes; sachets sold; hectares added per year', base: 'About 254,000 ha cumulative since 2021'}
];
$('#gantt').innerHTML = RECS.map((r, k) => '<div class="gr"><span class="gl"><b>' + r.k + '</b> ' + r.t + '</span><div class="gt">' +
  '<button class="gb" data-r="' + k + '" aria-pressed="false" style="left:' + (r.a / 36 * 100) + '%;width:' + ((r.z - r.a) / 36 * 100) + '%;transition-delay:' + (k * 0.15) + 's">' +
  r.k + ' · ' + r.a + '–' + r.z + ' mo</button></div></div>').join('');
function showRec(k) {
  const r = RECS[k];
  $$('#gantt .gb').forEach(b => b.setAttribute('aria-pressed', b.dataset.r == k));
  $('#det').innerHTML = '<div><h3>' + r.k + ': ' + r.t + ' (' + r.a + '–' + r.z + ' months)</h3><p><b>Actions.</b> ' + r.act + '</p><p style="margin-top:8px"><b>Why.</b> ' + r.why + '</p></div>' +
    '<dl><dt>Lead</dt><dd>' + r.lead + '</dd><dt>KPI</dt><dd>' + r.kpi + '</dd><dt>2025 baseline</dt><dd>' + r.base + '</dd></dl>';
}
$$('#gantt .gb').forEach(b => b.addEventListener('click', () => showRec(+b.dataset.r)));
showRec(0);

/* ---------- start ---------- */
const start = document.getElementById(location.hash.slice(1));
if (start && start.classList.contains('slide')) start.scrollIntoView();
setActive(Math.max(0, slides.indexOf(start)));
addEventListener('resize', () => setActive(cur));
addEventListener('beforeprint', () => { slides.forEach(s => s.classList.add('on')); setYear(2025); });
}
