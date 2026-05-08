const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('https://dev-frontend.nysc.sovalabsltd.com/login', { waitUntil: 'load' });
  console.log(`TITLE: ${await page.title()}`);
  console.log('---------- HTML ----------');
  console.log(await page.content());
  await browser.close();
})();
