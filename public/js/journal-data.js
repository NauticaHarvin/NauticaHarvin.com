// Winter 75 Hard: everything the journal page shows comes from this file.
//
// The quick way to add a day is `python3 tools/add-day.py` (see README.md). It shrinks the photos and
// clips, asks a few questions and writes the entry below. You can also write or edit entries by hand:
//
//   day, date    the challenge day (1-75) and 'YYYY-MM-DD'. Day 0 is the night before.
//   title, note  a headline and your check-in message (\n\n starts a new paragraph)
//   temp         optional, e.g. -4 (°F) for how cold your outside workout was. Without it the page
//                shows Chicago's low and high. A temp below 0 unlocks an achievement.
//   checkin      the check-in photo, e.g. 'media/day-01.jpg'
//   workouts     two of them: { what, min, outside, video, poster } or { what, min, outside, photo }
//   meals        what you ate, in order
//   done         which daily tasks you finished (the keys in `rules`). All six = a red circle.

export const challenge = {
	title: 'winter 75 hard',
	intro: 'Seventy-five days through a Chicago winter, one frame at a time.',
	start: '2027-01-01', // day 1
	length: 75,
};

// The six daily tasks. Change the wording here; keep the keys (they're used in `done` below).
export const rules = [
	{ key: 'outside', label: 'Workout outside' },
	{ key: 'second', label: 'Second workout' },
	{ key: 'diet', label: 'Diet, no alcohol' },
	{ key: 'water', label: 'Gallon of water' },
	{ key: 'read', label: '10 pages' },
	{ key: 'photo', label: 'Check-in photo' },
];

export const entries = [
	{
		day: 0,
		date: '2026-12-31',
		title: 'Tomorrow it starts.',
		note: 'Seventy-five days, no days off, in the coldest stretch of the Chicago year. I will document every one of them here: a clip, a few lines, and the six boxes.\n\nThe plan is simple. The doing is the hard part.',
		done: [],
	},
	// add-day.py puts new days above this line
];
