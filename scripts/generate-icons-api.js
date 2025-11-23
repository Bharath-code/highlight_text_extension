// Icon generation using text-to-image API
const fs = require('fs');
const https = require('https');

// Function to download image from URL and save as file
function downloadImage(url, filename) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filename);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`✅ Downloaded ${filename}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filename, () => {}); // Delete the file async
      console.error(`❌ Error downloading ${filename}:`, err.message);
      reject(err);
    });
  });
}

async function generateIcons() {
  try {
    // Generate 16x16 icon
    const icon16Url = "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=chrome%20extension%20icon%20highlighter%20yellow%20minimalist%20clean%20simple%2016x16&image_size=square";
    await downloadImage(icon16Url, './icons/16.png');
    
    // Generate 48x48 icon
    const icon48Url = "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=chrome%20extension%20icon%20highlighter%20yellow%20minimalist%20clean%20simple%2048x48&image_size=square";
    await downloadImage(icon48Url, './icons/48.png');
    
    // Generate 128x128 icon
    const icon128Url = "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=chrome%20extension%20icon%20highlighter%20yellow%20minimalist%20clean%20simple%20128x128&image_size=square_hd";
    await downloadImage(icon128Url, './icons/128.png');
    
    console.log('🎉 All icons generated successfully!');
  } catch (error) {
    console.error('❌ Error generating icons:', error);
  }
}

generateIcons();