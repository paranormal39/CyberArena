import React, { useState, useEffect } from 'react'
import { Wallet, ExternalLink, Copy, CheckCircle } from 'lucide-react'

const WalletConnect = ({ onWalletConnect, currentWallet }) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [walletAddress, setWalletAddress] = useState(currentWallet || null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    checkWalletConnection()
  }, [])

  const checkWalletConnection = async () => {
    try {
      if (window.solana && window.solana.isPhantom) {
        const response = await window.solana.connect({ onlyIfTrusted: true })
        if (response.publicKey) {
          setWalletAddress(response.publicKey.toString())
          onWalletConnect?.(response.publicKey.toString())
        }
      }
    } catch (error) {
      console.log('Wallet not connected')
    }
  }

  const connectPhantom = async () => {
    if (!window.solana || !window.solana.isPhantom) {
      window.open('https://phantom.app/', '_blank')
      return
    }

    setIsConnecting(true)
    try {
      const response = await window.solana.connect()
      const address = response.publicKey.toString()
      setWalletAddress(address)
      onWalletConnect?.(address)
    } catch (error) {
      console.error('Failed to connect wallet:', error)
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = async () => {
    try {
      if (window.solana) {
        await window.solana.disconnect()
      }
      setWalletAddress(null)
      onWalletConnect?.(null)
    } catch (error) {
      console.error('Failed to disconnect wallet:', error)
    }
  }

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.slice(0, 4)}...${address.slice(-4)}`
  }

  if (walletAddress) {
    return (
      <div className="flex items-center space-x-3 bg-gray-800 rounded-lg p-3">
        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
          <Wallet className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-white">Phantom Wallet</p>
          <p className="text-xs text-gray-400">{formatAddress(walletAddress)}</p>
        </div>
        <button
          onClick={copyAddress}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors duration-200"
          title="Copy address"
        >
          {copied ? (
            <CheckCircle className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-gray-400" />
          )}
        </button>
        <button
          onClick={disconnectWallet}
          className="text-xs text-red-400 hover:text-red-300 px-2 py-1 hover:bg-red-400/10 rounded transition-colors duration-200"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <button
        onClick={connectPhantom}
        disabled={isConnecting}
        className="w-full flex items-center justify-center space-x-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
      >
        {isConnecting ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
        ) : (
          <>
            <Wallet className="w-5 h-5" />
            <span>Connect Phantom Wallet</span>
          </>
        )}
      </button>
      
      {!window.solana && (
        <div className="text-center">
          <p className="text-sm text-gray-400 mb-2">Don't have Phantom wallet?</p>
          <a
            href="https://phantom.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 text-purple-400 hover:text-purple-300 text-sm"
          >
            <span>Download Phantom</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  )
}

export default WalletConnect
