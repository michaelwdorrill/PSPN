# PSPN

Pokémon Sports Programming Network covers the Indigo Football League and the road to the Indigo Bowl.

Live site: https://pspn.site/

## Build and preview

Node 22 or newer; no packages to install.

```sh
node scripts/build.mjs
python -m http.server 8080 --directory public
```

Pushes to main build, validate and deploy the public directory to GitHub Pages. The site also works under a repository path such as /PSPN/. Every article has a permanent HTML address.

## In-season editorial assignments

Run a standalone **Playoff Picture** as postseason places come into reach. Recheck the full remaining schedule, division winners, wild-card order and head-to-head results each week. Include ties and applicable out-of-town combinations, and distinguish a berth from a division, top seed or bye. Retire a scenario once the result settles it.

Give each race a branching flowchart. Start with the club’s own result and walk through any other games it needs in order. End with paired current and projected wild-card matchups for each conference and the writer’s remaining picks for every club. Use the author’s existing panel picks, count each fixture once and apply the league tiebreakers to the final standings.

Team-specific stadium illustrations are on hold pending the publisher’s release. Use original player, coach and supporter scenes with anonymous field or sideline backgrounds across the site, magazine and art proofs.

## The lasting newsroom record

- content/canon/world.json: league names, coaches, the six writers, public biographies, private writing directions and favorite/rival preferences, and pickProfile upset tendencies.
- content/canon/characters.json: stable player IDs, randomly assigned Pokémon natures, voices and universities. Assign once; preserve through trades, nicknames and evolution.
- content/canon/universities.json: 136 programs in ten regional conferences, frozen against 2026 football membership. Real-school mappings are authoring reference only.
- content/canon/editorial-history.json: published power rankings, themes and draft rotation.
- [Mossdeep Bay Stadium](content/canon/venues/mossdeep/README.md) is the Eclipse home field. Its approved angles and field plan guide game illustrations for both teams.
- The Rustboro Stone play at [Devon Corp Field at Rustboro Municipal Stadium](content/canon/venues/rustboro/README.md). The city entry in [world.json](content/canon/world.json) covers Rustboro’s blue-collar character. The venue guide pairs [The Gantry](content/canon/venues/rustboro/Rustboro-Stone-The-Gantry.pdf) with the final field, scoreboards and game-day traditions.
- The [Mossdeep master](content/canon/team-references/mossdeep.png) travels with the team. Keep the [site badge](web/assets/logos/mossdeep.svg) at its shared URL when importing weekly data. Use the [team mark instructions](content/canon/player-art.md#match-the-team-mark) for art.
- For large broadcast graphics use the [centered octagon](web/assets/logos/mossdeep-centered.png) or its [layered source](web/assets/logos/mossdeep-centered.svg). Center the circular rim independently of the flare. The yellow frame sits above it. The 1,200-pixel badge has 128 pixels of clearance on all four axes.
- content/articles/: authored prose and structured rankings, previews and draft boards.
- content/predictions/: the five writers’ score picks, retained unchanged after publication.
- content/editions/: complete frozen reader-facing editions, including genuine game logs, box scores, standings and article content.
- content/latest.json: which edition opens on the homepage.
- web/: site code and immutable, locally hosted artwork, game emblems and Pokémon icons.

These content files are the publication’s durable source records. They are kept in the repository, outside the deployed reader-facing directory. GitHub Pages is static hosting; there is no server process, API key or database to maintain. The repository is public, so authoring canon is visible to anyone browsing the code even though editorial mechanics are absent from the site itself.

## Publishing another week

1. Pull this repository before writing so its canon and archives are current. In the private league workspace, reconcile the new export and capture the actual recorded game logs. No background import or automatic league actions are implied.
2. Run the private workspace’s node scripts/prepare-indigo-week.mjs to retain existing personalities/universities and prepare the evidence-based commission. Write the five priority recaps, power ranking, three season columns, full slate preview and draft feature using the same writer profiles. Two opinion columns must center on human-run teams each week. The third must focus exclusively on an AI-run team.
   Give each upcoming matchup between two human-run teams its own long-form preview and lead illustration. Set its `previewFor` field to the upcoming game ID and list the visiting team first in `teams`. This features the story on the homepage, Picks tab and full-slate preview. For every game, include `awayKey` and `homeKey` in the matchup and a distinct `reason` from each writer alongside the original scores.
   Give every ranked club a full paragraph in Rowan Vale’s voice. Explain why it moved or held its place, use specific game or roster evidence, and identify what would change the assessment. Give the bottom of the board the same attention as the contenders.
   Before commissioning the illustrations, use the art brief and cast rules in the [newsroom canon](content/canon/world.json). At proof, compare each full-size image with its cast list and record the approved plates. Use the [player illustration guide](content/canon/player-art.md) for species references, example commissions, retries and visual checks. For returning storylines, read the rivalry and Sunyshore/Watzon entries in the newsroom canon and their cited articles before drafting.
   For scenes at a stadium, check the [venue instructions](content/canon/player-art.md#match-the-venue) and run `node scripts/venue-brief.mjs <game-id> <view> [edition.json]`. Include the matching venue prompt and images in the commission, then proof the setting against those references.
3. The draft circuit is QB, HB/FB, WR/SLOT, TE, OL, DL, LB, DB and K; then Top 32, then team needs. After the Indigo Bowl, publish Top 32 and team needs before resuming. Advance the saved history once per edition, never on a rebuild.
4. Build the public edition, validate its facts and copy the new frozen snapshot and prose into content/. Update content/latest.json. Retain every older snapshot, article ID, prediction and image. Corrections should be explicit commits; a new week must not rewrite an old report.
5. Run node scripts/build.mjs, inspect desktop/mobile pages and commit the intended content and code. GitHub Actions publishes only public/.

Current content originated in the owner’s league workspace with a documented evidence audit. Raw franchise saves, hidden ratings, strategy, research runs and credentials are excluded from this repository and deployment. Interview dialogue, writer opinions and universities are original league worldbuilding; game facts come from recorded results.

## Asset provenance

Team emblem geometry and pixel Pokémon icons use the league game’s public assets at all22pokemon.com. The five current feature images were created for this league. Historical images have content-based filenames and must not be replaced with a new week’s image. ESPN game-center layouts and user-supplied ranking examples informed the structure; their code, branding and article prose are not copied.
## Issue PDFs

Place the approved issue in `web/issues/PSPN-S{season}-W{week}.pdf`. The build discovers it and adds a same-origin download with its file size to the edition banner and archive. An edition without a PDF keeps its existing banner. Only the reader edition belongs here. Keep proof galleries and league exports outside the publication.
