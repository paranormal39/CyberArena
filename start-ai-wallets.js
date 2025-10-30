#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🤖 Starting AI Wallet Management System...');
console.log('=====================================');

// Check if ElizaOS dependencies are installed
const checkElizaDependencies = () => {
  const nodeModulesPath = join(__dirname, 'node_modules');
  
  if (!fs.existsSync(nodeModulesPath)) {
    console.log('❌ No node_modules found. Please run: npm install');
    return false;
  }
  
  const elizaCoreExists = fs.existsSync(join(nodeModulesPath, '@elizaos/core'));
  const elizaSolanaExists = fs.existsSync(join(nodeModulesPath, '@elizaos/plugin-solana'));
  
  if (!elizaCoreExists || !elizaSolanaExists) {
    console.log('❌ ElizaOS dependencies missing. Please run: npm install');
    console.log('   Missing packages:');
    if (!elizaCoreExists) console.log('   - @elizaos/core');
    if (!elizaSolanaExists) console.log('   - @elizaos/plugin-solana');
    return false;
  }
  
  return true;
};

// Install dependencies if needed
const installDependencies = () => {
  return new Promise((resolve, reject) => {
    console.log('📦 Installing ElizaOS dependencies...');
    
    const npmInstall = spawn('npm', ['install'], {
      cwd: __dirname,
      stdio: 'inherit'
    });
    
    npmInstall.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Dependencies installed successfully');
        resolve();
      } else {
        console.error('❌ Failed to install dependencies');
        reject(new Error(`npm install failed with code ${code}`));
      }
    });
    
    npmInstall.on('error', (error) => {
      console.error('❌ Error running npm install:', error);
      reject(error);
    });
  });
};

// Start the backend server
const startBackend = () => {
  return new Promise((resolve, reject) => {
    console.log('🚀 Starting backend server with AI wallet management...');
    
    const backendProcess = spawn('node', ['src/index.js'], {
      cwd: __dirname,
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'development',
        API_PORT: '3000',
        SOLANA_RPC_URL: process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
        ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'demo_encryption_key_32_characters'
      }
    });
    
    backendProcess.on('close', (code) => {
      console.log(`🛑 Backend server exited with code ${code}`);
      resolve(code);
    });
    
    backendProcess.on('error', (error) => {
      console.error('❌ Error starting backend server:', error);
      reject(error);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down AI wallet system...');
      backendProcess.kill('SIGINT');
    });
    
    process.on('SIGTERM', () => {
      console.log('\n🛑 Shutting down AI wallet system...');
      backendProcess.kill('SIGTERM');
    });
  });
};

// Display system information
const displaySystemInfo = () => {
  console.log('\n🤖 AI Wallet Management System');
  console.log('==============================');
  console.log('🏦 Treasury-funded AI wallets');
  console.log('🎯 Automated betting simulation');
  console.log('💰 Real Solana devnet transactions');
  console.log('🔄 30-minute result verification');
  console.log('🎮 Gladiator pool integration');
  console.log('');
  console.log('📡 Endpoints:');
  console.log('   🤖 AI Wallets: http://localhost:3000/api/eliza/wallets');
  console.log('   🎯 Betting Control: http://localhost:3000/api/eliza/betting/*');
  console.log('   📊 API Server: http://localhost:3000');
  console.log('');
  console.log('🎨 Frontend: Make sure to start with "npm run dev" in the frontend folder');
  console.log('   Frontend URL: http://localhost:5173');
  console.log('');
};

// Main startup sequence
const main = async () => {
  try {
    displaySystemInfo();
    
    // Check dependencies
    if (!checkElizaDependencies()) {
      await installDependencies();
    }
    
    console.log('✅ ElizaOS dependencies ready');
    console.log('\n🚀 Starting AI wallet management backend...\n');
    
    // Start backend server
    await startBackend();
    
  } catch (error) {
    console.error('❌ Startup failed:', error);
    process.exit(1);
  }
};

// Handle unhandled errors
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the system
main();
