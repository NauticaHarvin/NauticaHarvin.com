// Opening a single photo inside a collection: Codrops' Repeating Image Transition
// (https://github.com/codrops/RepeatingImageTransition, MIT, see LICENSE-codrops-repeating-image-transition.txt),
// with the settings of the demo's first row. Copies of the clicked photo step across the screen to a
// panel; the photo lands there full height, with its title and caption beside it.
//
// Adapted for the portfolio: it works on the collection view's grid (built by collections.js),
// the photos are <img>s of any shape, and the panel image takes the clicked photo's own shape.

const config = {
	clipPathDirection: 'top-bottom', // how each copy wipes in and out ('top-bottom', 'bottom-top', 'left-right', 'right-left')
	autoAdjustHorizontalClipPath: true, // flip left/right wipes to match the side the panel opens on
	steps: 6, // how many copies between the photo and the panel
	stepDuration: 0.35, // seconds for each copy to wipe in (and again to wipe out)
	stepInterval: 0.05, // delay between one copy and the next
	moverPauseBeforeExit: 0.14, // how long each copy holds before it wipes out
	rotationRange: 0, // random tilt of each copy, in degrees
	wobbleStrength: 0, // random sideways wobble of each copy, in pixels
	panelRevealEase: 'sine.inOut',
	gridItemEase: 'sine',
	moverEnterEase: 'sine.in',
	moverExitEase: 'sine',
	panelRevealDurationFactor: 2,
	clickedItemDurationFactor: 2,
	gridItemStaggerFactor: 0.3, // how much later the photos far from the clicked one fade
	pathMotion: 'linear', // 'linear' or 'sine' (an arc)
	sineAmplitude: 50,
	sineFrequency: Math.PI,
};

const lerp = (a, b, t) => a + (b - a) * t;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clipPathsFor = (direction) => {
	switch (direction) {
		case 'bottom-top':
			return { from: 'inset(0% 0% 100% 0%)', reveal: 'inset(0% 0% 0% 0%)', hide: 'inset(100% 0% 0% 0%)' };
		case 'left-right':
			return { from: 'inset(0% 100% 0% 0%)', reveal: 'inset(0% 0% 0% 0%)', hide: 'inset(0% 0% 0% 100%)' };
		case 'right-left':
			return { from: 'inset(0% 0% 0% 100%)', reveal: 'inset(0% 0% 0% 0%)', hide: 'inset(0% 100% 0% 0%)' };
		default:
			return { from: 'inset(100% 0% 0% 0%)', reveal: 'inset(0% 0% 0% 0%)', hide: 'inset(0% 0% 100% 0%)' };
	}
};

const centerOf = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

// Rectangles from the photo to the panel image, without the two ends
const motionPath = (startRect, endRect, steps) => {
	const path = [];
	const full = steps + 2;
	const a = centerOf(startRect);
	const b = centerOf(endRect);
	for (let i = 0; i < full; i++) {
		const t = i / (full - 1);
		const width = lerp(startRect.width, endRect.width, t);
		const height = lerp(startRect.height, endRect.height, t);
		const sine = config.pathMotion === 'sine' ? Math.sin(t * config.sineFrequency) * config.sineAmplitude : 0;
		path.push({
			left: lerp(a.x, b.x, t) - width / 2 + (Math.random() - 0.5) * config.wobbleStrength,
			top: lerp(a.y, b.y, t) - height / 2 + sine + (Math.random() - 0.5) * config.wobbleStrength,
			width,
			height,
		});
	}
	return path.slice(1, -1);
};

/**
 * @param {object} o
 * @param {HTMLElement} o.view the collection view (it scrolls)
 * @param {HTMLElement} o.frame what fades out around the photo (the view's title side)
 * @param {HTMLElement} o.grid the grid of .collection-view__item figures inside it
 * @param {() => string} o.getTitle the open collection's name
 */
export function initPhotoOpen({ view, grid, frame, getTitle }) {
	const panel = document.querySelector('[data-photo-panel]');
	const panelImg = panel.querySelector('[data-photo-panel-img]');
	const panelContent = panel.querySelector('[data-photo-panel-content]');
	const panelTitle = panel.querySelector('[data-photo-panel-title]');
	const panelCount = panel.querySelector('[data-photo-panel-count]');
	const panelCaption = panel.querySelector('[data-photo-panel-caption]');
	const panelClose = panel.querySelector('[data-photo-panel-close]');

	let animating = false;
	let open = false;
	let current = null;

	const items = () => Array.from(grid.querySelectorAll('.collection-view__item'));

	const lock = (locked) => {
		view.classList.toggle('is-locked', locked);
		panel.inert = !locked;
		grid.inert = locked;
		frame.inert = locked;
	};

	const staggerDelays = (clicked, all) => {
		const base = centerOf(clicked.getBoundingClientRect());
		const d = all.map((el) => {
			const c = centerOf(el.getBoundingClientRect());
			return Math.hypot(c.x - base.x, c.y - base.y);
		});
		const max = Math.max(...d) || 1;
		return d.map((v) => (v / max) * config.gridItemStaggerFactor);
	};

	const openPhoto = (item) => {
		if (animating || open) return;
		animating = true;
		current = item;
		const img = item.querySelector('img');
		const caption = item.querySelector('figcaption');
		const all = items();
		const index = all.indexOf(item);

		// The panel goes on the side away from the photo
		const left = centerOf(item.getBoundingClientRect()).x < window.innerWidth / 2;
		panel.classList.toggle('photo-panel--right', left);
		const direction =
			config.autoAdjustHorizontalClipPath && /left|right/.test(config.clipPathDirection)
				? left
					? 'left-right'
					: 'right-left'
				: config.clipPathDirection;
		const clips = clipPathsFor(direction);

		// Fill the panel: the image takes the photo's own shape
		const url = `url("${img.currentSrc || img.src}")`;
		panel.style.setProperty('--photo-aspect', `${img.naturalWidth || 4} / ${img.naturalHeight || 5}`);
		panelImg.style.backgroundImage = url;
		panelImg.setAttribute('aria-label', img.alt);
		panelTitle.textContent = getTitle();
		panelCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(all.length).padStart(2, '0')}`;
		panelCaption.textContent = img.alt;
		lock(true);

		gsap.set(panelContent, { opacity: 0 });
		gsap.set(panelImg, { clipPath: clips.hide });
		gsap.set(panel, { opacity: 1, pointerEvents: 'auto' });

		if (reduced()) {
			gsap.to([...all, frame], { opacity: 0, duration: 0.4 });
			gsap.set(panelImg, { clipPath: clips.reveal });
			gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.2 });
			gsap.to(panelContent, { opacity: 1, duration: 0.4, delay: 0.2, onComplete: revealed });
			return;
		}

		// The grid fades away from the clicked photo outwards; the photo itself wipes out
		const delays = staggerDelays(item, all);
		gsap.to(all, {
			opacity: 0,
			scale: (i, el) => (el === item ? 1 : 0.8),
			duration: (i, el) => (el === item ? config.stepDuration * config.clickedItemDurationFactor : 0.3),
			ease: config.gridItemEase,
			clipPath: (i, el) => (el === item ? clips.from : 'none'),
			delay: (i) => delays[i],
		});
		gsap.to(frame, { opacity: 0, duration: 0.5, ease: 'sine.inOut' });

		// The copies, stepping from the photo to the panel
		const path = motionPath(img.getBoundingClientRect(), panelImg.getBoundingClientRect(), config.steps);
		const movers = path.map((step, i) => {
			const mover = document.createElement('div');
			mover.className = 'photo-mover';
			gsap.set(mover, {
				backgroundImage: url,
				left: step.left,
				top: step.top,
				width: step.width,
				height: step.height,
				clipPath: clips.from,
				zIndex: 1000 + i,
				rotationZ: gsap.utils.random(-config.rotationRange, config.rotationRange),
			});
			gsap
				.timeline({ delay: i * config.stepInterval })
				.fromTo(
					mover,
					{ opacity: 0.4, clipPath: clips.hide },
					{ opacity: 1, clipPath: clips.reveal, duration: config.stepDuration, ease: config.moverEnterEase },
				)
				.to(
					mover,
					{ clipPath: clips.from, duration: config.stepDuration, ease: config.moverExitEase },
					`+=${config.moverPauseBeforeExit}`,
				);
			return mover;
		});
		panel.before(...movers);
		gsap.delayedCall(
			config.steps * config.stepInterval + config.stepDuration * 2 + config.moverPauseBeforeExit,
			() => movers.forEach((m) => m.remove()),
		);

		// The photo lands in the panel, then its words rise in
		const wait = config.steps * config.stepInterval;
		gsap
			.timeline({ defaults: { duration: config.stepDuration * config.panelRevealDurationFactor, ease: config.panelRevealEase } })
			.fromTo(panelImg, { clipPath: clips.hide }, { clipPath: clips.reveal, delay: wait })
			.fromTo(
				panelContent,
				{ y: 25 },
				{ duration: 1, ease: 'expo', opacity: 1, y: 0, delay: wait, onComplete: revealed },
				'<-=.2',
			);
	};

	const revealed = () => {
		animating = false;
		open = true;
		panelClose.focus({ preventScroll: true });
	};

	const closePhoto = () => {
		if (animating || !open) return;
		animating = true;
		const all = items();
		const delays = staggerDelays(current, all);
		lock(false);
		current.focus({ preventScroll: true });
		gsap
			.timeline({
				defaults: { duration: config.stepDuration, ease: 'expo' },
				onComplete: () => {
					panel.classList.remove('photo-panel--right');
					animating = false;
					open = false;
				},
			})
			.to(panel, { opacity: 0 })
			.to(frame, { opacity: 1, duration: 0.5, ease: 'sine.inOut' }, 0)
			.set(panel, { pointerEvents: 'none' })
			.set(all, { clipPath: 'none', opacity: 0, scale: reduced() ? 1 : 0.8 }, 0)
			.to(all, { opacity: 1, scale: 1, delay: (i) => delays[i] }, '>');
	};

	grid.addEventListener('click', (event) => {
		const item = event.target.closest('.collection-view__item');
		if (item) openPhoto(item);
	});
	grid.addEventListener('keydown', (event) => {
		const item = event.target.closest('.collection-view__item');
		if (item && (event.key === 'Enter' || event.key === ' ')) {
			event.preventDefault();
			openPhoto(item);
		}
	});
	panelClose.addEventListener('click', closePhoto);
	// Esc closes the photo first; collections.js asks isOpen() so it doesn't close the collection too
	document.addEventListener('keydown', (event) => event.key === 'Escape' && closePhoto());

	return { isOpen: () => open || animating };
}
