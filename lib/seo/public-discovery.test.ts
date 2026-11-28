import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  publicDiscoveryPage,
  publicDiscoveryPageCount,
  publicInspirationDetailPath,
  publicInspirationIndexPath,
  publicOfferIndexPath,
  publicProfilePath,
} from './public-discovery';

describe('public discovery index', () => {
  it('paginates without requiring a location', () => {
    assert.equal(publicDiscoveryPage(undefined), 1);
    assert.equal(publicDiscoveryPage('2'), 2);
    assert.equal(publicDiscoveryPage('0'), 1);
    assert.equal(publicDiscoveryPageCount(0), 1);
    assert.equal(publicDiscoveryPageCount(25), 2);
    assert.equal(publicOfferIndexPath(1), '/aanbod');
    assert.equal(publicOfferIndexPath(2), '/aanbod?page=2');
    assert.equal(publicInspirationIndexPath(3), '/inspiratie?page=3');
    assert.equal(publicInspirationDetailPath('abc'), '/inspiratie/abc');
    assert.equal(publicProfilePath('Kunst galerij'), '/user/Kunst%20galerij');
  });

  it('does not inherit the homepage canonical from the root layout', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8');
    assert.doesNotMatch(layout, /canonical:\s*currentDomain/);
    const home = readFileSync('app/page.tsx', 'utf8');
    assert.match(home, /canonical:\s*`\$\{MAIN_DOMAIN\}\/`/);
    assert.match(home, /HomepageCrawlableIntro/);
    assert.doesNotMatch(home, /getInspiratieItems/);
  });
});
