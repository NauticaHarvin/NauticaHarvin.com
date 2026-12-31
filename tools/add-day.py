#!/usr/bin/env python3
"""Add a day to the 75 Hard journal.

  python3 tools/add-day.py DAY CHECKIN WORKOUT-1 WORKOUT-2

  python3 tools/add-day.py 1 ~/Downloads/IMG_1.HEIC ~/Downloads/IMG_2.MOV ~/Downloads/IMG_3.MOV

Type the command and the day, then drag the three files into the Terminal window.
A workout can be a photo or a video. Videos keep their first 10 seconds; add @4 to the end of a
file name to start 4 seconds in instead.

It makes small web versions in public/journal/media/ with the location and camera details removed,
asks for your words, and writes the entry in public/js/journal-data.js.
Needs ffmpeg (brew install ffmpeg). HEIC photos need a Mac.
"""
import datetime, json, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
MEDIA = ROOT / 'public/journal/media'
DATA = ROOT / 'public/js/journal-data.js'
MARK = '\t// add-day.py puts new days above this line'
VIDEO = {'.mov', '.mp4', '.m4v'}
PHOTO = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'}
CLIP = 10  # seconds


def run(*cmd):
    subprocess.run([str(c) for c in cmd], check=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL)


def strip_details(path):
    """Drop every EXIF/XMP block (GPS, phone model, time) from a JPEG."""
    b = path.read_bytes()
    out, i = bytearray(b[:2]), 2
    while b[i] == 0xFF and b[i + 1] != 0xDA:
        size = 2 + int.from_bytes(b[i + 2:i + 4], 'big')
        if b[i + 1] not in (0xE1, 0xED, 0xFE):
            out += b[i:i + size]
        i += size
    path.write_bytes(out + b[i:])


def photo(src, out):
    with tempfile.TemporaryDirectory() as tmp:
        if src.suffix.lower() in ('.heic', '.heif'):
            if not shutil.which('sips'):
                sys.exit('HEIC photos need a Mac. Export this one as JPEG first.')
            jpg = pathlib.Path(tmp) / 'photo.jpg'
            run('sips', '-s', 'format', 'jpeg', '-m', '/System/Library/ColorSync/Profiles/sRGB Profile.icc', src, '--out', jpg)
            src = jpg
        run('ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-frames:v', 1, '-map_metadata', -1,
            '-vf', "scale='min(1200,iw)':-2", '-q:v', 3, out)
    strip_details(out)


def video(src, start, out):
    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=color_transfer',
                            '-of', 'csv=p=0', str(src)], capture_output=True, text=True).stdout
    if 'arib-std-b67' in probe or 'smpte2084' in probe:
        print('  This clip is HDR, so its colours may look washed out. On iPhone: Settings > Camera > Record Video > HDR Video off.')
    run('ffmpeg', '-y', '-loglevel', 'error', '-ss', start, '-t', CLIP, '-i', src, '-map', '0:v:0', '-map', '0:a:0?',
        '-map_metadata', -1, '-vf', 'scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', 27, '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        '-c:a', 'aac', '-b:a', '96k', '-ac', 2, out)
    poster = out.with_suffix('.jpg')
    run('ffmpeg', '-y', '-loglevel', 'error', '-i', out, '-frames:v', 1, '-map_metadata', -1, '-q:v', 4, poster)
    strip_details(poster)


def ask(question, default=''):
    return input(f'{question}{f" [{default}]" if default else ""}: ').strip() or default


def main():
    if len(sys.argv) != 5 or not sys.argv[1].isdigit():
        sys.exit(__doc__)
    if not shutil.which('ffmpeg'):
        sys.exit('This needs ffmpeg. Install it with: brew install ffmpeg')
    day = int(sys.argv[1])
    text = DATA.read_text(encoding='utf-8')
    start = datetime.date.fromisoformat(re.search(r"start: '([\d-]+)'", text)[1])
    if not 1 <= day <= 75:
        sys.exit('The day should be 1 to 75.')
    if re.search(rf'^\t\tday: {day},$', text, re.M):
        sys.exit(f'Day {day} is already in journal-data.js. Edit it there, or delete it first.')
    if MARK not in text:
        sys.exit(f'Put this line back at the end of `entries` in journal-data.js:\n{MARK}')

    files = []
    for k, arg in enumerate(sys.argv[2:]):
        m = re.fullmatch(r'(.+)@(\d+)', arg)
        path, begin = (m[1], m[2]) if m and not pathlib.Path(arg).expanduser().exists() else (arg, '0')
        path = pathlib.Path(path).expanduser()
        if not path.is_file():
            sys.exit(f'Can\'t find {path}')
        kind = path.suffix.lower()
        if kind not in (PHOTO if k == 0 else PHOTO | VIDEO):
            sys.exit(f'{path.name}: {"the check-in needs to be a photo" if k == 0 else "not a photo or video I know"}.')
        files.append((path, begin, kind in VIDEO))

    MEDIA.mkdir(parents=True, exist_ok=True)
    name = f'day-{day:02d}'
    print('Making web versions...')
    photo(files[0][0], MEDIA / f'{name}.jpg')
    works = []
    for (path, begin, is_video), letter in zip(files[1:], 'ab'):
        if is_video:
            video(path, begin, MEDIA / f'{name}-{letter}.mp4')
            works.append({'video': f'media/{name}-{letter}.mp4', 'poster': f'media/{name}-{letter}.jpg'})
        else:
            photo(path, MEDIA / f'{name}-{letter}.jpg')
            works.append({'photo': f'media/{name}-{letter}.jpg'})

    print('\nNow your words. Press return to skip one.')
    title = ask('Headline', f'Day {day}.')
    note = ask('Check-in message').replace('\\n', '\n')
    temp = ask('How cold was the outside workout, in F')
    for i, w in enumerate(works, 1):
        what = ask(f'Workout {i}, what was it', f'Workout {i}')
        minutes = ask(f'Workout {i}, minutes', '45')
        outside = ask(f'Workout {i}, outside? y/n', 'y' if i == 1 else 'n').lower().startswith('y')
        works[i - 1] = {'what': what, 'min': int(minutes) if minutes.isdigit() else 45, **({'outside': True} if outside else {}), **w}
    meals = [m.strip() for m in ask('Meals, separated by /').split('/') if m.strip()]
    keys = re.findall(r"\{ key: '(\w+)'", text)
    missed = set(re.findall(r'\w+', ask(f'Missed any? ({" ".join(keys)})')))
    if missed - set(keys):
        print(f'  Ignoring: {", ".join(sorted(missed - set(keys)))}')

    js = lambda v: json.dumps(v, ensure_ascii=False)
    obj = lambda d: '{ ' + ', '.join(f'{k}: {js(v)}' for k, v in d.items()) + ' }'
    lines = [f'day: {day}', f"date: '{start + datetime.timedelta(days=day - 1)}'"]
    if re.fullmatch(r'-?\d+', temp):
        lines.append(f'temp: {int(temp)}')
    lines += [f'title: {js(title)}', f'note: {js(note)}', f"checkin: 'media/{name}.jpg'",
              'workouts: [\n' + ''.join(f'\t\t\t{obj(w)},\n' for w in works) + '\t\t]',
              f'meals: {js(meals)}', f'done: {js([k for k in keys if k not in missed])}']
    entry = '\t{\n' + ''.join(f'\t\t{line},\n' for line in lines) + '\t},\n'
    DATA.write_text(text.replace(MARK, entry + MARK), encoding='utf-8')

    print(f'\nDay {day} is in. Check it: python3 serve.py, then http://localhost:8000/journal/')
    print(f'Put it live:\n  git add -A && git commit -m "Day {day}" && git push')


if __name__ == '__main__':
    main()
