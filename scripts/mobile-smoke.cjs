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
    const checkFaq = async () => {
      const menu = page.locator('.ds-faq-menu');
      const summary = menu.locator('summary');
      const question = menu.getByRole('button', {name:'Is Datespot genuine?', exact:true});
      assert.equal(await menu.getAttribute('open'), null);
      assert.ok(!(await menu.locator('.ds-faq-items').isVisible()));
      await summary.click();
      await question.waitFor();
      assert.equal(await menu.getByRole('button').count(), 6);
      await question.click();
      assert.equal(await question.getAttribute('aria-expanded'), 'true');
      const answerId = await question.getAttribute('aria-controls');
      assert.ok(await menu.locator('#' + answerId).isVisible());
      await summary.click();
      assert.ok(!(await menu.locator('.ds-faq-items').isVisible()));
      assert.ok(await page.getByRole('link', {name:'Contact Datespot admin on Telegram'}).isVisible());
    };
    const previewPath = async img => decodeURIComponent((await img.getAttribute('src')).split('?')[0]);
    const color = el => el.evaluate(node => getComputedStyle(node).backgroundColor);
    const checkMembership = async (mobile = true) => {
      const included = page.locator('[aria-labelledby="included"]');
      const count = mobile ? 5 : 6;
      assert.equal(await included.locator('li').count(), count);
      assert.equal(await included.locator('p').count(), 0);
      assert.equal(await page.locator('[aria-labelledby="excluded"]').count(), 0);
      const icons = included.locator('li img.ds-feature-icon');
      assert.equal(await icons.count(), count);
      await icons.evaluateAll(images => Promise.all(images.map(image => image.decode())));
      assert.ok(await included.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      if (mobile) {
        assert.match(await included.innerText(), /Safe & Private Telegram group/);
        assert.equal(await page.locator('#reviews button').count(), 1);
        assert.equal(await page.locator('#reviews [aria-hidden="false"]').count(), 1);
      }
    };
    for (const [width,height] of [[320,568],[360,604],[375,667],[393,662],[390,844],[412,915]]) {
      await page.setViewportSize({width,height});
      await page.goto(url);
      // The site now requires signup before the member experience is visible.
      // Use test-only details in this local browser; no real signup is submitted.
      if (width === 320) {
        await page.getByLabel('Your name').fill('Test Member');
        await page.getByLabel('Mobile number').fill('9876543210');
        assert.ok(await page.getByText('By continuing, you confirm you are 18+', {exact:false}).isVisible());
        await button('Continue').click();
      }
      await page.locator('.ds-frame[data-position=current] img').waitFor();
      assert.equal(await previewPath(page.locator('.ds-frame[data-position=current] img')), '/group-previews/group-3.webp');
      assert.equal(await previewPath(page.locator('.ds-frame[data-position=previous] img')), '/group-previews/group-2.webp');
      assert.equal(await page.locator('.ds-brand a[href="#faq"]').count(), 0);
      const layout = await page.evaluate(async () => {
        const img = document.querySelector('.ds-frame[data-position=current] img');
        const sky = document.querySelector('.ds-skyline');
        await Promise.all([...document.querySelectorAll(".ds-gallery img")].map(image => image.decode()).concat([sky.decode(), document.fonts.ready]));
        const dims = el => el.getBoundingClientRect();
        const subtitle = dims(document.querySelector('.ds-subtitle'));
        return {
          skyOpacity: Number(getComputedStyle(sky).opacity),
          skyBehindGallery: dims(sky).bottom > dims(img).top && subtitle.bottom < dims(img).top,
          flightRight: Math.round(dims(document.querySelector('.ds-flight')).right),
          titleClearance: Math.round(subtitle.top - dims(document.querySelector('.ds-swoosh')).bottom),
          photoHeight: Math.round(dims(img).height),
          photoWidth: dims(img).width,
          // Inspect the real transformed cards at the loop seam, not just the track gap.
          cardGaps: (() => {
            const stage = dims(document.querySelector('.ds-gallery-window'));
            const cards = [...document.querySelectorAll('.ds-frame')].map(dims)
              .filter(r => r.right > stage.left && r.left < stage.right)
              .sort((a,b) => a.left-b.left);
            return cards.slice(1).map((r,i) => r.left-cards[i].right);
          })(),
          fullScreenshot: (() => {
            const photo = dims(img), stage = dims(document.querySelector('.ds-gallery-window'));
            return photo.left >= stage.left - 1 && photo.right <= stage.right + 1 &&
              photo.top >= stage.top - 1 && photo.bottom <= stage.bottom + 1;
          })(),
          width: document.documentElement.scrollWidth,
          ctaBottom: Math.round(dims(document.querySelector('.ds-join')).bottom),
          faqGap: Math.round(dims(document.querySelector('.ds-faq-menu')).top - dims(document.querySelector('.ds-benefits')).bottom),
          footerHeight: Math.round(dims(document.querySelector('footer')).height),
          reviews: Math.round(dims(document.querySelector('#reviews')).height),
          fit: getComputedStyle(img).objectFit,
          aspectError: Math.abs(dims(img).width / dims(img).height - img.naturalWidth / img.naturalHeight),
        };
      });
      console.log(width, height, layout);
      assert.ok(layout.width <= width);
      // Use a compact, responsive image size while preserving the entire phone screenshot.
      assert.ok(layout.ctaBottom <= height - 6, "Join Now must fit above the bottom of the viewport");
      const expectedWidth = Math.max(132, Math.min(width * .43, height * .24, 205));
      assert.ok(Math.abs(layout.photoWidth - expectedWidth) < 2);
      assert.ok(layout.cardGaps.length >= 2 && layout.cardGaps.every(gap => gap >= 7));
      assert.equal(layout.skyOpacity, 0.32);
      assert.ok(layout.skyBehindGallery && layout.flightRight <= width && layout.titleClearance >= 0);
      assert.ok(layout.photoHeight >= 220 && layout.fullScreenshot);
      assert.ok(layout.reviews < 180 && layout.aspectError < 0.01);
      assert.equal(layout.fit,'contain');
      assert.ok(layout.faqGap <= 16 && layout.footerHeight <= 130, "Keep FAQ and footer compact");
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
        await button('View all 6').click();
        const reviewsSheet = page.locator('dialog[open]');
        await reviewsSheet.waitFor();
        assert.equal(await color(reviewsSheet), 'rgb(19, 30, 50)');
        await button('Close').click();
        await reviewsSheet.waitFor({state:'detached'});
      }
      await checkMembership();
      if (width === 390) await checkFaq();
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
        console.log('PASS: mobile theme switch, saved preference, reviews, plan and payment colors');
      }
    }
    // All slides, including the wrap seam, retain visible separation after navigation.
    for (const i of [6, 1, 2, 3, 4, 5, 6, 1]) {
      await button('Show preview ' + i).click();
      await page.locator('.ds-dots button:nth-child(' + i + ')[aria-current=true]').waitFor();
      await page.waitForTimeout(100);
      const gaps = await page.locator('.ds-gallery-window').evaluate(el => {
        const stage = el.getBoundingClientRect();
        const cards = [...el.querySelectorAll('.ds-frame')].map(x => x.getBoundingClientRect())
          .filter(r => r.right > stage.left && r.left < stage.right).sort((a,b) => a.left-b.left);
        return cards.slice(1).map((r,j) => r.left - cards[j].right);
      });
      assert.ok(gaps.length >= 2 && gaps.every(g => g >= 7), 'Gallery gaps at slide ' + i + ': ' + gaps);
    }
    await button('Show preview 2').click();
    await page.locator('.ds-dots button:nth-child(2)[aria-current=true]').waitFor();
    assert.equal(await previewPath(page.locator('.ds-frame[data-position=current] img')), '/group-previews/group-4.webp');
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
    await button('Join Now').click();
    await radios.first().waitFor();
    await page.locator('.ds-option').first().getByText('Sold out this month').waitFor();
    assert.ok(await radios.first().isDisabled());
    assert.match(await options.nth(1).innerText(),/24 slots left/);
    await page.setViewportSize({width:1440,height:960});
    await page.reload();
    await button('Join Datespot Now').waitFor();
    assert.equal(await previewPath(button('Enlarge group screenshot 1').locator('img')), '/group-previews/group-3.webp');
    console.log('PASS: member list first on mobile and desktop');
    await checkMembership(false);
    await checkFaq();
    await checkContact();
    const desktop = await page.locator('img[alt="Reviewer profile"]').evaluateAll(imgs => imgs.map(img => img.getAttribute('src')));
    assert.deepEqual(photos,[3,0,1,2,4,5].map(i => desktop[i]));
    await button('Join Datespot Now').click();
    await page.getByText(refund,{exact:true}).waitFor();
    await page.getByText('24 / 50 left',{exact:true}).waitFor();
    // Reload with motion enabled: the member reviews move automatically every second.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({width:390,height:844});
    await page.mouse.move(1, 1);
    await page.reload();
    const reviews = page.locator('#reviews');
    await reviews.waitFor();
    await reviews.scrollIntoViewIfNeeded();
    await reviews.locator('[aria-hidden=false]').getByText('Rahul M.', {exact:true}).waitFor({timeout: 6000});
    await reviews.locator('[aria-hidden=false]').getByText('Vikram Shetty.', {exact:true}).waitFor({timeout: 6000});
    assert.equal(await reviews.getByRole('button').count(), 1);
    console.log('PASS: automatic member review rotation without pagination dots');
    assert.deepEqual(errors,[]);
    console.log('PASS: gallery, reviewer photos, benefits, refund, plans, QR and UPI tabs, sold-out state and desktop stock');
  } finally {
    await browser?.close();
    await server.close();
  }
}
smoke().catch(err => { console.error(err); process.exitCode=1; });

