# Charmed

A single-player 3D bicycle adventure for young children. Three flower slots hold separate local saves. All models, music and effects are generated in the browser. English narration uses the browser's available speech voices. The game uses Three.js r169, included under its MIT license.

## Play

On Windows with Python 3 installed, double-click Play.cmd. Otherwise run the following from this repository and visit [the local game](http://127.0.0.1:4173/).

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory game
```

Use a WebGL 2 browser with hardware acceleration. Click once or press a keyboard key if the browser blocks sound. A short tap on a connected controller may be needed before the browser exposes it.

| Action | Standard gamepad | Keyboard |
|---|---|---|
| Pedal / brake, hold to reverse | Right / left trigger or stick up / down | W / S or up / down |
| Steer | Left stick or D-pad left / right | A / D or left / right |
| Walk or choose a picture | Left stick or D-pad | Arrows or WASD |
| Toggle cruise | Right bumper | C |
| Ring bell | Left stick click | F |
| Look around | Right stick | Q / E |
| Choose, hop off, whistle, offer food | A | Space or Enter |
| Toggle bike or go back | B | B |
| Spoken hint | X | X |
| Friendship book | Y | Y |
| Start or stop guided ride | Left bumper | G |
| Settings | Menu | Escape |

Choose a flower and a look. Pack a sandwich, then use the left bumper to ride toward the squirrel. Tap A to get off, tap A to whistle and wait for the sandwich button. Tap A again, choose a name and use the left bumper to ride home. In the kitchen choose the pictured food and use B to return. The book can mark a new friend, home or the shop. Manual steering cancels a guided ride. Release the pedals to coast. A little steering from rest starts a slow scoot. Grass lowers the top speed. Brick, cobblestone, bridges and dirt tracks allow full speed. The guide prefers roads and automatically slows near its chosen destination.

For older graphics hardware, use Settings → Full graphics to toggle Light graphics. This reduces the internal resolution, the distance at which vegetation appears and dynamic shadows. The HUD and menus stay at screen resolution.

## Wardrobe

The 30 styles come in 12 colors. Choose the clothing picture during creation or a dye in the sewing room. Browse six designs at a time and use Turn to inspect the back. The small models illustrate cuts in sample colors. The full-size model shows the selected color on the current rider.

The collection includes Regency, Victorian, industrial workwear, Edwardian and decade-inspired clothing from the 1920s to the 2020s. Other designs draw on ancient Mediterranean clothing, Norse apron dresses, Indian lehengas and saris, Chinese hanfu and qipao, and Japanese kimono and yukata. These are stylized interpretations. Long skirts gather above the bike pedals.

Older saves retain their inventory, clothing and friendships. The first load on the expanded map moves the rider home.

On controller loss the rider brakes and saves. Reconnect, tap a button if needed, then release the sticks and buttons before using them again. A held input stays blocked until neutral. A keyboard can take over immediately. Switching tabs also stops movement. Guided rides require a fresh command to resume.

Saves belong to one browser profile and origin. Use Settings → Export before clearing data, changing laptops or switching domains. Import from the flower screen into an empty slot. An imported rider starts at home with their inventory. A new game needs an unused slot.

## Progression

The intended pace is 40 trips of roughly 90 seconds each, including exploration, naming, dressing and cooking. The guided ride can shorten this. Actual play time with children has yet to be measured.

Each row lists the animals in book order. Each supplies the material in the same column position. The last two columns describe new choices supplied by that habitat, sometimes combined with earlier ingredients. The next habitat uses these foods and the first color listed. The four starters like the original outfit color and PB and J.

| Habitat | Friends | Materials | Kitchen | Sewing |
|---|---|---|---|---|
| Bell Town | Squirrel, pigeon, raven, chipmunk | Berry, yarn, wheat, petals | Berry pancakes, berry bread | Sky blue |
| Clover Fields | Rabbit, bison, sheep, cow | Milk, thread, carrot, sunflower | Carrot soup, milk muffin | Gold |
| Ripple River | Frog, duck, otter, beaver | Honey, flax, apple, lavender | Apple pie, honey apple | Mint |
| Fern Forest | Parrot, owl, fox, raccoon | Mango, feather, banana, tangerine | Mango shake, banana split | Lilac |
| Sunny Sands | Camel, fennec, gecko, tortoise | Pear, cotton, corn, crystal | Corn taco, popcorn | Orange |
| Snowcap | Penguin, polar bear, seal, Arctic wolf | Blueberry, fleece, ice, snowflake | Snow cone, berry ice | Turquoise |
| Shell Beach | Sea turtle, crab, flamingo, macaw | Coconut, shell, pineapple, sapphire | Coconut sundae, fruit salad | Cream |
| Lotus Marsh | Swan, tree frog, crocodile, mallard | Mushroom, silk, rice, leaf | Rice ball, mushroom stew | Midnight |
| Peach Grove | Deer, hedgehog, panda, kitten | Peach, velvet, chocolate, rose | Peach cake, cookie | Lime |
| Star Meadow | Pony, puppy, moon bunny, unicorn | Cherry, starlight, lemon, rainbow | Cherry pop, lemonade | Cocoa, cherry |

Friends work in the garden, spinning room, pantry or dye garden. They supply one item on arrival and replenish stock each minute outdoors, up to 99 per shelf. Duplicate friends work too. The courtyard shows the newest 20 and the Friends menu keeps the full roster. The garden supplies free sandwiches. Rose garments are free. Once sewn, clothes can always be reworn. Trade discovered supplies at the shop or sell from the castle to fund courtyard decorations. The castle rooms are picture menus with 3D previews.

## Development and release

The optional `node browser-test.cjs` expects the local server above and Playwright with Chromium installed. Set PLAYWRIGHT_PATH to an existing Playwright module if necessary. The test simulates a gamepad, including disconnects during movement and naming.

The local origin points to [jazames/charmed](https://github.com/jazames/charmed). Create the empty public repository if needed, select GitHub Actions as the Pages source and run `git push -u origin main`. The workflow checks module syntax and uploads only the game directory. Relative asset paths work at [the project URL](https://jazames.github.io/charmed/) and on a custom domain. No domain or DNS changes have been made.

LAN play and native installers are future work. The rules module has no renderer or browser dependencies. The current browser save is local and there is no network synchronization.
