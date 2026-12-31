// Winter 75 Hard journal page (journal/index.html). All the content is in js/journal-data.js.
//
// - Works out today's challenge day in Chicago time, the complete-day count and the current streak.
// - Draws the 75 squares (complete / partial / today / to come); tap one to jump to that day.
// - Lists the days newest first, with a chapter line at the start of each week.
// - Each day's 9:16 clip plays muted while it's on screen and pauses when it leaves; tap for sound.
// - Fills in Chicago's real temperatures from Open-Meteo (free, no key) for days without a `temp`.

import { challenge, rules, weeks, entries } from './journal-data.js?v=1';
import { initDaylight } from './daylight.js?v=6';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// The header: Chicago time and the daylight colours, same as the main site
const head = $('[data-site-head]');
initDaylight(head);
const words = head.querySelectorAll('.mask > span');
if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
	gsap.fromTo(words, { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.04 });
	gsap.fromTo(head.querySelector('.site-head__dial'), { scale: 0 }, { scale: 1, duration: 1, ease: 'expo.out', delay: 0.2 });
	gsap.from('.jr-hero > *, .jr-rules', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.15 });
} else {
	words.forEach((w) => (w.style.transform = 'none'));
}

// ------------------------------------------------------------------------------------------------
// Dates, all in Chicago time

const chicagoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date()); // YYYY-MM-DD
const toUTC = (iso) => {
	const [y, m, d] = iso.split('-').map(Number);
	return Date.UTC(y, m - 1, d);
};
const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86400000);
const dateForDay = (n) => {
	const d = new Date(toUTC(challenge.start) + (n - 1) * 86400000);
	return d.toISOString().slice(0, 10);
};
const pretty = (iso) =>
	new Date(toUTC(iso)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });

const today = chicagoToday();
const todayN = daysBetween(challenge.start, today) + 1; // 1 on the first day; <1 before; >75 after

const byDay = new Map(entries.map((e) => [e.day, e]));
const isComplete = (e) => e && rules.every((r) => (e.done || []).includes(r.key));
const isPartial = (e) => e && !isComplete(e) && (e.done || []).length > 0;

// ------------------------------------------------------------------------------------------------
// Top: title, stats, the 75 squares

$('[data-j-title]').textContent = challenge.title;
$('[data-j-intro]').textContent = challenge.intro;

const complete = entries.filter((e) => e.day >= 1 && isComplete(e)).length;
let streak = 0;
for (let n = Math.min(todayN, challenge.length); n >= 1; n--) {
	const e = byDay.get(n);
	if (isComplete(e)) streak++;
	else if (n === todayN && !e) continue; // today isn't logged yet: doesn't break the streak
	else break;
}

$('[data-j-day]').innerHTML =
	todayN < 1
		? `<small>starts in</small> ${1 - todayN} ${1 - todayN === 1 ? 'day' : 'days'}`
		: todayN > challenge.length
			? `${challenge.length} <small>/ ${challenge.length} · done</small>`
			: `${todayN} <small>/ ${challenge.length}</small>`;
$('[data-j-complete]').textContent = complete;
$('[data-j-streak]').innerHTML = `${streak} <small>${streak === 1 ? 'day' : 'days'}</small>`;

const grid = $('[data-j-grid]');
grid.innerHTML = Array.from({ length: challenge.length }, (_, i) => {
	const n = i + 1;
	const e = byDay.get(n);
	const state = isComplete(e) ? 'done' : isPartial(e) ? 'part' : n === todayN ? 'now' : n < todayN ? 'miss' : '';
	const label = `Day ${n}, ${pretty(dateForDay(n))}${state === 'done' ? ', complete' : state === 'part' ? ', partial' : ''}`;
	return `<li class="${state}"><a href="#day-${n}" ${e ? '' : 'tabindex="-1" aria-disabled="true"'} aria-label="${esc(label)}" title="${esc(label)}"></a></li>`;
}).join('');

$('[data-j-rules]').innerHTML = rules.map((r) => `<li>${esc(r.label)}</li>`).join('');

// ------------------------------------------------------------------------------------------------
// The days

const paragraphs = (text = '') => text.split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join('');

const dayHTML = (e) => {
	const done = new Set(e.done || []);
	const checklist =
		e.day >= 1
			? `<ul class="jr-check">${rules.map((r) => `<li class="${done.has(r.key) ? 'is-done' : ''}">${esc(r.label)}</li>`).join('')}</ul>`
			: '';
	const media = e.video
		? `<figure class="jr-clip"><video muted playsinline loop preload="metadata" ${e.poster ? `poster="${esc(e.poster)}"` : ''} src="${esc(e.video)}"></video><button type="button" class="jr-sound" aria-label="Turn sound on">Sound off</button></figure>`
		: e.poster || (e.photos && e.photos[0])
			? `<figure class="jr-clip"><img src="${esc(e.poster || e.photos[0])}" alt="" loading="lazy" /></figure>`
			: '';
	const photos = (e.photos || []).slice(e.poster ? 0 : 1);
	return `
		<article class="jr-day${isComplete(e) ? ' is-complete' : ''}${media ? '' : ' jr-day--text'}" id="day-${e.day}">
			${media}
			<div class="jr-body">
				<p class="jr-label">${e.day >= 1 ? `Day ${e.day}` : 'The night before'} · ${pretty(e.date)}<span data-j-weather="${esc(e.date)}">${e.temp != null ? ` · ${e.temp}°F` : ''}</span></p>
				<h2 class="jr-day__title">${esc(e.title)}</h2>
				<div class="jr-note">${paragraphs(e.note)}</div>
				${checklist}
				${photos.length ? `<div class="jr-photos">${photos.map((p) => `<img src="${esc(p)}" alt="" loading="lazy" />`).join('')}</div>` : ''}
				${e.tiktok ? `<a class="jr-link" href="${esc(e.tiktok)}" target="_blank" rel="noopener">Watch on TikTok &rarr;</a>` : ''}
			</div>
		</article>`;
};

const list = $('[data-j-days]');
const sorted = [...entries].sort((a, b) => b.day - a.day);
let lastWeek = null;
list.innerHTML = sorted
	.map((e) => {
		const week = e.day >= 1 ? Math.ceil(e.day / 7) : 0;
		let chapter = '';
		if (week !== lastWeek && week >= 1) {
			chapter = `<div class="jr-week"><span class="jr-label">Week ${week}</span>${weeks[week] ? `<p>${esc(weeks[week])}</p>` : ''}</div>`;
		}
		lastWeek = week;
		return chapter + dayHTML(e);
	})
	.join('');

// ------------------------------------------------------------------------------------------------
// Clips play while on screen

const watcher = new IntersectionObserver(
	(items) =>
		items.forEach(({ target, isIntersecting }) => {
			if (isIntersecting) target.play().catch(() => {});
			else target.pause();
		}),
	{ threshold: 0.55 },
);
list.querySelectorAll('video').forEach((v) => watcher.observe(v));

list.addEventListener('click', (event) => {
	const clip = event.target.closest('.jr-clip');
	const video = clip?.querySelector('video');
	if (!video) return;
	// Sound on for this clip, off for every other one
	const on = video.muted;
	list.querySelectorAll('video').forEach((v) => {
		v.muted = true;
		v.closest('.jr-clip').classList.remove('is-loud');
		v.nextElementSibling.textContent = 'Sound off';
	});
	video.muted = !on;
	clip.classList.toggle('is-loud', on);
	clip.querySelector('.jr-sound').textContent = on ? 'Sound on' : 'Sound off';
	if (on) video.play().catch(() => {});
});

// ------------------------------------------------------------------------------------------------
// Chicago weather for each day (and today), from Open-Meteo. Quietly does nothing if it can't load.

const fillWeather = async () => {
	const url =
		'https://api.open-meteo.com/v1/forecast?latitude=41.88&longitude=-87.63&daily=temperature_2m_min,temperature_2m_max' +
		'&temperature_unit=fahrenheit&timezone=America%2FChicago&past_days=92&forecast_days=1';
	try {
		const res = await fetch(url);
		if (!res.ok) return;
		const { daily } = await res.json();
		const temps = new Map(daily.time.map((t, i) => [t, [Math.round(daily.temperature_2m_min[i]), Math.round(daily.temperature_2m_max[i])]]));
		const t = temps.get(today);
		if (t) $('[data-j-temp]').innerHTML = `${t[0]}° <small>to ${t[1]}°F</small>`;
		document.querySelectorAll('[data-j-weather]').forEach((el) => {
			if (el.textContent.trim()) return; // you wrote your own
			const w = temps.get(el.dataset.jWeather);
			if (w) el.textContent = ` · ${w[0]}° to ${w[1]}°F`;
		});
	} catch {
		/* offline or blocked: the page works without it */
	}
};
fillWeather();
