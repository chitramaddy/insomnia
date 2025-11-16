#!/usr/bin/env node
/**
 * Ensures installer-info.json exists in electron dist directory for development.
 * This file is normally created by the NSIS installer, but is needed for development mode.
 */
const fs = require('fs');
const path = require('path');

const electronDistPath = path.join(__dirname, '../../node_modules/electron/dist');
const installerInfoPath = path.join(electronDistPath, 'installer-info.json');

// Only create if in development and file doesn't exist
if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
  if (!fs.existsSync(installerInfoPath)) {
    try {
      // Ensure directory exists
      if (!fs.existsSync(electronDistPath)) {
        console.warn(`Electron dist directory not found: ${electronDistPath}`);
        process.exit(0);
      }
      
      // Create the file with development marker
      fs.writeFileSync(installerInfoPath, JSON.stringify({ installer: 'development' }, null, 2));
      console.log(`Created ${installerInfoPath} for development mode`);
    } catch (error) {
      console.warn(`Failed to create installer-info.json: ${error.message}`);
      // Don't fail the build if we can't create this file
    }
  }
}

