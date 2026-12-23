# Charmed

A single-player 3D bicycle adventure for young children. Three flower slots hold separate local saves. All models, music and effects are generated in the browser. Picture hints and short musical cues guide the rider. Music and sounds have separate switches. The game uses Three.js r169, included under its MIT license.

![Riding through Fern Forest, Sunny Sands, Snowcap and Shell Beach](docs/valley-scenery.jpg)

## Play

The ten-second opening credit plays once on page load. Use the speaker in the upper right or press M from the first loading screen through the flower menu to toggle the intro sounds and title music. If the browser blocks autoplay, tap the speaker to hear the rest of the intro. Each rider keeps their own in-game audio settings. Click, tap, press Space, Enter or Esc, or press A on a controller to skip to the flower menu. Reduced motion shows a silent still with a short fade. The intro uses [Berkshire Swash](game/vendor/BerkshireSwash-OFL.txt), bundled under the SIL Open Font License.

On Windows with Python 3 installed, double-click Play.cmd. Otherwise run the following from this repository and visit [the local game](http://127.0.0.1:4173/).

```sh
python serve.py
```

The launcher serves `.mjs` files as JavaScript even if Windows associates them with plain text. If another server is running on port 4173, stop it with Ctrl+C first. Keep using the same address as before to see your flower saves. Browsers store [localhost](http://localhost:4173/) and [127.0.0.1](http://127.0.0.1:4173/) saves separately.

Use a WebGL 2 browser with hardware acceleration. Click once or press a keyboard key if the browser blocks sound. A short tap on a connected controller may be needed before the browser exposes it.

New flowers start a hands-on tutorial when you choose **Pack & ride**. Follow the highlighted button to meet a friend, bring them home and pack for the next ride. You can steer or explore at any time. The tutorial saves with each flower and ends when you leave the castle prepared for your next friend.

Choose **Skip** to hide the tips. **Settings → Start tutorial** turns them back on for the current adventure without changing your friends or supplies. Existing saves start with tips off. **How to play** on the flower screen and in Settings covers riding, the castle library, castle rooms and hosting a ball.

| Action | Standard gamepad | Keyboard |
|---|---|---|
| Pedal / brake, hold to reverse | Right / left trigger or stick up / down | W / S or up / down |
| Steer | Left stick or D-pad left / right | A / D or left / right |
| Walk or choose a picture | Left stick or D-pad | Arrows or WASD |
| Toggle cruise | Right bumper | C |
| Ring bell | Left stick click | F |
| Look around | Right stick | Q / E |
| Choose, follow the trail, hop off, whistle, offer food | A | Space or Enter |
| Set down a carried pet on foot, toggle bike, open Rooms inside or go back | B | B (Escape also goes back in menus) |
| Picture hint | X | X |
| Ride to the castle from anywhere outside | Y | Y |
| Read in the library | View / Select | K |
| Pets and outings in the castle | Right stick click | P |
| Start or stop guided ride, or walk to the suggested room | Left bumper | G |
| Settings or ball menu | Menu | Escape |
| Walk to the ballroom | B, then Ballroom | V inside the castle |
| Join or leave a dance | A | Space or Enter |

Choose a flower, choose a look and pick Pack & ride. Press A (Space or Enter on the keyboard) to start the guided ride. Tap it again near the squirrel to get off, then once to whistle. Wait for the sandwich picture, offer it and choose a name. Press Y for a ride home or steer there yourself.

Ride or walk through the open castle gate to come home. The rider parks and walks inside. Walk up to a counter and press A, click a room sign to walk there, or press B with empty hands for the Rooms list. The gold outline marks a useful next stop. Press G or the left bumper to walk there. Press B to leave a room. Walk out through the open gate to get back on the bike. Release directions held through a screen change before using them again.

A prompt above the princess shows the nearby action. The game uses the majority of the last five keyboard and controller commands to pick the button labels. Holding a direction counts once. During an early tie, the labels stay as they were. Unplugging the controller restores keyboard hints.

Each animal moves into the castle and leaves its outdoor spot empty. Other animals of the same species still live at their own locations. Walk up to a resident and press A to pick them up. Use More names when naming a friend to browse 232 choices. The game reserves names already in use, including pets in baskets and those waiting for rescue. Skipped suggestions come back after the fresh ones. Highlight a name to hear it in Kokoro’s American English voice, `af_heart`. The prince’s greetings, gift replies, outings, quest instructions and story lines were synthesized with [Piper en_US-ryan-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ryan/medium) from the [RyanSpeech dataset](https://www.kaggle.com/datasets/roholazandie/ryanspeech) (CC BY-NC-SA 4.0). Browser speech is the fallback. If gamepad audio is blocked, tap **Tap to hear names** once. Settings → Read names turns menu name previews on or off. Species, travel destinations and pickups stay silent. Speech synthesis requests US English. The prince still speaks unless Sound is off. His lines use the bundled recordings on all three princes, and you can repeat his quest instructions.

Visit the **Library** at the castle entrance. The books fill in as you meet animals, visit shops and princes, and ride near plants. A fifth book opens when the invasion starts. Use up and down to highlight a title, **Space** or **A** to select it, left and right to turn pages, and **B** to retrace links.

In **Places**, choose a region. Select a sighting to read the animal's page. **Plan for this friend** guides you to any missing teacher, snack or outfit first. **Ride here** goes straight to the sighting. To choose your own stop, click the map or choose **Set waypoint**, move the flag and press **A** or **Space**. A sightseeing trip keeps your animal goal.

In the castle, look at the top of the screen for the next friend's face, favorite color and snack. A check mark beside the color means you're wearing it. A check mark beside the snack means it's packed. The same pictures appear in the Kitchen, Sewing room and Closet.

The Closet starts on the quest color, or all colors when there's no color goal. Press Up from the outfits to reach the color row. Move left or right, then press A or Space to toggle a color. Gold means on and gray means off. Choose **All** in the middle of the row to show every outfit. With all colors on, choosing a color shows just that one. Press Down to return to the outfits.

The Kitchen opens on the quest snack. Click a recipe to pack one more serving without moving the shelf. A or Space still returns you to the room after packing the first serving of the quest snack.

Whistle on foot even with an empty bag. If the color is wrong, the animal darts away showing its favorite color. If the color matches, it approaches first. A missing snack makes it run off with that snack in its thought bubble. Choose Help during the dash for directions, or wait for it to wander back. Only a successful offer uses a snack.

The pigeon and raven live in town. Look for the first squirrel on the castle road and the chipmunk at the entrance to Fern Forest. The woods have seventeen animal spots, including a badger that likes mint clothing and apple pie. Ride south past the castle to Sunrise Savanna on the west side of the road. Look for the tiger among the palms in Jade Jungle to the east, before the river. Meeting the same species elsewhere still teaches the same lesson.

Click and drag on the game to turn or tilt the camera. Resume steering or pedaling to bring it back behind the rider. The chain clicks more often as you speed up. Release the pedals for a lighter freewheel tick.

Manual steering cancels a guided ride. Release the pedals to coast. A little steering from rest starts a slow scoot. Grass slows the city and electric bikes. Shallow inlets slow every bike to 1.85 m/s going forward and 1.15 m/s in reverse. The guide favors dry ground. Use a bridge to cross the deep river. Brick, cobblestone, bridges and dirt tracks allow full speed. The guide favors roads, rounds bends, avoids trunks and slows for turns and arrivals. Hold the brake past the short stop to back up. The rider parks the bike before whistling. You can press A a little early during the step down.

Ride into a tree or rock and the rider tumbles off, leaving passengers safe. After landing, move, press **A** or **Space**, or click **Stand up**. Drag the camera, use the right stick or press **Q** and **E** to look around while down. Press **B** to mount again or **G** to resume guidance. Reduced motion skips the spin. Riding into a prickly pear shatters its paddles. The bike coasts through the cactus while the rider jumps clear, pulls out the green prickles and lets out a long sigh. Walking and riding bend plants, including reeds by the water. Riding through plants cuts speed by another 30% on every bicycle, even mountain bikes.

The Ballroom and Library face each other at the entrance. A covered walk circles the courtyard with one garden gate on each side. Press **M** or tap the little map to choose a destination and follow the gold line. Steering cancels a guided walk.

The west wing has the Kitchen, Dining room, Game room and Baths. Share packed food in the Dining room. Walk into the rain pool, hot tub or sauna to change into a swimsuit. Take the dry aisle by the sinks to the toilet door or the sauna door beside the waterfall. Press **A** or **Space** to sit on a chair, the toilet, the sauna bench or in the hot tub. Move to stand. In peacetime, a married prince walks in to join you after ten seconds in the sauna or hot tub. He lingers before walking home. Across the garden are Closet, Sewing, Friends and Market. The guide sends you to the Closet first if you already own the right color. Walls fade above a low sill so you can still find doors. The sewing room shows the fabrics you know. The Closet shows the outfit worn longest in each color and leaves the current color’s stand open. Wear time starts with this update. If two outfits tie, the first one made gets the stand.

Bedroom doors open as you approach the back hallway. Look for the canopy bed, perches and burrows in My bedroom, straw beds in the Great lodge and grass, sand and reed beds in the Meadow room. Pets spend much of the day near their favorite spots. They also visit the dining bowls, help with chores and go to bed. Watch the larger pets run between the poles or graze at the hay rack in the courtyard. The prince’s suite is for people. Older saves inside the previous castle start at the new entrance.

Tap a doorway label to walk in. Highlight a snack, outfit or decoration to preview it in the room. Use the same controls at the market and bike shop. Confirm with A or Space, or leave with B or Escape. Rest in the bedroom to skip to morning. Play catch in the courtyard play yard.

### Game room

Bring a pet or choose one at the table. In chess and checkers you play cream and go first. Select a piece, then a highlighted destination. Use the mouse, touch, arrow keys or controller. A or Space selects a square. B or Escape cancels a selection or leaves the board. Matches end when you leave.

Pets pick random legal moves. In checkers, choose a step or a jump. After jumping you can keep jumping with that piece or press B to end your turn. Chess includes castling and en passant. Pawns automatically become queens. A pigeon makes it through four replies before knocking over the chess pieces. It plays checkers politely.

## Pets and town outings

Walk up to a pet and press **A** or **Space** to pick them up. You can keep walking, tap a shortcut for catch, games, the spa or the park, or press **A** again for more choices. To find a pet across the castle, use **Friends** in Rooms. Press **B** on foot to set your pet down nearby. You can pick them right back up. In the castle, a pet you set down resumes its routine once you walk away. Carry a pet to the game table to play together or into the ballroom to suggest them as a host. Press **P** or the right stick in the castle to play, send your friend home or take a trip. Walk out the gate together and your pet rides in a basket.

Choose **Town & princes** in Rooms for a guided trip. Bell Town has a grocery store for learned foods, a candy shop for treats, a spa, a bank with free deposits and withdrawals, a florist selling gift bouquets and decorations, and a bicycle shop. The playground is by the fountain.

Look for families and older neighbors on errands and children playing in the streets. The princes visit their homes, the candy shop and the florist. After the wedding, the other princes leave. During the invasion, the streets dim, parents hurry home and the children watch from cover.

- At the spa, your rider changes into a floral swimsuit for the visit. Check in alone, relax together or drop off one pet. Watch a ten-second visit with a bubble bath, hair care, nails and massage. Return to pick up a guest or call them home from Friends.
- Walk or ride up to the slide, swings or seesaw at Bell Town Park. Ride side by side or let your pet try the slide and swings on their own. Call a pet if you came alone. Play catch here, in the courtyard play yard or from the pet menu.
- Approach Prince Leo, Amir or Kai and press **A** or **Space** to start talking. Give him flowers for one coin, a packed snack or a pet. Each new heart earns a snack from the prince. Three gifts unlock a dance with him. Choose **Ride together** to follow him to a wild animal. At the end of the ride, choose **Meet**. He parks beside you and waits while you whistle. If the animal runs away, he gives you the snack or outfit you need, or both. Call the animal back and offer the snack. This gift works once per outing. He rides back to the castle with you after adoption. If you take a detour he follows for a few seconds, says “I'm going home,” and takes his own route to the gate. You still learn the recipe by bringing its teacher home. A gifted pet stays with the prince until you take them back or call them home. You keep their lessons and collection progress.

Settings → More realistic animals is on by default. Switch it off for the original rounded style. The preview changes immediately, and each flower remembers its own choice.

For older graphics hardware, use Settings → Full graphics to toggle Light graphics. This reduces the internal resolution, the distance at which vegetation appears and dynamic shadows. The HUD and menus stay at screen resolution.

## Bike shop

In the castle library choose **Places → Bike shop**. Earn coins by selling your friends' goods at the castle.

| Upgrade | Coins | What it does |
|---|---:|---|
| Front basket | 4 | Carry a second friend on any bike. |
| Mountain bike | 6 | Ride as fast off-road as on pavement. |
| Electric bike | 8 | Raise your top speed by 35%. |
| Electric mountain bike | 12 | Combine both bike upgrades. |

The shop credits your first bike upgrade toward the combined model. Buying both upgrades in either order costs 12 coins total. Switch between owned bikes for free.

With the front basket fitted, the Kitchen offers **Pack for two** when you know recipes for two friends who like the same outfit color. Name the first friend, then pick a second stop or **Ride home**. Both friends move in together when you enter the castle.

## Ballroom celebrations

Turn left at the entrance or select **Ballroom** to walk there automatically. The luncheon opens at six pets, the ball at twelve and your wedding at eighteen. Choose Prince Leo, Amir or Kai before selecting the cook and decorator. The princess automatically wears her white satin gown, tiara and veil from the groom preview through the reception. Her usual outfit returns when she leaves. The groom meets you under the wedding arch for the first dance. You can replay any unlocked celebration. You need at least one food producer and one textile or dye producer to host.

1. Pick a cook from the Garden or Pantry. The card shows their ingredient and the dish it will become.
2. Pick a decorator from the Spinning room or Dye garden. Their material sets the colors and motif on the floor, banners and tables.
3. Preview the plan and choose **Invite the town**. Select a host on the invitation to change your choice first.

After the wedding, your prince moves from Bell Town into his room on the back hallway. Walk up and press **A** or **Space**, tap his name, or find him in **Rooms**. You can exchange gifts, dance and ride together. A pet he looks after stays in the garden. If you marry a different prince later, the previous one returns to town.

![The white wedding gown and veil while choosing a groom](docs/wedding-preview.jpg)

A gold marker shows the nearest guest. Press **A** or **Space** to serve a plate at lunch or dance at the ball and wedding. Dance for one measure to count the partner, then move or press the button again to stop. Five different guests earn a permanent star for that celebration. Press **B** or **Escape** for music and exit options. The hosts supply the feast without using your bag, stock or coins.

The guest list uses daily products, independent of the lesson an animal taught. For example, the bison makes thread and can decorate even though its lesson is an egg salad sandwich. Party choices persist in each flower slot. Reloading in the ballroom returns you to the event on foot.

## The skeleton invasion

Return to the castle with 25 pets after the wedding. If you already have enough pets, the prince warns you the next time you arrive home, open the castle save or finish your wedding. His warning automatically cuts to four columns of skeletons marching down the road. The camera turns to show them approaching the castle gates. Choose **Replay warning** to watch again or **Prepare for war** to start your first quest.

Talk to the prince or press **H** (controller **Y** in the castle) for your current quest. Outside, **Y** still rides home.

1. Bring a beaver to Fern Forest, a badger to the Snowcap foothills and a bird to Star Hill. The prince helps you find missing pets and the lessons you need first. At each marker, watch your passenger hop off and get to work. The beaver fells a tree and sorts rough timber, straight logs and kindling on a dirt clearing. The badger digs an iron mine and lays cart tracks. The bird builds a nest on a raised lookout. The terrain and buildings stay in your save. **Skip** goes straight to the finished site and **Watch again** replays the scene.
2. Choose a Roman legionary, medieval knight, Napoleonic hussar, 1860s cavalry, 1940s field uniform or modern camouflage in Sewing. The pets wear matching coats. Your everyday wardrobe stays intact.
3. Ride through sword practice and knock down three targets. Enlist a rhino, a tiger and an elephant. Pets you already have count.
4. When the messenger arrives, defend the castle or consider surrender. You can still choose to defend when the prince objects and again when the animals protest.

**Combat.** On the far side of town, charge across the meadow against 54 skeletons (60 during rescue). Use the usual bicycle steering, pedals and camera. Press **A** or **Space** to swing your sword. Hold it without steering to chase the closest enemy. Press **B** or **Escape** to pause. Fallen pets recover after the battle. The rider cannot be hurt. The jealous queen’s collector walks behind the army. A swipe knocks him down for three seconds. Defeat the skeletons to capture him. Visit him behind the castle or read the names on the obelisk in the meadow. Watch for neighbors paying their respects.

**Surrender.** A third confirmation lets the army take your prince, all but your first pet, and your food. Gather 24 pets in total, including the one who stayed, and choose **Launch rescue**. Winning brings back the prince and the original pets alongside your new friends. Reloading during a fight restarts that fight.

## Act 3 · The jungle planet

Bring home five more animals after victory to see what the prince found with his telescope. The sixth brings a letter from the jealous queen. Both guests in a double delivery count. Returning captives are part of the victory roster. Older winning saves count from the first time they load this update. If all 64 animal locations are empty, both scenes unlock in order.

Talk to the prince or press **H** (**Y** inside on a controller) to continue the expedition. Pick up a crystal at the mine and a lens at the lookout. Bring both back to the castle and upgrade the telescope. Then bring home tower beams from the lumber camp and iron plates from the mine to build the spaceport. You can collect each pair in either order.

Ride to the spaceport across the road from the battlefield. Run three tests and launch the camera mission. Credits show your pets, species, outfits, defenders, flights and play time. **Keep playing** and **Main menu** both save your progress. Visit the spaceport again to see the credits.

## Wardrobe

The 30 styles come in 12 colors. Choose the clothing picture during creation or a color in the sewing room. Use left and right to slide through outfits, wrapping around at either end. Press down for Turn or Back, then up to return to the outfit. The kitchen and market use the same controls. You can also swipe, use the mouse wheel or click the side arrows. All the thumbnails show the chosen color. Highlight a style to see it on the current rider and press A once to wear it. Go back to cancel. The closet shows each outfit in its saved color.

The collection includes Regency, Victorian, industrial workwear, Edwardian and decade-inspired clothing from the 1920s to the 2020s. Other designs draw on ancient Mediterranean clothing, Norse apron dresses, Indian lehengas and saris, Chinese hanfu and qipao, and Japanese kimono and yukata. These are stylized interpretations. Long skirts gather above the bike pedals. The embroidered kimono, yukata and hanfu sleeves hang from the arms as the rider whistles and pedals.

Older saves retain their inventory, clothing and friendships. The first load on the expanded map moves the rider home.

On controller loss the rider brakes and saves. Reconnect, tap a button if needed, then release the sticks and buttons before using them again. A held input stays blocked until neutral. A keyboard can take over immediately. Switching windows releases held controls. Guided trips, cruise and production continue while the browser allows it. A hidden tab uses a slower timer. After a browser freeze the game can catch up to one minute of movement plus any remaining production time. Menus still pause play.

Saves belong to one browser profile and origin. Use Settings → Export before clearing data, changing laptops or switching domains. Import from the flower screen into an empty slot. An imported rider starts at home with their inventory. A new game needs an unused slot.

## Progression

The intended pace is 50 trips of roughly 90 seconds each, including exploration, naming, dressing and cooking. The guided ride can shorten this. Actual play time with children has yet to be measured.

The castle always has cloth and ingredients. If a wild friend needs a recipe you have yet to learn, the guide points you to its teacher and remembers your destination. The Arctic wolf teaches Berry ice for the sea turtle. The kitchen starts with PB and J. You can sew all 30 styles in your starting color. When a new species arrives, its first gift includes a permanent recipe or color pattern. No waiting for a harvest is required. The kitchen and sewing room offer only learned recipes and colors. New choices appear as friends arrive.

The thought bubble shows an outfit color, alternating with the food once you know the recipe. The Animals book shows both together and lists the names of your pets of that species. Only Bell Town's squirrel and pigeon require the starting color. Both take PB and J. The raven takes PB and J with the color taught by the pigeon. The chipmunk needs the raven's color and the squirrel's strawberry sandwich. Other squirrels share their local habitat's tastes.

This table assumes a Rose start. If you pick another starting color, exchange Rose with that color throughout the table.

| Habitat | Friend | Wear | Pack | Learn | Harvest |
|---|---|---|---|---|---|
| Castle road | Squirrel | Rose | PB and J | Strawberry sandwich | Berry |
| Bell Town | Pigeon | Rose | PB and J | Sky blue pattern | Yarn |
| Bell Town | Raven | Sky blue | PB and J | Midnight pattern | Wheat |
| Fern Forest entrance | Chipmunk | Midnight | Strawberry sandwich | Berry pancakes | Petals |
| Clover Fields | Rabbit | Sky blue | Berry pancakes | Mint pattern | Milk |
| Clover Fields | Bison | Midnight | Strawberry sandwich | Egg salad sandwich | Thread |
| Clover Fields | Sheep | Mint | Berry pancakes | Berry bread | Carrot |
| Clover Fields | Cow | Sky blue | Egg salad sandwich | Milk muffin | Sunflower |
| Ripple River | Frog | Mint | Milk muffin | Carrot soup | Honey |
| Ripple River | Duck | Midnight | Berry bread | Gold pattern | Flax |
| Ripple River | Otter | Gold | Egg salad sandwich | Apple cheddar sandwich | Apple |
| Ripple River | Beaver | Mint | Carrot soup | Apple pie | Lavender |
| Fern Forest | Parrot | Gold | Apple cheddar sandwich | Orange pattern | Mango |
| Fern Forest | Owl | Midnight | Apple pie | Honey apple | Feather |
| Fern Forest | Fox | Orange | Milk muffin | Mango shake | Banana |
| Fern Forest | Raccoon | Sky blue | Honey apple | Cucumber tea sandwich | Tangerine |
| Sunny Sands | Camel | Orange | Mango shake | Lilac pattern | Pear |
| Sunny Sands | Fennec | Lilac | Cucumber tea sandwich | Banana split | Cotton |
| Sunny Sands | Gecko | Mint | Mango shake | Corn taco | Corn |
| Sunny Sands | Tortoise | Gold | Honey apple | Popcorn | Crystal |
| Snowcap | Penguin | Lilac | Corn taco | Turquoise pattern | Blueberry |
| Snowcap | Polar bear | Turquoise | Banana split | Blueberry cream sandwich | Fleece |
| Snowcap | Seal | Sky blue | Popcorn | Snow cone | Ice |
| Snowcap | Arctic wolf | Midnight | Blueberry cream sandwich | Berry ice | Snowflake |
| Shell Beach | Sea turtle | Turquoise | Berry ice | Cream pattern | Coconut |
| Shell Beach | Crab | Orange | Corn taco | Pineapple sandwich | Shell |
| Shell Beach | Flamingo | Cream | Snow cone | Coconut sundae | Pineapple |
| Shell Beach | Macaw | Gold | Pineapple sandwich | Fruit salad | Sapphire |
| Lotus Marsh | Swan | Cream | Coconut sundae | Lime pattern | Mushroom |
| Lotus Marsh | Tree frog | Lime | Fruit salad | Rice ball | Silk |
| Lotus Marsh | Crocodile | Mint | Pineapple sandwich | Mushroom stew | Rice |
| Lotus Marsh | Mallard | Turquoise | Rice ball | Mushroom melt | Leaf |
| Peach Grove | Deer | Lime | Mushroom melt | Cocoa pattern | Peach |
| Peach Grove | Hedgehog | Cocoa | Mushroom stew | Peach cake | Velvet |
| Peach Grove | Panda | Cream | Rice ball | Cookie | Chocolate |
| Peach Grove | Kitten | Lilac | Peach cake | Chocolate banana sandwich | Rose |
| Star Meadow | Pony | Cocoa | Chocolate banana sandwich | Cherry pattern | Cherry |
| Star Meadow | Puppy | Cherry | Cookie | Cherry pop | Starlight |
| Star Meadow | Moon bunny | Lilac | Cherry pop | Lemonade | Lemon |
| Star Meadow | Unicorn | Cherry | Lemonade | Rainbow sandwich | Rainbow |
| Sunrise Savanna | Elephant | Sky blue | Berry pancakes | Date and honey sandwich | Dates |
| Sunrise Savanna | Zebra | Mint | Date and honey sandwich | Zebra swirl sandwich | Striped yarn |
| Sunrise Savanna | Rhino | Midnight | Zebra swirl sandwich | Mint cucumber sandwich | Mint |
| Sunrise Savanna | Lion | Orange | Mint cucumber sandwich | Golden mango sandwich | Amber |
| Jade Jungle | Tiger | Lilac | Golden mango sandwich | Melon cream sandwich | Melon |
| Fern Forest | Badger | Mint | Apple pie | Forest mushroom sandwich | Iron |
| Sunny Sands | Snake | Orange | Egg salad sandwich | Pepper and cheese sandwich | Pepper |
| Fern Forest | Brown bear | Cocoa | Honey apple | Blackberry honey sandwich | Cinnamon yarn |
| Ripple River | Platypus | Turquoise | Rice ball | Watercress sandwich | Watercress |
| Jade Jungle | Chameleon | Lime | Fruit salad | Kiwi mango sandwich | Shimmer dye |

Friends work in the garden, spinning room, pantry or dye garden. Each produces one item on arrival, then another per minute of play up to 99 per shelf. Regional friends also work. Use the category buttons above the Friends shelf to filter the roster. **All** restores every category. Selling materials pays for snacks or courtyard decorations. Clothes and recipes stay unlocked when supplies are sold. PB and J is always free in the kitchen.

## Development and release

The [playable character and animation notes](CHARACTER.md) cover the new rig, outfits and research sources. The catalog and save key conversion live in `game/clothing/catalog.mjs`. The wardrobe menus still use those garment numbers. Player garments live in `game/player`, and town guests retain the original tailoring in `game/clothing`.

The [wildlife guide](docs/wildlife-lineup.jpg) shows all 50 species. With realistic animals on, each animal has its own skeleton and shares a mesh and a procedurally painted texture atlas with others of its species. Each model uses cross sections for body shape and tapered curves for limbs, tails and feathers. Snacks, balls and nesting twigs follow each animal’s mouth.

Run `node render-icons.cjs --friends-only` for animal portraits and the guide or `node render-icons.cjs --wardrobe-only` for the player. Without a flag it refreshes both sets. Use `node render-icons.cjs --classic-only` to refresh the rounded portraits separately. The script renders the actual models in an offline Chromium page using Playwright.

Regional planting and sandstone formations live in `game/habitats.mjs`. Their seeds are independent of the trees and animal sites. Run `node render-plants.cjs` with Playwright and Chromium to rebuild the sixteen plant illustrations in `game/understory.webp`. The game loads the finished sheet directly.

Run `node --test ride-test.mjs player-test.mjs campaign-test.mjs castle-scene-test.mjs worksite-test.mjs` with Node 24 to check construction, terrain and collision changes across saves, player animation, all guided routes, bridge clearance, tree impacts, flower contact, animal distribution, water speed limits, gate access, names, production, ball eligibility, progression and legacy saves. It uses the same seeded scenery as the game and needs no packages.

Run `node credit-browser-test.cjs` with Playwright and Chromium to check the title animation, sound, splash, reduced motion and skip controls.

Run `node picker-browser-test.cjs` with Playwright and Chromium to check the kitchen, outfit carousel, keyboard and gamepad navigation, and retrying a mallard outing in an isolated save.

The prince’s dialogue uses short sentences in `game/prince.mp3` and byte ranges in `game/prince.json`. The warning and the two original messenger lines stay in the names recording. To update the other lines, edit `game/dialogue.mjs` and `prince-lines.mjs`, then run `python render-prince.py path/to/en_US-ryan-medium.onnx` with the matching `.onnx.json` next to the model. Pass `--voyage` to regenerate the Act 3 voice bank from `voyageLines`. The generator uses Node, NumPy, piper-tts 1.9.2, onnxruntime and lameenc. The game only needs the finished recordings.

The name cards play separate American English recordings from `game/names.mp3`, indexed by byte range in `game/names.json`. Edit `game/pronunciation.mjs` for phonemes and fallback spellings. With the same generator packages as above, run `python render-names.py path/to/Kokoro-82M-v1.0-ONNX`. The model folder needs `tokenizer.json`, `onnx/model_quantized.onnx` and `voices/af_heart.bin` from [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). Append one or more names to replace only those clips. The script keeps the original three story recordings.

Run `node campaign-browser-test.cjs` with Playwright and Chromium to test the invasion in an isolated, offline browser. It checks the warning recording, work sites, sewing, practice, combat, surrender, rescue and the ride to the prison. It loads test saves near the work sites to skip long rides. The route tests cover the full trips.

The optional `node browser-test.cjs` expects the local server above and Playwright with Chromium installed. Set PLAYWRIGHT_PATH to an existing Playwright module if necessary. Set CHARMED_URL to test another location, including a trailing slash for a subdirectory. The test uses a fresh browser profile. It checks controller disconnects, a complete friendship trip, indoor saves, camera drag, background guidance, both unsuccessful whistle responses, every species call, individual drivetrain clicks, recovery from a crash with a passenger, ball planning, dancing, a ballroom reload, violin playback, the Game room doorway, both board games, switching outfits, direct pickups and gifts to a prince.

### Publish on GitHub Pages

1. The local origin points to [jazames/charmed](https://github.com/jazames/charmed). If needed, create the public repository empty, without a README, license or .gitignore.
2. Under [Settings → Pages](https://github.com/jazames/charmed/settings/pages), set **Build and deployment → Source** to **GitHub Actions**. The workflow is already included.
3. From this repository, run `git push -u origin main`. If Pages settings were unavailable until the first push, select GitHub Actions now and rerun the workflow.
4. Check [Check and deploy Charmed](https://github.com/jazames/charmed/actions/workflows/pages.yml). After it succeeds, open [the game](https://jazames.github.io/charmed/). Each push to main runs the workflow again.

The workflow checks module syntax, runs all four Node test suites, stamps the module import map with the commit revision and uploads only the game directory. A separate deployment job waits up to 30 seconds for the uploaded game to appear. Rerunning just that job reuses the artifact while it is available. If Pages reports `deployment_failed`, the workflow waits 30 seconds and retries the same artifact once. Other failures stop the job. Check the deployment step and the reported Pages status for details.

Local reloads use a fresh revision. If Brave still has the older page that reports a missing `rod` export, press Ctrl+Shift+R once. Clearing site data would remove saves. To continue a local game on Pages, use Settings → Export locally, then Import a backup on the published flower screen. Each browser origin keeps its own copy.

LAN play and native installers are future work. The rules module has no renderer or browser dependencies. The current browser save is local and there is no network synchronization.
