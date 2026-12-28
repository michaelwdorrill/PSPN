import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { commission, venueBrief } from './venue-brief.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const home = { home: 'mossdeep', away: 'fortree' };
const images = brief => brief.referenced_image_paths.map(file => path.basename(file));
function fromEdition(gid, view, week) {
  return commission(gid, view, path.join(root, `content/editions/season-2/week-${week}.json`));
}

test('the host determines the stadium for both previews and recaps', () => {
  const preview = fromEdition('2-12-mossdeep', 'north', 11);
  assert.equal(preview.venue, 'Mossdeep Bay Stadium');
  assert.deepEqual(images(preview), ['north.jpg', 'field.png', 'mossdeep.png']);
  assert.deepEqual(images(fromEdition('2-11-mossdeep', 'south', 11)), ['south.jpg', 'field.png', 'mossdeep.png']);
  assert.deepEqual(images(fromEdition('2-01-pewter', 'north', 1)), []);
  assert.throws(() => fromEdition('unlisted', 'north', 11), /missing from this edition/);
});

test('Mossdeep takes its mark on the road and to the Indigo Bowl without its stadium', () => {
  const away = fromEdition('2-01-fortree', 'north', 1);
  const bowl = commission('1-indigo-lg-saffron', 'north', path.join(root, 'content/editions/season-1/week-22.json'));
  for (const brief of [away, bowl]) {
    assert.equal(brief.venue, null);
    assert.deepEqual(images(brief), ['mossdeep.png']);
    assert.match(brief.prompt, /upper right.*one white lens flare/);
    assert.doesNotMatch(brief.prompt, /Mossdeep Bay Stadium/);
    assert.ok(fs.statSync(brief.referenced_image_paths[0]).size > 0);
  }
});

test('special sites do not inherit a nominal home field', () => {
  assert.equal(venueBrief({ ...home, neutral: true }, 'north'), null);
  assert.equal(venueBrief({ ...home, gid: '1-indigo-lg-mossdeep' }, 'north'), null);
  assert.equal(venueBrief({ ...home, venue: 'Other venue' }, 'north'), null);
});

test('Rustboro and its visitors share the same field under both local names', () => {
  const game = { home: 'rustboro', away: 'ecruteak' };
  const name = 'Devon Corp Field at Rustboro Municipal Stadium';
  const recap = fromEdition('2-11-rustboro', 'north', 11);
  assert.equal(recap.venue, name);
  assert.deepEqual(images(recap), ['north.jpg', 'water-end.png', 'field.png']);
  for (const venue of [name, 'The Dev', 'The Quarry']) {
    assert.deepEqual(venueBrief({ ...game, venue }, 'north'), recap);
  }
  assert.equal(fromEdition('2-12-mauville', 'north', 11).venue, null);
  assert.equal(venueBrief({ ...game, venue: 'The Dev', neutral: true }, 'north'), null);
  assert.equal(venueBrief({ ...game, venue: 'Other venue' }, 'north'), null);
});

test('Rustboro references resolve, with field paint only in views that show the turf', () => {
  const canon = path.join(root, 'content/canon');
  const { venues } = JSON.parse(fs.readFileSync(path.join(canon, 'world.json'), 'utf8'));
  const { guide, references, referenceDocument } = venues.rustboro;
  for (const file of [guide, referenceDocument]) assert.ok(fs.statSync(path.join(canon, file)).size > 0);
  const { views, paint } = JSON.parse(fs.readFileSync(path.join(canon, references), 'utf8'));
  for (const view of Object.keys(views)) {
    const brief = venueBrief({ home: 'rustboro' }, view);
    assert.ok(images(brief).length);
    assert.equal(brief.prompt.includes(paint), images(brief).includes('field.png'));
    for (const file of brief.referenced_image_paths) assert.ok(fs.statSync(file).size > 0);
  }
});

test('each view has usable images, and off-field views omit turf instructions', () => {
  const folder = path.join(root, 'content/canon/venues/mossdeep');
  const { views, paint } = JSON.parse(fs.readFileSync(path.join(folder, 'views.json'), 'utf8'));
  for (const view of Object.keys(views)) {
    const brief = venueBrief(home, view);
    assert.ok(images(brief).includes(view === 'field' ? 'field.png' : `${view}.jpg`));
    assert.equal(brief.prompt.includes(paint), images(brief).includes('field.png'));
    for (const file of brief.referenced_image_paths) assert.ok(fs.statSync(file).size > 0);
  }
  assert.deepEqual(images(venueBrief(home, 'press')), ['press.jpg']);
  assert.throws(() => venueBrief(home, 'unknown'), /Choose a view/);
});
