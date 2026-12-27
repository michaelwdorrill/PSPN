// Assemble the venue part of an illustration commission. No changes to the edition.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const content = fileURLToPath(new URL('../content/', import.meta.url));
const canon = path.join(content, 'canon');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const { venues } = read(path.join(canon, 'world.json'));

export function venueBrief(game, view) {
  // Older Indigo Bowl snapshots assign a home team without a neutral flag.
  if (game.neutral || game.gid?.includes('-indigo-')) return null;
  const venue = venues[game.home];
  if (!venue || (game.venue && game.venue !== venue.name)) return null;

  const manifest = path.join(canon, venue.references);
  const { direction, paint, views } = read(manifest);
  if (!Object.hasOwn(views, view)) {
    throw new Error(`Choose a view for ${venue.name} from ${Object.keys(views).join(', ')}`);
  }
  const { prompt, images } = views[view];
  const files = images.map(image => fs.realpathSync(path.join(path.dirname(manifest), image)));
  return {
    venue: venue.name,
    view,
    prompt: [
      `Set the scene at ${venue.name} on ${venue.location}.`,
      prompt, images.includes('field.png') && paint, direction
    ].filter(Boolean).join(' '),
    referenced_image_paths: files
  };
}

function latestEdition() {
  const { season, week } = read(path.join(content, 'latest.json'));
  return path.join(content, 'editions', `season-${season}`, `week-${week}.json`);
}

export function commission(gid, view, file) {
  if (!gid || !view) throw new Error('Usage: node scripts/venue-brief.mjs <game-id> <view> [edition.json]');
  const { editions } = read(file ?? latestEdition());
  const games = editions.flatMap(e => [...(e.games ?? []), ...(e.nextGames ?? [])]);
  const game = games.find(g => g.gid === gid);
  if (!game) throw new Error(`Game ${gid} is missing from this edition. Check the ID or supply an edition file.`);
  return venueBrief(game, view) ?? {
    venue: null,
    note: 'Check the actual site for this game. No home venue references selected.',
    referenced_image_paths: []
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(commission(...process.argv.slice(2)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
