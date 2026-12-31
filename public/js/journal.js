// The Roll: the journal as a roll of film. All the content is in journal-data.js.
//
// - Each day is a cut of film with three frames: check-in (14), first workout (14A), second (14B).
// - The contact sheet holds all 75, a week to a strip. Posting a day develops its frame.
// - A complete day gets circled in red grease pencil, the way photographers mark the keepers.
// - Left and right arrow keys, a swipe, or a tap on any frame moves between days. #day-3 links to one.

import { challenge, rules, entries } from './journal-data.js';
import { initDaylight } from './daylight.js?v=6';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const head = $('[data-site-head]');
initDaylight(head);
head.querySelectorAll('.mask > span').forEach((w) => (w.style.transform = 'none'));
$('[data-dial]', head).style.transform = 'scale(1)';

// ---------------------------------------------------------------------------------------- Dates

const toUTC = (iso) => {
	const [y, m, d] = iso.split('-').map(Number);
	return Date.UTC(y, m - 1, d);
};
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const todayN = Math.round((toUTC(today) - toUTC(challenge.start)) / 86400000) + 1;
const pretty = (iso) => new Date(toUTC(iso)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });

const byDay = new Map(entries.map((e) => [e.day, e]));
const posted = entries.map((e) => e.day).sort((a, b) => a - b);
const isComplete = (e) => !!e && rules.every((r) => (e.done || []).includes(r.key));
const completeDays = entries.filter((e) => e.day >= 1 && isComplete(e)).length;

let streak = 0;
for (let n = Math.min(todayN, challenge.length); n >= 1; n--) {
	if (isComplete(byDay.get(n))) streak++;
	else if (n === todayN && !byDay.get(n)) continue; // not posted yet today
	else break;
}

// ---------------------------------------------------------------------------------------- Top

$('[data-title]').textContent = challenge.title;
$('[data-intro]').textContent = challenge.intro;
$('[data-stats]').innerHTML = [
	todayN < 1 ? ['Starts in', 1 - todayN, todayN === 0 ? 'day' : 'days'] : ['Day', Math.min(todayN, challenge.length), `of ${challenge.length}`],
	['Complete', completeDays, completeDays === 1 ? 'day' : 'days'],
	['Streak', streak, streak === 1 ? 'day' : 'days'],
]
	.map(([k, v, unit]) => `<div><dt>${k}</dt><dd>${v} <small>${unit}</small></dd></div>`)
	.join('');

// ---------------------------------------------------------------------------------------- Weather

// Chicago's low and high for days without a `temp`, from Open-Meteo (free, no key).
// Quietly does nothing if it can't load.
const temps = new Map();
const deg = (v) => `${v < 0 ? '&minus;' : ''}${Math.abs(v)}&deg;`;
const weatherFor = (date) => (temps.has(date) ? `${deg(temps.get(date)[0])} to ${deg(temps.get(date)[1])}F` : '');
fetch(
	'https://api.open-meteo.com/v1/forecast?latitude=41.88&longitude=-87.63&daily=temperature_2m_min,temperature_2m_max' +
		'&temperature_unit=fahrenheit&timezone=America%2FChicago&past_days=92&forecast_days=1',
)
	.then((res) => (res.ok ? res.json() : Promise.reject()))
	.then(({ daily }) => {
		daily.time.forEach((t, i) => temps.set(t, [Math.round(daily.temperature_2m_min[i]), Math.round(daily.temperature_2m_max[i])]));
		const el = $('[data-weather]');
		if (el && !el.textContent) el.innerHTML = weatherFor(el.dataset.weather);
	})
	.catch(() => {});

// ---------------------------------------------------------------------------------------- One day

const pencil = (cls, d, box = '0 0 100 130') =>
	`<svg class="pencil ${cls}" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}" /></svg>`;
const CIRCLE = 'M58 5 C24 0 4 28 5 66 C6 104 28 128 56 125 C86 121 98 92 95 58 C92 22 70 3 36 12';
const TICK = 'M4 13 L10 21 L25 3';

const shot = (media, alt) => {
	if (media.video)
		return `<video ${still ? 'controls' : 'autoplay'} muted loop playsinline preload="metadata" ${media.poster ? `poster="${esc(media.poster)}"` : ''} src="${esc(media.video)}" aria-label="${esc(alt)}"></video>
			<button type="button" class="rl-sound" aria-pressed="false">Sound off</button>`;
	if (media.photo) return `<img src="${esc(media.photo)}" alt="${esc(alt)}" />`;
	return '';
};

const dayName = (n) => (n < 1 ? 'The night before' : `Day ${n}`);

const dayHTML = (e) => {
	const i = posted.indexOf(e.day);
	const [prev, next] = [posted[i - 1], posted[i + 1]];
	const done = new Set(e.done || []);
	const works = e.workouts || [];
	// Day 0 and any day without pictures is just words
	const film = !e.checkin && !works.length ? '' : `
		<div class="film" data-film>
			<div class="film__edge"><span>${esc(pretty(e.date))}</span><span data-weather="${esc(e.date)}">${e.temp != null ? `${e.temp < 0 ? '&minus;' : ''}${Math.abs(e.temp)}&deg;F` : weatherFor(e.date)}</span></div>
			<div class="film__holes"></div>
			<div class="film__frames">
				${e.checkin ? `<figure class="shot shot--checkin">
					<div class="shot__img"><img src="${esc(e.checkin)}" alt="Check-in photo, day ${e.day}" />${isComplete(e) ? pencil('pencil--circle', CIRCLE) : ''}</div>
					<figcaption><b>${e.day}</b> Check-in</figcaption>
				</figure>` : ''}
				${works
					.map(
						(w, k) => `
				<figure class="shot shot--work">
					<div class="shot__img">${shot(w, w.what)}</div>
					<figcaption><b>${e.day}${'AB'[k]}</b> ${esc(w.what)}<span>${[w.min && `${w.min} min`, w.outside && 'outside'].filter(Boolean).join(', ')}</span></figcaption>
				</figure>`,
					)
					.join('')}
			</div>
			<div class="film__holes"></div>
		</div>`;
	return `${film}
		<div class="rl-day__text">
			<div class="rl-note">
				<p class="rl-count">${film ? dayName(e.day) : `${dayName(e.day)}, ${esc(pretty(e.date))}`}</p>
				<h2>${esc(e.title)}</h2>
				${(e.note || '').split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join('')}
			</div>
			<div class="rl-log">
				${e.meals?.length ? `<h3>Meals</h3><ol class="rl-meals">${e.meals.map((m) => `<li>${esc(m)}</li>`).join('')}</ol>` : ''}
				<h3>${e.day < 1 ? 'Every day, no exceptions' : 'The six'}</h3>
				<ul class="rl-six">${rules
					.map((r) => `<li class="${done.has(r.key) ? 'is-done' : ''}"><i>${done.has(r.key) ? pencil('pencil--tick', TICK, '0 0 28 24') : ''}</i>${esc(r.label)}${e.day < 1 ? '' : `<span class="sr">${done.has(r.key) ? ', done' : ', missed'}</span>`}</li>`)
					.join('')}</ul>
			</div>
		</div>
		${posted.length < 2 ? '' : `<nav class="rl-turn" aria-label="Move between days">
			<button type="button" data-go="${prev ?? ''}" ${prev == null ? 'disabled' : ''}>&larr; ${prev == null ? 'First frame' : dayName(prev)}</button>
			<button type="button" data-go="${next ?? ''}" ${next == null ? 'disabled' : ''}>${next == null ? 'Latest frame' : dayName(next)} &rarr;</button>
		</nav>`}`;
};

const stage = $('[data-day]');
let current = null;

const show = (n, { scroll = false, push = true } = {}) => {
	const e = byDay.get(n);
	if (!e || n === current) {
		if (e && scroll) stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
		return;
	}
	const dir = current == null ? 0 : Math.sign(n - current);
	const focusTurn = document.activeElement?.closest?.('.rl-turn') ? (dir > 0 ? 1 : 0) : null;
	current = n;
	stage.innerHTML = dayHTML(e);
	if (focusTurn != null) {
		const turns = stage.querySelectorAll('.rl-turn button');
		(turns[focusTurn].disabled ? turns[1 - focusTurn] : turns[focusTurn]).focus({ preventScroll: true });
	}
	document.querySelectorAll('.fr').forEach((f) => f.toggleAttribute('aria-current', Number(f.dataset.go) === n));
	if (push) history.replaceState(null, '', `#day-${n}`);
	// The film winds on to the next frame
	if (window.gsap && !still && dir && $('[data-film]')) {
		gsap.from('[data-film]', { xPercent: dir * 22, opacity: 0, duration: 0.7, ease: 'expo.out', clearProps: 'all' });
	}
	if (scroll) stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
};

// ---------------------------------------------------------------------------------------- Contact sheet

const frame = (n) => {
	const e = byDay.get(n);
	if (!e) {
		const missed = n < todayN;
		return `<li class="fr-cell"><span class="fr ${missed ? 'fr--missed' : ''}"><span class="sr">Day ${n}, ${missed ? 'missed' : 'not shot yet'}</span></span><b aria-hidden="true">${n}</b></li>`;
	}
	return `<li class="fr-cell"><button type="button" class="fr fr--shot" data-go="${n}" aria-label="Day ${n}: ${esc(e.title)}${isComplete(e) ? ' Complete.' : ''}">
		${e.checkin ? `<img src="${esc(e.checkin)}" alt="" />` : ''}${isComplete(e) ? pencil('pencil--circle', CIRCLE) : ''}</button><b aria-hidden="true">${n}</b></li>`;
};

const strips = [];
for (let start = 1; start <= challenge.length; start += 7) {
	const days = Array.from({ length: Math.min(7, challenge.length - start + 1) }, (_, k) => start + k);
	strips.push(`<div class="strip" style="--n:${days.length}"><div class="film__holes"></div><ol aria-label="Week ${strips.length + 1}">${days.map(frame).join('')}</ol><div class="film__holes"></div></div>`);
}
$('[data-strips]').innerHTML = strips.join('');
const left = challenge.length - posted.filter((n) => n >= 1).length;
$('[data-sheet-note]').textContent = `${left} frames left. A red circle is a day with all six done.`;

// Frames develop, one after another, the first time the sheet is on screen
const sheet = $('[data-strips]');
new IntersectionObserver(
	([entry], io) => {
		if (!entry.isIntersecting) return;
		sheet.querySelectorAll('.fr--shot').forEach((f, i) => f.style.setProperty('--wait', `${Math.min(i * 0.35, 4)}s`));
		sheet.classList.add('is-developing');
		io.disconnect();
	},
	{ threshold: 0.08 },
).observe(sheet);

// ---------------------------------------------------------------------------------------- Achievements

const longest = () => {
	let best = 0;
	let run = 0;
	for (let n = 1; n <= challenge.length; n++) best = Math.max(best, (run = isComplete(byDay.get(n)) ? run + 1 : 0));
	return best;
};
const marks = [
	['First light', 'Shot the first frame', byDay.has(1)],
	['Lake smoke', 'Trained outside below zero', entries.some((e) => e.temp < 0 && e.done?.includes('outside'))],
	['Full strip', 'Seven complete days in a row', longest() >= 7],
	['Second roll', 'Made it past frame 36', posted.some((n) => n > 36)],
	['Halfway', 'Day 38', byDay.has(38)],
	['Last frame', 'Day 75', byDay.has(75)],
];
$('[data-marks]').innerHTML = marks
	.map(([name, how, got]) => (got ? `<li class="is-got"><b>${name}</b><span>${how}</span></li>` : `<li><b>???</b><span>Not developed yet</span></li>`))
	.join('');

// ---------------------------------------------------------------------------------------- Moving around

document.addEventListener('click', (event) => {
	const go = event.target.closest('[data-go]');
	if (go && go.dataset.go) return show(Number(go.dataset.go), { scroll: go.classList.contains('fr') });
	const sound = event.target.closest('.rl-sound');
	if (!sound) return;
	const video = sound.previousElementSibling;
	const on = video.muted;
	stage.querySelectorAll('.rl-sound').forEach((b) => {
		const mine = b === sound && on;
		b.previousElementSibling.muted = !mine;
		b.textContent = mine ? 'Sound on' : 'Sound off';
		b.setAttribute('aria-pressed', mine);
	});
});

const step = (d) => show(posted[posted.indexOf(current) + d]);
document.addEventListener('keydown', (event) => {
	if (event.target.closest('[data-dial], video') || event.metaKey || event.ctrlKey || event.altKey) return;
	if (event.key === 'ArrowLeft') step(-1);
	if (event.key === 'ArrowRight') step(1);
});
let from = null;
stage.addEventListener('touchstart', (e) => (from = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true });
stage.addEventListener('touchend', (e) => {
	if (!from) return;
	const dx = e.changedTouches[0].clientX - from[0];
	const dy = e.changedTouches[0].clientY - from[1];
	from = null;
	if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) step(dx < 0 ? 1 : -1);
});

const linked = () => Number((location.hash.match(/^#day-(\d+)$/) || [])[1]);
window.addEventListener('hashchange', () => show(linked(), { push: false }));
show(byDay.has(linked()) ? linked() : posted.at(-1), { push: false });
