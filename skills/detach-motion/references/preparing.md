# Preparing the files

> Read when removing a background, making a loop or an atlas, adding images in between, joining shots or reducing weight.

`prepare.mjs` writes two folders. `film/` is what the page needs: the film or the atlas, the poster, the last image, and `film.json`. `film-check/` is for your eyes: the sheet of images, the subject on several backgrounds, and `report.json` with the command, the measures and the images dropped. Do not publish the second one.

## A green or magenta background

`--key auto` measures the real colour at the edge of the picture: it is rarely the exact green that was asked for. The page removes it while playing; an atlas or series of images has it removed once and for all.

After compression, the script removes the background from the finished film and counts two faults. More than 1 % of the edge still coloured: the background is uneven. More than 0.5 % of the subject see-through: it contains green, or its edges are too blurred. Differences of more than 32 levels in the background are reported too.

What to do then:

1. Try the other colour, if the subject contains this one. A plant on green cannot work.
2. Make or film the shot again with an even background.
3. Ask whether the subject really has to float. A film with its background has none of these problems.

Do not go looking for a softer limit in the player to hide a stain. It will come back on another background, and the edges will suffer. A soft edge may come out slightly thicker than in reality: that is normal.

A hole through which the background is really seen, such as the handle of a cup, must be empty. Only your eyes know the difference between a handle and a stain. Look at `backgrounds.jpg` on every colour, and add your page's own with `--page #F4F0E8`.

## Loops, and shots that end too late

`--loop` looks among the last 24 images, never before the middle, for the one closest to the first, and stops there. Images identical to their neighbour are dropped, and so is a last image that would repeat the first. `--window` looks further back. `--until end.png` does the same for a shot with a planned arrival.

If the script says that the loop will jump, no setting will save it: the movement does not return. Play it there and back with `autoFilm({ mode: 'back' })`, or make it again.

Do not raise `--same` to save weight. It removes slow movements, and jumping over a slow end to reach the last image is a cut. `--same 0` keeps everything, which respects intended pauses.

## Drift

`--steady bottom` puts a standing subject back on its feet, `--steady center` centres a floating one. The size is corrected by 8 % at most. Use it for a transparent subject that should stay in place and moves by a few pixels. A walk, a jump, a camera move or a turn in perspective would be destroyed.

## Images in between

`--smooth 48` creates images from their neighbours. Use it when a film that follows the hand visibly jumps from image to image and cannot be made again. The script compares sudden changes before and after, and objects if there are more. It cannot see a double outline, a torn edge or a hand with seven fingers: put the new sheet beside the original. If you doubt, keep the original rate.

## Several shots, one film

Give the shots in order and name the stops:

```sh
node <skill folder>/scripts/prepare.mjs 1.mp4 2.mp4 film/ --states closed,open,inside --pace 1.6,1
```

They must have the same shape. The two images on each side of a join are compared: likeness of at least 0.97, difference of 0.04 at most. When they match, the repeated image is removed, otherwise there would be a short pause at each join. When they do not, the script says so: go back to the shots.

Joining matters even when the page has several sections. One film stays open and nothing is loaded in the middle. Changing file at each step causes the flash that people notice.

For one film that already contains everything, use `--stops closed=0,open=48,inside=95`. Numbers are those of the source part, starting at 0, as on the sheet of `look.mjs`. They are corrected if images are dropped. `--mark needle=30` keeps a moment to be used for a caption: `film.marks.needle.p`. `--pace` sets the speed at the ends and in the middle of each step: `1.6,1` leaves and arrives quickly and lets the middle be seen.

## An atlas

`--width` is the width of one image, so the display times the density. The number of columns is chosen for a sheet that is nearly square; `--columns` decides otherwise. For two directions, give a folder of images named in reading order, from top left to bottom right, and `--grid 5x3`.

The script refuses more than 4096 pixels. Reduce the cell only if the display allows it. Otherwise run `choose.mjs` again.

## Weight

`--max-mb` tries the quality you asked for, then the best one that fits. It never reduces the size of the picture, because the page would show it blurred, and stops at quality 3. If it still does not fit, act in this order: fewer seconds, a smaller display agreed with the user, a separate phone film with `--phone`.

A film in which every image is complete weighs several times more than a normal one. `--use play` avoids it when nobody goes backwards. `--sound` keeps the sound in that case; a page may start sound only after a click.
