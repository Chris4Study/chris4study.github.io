const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.goto(require('url').pathToFileURL(require('path').resolve('tools/resume.html')).href);
  await page.pdf({ path: 'public/resume.pdf', printBackground: true, preferCSSPageSize: true });
  await browser.close();
})();
