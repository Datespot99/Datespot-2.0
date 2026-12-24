// Exercise the production bundle on the runner. No external requests or real sign-ups.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function smoke() {
  const { preview } = await import('vite');
  const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 4173, strictPort: true } });
  const url = 'http://127.0.0.1:4173';
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', err => { errors.push(err.message); console.error(err.message); });
    let stock = {monthly: 14, six: 49, year: 100};
    await page.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.origin === url) return route.continue();
      if (u.searchParams.get('action') === 'slots') {
        const fn = u.searchParams.get('callback');
        return route.fulfill({ contentType: 'text/javascript', body: fn + '(' + JSON.stringify({plans: stock}) + ');' });
      }
      return route.abort();
    });
    const button = name => page.getByRole('button', {name, exact: true});
    for (const [width,height] of [[320,568],[375,667],[390,844],[412,915]]) {
      await page.setViewportSize({width,height});
      await page.goto(url);
      await page.locator('.ds-frame[data-position=current] img').waitFor();
      const layout = await page.evaluate(async () => {
        const img = document.querySelector('.ds-frame[data-position=current] img');
        await img.decode();
        const dims = el => el.getBoundingClientRect();
        return {
          width: document.documentElement.scrollWidth,
          ctaBottom: Math.round(dims(document.querySelector('.ds-join')).bottom),
          reviews: Math.round(dims(document.querySelector('#reviews')).height),
          fit: getComputedStyle(img).objectFit,
          aspectError: Math.abs(dims(img).width / dims(img).height - img.naturalWidth / img.naturalHeight),
        };
      });
      console.log(width, height, layout);
      assert.ok(layout.width <= width && layout.ctaBottom <= height);
      assert.ok(layout.reviews < 180 && layout.aspectError < 0.01);
      assert.equal(layout.fit,'contain');
      assert.equal(await page.locator('nav[aria-label=Main],.ds-gallery [aria-label^=Enlarge]').count(),0);
    }
    await button('Show preview 2').click();
    await page.locator('.ds-dots button:nth-child(2)[aria-current=true]').waitFor();
    await button('How it works').click();
    await page.locator('dialog[open]').waitFor();
    await button('Close').click();
    await button('View all 6').click();
    await page.locator('dialog[open]').waitFor();
    assert.equal(await page.locator('dialog blockquote').count(),6);
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state:'detached'});
    await page.locator('#reviews [aria-roledescription=carousel]').press('ArrowRight');
    await page.locator('#reviews [aria-hidden=false]').getByText('Rahul M.').waitFor();
    await button('Join Now').click();
    const radios = page.getByRole('radio');
    await radios.first().waitFor();
    for (const [i,n] of [12,25,50].entries()) assert.ok((await radios.nth(i).innerText()).includes(n+' slots left'));
    await radios.first().click();
    await button('Continue · ₹399').waitFor();
    await button('Close plans').click();
    stock = {monthly: 0, six: 24, year: 49};
    await page.reload();
    await page.getByText('73', {exact:true}).waitFor();
    await button('Join Now').click();
    await radios.first().waitFor();
    assert.ok(await radios.first().isDisabled());
    assert.match(await radios.nth(1).innerText(),/24 slots left/);
    await page.setViewportSize({width:1440,height:960});
    await page.reload();
    await button('Join Datespot Now').click();
    await page.getByText('24 / 50 left',{exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS: responsive gallery, reviews, guide, plans, sold-out state and desktop stock');
  } finally {
    await browser?.close();
    await server.close();
  }
}
smoke().catch(err => { console.error(err); process.exitCode=1; });
