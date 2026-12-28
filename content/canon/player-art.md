# Commissioning PSPN player illustrations

## Start with the cast

Use the game-week roster and box score. Write down the player ID, nickname, species, current form, team, kit colors, jersey number and the moment the story describes. Check the home field. For an archive scene, use the roster and uniform from that game. A player’s depth-chart position can differ from the job they did on the play.

Attach the matching species image as a visual reference. The local roster sprite works for many players. A higher-resolution species reference helps with faces and anatomy when the sprite is ambiguous. For regional forms, verify the reference against the shape and markings in the roster. Find the local sprite under `web/assets/sprites/<league-species-id>.png`. For a larger model sheet, use the matching [PokéAPI official-artwork PNG](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/other/official-artwork). Week 7 used `65.png` for Josh Alakazam and `162.png` for Furret. Inspect the downloaded image and pass its path in ImageGen’s `referenced_image_paths` with the new scene prompt. Check the mapping for regional forms, whose league and PokéAPI IDs can differ. Coach portraits live in the portraits directory.

Check the individual player’s entry in `characters.json` for a shiny designation. Mossdeep QB George Drampa (p2453, No. 6) has a honey-gold back and neck, cream underside, white mane and indigo eye markings. Use his [shiny color reference](player-references/shiny/780.png) when commissioning a painting and the shiny sprite for his box score.

## Match the team mark

For every new Mossdeep illustration, including road games, neutral sites, coach portraits and issue covers, attach the [approved Eclipse artwork](team-references/mossdeep.png) when a mark is visible. Follow the `teamMarks.mossdeep` direction in [world.json](world.json). Paint the disk in perspective on the material, keeping one small flare on the upper right of the upright mark. Use the same orientation on both sides of a helmet. The octagonal frame belongs only to the website icon. Check against the master even if a stadium sketch or an old issue shows another emblem.

## Match the venue

Use the site of the play for previews, recaps, features and game artwork in the issue PDF. Check the game's `home` and `neutral` fields. A visitor playing at Mossdeep gets [Mossdeep Bay Stadium](venues/mossdeep/README.md) too. When the Eclipse travel, draw the host's venue. Verify neutral games, relocations and the Indigo Bowl separately.

For either team at [Devon Corp Field at Rustboro Municipal Stadium](venues/rustboro/README.md), use the quarry sightlines in [The Gantry](venues/rustboro/Rustboro-Stone-The-Gantry.pdf). Follow the guide for the final field paint, gantry boards and stone ceremonies. Check the season record before showing the victory rail. The shared stands, lunch counter and public rail reflect the town described in `cities.rustboro` in [world.json](world.json).

Run the brief for either team's games. It returns club artwork even when the stadium is unknown. For a venue in [world.json](world.json), choose the view that matches the camera. This is the northward view for Fortree at Mossdeep in Season 2, Week 12.

```sh
node scripts/venue-brief.mjs 2-12-mossdeep north content/editions/season-2/week-11.json
```

Use the article's `previewFor` or `game` ID. The command searches completed and upcoming games in the latest edition unless given another edition file. Before a snapshot exists, use the confirmed site's view list from [world.json](world.json) directly. If no venue is registered, follow the available evidence for the host.

Append the returned `prompt` to the scene. Inspect and add its `referenced_image_paths` to the species and kit references in ImageGen. Use the venue images for architecture and paint only. Repaint the scene in PSPN's style with the verified cast, lighting and game state. Check the finished crop against the selected angle and field plan, including the end zone and any visible boards.

## Give the painter a scene

Ask for a fresh, wide watercolor, ink or gouache sports illustration. Name the Pokémon directly. Specify what it is doing, its kit and a single recognizable detail of the setting. Draw the football within reach of the species’ actual anatomy. A ball can sit on the turf beside a player waiting for a carry. Leave enough room for the ears, wings, tail and ball in the published frame.

Start with a single featured player when the story turns on an individual. Additional players need their own verified cast entries, including opponents and figures at the edge of the field. Give readers a view from the stands as well as the field. Paint the home crowd, the traveling section or a coach at work where they have a part in the story. Bring individual supporters into the foreground when their reaction is the subject. Reserve human likenesses for coaches and spectators. Use the approved paintings to guide the style and commission a new composition for every assignment.

For example, the Week 7 Blackthorn column called for Furret in navy No. 21, waiting beside an empty bench in Lavender, with a football beside his curled tail. For The Poke’s Tribune, open with a monochrome environmental portrait. Jolt Train Ln wore Saffron No. 81 beside a rain-streaked train window.

## Retry and proof

Retry a failed commission. If the likeness drifts, supply a clearer reference and simplify the action or camera angle. Another verified player can carry the scene when the article gives that player a meaningful role. Keep a requested portrait attached to its named subject. For an otherwise good image with invented players, edit the affected area and check the revised frame.

Inspect the finished painting at full size. Check species, form, anatomy, jersey, colors, venue and every identifiable figure against the cast. Check the crop, caption and article placement in the site and PDF. Keep a record of the approved file, player and article so an image move carries its caption and alt text with it. Check the archive for artwork already used before publishing.

For team scenes, verify every visible uniformed athlete in the entire frame, including the edges, against the game roster. When a secondary figure cannot be identified, commission an isolated action or portrait with a camera angle that excludes other players. For Mossdeep, the featured pass rushers here are Shawn Mareman (Kantonian Rapidash, No. 21) and Pollen Simmons (Hisuian Lilligant, No. 48).
