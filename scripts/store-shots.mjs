import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const URL = 'http://localhost:4173/';
const OUT = 'C:\\Users\\Administrator\\Doubao\\chats\\2026-11-29\\new-chat\\appstore\\screenshots';

const devices = [
  { name: 'iphone-6.9', width: 440, height: 956, dsf: 3, out: '1290x2796' },
  { name: 'iphone-6.5', width: 428, height: 926, dsf: 3, out: '1284x2778' },
  { name: 'ipad-13', width: 1032, height: 1376, dsf: 2, out: '2064x2752' },
];

const shots = [
  { id: '01-overview', nav: 0, prep: null },
  { id: '02-evidence', nav: 2, prep: null },
  { id: '03-compare', nav: 3, prep: null },
  { id: '04-archive', nav: 6, prep: 'scroll-archive' },
  { id: '05-documents', nav: 5, prep: 'scroll-docs' },
  { id: '06-portfolio', nav: 1, prep: null },
];

const which = process.argv[2] || 'iphone-6.9';
const device = devices.find(d => d.name === which);
if (!device) throw new Error('unknown device ' + which);
fs.mkdirSync(`${OUT}`, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: 'new',
  args: ['--hide-scrollbars', '--force-device-scale-factor=' + device.dsf],
  defaultViewport: { width: device.width, height: device.height, deviceScaleFactor: device.dsf, isMobile: which !== 'ipad-13', hasTouch: which !== 'ipad-13' },
});

const page = await browser.newPage();
await page.goto(URL, { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 1200));

for (const shot of shots) {
  await page.evaluate(navIndex => {
    const buttons = document.querySelectorAll('.main-nav button');
    if (buttons[navIndex]) buttons[navIndex].click();
  }, shot.nav);
  await new Promise(r => setTimeout(r, 700));
  if (shot.prep === 'scroll-archive') {
    await page.evaluate(() => window.scrollTo(0, 430));
    await new Promise(r => setTimeout(r, 400));
  }
  if (shot.prep === 'scroll-docs') {
    await page.evaluate(() => window.scrollTo(0, 1080));
    await new Promise(r => setTimeout(r, 400));
  }
  await page.screenshot({ path: `${OUT}\\${device.name}-${shot.id}.png` });
  console.log(`${device.name}-${shot.id}`, await page.evaluate(() => document.documentElement.scrollWidth + 'x' + window.innerHeight));
}
await browser.close();
