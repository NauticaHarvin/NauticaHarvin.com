// Start-up for the portfolio.
//
// 1. The opener: Codrops' Atmospheric Depth Gallery (js/gallery/) walks through one photo of each kind
//    (js/gallery-data.js). The page doesn't scroll while it plays; the wheel, a swipe or the arrow keys move
//    through the photos instead.
// 2. Pushing on past the last photo (or "Skip intro") wipes the gallery away and the site takes over:
//    the header (name, signature, nav, Chicago time) comes in as the collections' flip-book plays
//    (js/collections.js), then About and Contact, on one smooth scroll (Lenis).
// 3. The circle at the top right ("Replay intro") brings the gallery back.
//
// gsap and Lenis are globals from the script tags in index.html.

import { Engine } from './gallery/Engine.js';
import { initCollections } from './collections.js?v=6';
import { initSound } from './sound.js?v=6';
import { initDaylight } from './daylight.js?v=6';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const galleryEl = document.querySelector('[data-gallery]');
const progressEl = document.querySelector('[data-gallery-progress]');
const hintEl = document.querySelector('[data-gallery-hint]');

// One Lenis for the site, on GSAP's ticker
const lenis = new Lenis({ syncTouch: true });
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

let engine = null;
let playing = false;

let collections = null;
const sound = initSound(document.querySelector('[data-sound]'));

// The header comes in: its words rise out of their masks and the signature draws itself
const head = document.querySelector('[data-site-head]');
const sigPaths = [...head.querySelectorAll('.site-head__sig path')];
sigPaths.forEach((path) => {
	const length = path.getTotalLength();
	path.style.strokeDasharray = `${length} ${length}`;
	path.style.strokeDashoffset = length;
});
const showHead = (delay = 0) => {
	root.classList.add('head-in');
	const words = head.querySelectorAll('.mask > span');
	if (reduced) {
		gsap.set(words, { y: 0, yPercent: 0 });
		gsap.set(sigPaths, { strokeDashoffset: 0 });
		gsap.set(head.querySelector('.site-head__dial'), { scale: 1 });
		return;
	}
	gsap.fromTo(words, { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.04, delay });
	gsap.fromTo(head.querySelector('.site-head__dial'), { scale: 0 }, { scale: 1, duration: 1, ease: 'expo.out', delay: delay + 0.2 });
	// one stroke after another, each at the same pen speed
	const total = sigPaths.reduce((sum, path) => sum + path.getTotalLength(), 0);
	let at = delay + 0.3;
	sigPaths.forEach((path) => {
		const duration = Math.max(0.08, (path.getTotalLength() / total) * 1.6);
		gsap.fromTo(path, { strokeDashoffset: path.getTotalLength() }, { strokeDashoffset: 0, duration, ease: 'none', delay: at });
		at += duration;
	});
};
const hideHead = () => root.classList.remove('head-in');

// Chicago time, and the colours that go with it; the dial turns time (js/daylight.js)
initDaylight(head);

// The site is in view: the header comes in and the collections' flip-book can play
const enterSite = (delay = 0) => {
	showHead(delay);
	sound.start(); // the song fades in as the signature draws
	collections?.arm();
};

// The gallery takes the screen: the page is held still and the wheel drives the photos
const play = () => {
	playing = true;
	root.classList.add('gallery-playing');
	root.classList.remove('gallery-done');
	lenis.stop();
	hideHead();
	sound.stop();
	engine.scroll.enabled = true;
	engine.start();
	gsap.set(galleryEl, { clipPath: 'inset(0% 0% 0% 0%)' });
};

// The site takes over: the gallery wipes up off the screen, the intro rises in under it
const finish = () => {
	if (!playing) return;
	playing = false;
	engine.scroll.enabled = false;
	window.scrollTo(0, 0);
	lenis.scrollTo(0, { immediate: true });

	const done = () => {
		root.classList.add('gallery-done');
		root.classList.remove('gallery-playing');
		engine.stop();
		lenis.start();
		enterSite();
	};
	if (reduced) {
		gsap.to(galleryEl, { opacity: 0, duration: 0.4, onComplete: () => (gsap.set(galleryEl, { opacity: 1 }), done()) });
		return;
	}
	gsap.fromTo(
		galleryEl,
		{ clipPath: 'inset(0% 0% 0% 0%)' },
		{ clipPath: 'inset(0% 0% 100% 0%)', duration: 1.3, ease: 'expo.inOut', onComplete: done },
	);
};

const start = async () => {
	// Deep links (…/#work) and a page without WebGL go straight to the site
	const skip = location.hash && document.querySelector(location.hash);
	try {
		engine = new Engine(galleryEl.querySelector('.webgl'));
		await engine.init();
	} catch (error) {
		console.warn('The opener needs WebGL:', error);
		root.classList.add('no-webgl', 'gallery-done');
		engine = null;
	}
	collections = initCollections({ lenis });
	document.body.classList.remove('loading');

	if (!engine) return enterSite();

	engine.scroll.onEnd = finish;
	if (skip) {
		playing = true;
		engine.scroll.enabled = false;
		root.classList.add('gallery-done');
		engine.stop();
		lenis.scrollTo(location.hash, { immediate: true });
		playing = false;
		enterSite();
	} else {
		play();
	}

	// The progress line fills as you go; at the last photo the hint says to keep going
	gsap.ticker.add(() => {
		if (!playing) return;
		const progress = engine.scroll.getProgress();
		progressEl.style.transform = `scaleX(${progress})`;
		hintEl.textContent = progress > 0.98 ? 'Keep scrolling' : 'Scroll';
	});
};

document.querySelector('[data-gallery-skip]').addEventListener('click', finish);
document.querySelector('[data-gallery-replay]').addEventListener('click', () => {
	if (!engine || playing) return;
	lenis.scrollTo(0, { immediate: true });
	play();
	if (!reduced) gsap.fromTo(galleryEl, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' });
});

// The nav's links glide to their sections
document.querySelectorAll('a[href^="#"]').forEach((link) => {
	link.addEventListener('click', (event) => {
		const target = document.querySelector(link.getAttribute('href'));
		if (!target) return;
		event.preventDefault();
		lenis.scrollTo(target, { duration: 1.6 });
	});
});

start();
