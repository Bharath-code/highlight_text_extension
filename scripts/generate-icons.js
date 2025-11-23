const fs = require('fs');
const { createCanvas, loadImage } = require('canvas');

const svgContent = fs.readFileSync('./icons/icon.svg', 'utf8');

async function generateIcons() {
  const sizes = [16, 48, 128];
  
  for (const size of sizes) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Create a data URL from the SVG
    const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from(svgContent).toString('base64')}`;
    
    try {
      const img = await loadImage(svgDataUrl);
      ctx.drawImage(img, 0, 0, size, size);
      
      const buffer = canvas.toBuffer('image/png');
      fs.writeFileSync(`./icons/${size}.png`, buffer);
      console.log(`✅ Generated ${size}.png`);
    } catch (error) {
      console.error(`❌ Error generating ${size}.png:`, error.message);
    }
  }
}

generateIcons().catch(console.error);