import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = 'C:\\Users\\My pc\\.gemini\\antigravity\\brain\\07135d81-bbca-44ce-ab83-1ec802e3d5b1\\scratch';

async function verifyAutoFade() {
  console.log('🧪 Testing Inactivity Auto-Fadeout for Bottom GUI...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,800'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('canvas', { timeout: 10000 });

    // 1. Initial State: GUI should be fully visible
    console.log('1️⃣ Checking Initial GUI Visibility...');
    let initialClasses = await page.$eval('div.fixed.bottom-5', (el) => el.className);
    let initialOpacity = await page.$eval('div.fixed.bottom-5', (el) => window.getComputedStyle(el).opacity);
    console.log(`   Initial opacity: ${initialOpacity}, has opacity-100: ${initialClasses.includes('opacity-100')}`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'autofade_01_active.png') });

    // 2. Wait 3.5s without any mouse movement -> GUI should fade out
    console.log('2️⃣ Waiting 3.5s for inactivity timeout...');
    await new Promise((r) => setTimeout(r, 3600));

    let fadedClasses = await page.$eval('div.fixed.bottom-5', (el) => el.className);
    let fadedOpacity = await page.$eval('div.fixed.bottom-5', (el) => window.getComputedStyle(el).opacity);
    console.log(`   Faded opacity: ${fadedOpacity}, has opacity-0: ${fadedClasses.includes('opacity-0')}`);

    const ssFaded = path.join(SCREENSHOT_DIR, 'autofade_02_faded_out_clean_canvas.png');
    await page.screenshot({ path: ssFaded });
    console.log('   📸 Saved unobstructed clean canvas screenshot:', ssFaded);

    if (!fadedClasses.includes('opacity-0')) {
      throw new Error('GUI did not fade out after inactivity!');
    }
    console.log('   ✅ Bottom GUI successfully faded out!');

    // 3. Move mouse -> GUI should immediately fade back in
    console.log('3️⃣ Moving mouse to wake up GUI...');
    await page.mouse.move(400, 300);
    await page.mouse.move(420, 310);
    await new Promise((r) => setTimeout(r, 300)); // wait for transition

    let wokenClasses = await page.$eval('div.fixed.bottom-5', (el) => el.className);
    let wokenOpacity = await page.$eval('div.fixed.bottom-5', (el) => window.getComputedStyle(el).opacity);
    console.log(`   Woken opacity: ${wokenOpacity}, has opacity-100: ${wokenClasses.includes('opacity-100')}`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'autofade_03_woken_back_up.png') });

    if (!wokenClasses.includes('opacity-100')) {
      throw new Error('GUI did not fade back in after mouse movement!');
    }
    console.log('   ✅ Bottom GUI successfully faded back in on mouse movement!');

    // 4. Hover over GUI -> GUI should NOT fade out even after 3.5s
    console.log('4️⃣ Hovering over GUI and waiting 3.5s (should remain visible)...');
    const guiBox = await page.$eval('div.fixed.bottom-5', (el) => {
      const rect = el.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    });
    await page.mouse.move(guiBox.x, guiBox.y);
    await new Promise((r) => setTimeout(r, 3600));

    let hoverClasses = await page.$eval('div.fixed.bottom-5', (el) => el.className);
    console.log(`   Still visible while hovering: ${hoverClasses.includes('opacity-100')}`);
    if (!hoverClasses.includes('opacity-100')) {
      throw new Error('GUI faded out while user was hovering over it!');
    }
    console.log('   ✅ GUI correctly remains visible while hovered!');

    console.log('\n🎉 INACTIVITY AUTO-FADEOUT VERIFIED 100% WORKING!');
  } catch (err) {
    console.error('❌ Verification failed:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

verifyAutoFade();
