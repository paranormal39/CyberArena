import React, { useState } from 'react'
import { Droplets, ExternalLink, Copy, CheckCircle, AlertCircle } from 'lucide-react'

const TestnetFunding = ({ walletAddress }) => {
  const [copied, setCopied] = useState(false)
  const [requesting, setRequesting] = useState(false)

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const requestAirdrop = async () => {
    if (!walletAddress) return
    
    setRequesting(true)
    try {
      // Call our backend to request airdrop
      const response = await fetch('http://localhost:3000/api/treasury/airdrop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          address: walletAddress,
          amount: 1.0 // 1 SOL
        })
      })
      
      const result = await response.json()
      if (result.success) {
        alert('✅ Airdrop successful! You should receive 1 SOL shortly.')
      } else {
        alert('❌ Airdrop failed: ' + result.error)
      }
    } catch (error) {
      alert('❌ Airdrop request failed: ' + error.message)
    } finally {
      setRequesting(false)
    }
  }

  if (!walletAddress) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-600" />
          <span className="text-yellow-800">Connect your wallet to get testnet funds</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Droplets className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-blue-900">Get Testnet SOL</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Wallet Address
          </label>
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-white border border-gray-300 rounded-md px-3 py-2 text-sm font-mono">
              {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
            </div>
            <button
              onClick={copyAddress}
              className="flex items-center space-x-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              {copied ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Option 1: Solana Faucet</h4>
            <p className="text-sm text-gray-600 mb-3">
              Get free testnet SOL from the official Solana faucet
            </p>
            <a
              href="https://faucet.solana.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Faucet</span>
            </a>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-2">Option 2: Quick Airdrop</h4>
            <p className="text-sm text-gray-600 mb-3">
              Request 1 SOL directly from our server
            </p>
            <button
              onClick={requestAirdrop}
              disabled={requesting}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-md transition-colors"
            >
              <Droplets className="w-4 h-4" />
              <span>{requesting ? 'Requesting...' : 'Request 1 SOL'}</span>
            </button>
          </div>
        </div>

        <div className="bg-blue-100 rounded-md p-3">
          <h4 className="font-medium text-blue-900 mb-1">Instructions:</h4>
          <ol className="text-sm text-blue-800 space-y-1">
            <li>1. Make sure Phantom is set to <strong>Devnet</strong></li>
            <li>2. Copy your wallet address above</li>
            <li>3. Use either option to get testnet SOL</li>
            <li>4. Start betting on gladiator pools!</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default TestnetFunding
