// Simple test to verify the extension structure
const fs = require('fs');
const path = require('path');

const distPath = './dist';

function checkFile(filePath) {
  try {
    fs.accessSync(filePath, fs.constants.F_OK);
    console.log(`✅ ${filePath} exists`);
    return true;
  } catch (err) {
    console.log(`❌ ${filePath} missing`);
    return false;
  }
}

function checkExtension() {
  console.log('🔍 Checking Chrome extension structure...\n');
  
  const requiredFiles = [
    'manifest.json',
    'popup.html',
    'options.html',
    'icons/16.png',
    'icons/48.png',
    'icons/128.png',
    'src/background/background.js',
    'src/content/content.js',
    'assets/popup-CoqXbA30.js',
    'assets/options-DR9wTDQt.js',
    'assets/popup-CNx51qnH.css',
    'assets/options-BTP_P7zK.css',
    'assets/content-_zkzmSdj.css'
  ];
  
  let allExist = true;
  
  requiredFiles.forEach(file => {
    const exists = checkFile(path.join(distPath, file));
    allExist = allExist && exists;
  });
  
  console.log('\n' + (allExist ? '🎉 All required files exist!' : '⚠️  Some files are missing'));
  
  // Check manifest.json structure
  try {
    const manifestPath = path.join(distPath, 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    
    console.log('\n📋 Manifest check:');
    console.log(`   - Manifest version: ${manifest.manifest_version}`);
    console.log(`   - Extension name: ${manifest.name}`);
    console.log(`   - Version: ${manifest.version}`);
    console.log(`   - Background service worker: ${manifest.background?.service_worker}`);
    console.log(`   - Content scripts: ${manifest.content_scripts?.length || 0}`);
    console.log(`   - Icons: ${Object.keys(manifest.icons || {}).length}`);
    
  } catch (err) {
    console.log('❌ Error reading manifest.json:', err.message);
  }
}

checkExtension();