# Princess Nova: Ukradeno nebo

A story game in Croatian. It is plain HTML, CSS and JavaScript: nothing to install and no build step.

## Play it

Open `game/index.html` in a browser (Chrome, Edge, Firefox or Safari).

## Put it on your own website

Upload everything inside the `game` folder to any web host, keeping the files together. `index.html` is the start page.

## What is in each file

| File | What it holds |
| --- | --- |
| `game/story.js` | All the text: chapters, dialogue, choices, diary, endings, star map, achievements |
| `game/game.js` | The battle: powers, enemies, bosses, difficulty |
| `game/ui.js` | Menus, story scenes, animations, controls, saving |
| `game/art.js` | Drawn characters, enemies, scenery, icons |
| `game/audio.js` | Music and sound effects, made in code |
| `game/style.css` | Colours, buttons, layout |
| `game/*.webp` | Nova, Lira, Umbra and the mirror double, one file per mood |
| `game/bg-*.jpg`, `game/gr-*.jpg` | Story backgrounds and battle floors |
| `game/nova.jpg` | The original picture |

## Easy things to change

- **Dialogue:** in `story.js`, a line looks like `['nova', 'Text', 'smile']`: who speaks, what they say, their mood.
  Nova's moods: smile, sad, sure, shock, joy, mad.
- **Difficulty:** in `game.js`, `FOEMUL` sets enemy strength for chapters 1 to 5 and `BOSS` sets each boss's life (`hp`).
- **Prices on the star map:** `SKYCOST` in `story.js`. Capes: `CAPES` in `art.js`.

After a change, save the file and refresh the page.

## Extras

- `make-single-file.py` packs the whole game into one file, `Princess Nova.html`. It needs Python 3.
- `art-tools` holds the Python scripts that made the characters, backgrounds and floors from `original.jpg`.
  They are not needed to play. They use Python 3 with OpenCV, NumPy and Pillow, plus the `rsvg-convert` program.
  Run them inside that folder: `python3 export.py`, `python3 patches.py`, `python3 bg.py`.

## Good to know

- Progress is saved in the browser of the device it is played on.
- The two typefaces (Kaushan Script and Nunito) load from Google Fonts. Offline, the game uses similar built-in ones.
