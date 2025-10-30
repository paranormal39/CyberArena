#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting ElizaOS Tournament Bot System...');

// Check if dependencies are installed
const checkDependencies = () => {
  const packageJsonPath = join(__dirname, 'package.json');
  const nodeModulesPath = join(__dirname, 'node_modules');
  
  if (!fs.existsSync(nodeModulesPath)) {
    console.log('📦 Installing dependencies...');
    return false;
  }
  
  // Check if ElizaOS dependencies are installed
  const elizaCoreExists = fs.existsSync(join(nodeModulesPath, '@elizaos/core'));
  const elizaSolanaExists = fs.existsSync(join(nodeModulesPath, '@elizaos/plugin-solana'));
  
  if (!elizaCoreExists || !elizaSolanaExists) {
    console.log('🔄 ElizaOS dependencies missing, installing...');
    return false;
  }
  
  return true;
};

// Install dependencies
const installDependencies = () => {
  return new Promise((resolve, reject) => {
    console.log('📦 Running npm install...');
    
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

// Install frontend dependencies
const installFrontendDependencies = () => {
  return new Promise((resolve, reject) => {
    const frontendPath = join(__dirname, 'frontend');
    
    if (!fs.existsSync(join(frontendPath, 'node_modules'))) {
      console.log('🎨 Installing frontend dependencies...');
      
      const npmInstall = spawn('npm', ['install'], {
        cwd: frontendPath,
        stdio: 'inherit'
      });
      
      npmInstall.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Frontend dependencies installed');
          resolve();
        } else {
          console.error('❌ Failed to install frontend dependencies');
          reject(new Error(`Frontend npm install failed with code ${code}`));
        }
      });
      
      npmInstall.on('error', (error) => {
        console.error('❌ Error installing frontend dependencies:', error);
        reject(error);
      });
    } else {
      console.log('✅ Frontend dependencies already installed');
      resolve();
    }
  });
};

// Start the tournament bot
const startTournamentBot = () => {
  return new Promise((resolve, reject) => {
    console.log('🏆 Starting Tournament Bot with ElizaOS integration...');
    
    const botProcess = spawn('node', ['src/index.js'], {
      cwd: __dirname,
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'development'
      }
    });
    
    botProcess.on('close', (code) => {
      console.log(`🛑 Tournament Bot exited with code ${code}`);
      resolve(code);
    });
    
    botProcess.on('error', (error) => {
      console.error('❌ Error starting Tournament Bot:', error);
      reject(error);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down Tournament Bot...');
      botProcess.kill('SIGINT');
    });
    
    process.on('SIGTERM', () => {
      console.log('\n🛑 Shutting down Tournament Bot...');
      botProcess.kill('SIGTERM');
    });
  });
};

// Start frontend development server
const startFrontend = () => {
  return new Promise((resolve, reject) => {
    console.log('🎨 Starting frontend development server...');
    
    const frontendProcess = spawn('npm', ['run', 'dev'], {
      cwd: join(__dirname, 'frontend'),
      stdio: 'inherit'
    });
    
    frontendProcess.on('error', (error) => {
      console.error('❌ Error starting frontend:', error);
      // Don't reject, frontend is optional
    });
    
    // Don't wait for frontend to finish, it runs indefinitely
    setTimeout(() => resolve(), 3000);
  });
};

// Check environment variables
const checkEnvironment = () => {
  console.log('🔧 Checking environment configuration...');
  
  const requiredEnvVars = [
    'SOLANA_RPC_URL',
    'ENCRYPTION_KEY'
  ];
  
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('⚠️ Missing environment variables:', missingVars.join(', '));
    console.log('💡 Using default values for development');
  }
  
  // Set defaults for development
  if (!process.env.SOLANA_RPC_URL) {
    process.env.SOLANA_RPC_URL = 'https://api.devnet.solana.com';
  }
  
  if (!process.env.ENCRYPTION_KEY) {
    process.env.ENCRYPTION_KEY = 'demo_encryption_key_32_characters';
  }
  
  if (!process.env.API_PORT) {
    process.env.API_PORT = '3000';
  }
  
  console.log('✅ Environment configuration ready');
  console.log(`🌐 Solana RPC: ${process.env.SOLANA_RPC_URL}`);
  console.log(`🔌 API Port: ${process.env.API_PORT}`);
};

// Display system information
const displaySystemInfo = () => {
  console.log('\n🎮 ElizaOS Tournament Bot System');
  console.log('================================');
  console.log('🏆 Tournament Management: AI-powered tournament coordination');
  console.log('🤖 ElizaOS Integration: Advanced AI agent with Solana plugin');
  console.log('💰 Treasury Management: Real Solana devnet operations');
  console.log('🎯 Steam Integration: Player verification and stats');
  console.log('🌐 Web Dashboard: Modern React frontend');
  console.log('');
  console.log('📡 Endpoints:');
  console.log(`   🎨 Frontend: http://localhost:5173`);
  console.log(`   📊 API Server: http://localhost:${process.env.API_PORT || 3000}`);
  console.log(`   🤖 ElizaOS Agent: http://localhost:${process.env.API_PORT || 3000}/api/eliza/*`);
  console.log('');
};

// Main startup sequence
const main = async () => {
  try {
    displaySystemInfo();
    checkEnvironment();
    
    // Install dependencies if needed
    if (!checkDependencies()) {
      await installDependencies();
    }
    
    await installFrontendDependencies();
    
    console.log('\n🚀 Starting all services...\n');
    
    // Start frontend in background
    startFrontend().catch(error => {
      console.log('⚠️ Frontend failed to start:', error.message);
    });
    
    // Start main tournament bot (this will block)
    await startTournamentBot();
    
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
