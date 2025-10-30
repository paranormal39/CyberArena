#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting CS Tournament Bot Demo...\n');

// Check if data directory exists, create if not
const dataDir = join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('📁 Created data directory');
}

// Check if .env exists
const envFile = join(__dirname, '.env');
if (!fs.existsSync(envFile)) {
    console.log('⚠️  No .env file found. Creating from template...');
    const envExample = join(__dirname, '.env.example');
    if (fs.existsSync(envExample)) {
        fs.copyFileSync(envExample, envFile);
        console.log('✅ Created .env file from template');
        console.log('📝 Please edit .env file with your configuration before running again\n');
        process.exit(1);
    }
}

// Start the main application
console.log('🎮 Starting Tournament Bot API Server...');
const apiProcess = spawn('node', ['src/index.js'], {
    stdio: 'inherit',
    cwd: __dirname
});

// Start the frontend development server
console.log('🎨 Starting Frontend Development Server...');
const frontendProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    cwd: join(__dirname, 'frontend')
});

// Handle process cleanup
const cleanup = () => {
    console.log('\n🛑 Shutting down servers...');
    apiProcess.kill();
    frontendProcess.kill();
    process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Handle process errors
apiProcess.on('error', (error) => {
    console.error('❌ API Server error:', error);
});

frontendProcess.on('error', (error) => {
    console.error('❌ Frontend error:', error);
});

apiProcess.on('exit', (code) => {
    if (code !== 0) {
        console.error(`❌ API Server exited with code ${code}`);
    }
});

frontendProcess.on('exit', (code) => {
    if (code !== 0) {
        console.error(`❌ Frontend exited with code ${code}`);
    }
});

console.log(`
🎯 CS Tournament Bot Demo Started!

📊 API Server: http://localhost:3000
🎨 Frontend: http://localhost:5173

🎮 Features Available:
• Tournament Management
• Player Registration  
• Match Tracking
• Solana Token Integration
• Steam Profile Verification
• Discord Bot Commands

Press Ctrl+C to stop all servers
`);
