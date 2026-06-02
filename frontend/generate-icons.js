// Generates PWA icons as simple colored PNG files using raw binary
// No external dependencies needed - pure Node.js Buffer manipulation

const fs = require('fs')
const path = require('path')

const iconsDir = path.join(__dirname, 'public', 'icons')
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true })

// Minimal valid 1x1 PNG (will be scaled by browsers)
// We create a proper colored PNG using a tiny BMP-to-PNG approach
// Instead, write SVG files renamed as PNG placeholders and use a real SVG icon

const svgIcon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="#0a0e1a"/>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#grad)"/>
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1e3a5f;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#0a0e1a;stop-opacity:1" />
    </linearGradient>
  </defs>
  <text x="${size/2}" y="${size * 0.38}" font-family="Arial,sans-serif" font-weight="bold" font-size="${size * 0.28}" fill="#3b82f6" text-anchor="middle">FX</text>
  <text x="${size/2}" y="${size * 0.68}" font-family="Arial,sans-serif" font-size="${size * 0.14}" fill="#94a3b8" text-anchor="middle">AI</text>
  <polyline points="${size*0.15},${size*0.82} ${size*0.32},${size*0.72} ${size*0.5},${size*0.78} ${size*0.68},${size*0.62} ${size*0.85},${size*0.68}" 
    stroke="#22c55e" stroke-width="${size*0.03}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`

const sizes = [72, 96, 128, 144, 152, 192, 384, 512]

sizes.forEach(size => {
  // Write SVG (browsers can use SVG icons too)
  fs.writeFileSync(path.join(iconsDir, `icon-${size}x${size}.svg`), svgIcon(size))
  console.log(`Created icon-${size}x${size}.svg`)
})

// Also create a favicon.ico placeholder (just copy the 32x32 SVG as ico hint)
fs.writeFileSync(path.join(__dirname, 'public', 'favicon.svg'), svgIcon(32))
fs.writeFileSync(path.join(__dirname, 'public', 'apple-touch-icon.svg'), svgIcon(180))

console.log('SVG icons generated. For PNG icons, use https://realfavicongenerator.net')
console.log('Or the SVG icons work fine for PWA install on most modern browsers.')
