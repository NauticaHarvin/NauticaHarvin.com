// Music for the site: it fades in as the header's signature draws (js/main.js calls start()),
// and the Sound button in the header turns it off and on (the choice is remembered on that browser).
//
// The song is audio/site.mp3 (swap in your own file; keep the name or change SRC below).
// Without that file the Sound button hides itself and nothing plays.
//
// Sound is on by default. Browsers only let a page play sound after a click, tap or key press on it
// (scrolling doesn't count). So the song starts on the visitor's very first click, tap or key press,
// wherever they are: in the opener or on the site. If the browser already allows sound (e.g. they've
// visited before), it starts on its own as the signature draws. It loops.

const SRC = 'audio/site.mp3';
const VOLUME = 0.45; // how loud it settles (0–1)
const FADE_IN = 3; // seconds to fade in
const FADE_OUT = 1; // seconds to fade out
const STORE = 'nautica-sound'; // where the on/off choice is remembered

const remembered = () => {
	try {
		return localStorage.getItem(STORE);
	} catch (e) {
		return null;
	}
};
const remember = (value) => {
	try {
		localStorage.setItem(STORE, value);
	} catch (e) {}
};

export function initSound(button) {
	const audio = new Audio(SRC);
	audio.loop = true;
	audio.preload = 'auto';
	audio.volume = 0;

	let on = remembered() !== 'off'; // the visitor wants sound
	let wanted = false; // the site has reached the point where music plays
	let fade = null;

	const label = button.querySelector('[data-sound-label]');
	const render = () => {
		button.setAttribute('aria-pressed', String(on));
		label.textContent = on ? (audio.paused && wanted ? 'Play sound' : 'Sound on') : 'Sound off';
		button.classList.toggle('is-playing', on && !audio.paused);
	};

	const fadeTo = (volume, seconds, done) => {
		fade?.kill();
		fade = gsap.to(audio, { volume, duration: seconds, ease: 'sine.inOut', onComplete: done });
	};

	// Wait for the first click, tap or key press, then try again
	const waitForGesture = () => {
		const go = (event) => {
			if (button.contains(event.target)) return; // the button handles its own click
			['pointerdown', 'keydown', 'touchend'].forEach((type) => window.removeEventListener(type, go, true));
			play();
		};
		['pointerdown', 'keydown', 'touchend'].forEach((type) => window.addEventListener(type, go, true));
	};

	const play = () => {
		if (!on || !wanted) return;
		audio
			.play()
			.then(() => {
				fadeTo(VOLUME, FADE_IN);
				render();
			})
			.catch((error) => {
				if (error.name === 'NotAllowedError') waitForGesture();
			});
	};

	const pause = () => {
		fadeTo(0, FADE_OUT, () => {
			audio.pause();
			render();
		});
	};

	button.addEventListener('click', () => {
		// Sound is on but the browser held it back: this click starts it
		if (on && wanted && audio.paused) return play();
		on = !on;
		remember(on ? 'on' : 'off');
		on ? play() : pause();
		render();
	});
	audio.addEventListener('play', render);
	audio.addEventListener('pause', render);
	// No song file: no button
	audio.addEventListener('error', () => (button.hidden = true));

	// The first click, tap or key anywhere (during the opener or on the site) starts the song right then
	let unlocked = false;
	const unlock = () => {
		if (unlocked) return;
		unlocked = true;
		['pointerdown', 'keydown', 'touchend'].forEach((type) => window.removeEventListener(type, unlock, true));
		wanted = true;
		play();
	};
	['pointerdown', 'keydown', 'touchend'].forEach((type) => window.addEventListener(type, unlock, true));

	render();

	return {
		// The site is in view: the song starts with the signature
		start() {
			wanted = true;
			play();
		},
		// The opener is playing again: the song fades out
		stop() {
			wanted = false;
			if (!audio.paused) pause();
		},
	};
}
