# Sukkah Adventure · The Road to Jerusalem

An original 2.5D platformer about a boy and his family setting out for Sukkos in Jerusalem. Eighteen connected levels lead from the family cottage to the outer court of the Beis Hamikdash. Characters, buildings, crops, water and platforms are 3D models set against [painted landscapes](art/bg.png).

[**Play Sukkah Adventure**](https://sukkah-adventure.vercel.app/)

[![A boy waves beside his family cottage, with Jerusalem in the hills beyond the farm.](art/village.jpg)](https://sukkah-adventure.vercel.app/)

## Play

On the journey map, choose **Let’s go!** to start in the village. Play with a keyboard or the on-screen controls in a browser with WebGL 2. Progress stays in your browser. You can close the game and pick up where you left off on the same device.

| Input | Action |
| --- | --- |
| ← → or A D | Move |
| Shift | Sprint |
| Space or W | Jump. Hold for height. |
| E or ↑ | Use the nearest action. Away from actions, ↑ jumps. |
| ↓ or S | Drop through a wooden ledge |
| J | Open or close the journey map |
| T | Open the level map outdoors, or return to the game |
| 0–7 on the level map | Return to the start with 0, or press the number of a raised flag. |
| Enter or Space on the map | Play the selected level. Use ← and → to browse. |
| Esc | Close an ingredient list, pause or resume |
| M | Toggle sound |
| R | Retry a practice area or replay after winning |

## The road to Jerusalem

![The boy has finished Our Sukkah and opened Feather Bay. Six more stops lie ahead in the first region.](art/journey.jpg)

You can explore all three regions on the journey map. Clear the current level to open the next. Choose **Next level** on the results screen to follow the boy along the path. Use the folded map button during a level to revisit previous stops. The stop you just unlocked appears on the finish card. A gold badge marks a level where you collected all three pomegranates.

At the end of [level 18](art/jerusalem-map.jpg), choose **Family photo** and **Save photo** to keep a picture of the family in the outer court. The game renders a fresh 1800 × 1200 image locally. It uses the characters from the level and never needs a camera or an upload. After the last level, the Jerusalem map also has a [family photo](art/arrival.jpg) you can open any time. Collect all 54 pomegranates for a gold frame on the map and in the photo viewer. The saved JPEG is unframed.

| Levels | Region | Main quests |
| --- | --- | --- |
| 1–8 | The Four Kinds | Build a Sukkah, rescue a dove by sailboat, open sluices, find the missing kid, restore an oasis, grow a palm and pack the Four Kinds. |
| 9–14 | The Pilgrims’ Road | Sew a pack, ride the mill wheel, bake honeycakes, press olives, make a lamp and guide a family by night. |
| 15–18 | Jerusalem | Raise the bridge, earn coins for a lamb, lead her up the Southern Steps, and meet the Kohen with your family. |

Each level has three optional golden pomegranates. The map remembers each pomegranate across replays, so you can return just for those you missed. The three dots on a stop correspond to fruit from left to right. A green check on the level map marks a fruit you found. Sukkah decorations stay collected too. An unfinished stop shows your next task and raised flags. A completed one shows the reward you earned. The adventure saves in this browser when storage is available. A return to a level starts on safe ground. Practice areas are separate from story progress.

### Points and coins

The gold star shows points for this level. Pick up a coin for 10 points, gather a material for 25, raise a flag or complete a task for 50, and find a pomegranate or a hidden decoration for 100. Finishing a level adds 500. Spend your coins freely. Your points stay put. Pause during a replay to see your personal best.

## The first level

A small gold chevron floats above each interaction. Walk up to see one action at a time. On touchscreens, tap the nearby chevron, the action label or E to use it. The large yellow jump button always jumps.

1. Enter the blue-door cottage on the left, take the jug and walk back to the door.
2. Fill the jug at the well. Cross the bridge and water the flax. A green ring around the chevron fills over nine seconds. If you walk beyond the field, the ring stays at the edge of the screen and the chevron points back to the crop.
3. Follow the coin trails and collect three tied palm bundles for schach. Bounce on a goat or use the hay basket for extra height.
4. Return to the blue flowers, pick the flax and weave rope at the loom.
5. Bring the rope and the schach to the Sukkah frame. Interact there at any time to see missing materials or to start building.

The top row tracks completed steps, including water and flax used in crafting. Tap the row or the objective scroll for a close view. The level map shows the boy, the gold objective marker, fruit, moving platforms and checkpoint flags. Choose the start or a raised flag to jump back with all your supplies. A grey flag must first be reached on foot. Flags are also respawn points. Look for blue butterflies on the way to three hidden Sukkah decorations. Pause and choose a question mark for a clue.

## The setting

This is an imaginative Second Temple adventure for children. The family brings its offering to a Kohen and the story ends in the outer court. The game simplifies geography, time and the steps of the pilgrimage. Sources for the setting include [the Four Kinds](https://www.chabad.org/library/article_cdo/aid/609564/jewish/The-Lulav-and-Etrog-The-Four-Kinds.htm), [a model of the Second Temple](https://image-database.nes.lsa.umich.edu/items/show/297) and [Chagigah 17](https://www.sefaria.org/Chagigah.17).

## Develop locally

Use Node.js 22 or 24 with npm. The game is client-side and needs no accounts, secrets or database.

```sh
npm ci
npm run dev
```

Open the [game](http://127.0.0.1:4177/play) or the [model playground](http://127.0.0.1:4177/). Refresh after editing.

| Command | Purpose |
| --- | --- |
| `npm test` | Check movement, all 18 routes, save recovery, level locks, geometry and poses. |
| `npm run build` | Bundle the game and prepare compressed, individually cached artwork in `dist/`. |
| `npm run preview` | Serve the built game at [127.0.0.1:4179](http://127.0.0.1:4179/). |
| `npm run offline` | Create standalone game and model viewer HTML files in the repository root. |
| `npm run thumbnails` | Render the gallery from the models. Set `CHROME_BIN` if needed. |

Vercel reads `vercel.json` from the repository root. Both `/` and `/play` open the game. The model viewer runs on the development server and in its standalone export.

### Review the models

Choose a thumbnail, select an animation, then drag to orbit or scroll to zoom. **Copy pose** saves a link to the current camera angle and animation time. Use **One stem** on the flax bed to follow individual leaves. You can also [ride a rope platform](http://127.0.0.1:4177/#model=ropeway&clip=ride&yaw=.215&pitch=.213), [assemble the oil lamp](http://127.0.0.1:4177/#model=lamp&clip=clay) or [see the boy carrying his lamp and travel pack](http://127.0.0.1:4177/#model=boy&clip=lantern&yaw=1.24). **Try** opens the selected practice area. Models from later levels have a **Map** link to their stop, with the normal progression rules. [View the Beis Hamikdash](http://127.0.0.1:4177/#model=temple&clip=dawn&yaw=.27&pitch=.175&zoom=1.18) or [find it on the map](http://127.0.0.1:4177/play#map=temple).

## Audio

The stream, birds, wind and action sounds use Web Audio. Sound starts with the first input. The optional music slider starts at zero. It plays a plucked-string adaptation of the opening of Christian Petzold’s *Minuet in G*, BWV Anh. 114, using [Paul Waldersee’s 1894 edition](https://commons.wikimedia.org/wiki/File:IMSLP532968-PMLP357193-Pezold-BWV114a.pdf).
