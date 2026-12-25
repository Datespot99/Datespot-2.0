// Exercise the production bundle on the runner. No external requests or real sign-ups.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function smoke() {
  const { preview } = await import('vite');
  const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 4173, strictPort: true } });
  const url = 'http://127.0.0.1:4173';
  const refund = "100% refundable if you don't get slots";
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
      // The required signup calls the existing Apps Script endpoint before
      // unlocking the site. Keep CI deterministic and never write test leads.
      if (u.searchParams.has('name') && u.searchParams.has('phone')) {
        return route.fulfill({ status: 200, contentType: 'text/plain', body: 'OK' });
      }
      return route.abort();
    });
    const button = name => page.getByRole('button', {name, exact: true});
    const checkContact = async () => {
      const contact = page.getByRole('link', {name:'Contact Datespot admin on Telegram', exact:true});
      assert.equal(await contact.getAttribute('href'),'https://t.me/subhash8055g');
      const avatar = contact.locator('img');
      assert.ok(await avatar.isVisible());
      await avatar.evaluate(img => img.decode());
      assert.equal(await avatar.getAttribute('src'),'/admin-contact.webp');
      const telegram = page.getByRole('navigation', {name:'Social media'}).getByRole('link',{name:'Telegram',exact:true});
      assert.equal(await telegram.getAttribute('href'),'https://t.me/subhash8055g');
      assert.doesNotMatch(await page.locator('body').innerText(),/one[\s-]*night[\s-]*stands?/i);
    };
    const previewPath = async img => decodeURIComponent((await img.getAttribute('src')).split('?')[0]);
    const color = el => el.evaluate(node => getComputedStyle(node).backgroundColor);
    const messages = page.locator('[aria-labelledby="excluded"]');
    const currentMessage = messages.locator('li[aria-hidden=false] h3');
    const checkMembership = async () => {
      const included = page.locator('[aria-labelledby="included"]');
      assert.equal(await included.locator('li').count(), 6);
      assert.equal(await included.locator('p').count(), 0);
      assert.equal(await messages.locator('li').count(), 4);
      assert.equal(await currentMessage.count(), 1);
      const icons = included.locator('li img.ds-feature-icon');
      assert.equal(await icons.count(), 6);
      await icons.evaluateAll(images => Promise.all(images.map(image => image.decode())));
      assert.ok(await included.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      assert.equal(await messages.locator('li svg').count(), 4);
      assert.equal(await messages.getByRole('button').count(), 4);
      assert.equal(await page.getByRole('button', {name: /^(Play|Pause) (messages|previews)$/}).count(), 0);
      assert.equal(await messages.locator('ul').getAttribute('aria-live'), 'polite');
      // Motion is reduced. The four slide controls and arrow keys still work.
      await messages.locator('button[aria-current]').waitFor();
      await messages.getByRole('button', {name: /^Show message 2/}).click();
      await messages.locator('li[aria-hidden=false]').getByText('Endless swiping').waitFor();
      await messages.getByRole('group').press('ArrowLeft');
      await messages.locator('li[aria-hidden=false]').getByText('Fake or AI profiles').waitFor();
      assert.ok(await messages.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    };
    for (const [width,height] of [[320,568],[360,604],[375,667],[390,844],[412,915]]) {
      await page.setViewportSize({width,height});
      await page.goto(url);
      // The site now requires signup before the member experience is visible.
      // Use test-only details in this local browser; no real signup is submitted.
      if (width === 320) {
        await page.getByLabel('Your name').fill('Test Member');
        await page.getByLabel('Mobile number').fill('9876543210');
        await page.getByRole('checkbox').check();
        await button('Continue').click();
      }
      await page.locator('.ds-frame[data-position=current] img').waitFor();
      assert.equal(await previewPath(page.locator('.ds-frame[data-position=current] img')), '/New Image 3.PNG');
      assert.equal(await previewPath(page.locator('.ds-frame[data-position=previous] img')), '/New Image 2.PNG');
      assert.equal(await page.locator('.ds-brand a[href="#faq"]').count(), 0);
      const layout = await page.evaluate(async () => {
        const img = document.querySelector('.ds-frame[data-position=current] img');
        const sky = document.querySelector('.ds-skyline');
        await Promise.all([img.decode(), sky.decode(), document.fonts.ready]);
        const dims = el => el.getBoundingClientRect();
        const subtitle = dims(document.querySelector('.ds-subtitle'));
        return {
          skyOpacity: Number(getComputedStyle(sky).opacity),
          skyBehindGallery: dims(sky).bottom > dims(img).top && subtitle.bottom < dims(img).top,
          flightRight: Math.round(dims(document.querySelector('.ds-flight')).right),
          titleClearance: Math.round(subtitle.top - dims(document.querySelector('.ds-swoosh')).bottom),
          photoHeight: Math.round(dims(img).height),
          linksBottom: Math.round(dims(document.querySelector('.ds-links')).bottom),
          width: document.documentElement.scrollWidth,
          ctaBottom: Math.round(dims(document.querySelector('.ds-join')).bottom),
          reviews: Math.round(dims(document.querySelector('#reviews')).height),
          fit: getComputedStyle(img).objectFit,
          aspectError: Math.abs(dims(img).width / dims(img).height - img.naturalWidth / img.naturalHeight),
        };
      });
      console.log(width, height, layout);
      assert.ok(layout.width <= width && layout.ctaBottom <= height);
      assert.equal(layout.skyOpacity, 0.32);
      assert.ok(layout.skyBehindGallery && layout.flightRight <= width && layout.titleClearance >= 0);
      assert.ok(layout.photoHeight >= 220 && layout.linksBottom <= height + 1);
      assert.ok(layout.reviews < 180 && layout.aspectError < 0.01);
      assert.equal(layout.fit,'contain');
      assert.equal(await page.locator('nav[aria-label=Main],.ds-gallery [aria-label^=Enlarge]').count(),0);
      assert.equal(await color(page.locator('.ds-mobile')), 'rgb(248, 248, 248)');
      await button('Switch to dark mode').waitFor();
      if (width === 390) {
        await button('Switch to dark mode').click();
        await button('Switch to light mode').waitFor();
        await page.reload();
        await button('Switch to light mode').waitFor();
        assert.equal(await color(page.locator('.ds-mobile')), 'rgb(10, 17, 32)');
        await page.locator('.ds-skyline').evaluate(img => img.decode());
        await button('How it works').click();
        const guide = page.locator('dialog[open]');
        await guide.waitFor();
        assert.equal(await color(guide), 'rgb(19, 30, 50)');
        await button('Close').click();
        await guide.waitFor({state:'detached'});
      }
      await checkMembership();
      await page.locator('#reviews [aria-hidden=false] img').evaluate(img => img.decode());
      await checkContact();
      await button('Join Now').click();
      const picker = page.getByRole('dialog',{name:'Choose your plan'});
      await picker.getByText(refund, {exact:true}).waitFor();
      if (width === 390) assert.equal(await color(picker), 'rgb(19, 30, 50)');
      await picker.getByRole('radio', {checked:true}).waitFor();
      assert.equal(await picker.getByRole('radio').count(),3);
      assert.ok(await picker.getByRole('radio').nth(1).isChecked());
      assert.doesNotMatch(await picker.innerText(),/non.refundable|savings compared/i);
      const bounds = await picker.evaluate(el => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]);
      console.log('Picker overflow in px',width,bounds);
      assert.ok(bounds[0] <= 1 && bounds[1] <= 1);
      await button('Continue · ₹999').click();
      const payment = page.getByRole('dialog',{name:'Join Datespot 6 Months plan'});
      await payment.getByText('All UPI apps are accepted').waitFor();
      if (width === 390) assert.equal(await color(payment), 'rgb(19, 30, 50)');
      await payment.locator('.ds-upi-apps img').evaluate(img => img.decode());
      assert.ok(await payment.locator('svg[width="148"]').isVisible());
      assert.ok(await payment.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await button('UPI ID').click();
      await payment.getByRole('link', {name:'Pay ₹999'}).waitFor();
      assert.ok(await payment.locator('.ds-upi-apps img').isVisible());
      await payment.getByRole('button', {name:'Close'}).click();
      await payment.waitFor({state:'detached'});
      if (width === 390) {
        await button('Switch to light mode').click();
        await button('Switch to dark mode').waitFor();
        assert.equal(await color(page.locator('.ds-mobile')), 'rgb(248, 248, 248)');
        console.log('PASS: mobile theme switch, saved preference, guide, plan and payment colors');
      }
    }
    await button('Show preview 2').click();
    await page.locator('.ds-dots button:nth-child(2)[aria-current=true]').waitFor();
    assert.equal(await previewPath(page.locator('.ds-frame[data-position=current] img')), '/New Image 4.PNG');
    await button('How it works').click();
    await page.locator('dialog[open]').waitFor();
    await button('Close').click();
    await button('View all 6').click();
    await page.locator('dialog[open]').waitFor();
    assert.equal(await page.locator('dialog blockquote').count(),6);
    assert.equal(await page.locator('dialog .ds-review img').count(),6);
    const photos = await page.locator('dialog .ds-review img').evaluateAll(images =>
      Promise.all(images.map(async img => {
        img.loading = 'eager';
        await img.decode();
        return img.getAttribute('src');
      })));
    assert.equal(new Set(photos).size,6);
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state:'detached'});
    await page.locator('#reviews [aria-roledescription=carousel]').press('ArrowRight');
    await page.locator('#reviews [aria-hidden=false]').getByText('Rahul M.').waitFor();
    await button('Join Now').click();
    const radios = page.getByRole('radio');
    const options = page.locator('.ds-option');
    await radios.first().waitFor();
    for (const [i,n] of [12,25,50].entries()) assert.ok((await options.nth(i).innerText()).includes(n+' slots left'));
    await radios.last().click();
    await button('Continue · ₹1,999').waitFor();
    await radios.first().click();
    await button('Continue · ₹399').waitFor();
    await button('Close plans').click();
    stock = {monthly: 0, six: 24, year: 49};
    await page.reload();
    await page.getByText('73', {exact:true}).waitFor();
    await button('Join Now').click();
    await radios.first().waitFor();
    assert.ok(await radios.first().isDisabled());
    assert.match(await options.nth(1).innerText(),/24 slots left/);
    await page.setViewportSize({width:1440,height:960});
    await page.reload();
    await button('Join Datespot Now').waitFor();
    assert.equal(await previewPath(button('Enlarge group screenshot 1').locator('img')), '/New Image 3.PNG');
    console.log('PASS: member list first on mobile and desktop');
    await checkMembership();
    await checkContact();
    const desktop = await page.locator('img[alt="Reviewer profile"]').evaluateAll(imgs => imgs.map(img => img.getAttribute('src')));
    assert.deepEqual(photos,[3,0,1,2,4,5].map(i => desktop[i]));
    await button('Join Datespot Now').click();
    await page.getByText(refund,{exact:true}).waitFor();
    await page.getByText('24 / 50 left',{exact:true}).waitFor();
    // Reload with motion enabled to exercise automatic rotation in the production bundle.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({width:390,height:844});
    await page.mouse.move(1, 1);
    await page.reload();
    await messages.waitFor();
    await messages.scrollIntoViewIfNeeded();
    await messages.locator('li[aria-hidden=false]').getByText('Endless swiping').waitFor({timeout: 12000});
    await messages.getByRole('button', {name: /^Show message 3/}).click();
    await messages.locator('li[aria-hidden=false]').getByText('Waiting for a match').waitFor();
    console.log('PASS: membership icons, manual navigation, reduced motion and autoplay without a switch');
    assert.deepEqual(errors,[]);
    console.log('PASS: gallery, reviewer photos, benefits, refund, plans, QR and UPI tabs, sold-out state and desktop stock');
  } finally {
    await browser?.close();
    await server.close();
  }
}
smoke().catch(err => { console.error(err); process.exitCode=1; });
