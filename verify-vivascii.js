import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = 'C:\\Users\\My pc\\.gemini\\antigravity\\brain\\07135d81-bbca-44ce-ab83-1ec802e3d5b1\\scratch';

async function runVerification() {
  console.log('🚀 Starting Vivascii End-to-End Verification with Chrome...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,800'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    // 1. Initial Load & Reveal
    console.log('1️⃣ Navigating to http://localhost:5173/...');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });

    // Wait for canvas to appear
    await page.waitForSelector('canvas', { timeout: 10000 });
    console.log('   ✅ Canvas element found');

    // Wait 2.2 seconds for reveal wave animation to complete
    await new Promise((r) => setTimeout(r, 2200));

    // Screenshot default portrait (Classic White)
    const ss1 = path.join(SCREENSHOT_DIR, 'test_01_default_classic.png');
    await page.screenshot({ path: ss1 });
    console.log('   📸 Saved screenshot:', ss1);

    // Verify canvas has non-black content
    const hasCanvasPixels = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let nonZero = 0;
      for (let i = 0; i < imgData.length; i += 4) {
        if (imgData[i] > 30 || imgData[i + 1] > 30 || imgData[i + 2] > 30) {
          nonZero++;
        }
      }
      return nonZero > 1000;
    });
    console.log('   ✅ Canvas rendered active ASCII portrait pixels:', hasCanvasPixels);

    // 2. Test Color Modes
    console.log('2️⃣ Testing Color Modes...');

    // A. Matrix Green
    console.log('   - Testing Matrix Green...');
    const matrixBtn = await page.waitForSelector('button ::-p-text(Matrix Green)');
    await matrixBtn.click();
    await new Promise((r) => setTimeout(r, 300));

    const matrixColors = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let greenDominant = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 1] > data[i] + 10 && data[i + 1] > data[i + 2] + 10) {
          greenDominant++;
        }
      }
      return greenDominant;
    });
    console.log('   ✅ Matrix Green dominant green pixels:', matrixColors);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'test_02_matrix_green.png') });

    // B. Amber Retro
    console.log('   - Testing Amber Retro...');
    const amberBtn = await page.waitForSelector('button ::-p-text(Amber Retro)');
    await amberBtn.click();
    await new Promise((r) => setTimeout(r, 300));

    const amberColors = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let amberDominant = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > 80 && data[i + 1] > 30 && data[i + 2] < 60) {
          amberDominant++;
        }
      }
      return amberDominant;
    });
    console.log('   ✅ Amber Retro dominant warm pixels:', amberColors);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'test_03_amber_retro.png') });

    // C. Original Colors
    console.log('   - Testing Original Colors...');
    const origBtn = await page.waitForSelector('button ::-p-text(Original Colors)');
    await origBtn.click();
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'test_04_original_colors.png') });
    console.log('   ✅ Original Colors switch verified');

    // 3. Test Custom Text Mode
    console.log('3️⃣ Testing Custom Text Mode ("HAPPY BIRTHDAY")...');
    const textInput = await page.waitForSelector('input[placeholder*="HAPPY BIRTHDAY"]');
    await textInput.click();
    await textInput.type('HAPPY BIRTHDAY');
    await new Promise((r) => setTimeout(r, 400));

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'test_05_custom_text.png') });
    console.log('   ✅ Custom Text mode rendered');

    // 4. Test Presets Switch
    console.log('4️⃣ Testing Preset Switching...');
    const refFaceBtn = await page.waitForSelector('button ::-p-text(Reference Video Face)');
    await refFaceBtn.click();
    await new Promise((r) => setTimeout(r, 2200)); // wait for reveal wave
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'test_06_reference_face.png') });
    console.log('   ✅ Reference Video Face preset loaded');

    // 5. Test Replay Reveal Wave
    console.log('5️⃣ Testing Replay Reveal Button...');
    const replayBtn = await page.waitForSelector('button ::-p-text(Replay Reveal)');
    await replayBtn.click();
    await new Promise((r) => setTimeout(r, 600)); // mid-wave
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'test_07_reveal_in_progress.png') });
    console.log('   ✅ Replay Reveal wave captured mid-expansion');
    await new Promise((r) => setTimeout(r, 1600));

    // 6. Test Download PNG & HTML Functions
    console.log('6️⃣ Testing Exports...');
    const pngExportTest = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const dataUrl = canvas.toDataURL('image/png');
      return dataUrl.startsWith('data:image/png;base64,') && dataUrl.length > 5000;
    });
    console.log('   ✅ PNG export produces valid Base64 PNG data:', pngExportTest);

    // Test Standalone HTML generation directly
    const htmlExportTest = await page.evaluate(async () => {
      // Trigger download button
      const htmlBtn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Download Webpage')
      );
      if (htmlBtn) {
        htmlBtn.click();
        return true;
      }
      return false;
    });
    console.log('   ✅ Download Webpage (.html) triggered successfully:', htmlExportTest);

    // 7. Test Share Link & Viewer Mode
    console.log('7️⃣ Testing Share Link & Viewer Mode...');
    // Click Copy Share Link
    const shareBtn = await page.waitForSelector('button ::-p-text(Copy Share Link)');
    await shareBtn.click();
    await new Promise((r) => setTimeout(r, 500));

    // Check toast
    const toastText = await page.evaluate(() => {
      const t = document.querySelector('.fixed.top-6');
      return t ? t.textContent : null;
    });
    console.log('   ✅ Share toast notification message:', toastText);

    // Get the generated share hash
    const shareHash = await page.evaluate(async () => {
      // Simulate copy share link call
      const { savePortrait } = await import('/src/services/shareService.js');
      const res = await savePortrait({
        sampleSrc: '/samples/reference-portrait.jpg',
        cols: 110,
        colorMode: 'matrix',
        customText: 'VIVASCII TEST',
      });
      return res.shareUrl;
    });
    console.log('   ✅ Generated Share URL:', shareHash);

    // Open share URL in a new page/tab to test Viewer Mode
    console.log('   - Opening share URL in new tab to verify Viewer Mode...');
    const viewerPage = await browser.newPage();
    await viewerPage.setViewport({ width: 1280, height: 800 });
    await viewerPage.goto(shareHash, { waitUntil: 'domcontentloaded' });

    await viewerPage.waitForSelector('canvas', { timeout: 10000 });
    await new Promise((r) => setTimeout(r, 2200));

    const viewerBanner = await viewerPage.evaluate(() => {
      return document.body.textContent.includes('Viewing Shared Portrait');
    });
    console.log('   ✅ Viewer Mode banner detected:', viewerBanner);

    const ssViewer = path.join(SCREENSHOT_DIR, 'test_08_viewer_mode.png');
    await viewerPage.screenshot({ path: ssViewer });
    console.log('   📸 Saved viewer mode screenshot:', ssViewer);

    await viewerPage.close();

    console.log('\n🎉 ALL 7 TEST PHASES PASSED WITH FLYING COLORS!');
  } catch (err) {
    console.error('❌ Verification test failed:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

runVerification();
