// The way into the main site, after the intro: inspired by brandonyasin.com's opening.
//
// 1. Flip-book: as the section comes into view, one small frame in the middle flips fast through photos
//    from every collection.
// 2. Open out: the frame grows into the first card and the next cards rise in beside it, each labelled.
// 3. The row: an endless horizontal row of collection cards (js/collections-data.js). Wheel or trackpad
//    over the row, drag it, or use the arrow buttons / arrow keys; each card keeps flipping through its own
//    photos. Clicking a card opens that collection.
//
// gsap is a global (index.html). Lenis is passed in, to hold the page still while a collection is open.

import { collections } from './collections-data.js?v=6';
import { initPhotoOpen } from './photo-open.js?v=6';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tuning
const FLIP_FRAME_MS = 85; // how long each photo shows in the flip-book
const FLIP_COUNT = 16; // how many photos it flips through
const CARD_CYCLE_MS = 2200; // how often a card moves to its next photo
const WHEEL_SPEED = 1; // px of row per px of wheel
const EASE = 0.09; // how quickly the row catches up with where it's heading (0–1)

const el = (tag, className, attrs = {}) => {
	const node = document.createElement(tag);
	if (className) node.className = className;
	Object.assign(node, attrs);
	return node;
};

// One card: its label, and the collection's photos stacked (one shows at a time)
const makeCard = (collection, index, clone) => {
	const card = el('a', 'reel__card', { href: `#${collection.id}` });
	card.dataset.collection = collection.id;
	if (clone) {
		card.setAttribute('aria-hidden', 'true');
		card.tabIndex = -1;
	} else {
		card.setAttribute('aria-label', `${collection.title}: ${collection.photos.length} photos`);
	}
	const head = el('span', 'reel__head');
	head.append(el('span', 'reel__label', { textContent: collection.title }));
	const media = el('span', 'reel__media');
	collection.photos.forEach((photo, i) => {
		const img = el('img', 'reel__img' + (i === 0 ? ' is-current' : ''), { src: photo.src, alt: '', loading: i ? 'lazy' : 'eager', decoding: 'async' });
		img.draggable = false;
		media.append(img);
	});
	card.append(head, media);
	return card;
};

export function initCollections({ lenis }) {
	const section = document.querySelector('[data-collections]');
	if (!section) return;
	const reel = section.querySelector('[data-reel]');
	const track = section.querySelector('[data-reel-track]');
	const flip = section.querySelector('[data-flip]');
	const flipImg = flip.querySelector('img');

	// The row: the collections, then copies of them so it can loop with no gap
	const setSize = collections.length;
	collections.forEach((c, i) => track.append(makeCard(c, i, false)));
	for (let copy = 0; copy < 2; copy++) collections.forEach((c, i) => track.append(makeCard(c, i, true)));
	const cards = [...track.children];

	// ------------------------------------------------------------------------------------------------
	// The endless row

	let x = 0; // where the row is
	let target = 0; // where it's heading
	let setWidth = 1; // the width of one set of cards, the loop length
	let dragging = false;
	let moved = 0;

	const measure = () => {
		const first = cards[0].getBoundingClientRect();
		const next = cards[setSize].getBoundingClientRect();
		setWidth = next.left - first.left;
	};

	const render = () => {
		x += (target - x) * (reduced ? 1 : EASE);
		// Wrap to [-setWidth, 0) so the copies take over seamlessly
		const shown = ((x % setWidth) - setWidth) % setWidth;
		track.style.transform = `translate3d(${shown}px, 0, 0)`;
	};

	// Wheel and trackpad over the row move it sideways (the page scrolls anywhere else)
	reel.addEventListener(
		'wheel',
		(event) => {
			if (!section.classList.contains('is-open')) return;
			const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
			event.preventDefault();
			target -= delta * WHEEL_SPEED;
		},
		{ passive: false },
	);

	// Drag (mouse, pen or finger)
	let startX = 0;
	let startTarget = 0;
	reel.addEventListener('pointerdown', (event) => {
		moved = 0;
		if (!section.classList.contains('is-open')) return;
		dragging = true;
		startX = event.clientX;
		startTarget = target;
	});
	reel.addEventListener('pointermove', (event) => {
		if (!dragging) return;
		// The button came up somewhere we didn't hear about: the drag is over
		if (event.buttons === 0) return endDrag();
		const dx = event.clientX - startX;
		moved = Math.max(moved, Math.abs(dx));
		// Only once it's clearly a drag does the row take the pointer (so a plain click still opens a card)
		if (moved > 6 && !reel.hasPointerCapture(event.pointerId)) {
			reel.setPointerCapture(event.pointerId);
			reel.classList.add('is-dragging');
		}
		target = startTarget + dx * 1.4;
	});
	function endDrag() {
		dragging = false;
		reel.classList.remove('is-dragging');
	}
	window.addEventListener('pointerup', endDrag);
	window.addEventListener('pointercancel', endDrag);
	// A drag isn't a click
	track.addEventListener('click', (event) => {
		if (moved > 6) {
			event.preventDefault();
			event.stopPropagation();
		}
	}, true);

	// Arrow buttons and keys: one card at a time
	const step = (direction) => {
		const card = cards[0].getBoundingClientRect();
		const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
		target -= direction * (card.width + gap);
	};
	section.querySelectorAll('[data-reel-step]').forEach((button) => button.addEventListener('click', () => step(Number(button.dataset.reelStep))));
	reel.addEventListener('keydown', (event) => {
		if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
		else return;
		event.preventDefault();
	});

	window.addEventListener('resize', measure);

	// ------------------------------------------------------------------------------------------------
	// Each card flips through its own photos, one card at a time, only while the row is on screen

	let onScreen = false;
	let cycleIndex = 0;
	new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting)).observe(reel);
	if (!reduced) {
		setInterval(() => {
			if (!onScreen || !section.classList.contains('is-open')) return;
			const id = collections[cycleIndex % setSize].id;
			cycleIndex++;
			track.querySelectorAll(`[data-collection="${id}"] .reel__media`).forEach((media) => {
				const imgs = [...media.children];
				if (imgs.length < 2) return;
				const current = imgs.findIndex((img) => img.classList.contains('is-current'));
				imgs[current].classList.remove('is-current');
				imgs[(current + 1) % imgs.length].classList.add('is-current');
			});
		}, CARD_CYCLE_MS / 2);
	}

	// ------------------------------------------------------------------------------------------------
	// The flip-book, then the row opens out of it (once, when the section first comes into view)

	const allPhotos = collections.flatMap((c) => c.photos.map((p) => p.src));
	const flipPhotos = Array.from({ length: FLIP_COUNT }, (_, i) => allPhotos[(i * 5) % allPhotos.length]);
	flipPhotos.forEach((src) => (new Image().src = src));

	const open = () => {
		section.classList.add('is-open');
		measure();
		gsap.ticker.add(render);
	};

	const playIntro = () => {
		// The page holds still for the moment it plays (about two seconds), centred on the section
		lenis?.scrollTo(section, { duration: 0.6, lock: true, force: true, onComplete: () => lenis.stop() });
		if (reduced) {
			flip.hidden = true;
			open();
			return lenis?.start();
		}
		let i = 0;
		gsap.set(flip, { autoAlpha: 1 });
		const timer = setInterval(() => {
			flipImg.src = flipPhotos[i % flipPhotos.length];
			i++;
			if (i <= flipPhotos.length) return;
			clearInterval(timer);
			openOut();
		}, FLIP_FRAME_MS);
	};

	// The frame grows into the first card, then the cards rise in beside it with their labels
	const openOut = () => {
		section.classList.add('is-opening');
		measure();
		const first = cards[0].querySelector('.reel__media');
		flipImg.src = collections[0].photos[0].src;
		const from = flip.getBoundingClientRect();
		const to = first.getBoundingClientRect();
		const visible = cards.filter((card) => card.getBoundingClientRect().left < window.innerWidth);
		const tl = gsap.timeline({
			onComplete: () => {
				section.classList.remove('is-opening');
				gsap.set(flip, { autoAlpha: 0 });
				open();
				lenis?.start();
			},
		});
		tl.to(flip, {
			// the frame grows from its top-left corner, so it moves by the corners' difference
			x: to.left - from.left,
			y: to.top - from.top,
			width: to.width,
			height: to.height,
			duration: 1.1,
			ease: 'expo.inOut',
		})
			.set(visible[0], { autoAlpha: 1 })
			.fromTo(visible.slice(1), { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', stagger: 0.08 }, '-=0.25')
			.fromTo(section.querySelectorAll('.reel__head, .collections__chrome'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.04, ease: 'power2.out' }, '-=0.6');
	};

	const watcher = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			watcher.disconnect();
			playIntro();
		},
		{ threshold: 0.6 },
	);
	// main.js arms it once the opener is out of the way (so it doesn't play underneath the gallery)
	const arm = () => watcher.observe(section);

	// ------------------------------------------------------------------------------------------------
	// A collection, opened, the way brandonyasin.com opens a case: the labels drop away, the other cards
	// shrink and fade, the clicked card's photo flies to the right half of the screen, and the
	// collection's name rises in big at the bottom left. Below the photo: the blurb, then every photo,
	// numbered. "Back" (or Esc) reverses it.

	const view = document.querySelector('[data-collection-view]');
	const viewTitle = view.querySelector('[data-collection-title]');
	const viewBlurb = view.querySelector('[data-collection-blurb]');
	const viewCount = view.querySelector('[data-collection-count]');
	const viewHero = view.querySelector('[data-collection-hero]');
	const viewGrid = view.querySelector('[data-collection-grid]');
	const viewSide = view.querySelector('[data-collection-frame]');
	const chrome = section.querySelector('.collections__nav');
	let lastFocus = null;
	let busy = false;
	let openCard = null;

	const visibleCards = () =>
		Array.from(track.children).filter((card) => {
			const r = card.getBoundingClientRect();
			return r.right > 0 && r.left < window.innerWidth;
		});

	// The title, one masked line per word group, so it can rise in
	const setTitle = (text) => {
		viewTitle.replaceChildren(
			...text.split(' ').map((word) => {
				const mask = el('span', 'mask');
				mask.append(el('span', '', { textContent: word }));
				return mask;
			}),
		);
		viewTitle.setAttribute('aria-label', text);
	};

	const openCollection = (card) => {
		const collection = collections.find((c) => c.id === card.dataset.collection);
		if (!collection || busy || !view.hidden) return;
		busy = true;
		openCard = card;
		lastFocus = document.activeElement;
		const shown = card.querySelector('.reel__img.is-current') || card.querySelector('.reel__img');
		const lead = collection.photos.find((p) => shown.src.endsWith(p.src.replace(/^\.?\//, ''))) || collection.photos[0];

		// Fill the view
		setTitle(collection.title);
		viewBlurb.textContent = collection.blurb;
		viewCount.textContent = `${String(collection.photos.length).padStart(2, '0')} photos`;
		viewHero.replaceChildren(el('img', '', { src: shown.currentSrc || shown.src, alt: lead.alt }));
		viewGrid.replaceChildren(
			...collection.photos.map((photo, i) => {
				const figure = el('figure', 'collection-view__item', { tabIndex: 0 });
				figure.setAttribute('role', 'button');
				figure.setAttribute('aria-label', `Open: ${photo.alt}`);
				figure.append(
					el('img', '', { src: photo.src, alt: photo.alt, loading: 'lazy', decoding: 'async' }),
					el('figcaption', '', { innerHTML: `<span>${String(i + 1).padStart(2, '0')}.</span>${photo.alt}` }),
				);
				return figure;
			}),
		);
		view.hidden = false;
		view.scrollTop = 0;
		lenis?.stop();
		document.documentElement.classList.add('collection-open');

		const words = viewTitle.querySelectorAll('.mask > span');
		const rest = [viewSide.querySelector('.case__meta'), viewBlurb, ...viewGrid.children];
		const media = card.querySelector('.reel__media');
		const from = media.getBoundingClientRect();
		const to = viewHero.getBoundingClientRect();

		if (reduced) {
			gsap.set(words, { y: 0, yPercent: 0 });
			gsap.fromTo(view, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
			busy = false;
			return view.querySelector('[data-collection-close]').focus({ preventScroll: true });
		}

		// A copy of the card's photo does the flying, above everything
		const flyer = el('div', 'case-flyer');
		flyer.append(el('img', '', { src: shown.currentSrc || shown.src, alt: '' }));
		document.body.append(flyer);
		gsap.set(flyer, { left: from.left, top: from.top, width: from.width, height: from.height });
		gsap.set(view, { autoAlpha: 0 });
		gsap.set(viewHero, { autoAlpha: 0 });
		gsap.set(words, { y: 0, yPercent: 110 });
		gsap.set(rest, { autoAlpha: 0, y: 30 });

		const others = visibleCards().filter((c) => c !== card);
		const labels = visibleCards().map((c) => c.querySelector('.reel__label'));
		gsap
			.timeline({
				onComplete: () => {
					flyer.remove();
					busy = false;
					view.querySelector('[data-collection-close]').focus({ preventScroll: true });
				},
			})
			.to(labels, { yPercent: 110, duration: 0.45, ease: 'power3.in', stagger: 0.03 }, 0)
			.to(chrome, { autoAlpha: 0, duration: 0.4 }, 0)
			.set(media, { visibility: 'hidden' }, 0)
			.to(others, { scale: 0.94, autoAlpha: 0, duration: 0.7, ease: 'power3.inOut', stagger: 0.04 }, 0.1)
			.to(view, { autoAlpha: 1, duration: 0.5, ease: 'none' }, 0.6)
			.to(flyer, { left: to.left, top: to.top, width: to.width, height: to.height, duration: 1.2, ease: 'expo.inOut' }, 0.45)
			.set(viewHero, { autoAlpha: 1 }, 1.65)
			.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 }, 1.35)
			.to(rest, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.05 }, 1.6);
	};

	const closeCollection = () =>
		new Promise((resolve) => {
			if (view.hidden || busy) return resolve();
			busy = true;
			const card = openCard;
			const media = card.querySelector('.reel__media');
			const cards = visibleCards();
			const labels = cards.map((c) => c.querySelector('.reel__label'));
			const done = () => {
				view.hidden = true;
				gsap.set(view, { clearProps: 'opacity,visibility' });
				document.documentElement.classList.remove('collection-open');
				lenis?.start();
				busy = false;
				lastFocus?.focus({ preventScroll: true });
				resolve();
			};
			const restore = (tl, at) =>
				tl
					.set(media, { visibility: 'visible' }, at)
					.fromTo(cards.filter((c) => c !== card), { scale: 0.94, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.04 }, at)
					.to(labels, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.03 }, at + 0.2)
					.to(chrome, { autoAlpha: 1, duration: 0.6 }, at + 0.3);

			if (reduced) {
				gsap.set(cards, { scale: 1, autoAlpha: 1 });
				gsap.set(labels, { yPercent: 0 });
				gsap.set(chrome, { autoAlpha: 1 });
				gsap.set(media, { visibility: 'visible' });
				return done();
			}

			// The photo flies back into its card if it's still on screen; otherwise everything just fades
			const words = viewTitle.querySelectorAll('.mask > span');
			const heroRect = viewHero.getBoundingClientRect();
			const back = heroRect.bottom > 0 && heroRect.top < window.innerHeight;
			const tl = gsap.timeline({ onComplete: done });
			tl.to(words, { yPercent: 110, duration: 0.5, ease: 'power3.in', stagger: 0.03 }, 0).to(
				[viewSide.querySelector('.case__meta'), viewBlurb, viewGrid],
				{ autoAlpha: 0, duration: 0.4 },
				0,
			);
			if (back) {
				const to = media.getBoundingClientRect();
				const flyer = el('div', 'case-flyer');
				flyer.append(el('img', '', { src: viewHero.querySelector('img').src, alt: '' }));
				document.body.append(flyer);
				gsap.set(flyer, { left: heroRect.left, top: heroRect.top, width: heroRect.width, height: heroRect.height });
				tl.set(viewHero, { autoAlpha: 0 }, 0)
					.to(view, { autoAlpha: 0, duration: 0.5, ease: 'none' }, 0.3)
					.to(flyer, { left: to.left, top: to.top, width: to.width, height: to.height, duration: 1.1, ease: 'expo.inOut' }, 0.2)
					.add(() => flyer.remove(), 1.3);
				restore(tl, 1.0);
			} else {
				tl.to(view, { autoAlpha: 0, duration: 0.6, ease: 'none' }, 0.2);
				restore(tl, 0.6);
			}
		});

	track.addEventListener('click', (event) => {
		const card = event.target.closest('.reel__card');
		if (!card) return;
		event.preventDefault();
		openCollection(card);
	});
	view.querySelector('[data-collection-close]').addEventListener('click', () => closeCollection());
	document.addEventListener('keydown', (event) => event.key === 'Escape' && !photo.isOpen() && closeCollection());
	// The header's links still work while a collection is open: it closes first, then the page glides there
	document.querySelector('[data-site-head]')?.addEventListener(
		'click',
		(event) => {
			const link = event.target.closest('a[href^="#"]');
			if (!link || view.hidden) return;
			event.preventDefault();
			event.stopPropagation();
			closeCollection().then(() => lenis?.scrollTo(link.getAttribute('href'), { duration: 1.4 }));
		},
		true,
	);

	// Clicking one photo opens it with the Repeating Image Transition (js/photo-open.js)
	const photo = initPhotoOpen({ view, grid: viewGrid, frame: viewSide, getTitle: () => viewTitle.getAttribute('aria-label') });

	return { arm };
}
