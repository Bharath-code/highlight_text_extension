// Alternative approach using Sharp for better compatibility
const fs = require('fs');
const sharp = require('sharp');

const svgContent = fs.readFileSync('./icons/icon.svg', 'utf8');

async function generateIcons() {
  const sizes = [16, 48, 128];
  
  for (const size of sizes) {
    try {
      // Convert SVG to PNG using sharp
      const buffer = await sharp(Buffer.from(svgContent))
        .resize(size, size)
        .png()
        .toBuffer();
      
      fs.writeFileSync(`./icons/${size}.png`, buffer);
      console.log(`✅ Generated ${size}.png`);
    } catch (error) {
      console.error(`❌ Error generating ${size}.png:`, error.message);
    }
  }
}

generateIcons().catch(console.error);