# Playable character

![Four poses from the playable rig with a dress, shorts, kimono and Y2K denim](docs/player-lineup.jpg)

The lineup uses a studio backdrop and an extra rim light for visibility. The game uses the valley and castle lighting.

The valley, hall, ball, fitting room and wardrobe renderer use `createPlayer` in `game/player/player.mjs`. The town guests still use `rider` in `game/art.mjs`. The new rig shares the bicycle prop, the palette and the existing save keys. All player geometry and prints are generated locally. The reference images are not distributed with the game.

## Model and materials

* `surface.mjs` builds curved surfaces from cross sections, joins the normals at print seams and combines rigid decorations into single draws. Each textured mesh owns its canvas texture. Releasing the actor also disposes those maps.
* `face.mjs` sculpts one face with shaped eye sockets, nose, lips and cheekbones. A projected painting supplies the eyebrows, eyelids, iris highlights and smile. The painting updates when the expression changes.
* `hair.mjs` sweeps tapered locks from the part into a ponytail, bob, buns or braid. The tied styles have a moving attachment at the band.
* `limbs.mjs` bends continuous upper and lower sections around a shared elbow or knee. Sleeve trim, trousers and boot tops move on the same rings. `outfit.mjs` fits the waist, layered skirts, accessories and cape. `textiles.mjs` draws panels, piping and motifs in flat pattern coordinates.
* The numbers for style, dye, hair color, cut and skin tone still come from the existing character creator. Outfits keep their original inventory numbers in `game/clothing/catalog.mjs`. Poses and simulation state are transient.

## Animation sources

[Deepak Tolani, Ambarish Goswami and Norman I. Badler, *Real-Time Inverse Kinematics Techniques for Anthropomorphic Limbs* (2000), pp. 363–364, figures 2–3 and equation 6](https://www.cis.upenn.edu/~badler/gmod/0528a.pdf).

For each contact, `reach` in `motion.mjs` finds the circle of possible elbow or knee positions using the two segment lengths. Projecting a preferred bend direction onto the circle plane picks a stable joint position. Unreachable goals stop at the reach limit. The player supplies moving targets for the crank, handgrips, whistle, serving plate and dance poses. The bike stays in its own transform during a tumble.

[Matthias Müller, Bruno Heidelberger, Marcus Hennix and John Ratcliff, *Position Based Dynamics* (VRIPHYS 2006), sections 3.1–3.2](https://matthias-research.github.io/pages/publications/posBasedDyn.pdf).

The ponytail, braid and cape each use a simplified pinned pendulum. `swing` predicts the free end from a damped velocity, projects it back onto a fixed radius and recovers velocity from the corrected position. Steering and travel change the pull direction. Small substeps limit frame-rate sensitivity. A long pause resets the pendulum to its current rest direction.

Skirts use separate standing and seated patterns. For walking, each ring samples the solved thighs and shins at its own height and expands the front or back to clear the moving legs. The model uses approximations for cloth clearance. It has no general cloth self-collision solver.

## Checking changes

1. Run `node --test ride-test.mjs player-test.mjs`.
2. From the project root, run `python -m http.server 4173 --bind 127.0.0.1 --directory game`.
3. With Playwright and Chromium available, run `node browser-test.cjs`. Inspect the silhouette during a full turn, a long stride, pedaling, mounting, a tumble, an offering and a waltz.
4. Run `node render-icons.cjs --wardrobe-only` when the player art changes. Each of the 30 sheets contains 12 swatches. Update the portrait cache key in `game/clothing/wardrobe.mjs` when publishing changed sheets.
