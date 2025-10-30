#!/usr/bin/env node

import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

console.log('🎮 Starting Tournament Bot with AI Agent...\n')

// Start backend API server
console.log('🚀 Starting backend API server...')
const backend = spawn('npm', ['start'], {
  cwd: __dirname,
  stdio: ['inherit', 'pipe', 'pipe'],
  shell: true
})

backend.stdout.on('data', (data) => {
  console.log(`[BACKEND] ${data.toString().trim()}`)
})

backend.stderr.on('data', (data) => {
  console.log(`[BACKEND] ${data.toString().trim()}`)
})

// Wait a moment for backend to start, then start frontend
setTimeout(() => {
  console.log('🎨 Starting frontend development server...')
  const frontend = spawn('npm', ['run', 'frontend'], {
    cwd: __dirname,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: true
  })

  frontend.stdout.on('data', (data) => {
    const output = data.toString().trim()
    console.log(`[FRONTEND] ${output}`)
    
    // Look for the local URL in the output
    if (output.includes('Local:') && output.includes('localhost')) {
      const match = output.match(/Local:\s+(http:\/\/localhost:\d+)/)
      if (match) {
        console.log('\n🎉 Tournament Bot is ready!')
        console.log(`📱 Frontend: ${match[1]}`)
        console.log('🤖 AI Agent: Integrated')
        console.log('💰 Wallet Creation: Available')
        console.log('🆓 Free Tournaments: Enabled')
        console.log('\n✨ Features:')
        console.log('  • Steam account integration')
        console.log('  • Phantom wallet connectivity') 
        console.log('  • AI-powered tournament assistant')
        console.log('  • Multi-game support (12+ games)')
        console.log('  • Profile-only free tournaments')
        console.log('  • Automatic wallet creation via AI')
        console.log('\n🎮 Ready to compete!')
      }
    }
  })

  frontend.stderr.on('data', (data) => {
    console.log(`[FRONTEND] ${data.toString().trim()}`)
  })

  // Handle process cleanup
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Tournament Bot...')
    backend.kill('SIGINT')
    frontend.kill('SIGINT')
    process.exit(0)
  })

  frontend.on('close', (code) => {
    console.log(`Frontend process exited with code ${code}`)
    backend.kill('SIGINT')
    process.exit(code)
  })

}, 3000)

backend.on('close', (code) => {
  console.log(`Backend process exited with code ${code}`)
  process.exit(code)
})
