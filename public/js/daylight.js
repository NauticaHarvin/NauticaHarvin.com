// The site's colours follow the time of day in Chicago, like brandonyasin.com's:
//   night: warm off-white on near-black; dawn and dusk: golden yellow on warm grey;
//   day: near-black on paper white. Photos dim a touch at night.
// The dial at the top right turns time: drag it round (or use the arrow keys on it) to see the site
// at any hour. "Time travel ✕" brings it back to now.
//
// The colours for each hour are in KEYS below. Two keys at almost the same hour make a clean switch
// (that's how the text jumps between dark and yellow) instead of a fade through muddy in-between colours.

const KEYS = [
	// hour, page, type, photo dimming
	[0, '#2c2922', '#c3beb1', 0.1],
	[5.25, '#2c2922', '#c3beb1', 0.1],
	[5.26, '#2c2922', '#f1c345', 0.1], // dawn: the yellow comes in
	[6.75, '#686153', '#f1c345', 0.075],
	[7.75, '#8f887b', '#f0c345', 0.055],
	[7.76, '#8f887b', '#111111', 0.055],
	[8.75, '#e4e1d8', '#111111', 0.01],
	[9.75, '#f8f6f2', '#111111', 0], // day
	[16, '#f8f6f2', '#111111', 0],
	[18, '#e4e1d8', '#111111', 0.01],
	[19.5, '#a69e8c', '#111111', 0.04],
	[20.25, '#776e5e', '#111111', 0.06],
	[20.26, '#776e5e', '#f1c345', 0.06], // dusk: yellow again
	[21, '#5b5345', '#f1c345', 0.076],
	[22, '#2c2922', '#c3beb1', 0.1], // night
	[24, '#2c2922', '#c3beb1', 0.1],
];

const ZONE = 'America/Chicago';
const DAY = 1440; // minutes

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
	const [x, y] = [hex(a), hex(b)];
	return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(' ')})`;
};

// Minutes past midnight in Chicago, now
const chicagoNow = () => {
	const parts = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
	const get = (type) => Number(parts.find((p) => p.type === type).value);
	return get('hour') * 60 + get('minute') + get('second') / 60;
};

const wrap = (minutes) => ((minutes % DAY) + DAY) % DAY;

export function applyDaylight(minutes) {
	const hour = wrap(minutes) / 60;
	let i = KEYS.findIndex((k) => k[0] > hour) - 1;
	if (i < 0) i = KEYS.length - 2;
	const [h0, page0, type0, dim0] = KEYS[i];
	const [h1, page1, type1, dim1] = KEYS[i + 1];
	const t = h1 === h0 ? 0 : (hour - h0) / (h1 - h0);
	const root = document.documentElement.style;
	root.setProperty('--fog', mix(page0, page1, t));
	root.setProperty('--ink', mix(type0, type1, t));
	root.setProperty('--img-dim', (dim0 + (dim1 - dim0) * t).toFixed(3));
}

export function initDaylight(head) {
	const dial = head.querySelector('[data-dial]');
	const knob = dial.querySelector('.dial__knob');
	const arc = dial.querySelector('.dial__arc');
	const clock = head.querySelector('[data-clock]');
	const label = head.querySelector('[data-time-label]');
	const reset = head.querySelector('[data-time-reset]');
	const length = arc.getTotalLength();
	arc.style.strokeDasharray = `${length} ${length}`;

	const state = { offset: 0 }; // minutes the dial has turned away from now
	let dragging = false;

	const render = () => {
		const minutes = wrap(chicagoNow() + state.offset);
		applyDaylight(minutes);
		const h = Math.floor(minutes / 60);
		const m = Math.floor(minutes % 60);
		clock.innerHTML = `${String(h).padStart(2, '0')}<span class="site-head__colon">:</span>${String(m).padStart(2, '0')}`;
		// midnight at the top, noon at the bottom
		knob.style.transform = `rotate(${(minutes / DAY) * 360}deg)`;
		arc.style.strokeDashoffset = length * (1 - minutes / DAY);
		const travelling = Math.abs(state.offset) >= 1;
		head.classList.toggle('is-time-travel', travelling);
		label.textContent = travelling ? 'Time travel' : 'Chicago time';
		dial.setAttribute('aria-valuenow', Math.round(minutes));
		dial.setAttribute('aria-valuetext', `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}${travelling ? ' (time travel)' : ''}`);
	};

	// Drag round the dial: every full turn is a day
	const centre = () => {
		const r = dial.getBoundingClientRect();
		return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
	};
	const angleOf = (event) => {
		const c = centre();
		return (Math.atan2(event.clientY - c.y, event.clientX - c.x) * 180) / Math.PI;
	};
	let last = 0;
	dial.addEventListener('pointerdown', (event) => {
		dragging = true;
		last = angleOf(event);
		dial.setPointerCapture(event.pointerId);
		dial.classList.add('is-dragging');
		gsap.killTweensOf(state);
	});
	dial.addEventListener('pointermove', (event) => {
		if (!dragging) return;
		const angle = angleOf(event);
		let delta = angle - last;
		if (delta > 180) delta -= 360;
		if (delta < -180) delta += 360;
		last = angle;
		state.offset += (delta / 360) * DAY;
		render();
	});
	const stop = () => {
		dragging = false;
		dial.classList.remove('is-dragging');
	};
	dial.addEventListener('pointerup', stop);
	dial.addEventListener('pointercancel', stop);

	dial.addEventListener('keydown', (event) => {
		const step = { ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30, PageUp: 180, PageDown: -180 }[event.key];
		if (step) {
			event.preventDefault();
			state.offset += step;
			render();
		} else if (event.key === 'Home' || event.key === 'Escape') {
			event.preventDefault();
			backToNow();
		}
	});

	// Back to now, the short way round
	const backToNow = () => {
		state.offset = ((state.offset % DAY) + DAY + DAY / 2) % DAY - DAY / 2;
		gsap.to(state, { offset: 0, duration: 1.4, ease: 'expo.inOut', onUpdate: render });
	};
	reset.addEventListener('click', backToNow);

	render();
	setInterval(() => !dragging && render(), 10000);
}
