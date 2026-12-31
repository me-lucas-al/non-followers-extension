import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const SCREENSHOTS_DIRECTORY = fileURLToPath(new URL('../../store/screenshots/', import.meta.url))
const ICON_PATH = fileURLToPath(new URL('../../icons/icon128.png', import.meta.url))
const PROMO_TILE_SIZE = { width: 440, height: 280 }

const buildPromoHtml = (iconDataUrl) => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    width: 440px;
    height: 280px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 28px 32px;
    background: linear-gradient(135deg, #2dd4bf 0%, #0d9488 45%, #4f46e5 100%);
    color: #ffffff;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .icon-badge {
    width: 72px;
    height: 72px;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.16);
    padding: 6px;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
    margin-bottom: 18px;
  }
  .icon-badge img { width: 100%; height: 100%; border-radius: 13px; display: block; }
  h1 { margin: 0 0 8px; font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.02em; }
  p { margin: 0; font-size: 14px; line-height: 1.4; opacity: 0.94; max-width: 340px; }
</style>
</head>
<body>
  <div class="icon-badge"><img src="${iconDataUrl}" alt=""></div>
  <h1>Quem não me segue de volta</h1>
  <p>Veja quem você segue no Instagram e deixe de seguir com segurança.</p>
</body>
</html>`

const capturePromoTile = async () => {
  const iconBase64 = (await readFile(ICON_PATH)).toString('base64')
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: PROMO_TILE_SIZE, deviceScaleFactor: 1 })
    await page.setContent(buildPromoHtml(`data:image/png;base64,${iconBase64}`))
    await mkdir(SCREENSHOTS_DIRECTORY, { recursive: true })
    const outputPath = `${SCREENSHOTS_DIRECTORY}promo-440x280.jpg`
    await page.screenshot({ path: outputPath, type: 'jpeg', quality: 95 })
    console.log(`Bloco promocional salvo em ${outputPath}`)
  } finally {
    await browser.close()
  }
}

await capturePromoTile()
