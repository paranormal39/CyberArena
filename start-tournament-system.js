#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🎮 Starting Tournament Bot System...');

const services = [];

// Core services for tournament bot
const tournamentServices = [
  {
    name: 'Tournament Bot API',
    command: 'node',
    args: ['src/index.js'],
    cwd: __dirname,
    port: 3000,
    color: '\x1b[34m' // Blue
  },
  {
    name: 'Tournament Frontend',
    command: 'npm',
    args: ['run', 'dev'],
    cwd: join(__dirname, 'frontend'),
    port: 5174,
    color: '\x1b[31m' // Red
  }
];

// Start a service
const startService = (config) => {
  return new Promise((resolve) => {
    console.log(`${config.color}🚀 Starting ${config.name}...`);
    
    const serviceProcess = spawn(config.command, config.args, {
      cwd: config.cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PORT: config.port,
        NODE_ENV: 'development',
        API_PORT: 3000
      }
    });

    services.push({
      name: config.name,
      process: serviceProcess,
      port: config.port,
      color: config.color
    });

    // Handle output
    serviceProcess.stdout.on('data', (data) => {
      const output = data.toString().trim();
      if (output) {
        console.log(`${config.color}[${config.name}]${'\x1b[0m'} ${output}`);
      }
    });

    serviceProcess.stderr.on('data', (data) => {
      const output = data.toString().trim();
      if (output && !output.includes('ExperimentalWarning')) {
        console.log(`${config.color}[${config.name} ERROR]${'\x1b[0m'} ${output}`);
      }
    });

    serviceProcess.on('close', (code) => {
      if (code !== 0) {
        console.log(`${config.color}❌ ${config.name} exited with code ${code}`);
      }
    });

    serviceProcess.on('error', (error) => {
      console.log(`${config.color}❌ ${config.name} error: ${error.message}`);
    });

    // Give service time to start
    setTimeout(() => resolve(), 3000);
  });
};

// Display startup info
const displayInfo = () => {
  console.log('\n⚔️ Cyber Arena - Gladiator Protocol');
  console.log('====================================');
  console.log('🤖 ElizaOS AI Agent - Escrow & Pool Management');
  console.log('🏟️ Gladiator Pools with Real SOL Escrow');
  console.log('👥 AI Spectators Betting Every 2-3 Minutes');
  console.log('💰 Phantom Wallet Integration (Real Devnet)');
  console.log('🔍 Automatic Result Verification');
  console.log('');
  console.log('📱 Access Your Arena:');
  console.log('   🏟️ Cyber Arena: http://localhost:5174');
  console.log('');
  console.log('🤖 API Endpoints:');
  console.log('   🏆 Main API: http://localhost:3000');
  console.log('   🤖 ElizaOS Agent: http://localhost:3000/api/eliza/*');
  console.log('');
};

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('\n🛑 Shutting down tournament system...');
  
  services.forEach(service => {
    if (service.process && !service.process.killed) {
      console.log(`${service.color}🛑 Stopping ${service.name}...`);
      service.process.kill('SIGTERM');
    }
  });

  setTimeout(() => {
    services.forEach(service => {
      if (service.process && !service.process.killed) {
        service.process.kill('SIGKILL');
      }
    });
    console.log('✅ Tournament system stopped');
    process.exit(0);
  }, 3000);
};

// Main function
const main = async () => {
  try {
    displayInfo();
    
    console.log('🚀 Starting tournament services...\n');
    
    // Start API first, then frontend
    for (const service of tournamentServices) {
      await startService(service);
    }
    
    console.log('\n✅ Cyber Arena system ready!');
    
    // Check ElizaOS status
    setTimeout(async () => {
      try {
        const response = await fetch('http://localhost:3000/api/eliza/status');
        const elizaStatus = await response.json();
        
        if (elizaStatus.success && elizaStatus.status === 'running') {
          console.log('🤖 ElizaOS Agent: ✅ RUNNING - Escrow & AI betting active');
        } else {
          console.log('🤖 ElizaOS Agent: ⚠️ NOT RUNNING - Check logs above');
        }
      } catch (error) {
        console.log('🤖 ElizaOS Agent: ❌ STATUS CHECK FAILED');
      }
      
      console.log('\n🏟️ Ready for Gladiator Protocol Demo:');
      console.log('   ⚔️ http://localhost:5174');
      console.log('');
      console.log('🎯 Demo Flow:');
      console.log('   1. Connect Phantom wallet');
      console.log('   2. Create gladiator pool with escrow');
      console.log('   3. Watch AI spectators bet automatically');
      console.log('');
      console.log('Press Ctrl+C to stop the system');
    }, 5000);
    
    
    // Keep process alive
    process.stdin.resume();
    
  } catch (error) {
    console.error('❌ Startup failed:', error);
    gracefulShutdown();
  }
};

// Handle signals
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown();
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown();
});

// Start the system
main();
