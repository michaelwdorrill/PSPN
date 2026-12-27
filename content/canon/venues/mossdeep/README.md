# Mossdeep Bay Stadium

Home of the **Mossdeep Eclipse** on Stadium Island in Mossdeep Bay. Fans call it **The Launch Pad**. Use **Mossdeep Bay Stadium** in copy, signage and captions. *Umbra-North-Gate* is the approved design. “Umbra” on the original map and field sheet is the project name.

![Looking north from behind the ECLIPSE end zone toward the gate and Space Center](north.jpg)

## Commission a new scene

Use this setting for future games played here, including illustrations about the visiting team. For road games, use the host's field. Confirm any special site before choosing a reference. Leave published issues and their art intact.

1. Start with the [verified cast and football moment](../../player-art.md). Choose a camera position from the links below. Each filename without its extension is a view name.
2. From the PSPN root, run `node scripts/venue-brief.mjs <game-id> <view> [edition.json]`. The [view list](views.json) also works directly when the game is still being prepared.
3. Add the returned prompt and images to the commission alongside the player references. Keep PSPN's painted sports style. The concept art supplies the setting only. Use the actual Pokémon athletes and kits from that week's roster. Disregard example athletes, jersey numbers, opponents, scores and clocks.
4. Compare the proof with the camera angle and field plan. Only include landmarks the camera could see. A close tackle may need just a strip of paint and the bottom of the stands.

## Inside the bowl

| Camera | What belongs in frame |
| --- | --- |
| [Looking north](north.jpg) | One gold-lined circular opening through the dark stone wall behind **MOSSDEEP**. The lower bowl rises at the corners and dips behind the goalposts. Real water and the distant rocket are visible through the gate. |
| [Home sideline](sideline.jpg) or [upper corner](corner.jpg) | The off-center view through the gate catches the bay and hills. The rocket falls outside the opening. |
| [Looking south](south.jpg) | From the gate stand, **MOSSDEEP** is near and **ECLIPSE** is far. Continuous plum seating and magenta club ribbons wrap the far end. The gate is behind the camera. |
| [Live boards](boards.jpg) | Two screens follow the roof, stands and curve of the gold ring. A narrow dark gap outlines each screen. The left carries score and game clock. The right carries action, down, distance and play clock. Use verified data or abstract team graphics. |

## Field paint

![Approved field plan, north at left, with both end zones, eclipse, yard numbers and sideline details](field.png)

Use the [field plan](field.png) for placement and the [approved Eclipse artwork](../../team-references/mossdeep.png) for the mark at midfield and anywhere else it appears in the stadium. Rotate the field plan with the camera. North is on the **left** of this sheet.

- **End zones** use gold block letters with plum shadows on nearly black plum. MOSSDEEP sits below the north gate and ECLIPSE marks the south end. A gold ring sits in each corner.
- **Midfield** has a dark plum eclipse at the 50 with a fine gold rim. Intensify the halo only at the upper right, with a single lens flare and no flames.
- **Yard lines and sidelines** use green turf, white lines and hashes, white numbers with slashed zeros, paired gold arrows, and gold docking rings along the dark sideline strips.

## Stadium Island

![From the bay, two ferry piers lead to the landing below the gold ring](piers.jpg)

The [bay map](map.jpg), [south hillside](island.jpg) and [dusk aerial](aerial.jpg) establish the geography. Keep water around the island. South Bridge runs from the station toward midfield. Continue that line through the north gate, between the piers and across the bay to the Space Center. [West Bridge](west-bridge.jpg) brings pedestrians from downtown to the sideline entrance.

From the [ferry piers](piers.jpg), [arriving fans](arrival.jpg) walk directly to the shared landing under the ring. Boats berth on the outside faces so the [view out to the pad](bay.jpg) stays clear. Along the [waterfront](waterfront.jpg), palms and plum banners line the curved glass facade. Fine gold light traces both edges of the [open canopy](roof.jpg).

## Inside the stadium

| Area | References |
| --- | --- |
| Public concourses | [Harbor Lock](harbor-lock.jpg) has flowering trees, a pool and clear windows with no floating logo. Follow the ivory ribs, plum panels and gold lighting through [Engine Hall](engine-hall.jpg), the [Field Gallery](field-gallery.jpg) and [Launch Gallery](launch-gallery.jpg). |
| Boxes | [Sideline box](sideline-box.jpg) behind the bench, [open loge](loge.jpg) at club level, [midfield suite](suite.jpg) on the 50, [Command Suite](command-suite.jpg) facing the gate. |
| Team entrance | The [home locker room](locker-room.jpg) leads straight through the illuminated collars of the [Airlock](airlock.jpg) to the [team entrance](entrance.jpg). There is no spectator bridge over the tunnel. |
| Media | The [press conference room](press.jpg) has a side entrance to the stage, tiered desks and a rear camera platform. |

These references come from the approved *Umbra-North-Gate* design book. The field sheet is plate 16. Run `node --test scripts/venue-brief.test.mjs` from the repository root after changing the view list.
