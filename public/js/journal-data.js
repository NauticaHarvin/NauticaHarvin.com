// Winter 75 Hard: everything the journal page shows comes from this file.
//
// To add a day: copy the example entry at the bottom of `entries`, change the values, save.
// Newest entries can go anywhere in the list; the page sorts them by day.
//
//   day      the challenge day (1–75). Day 0 is the "night before" entry.
//   date     'YYYY-MM-DD'
//   title    one line, the headline for the day
//   note     a few sentences. Use \n\n for a new paragraph.
//   temp     optional, e.g. -4 (°F). Leave it out and the page fills in Chicago's real low/high.
//   done     which of today's tasks you finished (the keys in `rules`). All six = a complete day.
//   video    optional, a 9:16 clip in journal/media/, e.g. 'media/day-01.mp4'
//            (make it with tools/web-clip.sh so it's small and loads fast)
//   poster   optional, the still shown before the clip plays, e.g. 'media/day-01.jpg'
//   tiktok   optional, link to the full video
//   photos   optional, a few extra images: ['media/day-01-a.jpg', ...]

export const challenge = {
	title: 'winter 75 hard',
	intro: 'Seventy-five days through a Chicago winter. Two workouts a day, one of them outside, whatever the lake throws at me.',
	start: '2027-01-01', // day 1
	length: 75,
};

// The six daily tasks. Change the wording here; keep the keys (they're used in `done` below).
export const rules = [
	{ key: 'outside', label: '45-minute workout outside' },
	{ key: 'second', label: 'Second 45-minute workout' },
	{ key: 'diet', label: 'Stuck to the diet, no alcohol' },
	{ key: 'water', label: 'A gallon of water' },
	{ key: 'read', label: '10 pages of non-fiction' },
	{ key: 'photo', label: 'Progress photo' },
];

// Optional one-liners that open each week, like chapter titles. Fill these in as you go.
export const weeks = {
	1: 'Week one: the cold is the point.',
	// 2: '',
};

export const entries = [
	{
		day: 0,
		date: '2026-12-31',
		title: 'Tomorrow it starts.',
		note: 'Seventy-five days, no days off, in the coldest stretch of the Chicago year. I will document every one of them here: a clip, a few lines, and the six boxes.\n\nThe plan is simple. The doing is the hard part.',
		done: [],
	},

	// Example day: copy this block for each new day (delete the // at the start of each line).
	// {
	// 	day: 1,
	// 	date: '2027-01-01',
	// 	title: 'New year, lake wind, first mile.',
	// 	note: 'What happened today, in a few sentences.',
	// 	done: ['outside', 'second', 'diet', 'water', 'read', 'photo'],
	// 	video: 'media/day-01.mp4',
	// 	poster: 'media/day-01.jpg',
	// 	tiktok: 'https://www.tiktok.com/@you/video/...',
	// },
];
