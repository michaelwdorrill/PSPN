# Devon Corp Field at Rustboro Municipal Stadium

Home of the **Rustboro Stone**. Use the full name on first reference. Around town it’s **The Dev** or **The Quarry**. [*The Gantry*](Rustboro-Stone-The-Gantry.pdf) is the 20-page design book. The gantry itself is the old crane over the Water End.

![The Water End with the silver diamond hanging above the posts, the amber boards on the catwalk and the flooded quarry beyond](water-end.png)

## Writing Rustboro

“Meet at the truck” gets you to the Mill Gate. From there, follow the old rails set into the paving between the brick sheds. In Union Hall a retired lifting hook stands on a plinth. The crew serving lunch changes, and the trade banners above the counter tell you whose turn it is.

Rustboro is a deeply blue-collar quarry and mill town. Money is tight, skilled work carries standing, and people expect a municipal ground to belong to the people who use it. A ticket gets you to the timber counter on the 50, even if you bought the cheapest seat in the place. You can set down a hot pie and see the same play the coach is watching. There are no private boxes, suites or club tiers.

For a story about the Stone, start with the people who know the place. What can the last person off shift still see from the Slipway? Who gets to swing a hammer this week? Give people distinct voices. Let the game film establish how the team plays. See [Rustboro’s city and venue entries](../../world.json) for the enduring details.

## A stone from kickoff to the final whistle

- **Entrance.** Six fans carry a rough stone from the west stand down the stair, through the break in the home bench and out to the 50. They take up hammers. The blows come closer together, chips fly and the crowd picks up the rhythm. Inside the mill, the players start out of the dressing room while the blows are still falling. They break onto the field on the final strike.
- **Every Rustboro score.** Follow the work lights to the [silver diamond](diamond.jpg) over the north uprights. It strobes even when the camera is elsewhere. From the Wharf the flash reflects in the pool.
- **Home win.** The Rustboro MVP picks up the smaller engraved stone left at midfield and carries it through the Water End to the [Wharf](wharf.jpg). The crowd watches the MVP fit it into the [next opening](victory.jpg). The same piece connects the two ceremonies.

The [victory rail](slots.png) has **20 numbered slots** running west to east, left to right from the field. Before kickoff, count Rustboro’s completed wins this season, including road wins. An 0–0 team starts with an empty rail. At 7–3, seven slots are full and a win here fills 08. Count the game once, at placement. Losses, ties and byes add nothing. Stop at 20. The nine stones in the example illustrate the layout. Verify the record for the game being covered.

## Field and scoreboard

![Approved field layout with the south mill at left and the north Water End at right](field.png)

North is **right** on the [field sheet](field.png) and up on the [site plan](map.jpg). Silver RUSTBORO faces the mill to the south. STONE sits under the crane to the north. Both end zones are dark brown. The silver diamond stands alone at midfield. The silver truss runs down the west sideline, the teal waves down the east sideline.

Two [amber bulb boards](boards.png) share the catwalk above the crane. The left cabinet carries RUSTBORO, its score, QTR and TIME. The right carries AWAY, its score, DOWN and TO GO. Each label appears once and stays in place through kickoffs. Use live game values or dashes for missing information.

## Reference book and camera angles

The [original book](Rustboro-Stone-The-Gantry.pdf) preserves the proposal. Use the final [Water End](water-end.png), [field](field.png), [boards](boards.png) and [slot layout](slots.png) for details that changed. In particular, omit the ripples at the 50 on page 10. The six fans and the MVP take the roles given to the cutter and captain on page 17.

| Pages | View | What to carry into the scene |
| --- | --- | --- |
| 1–2 | [Aerial](aerial.jpg) · [Map](map.jpg) | The field occupies the south shelf of a flooded quarry. The mill closes the south end. |
| 3–5 | [Slipway](slipway.jpg) · [Haul Road](haul-road.jpg) · [Mill Gate](mill-gate.jpg) | The Slipway sign spans the west footbridge. A bronze statue of Devon stands at its stadium landing. The east truck grade has a lift. The south gates open between brick sheds beside the truck. Keep the field name above the stadium name, clear of the mill windows. |
| 6–9 | [North](north.jpg) · [Corner](corner.jpg) · [South](south.jpg) · [Sideline](sideline.jpg) | Four low rows leave turquoise water visible under the gantry. Trees and shrubs grow on receding quarry shelves. The reverse view faces the mill. Each side stand rises in one sweep under open trusses. Wheelchair bays and companion seats share the cross aisles. A few visiting fans sit together high in the southeast corner. |
| 10 | [Field](field.png) | Rotate the approved plan with the camera. White lamps light the turf. Caged amber work lamps light the crowd. |
| 11–13 | [Union Hall](union-hall.jpg) · [Wharf](wharf.jpg) · [Rail](rail.jpg) | Trade banners and long tables in the mill, the waterside granite counter, and the public timber rail at midfield. The victory slots are on the water side. |
| 14–15 | [Locker room](locker-room.jpg) · [Entrance](entrance.jpg) | Timber benches and the dressing room’s rough block with a polished top. One unmarked home tunnel leads up through the rock. Leave “The Cut” off the walls. |
| 16–17 | [Diamond](diamond.jpg) · [Boards](boards.png) · [Victory](victory.jpg) | The suspended diamond, simple catwalk cabinets and numbered rail identify three different parts of the Water End. |
| 18–19 | [Press](press.jpg) · [Rim](rim.jpg) | Riveted lectern in the south mill. At night a few lamps and one or two fans pick out the ledges across the water. The trestle stays lit for the walk home. |

## Commission a scene

Use this setting for either team playing here. Check the actual site for road games, neutral games and relocations. From the PSPN repository root, this example selects the Water End for the Season 2, Week 11 game at Rustboro.

```sh
node scripts/venue-brief.mjs 2-11-rustboro north content/editions/season-2/week-11.json
```

Choose a camera from [views.json](views.json) and follow the [player art guide](../../player-art.md). The book and model establish the building, paint and sightlines. Use the verified game, cast, uniforms and light for the new painting. Leave the sample players, numbers, records, scores and clocks behind. Run `node --test scripts/venue-brief.test.mjs` after changing the view list.
