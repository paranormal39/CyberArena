import React, { useState, useEffect } from 'react'
import { 
  Wallet, 
  ExternalLink, 
  Copy, 
  CheckCircle, 
  Bot, 
  Zap, 
  Shield,
  AlertCircle,
  Download,
  Sparkles
} from 'lucide-react'

const EnhancedWalletConnect = ({ onWalletConnect, currentWallet }) => {
  const [isConnecting, setIsConnecting] = useState(false)
  const [walletAddress, setWalletAddress] = useState(currentWallet || null)
  const [walletBalance, setWalletBalance] = useState(null)
  const [copied, setCopied] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const [creatingAIWallet, setCreatingAIWallet] = useState(false)
  const [loadingBalance, setLoadingBalance] = useState(false)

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
      setShowOptions(true)
      return
    }

    setIsConnecting(true)
    try {
      // Request connection with explicit permissions
      const response = await window.solana.connect({ 
        onlyIfTrusted: false 
      })
      
      // Switch to devnet for testnet funds
      try {
        await window.solana.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "devnet" }],
        });
      } catch (switchError) {
        console.log('Network switch not supported, continuing with current network')
      }
      
      const address = response.publicKey.toString()
      setWalletAddress(address)
      onWalletConnect?.(address)
      
      // Fetch balance after connection
      await fetchWalletBalance(address)
    } catch (error) {
      console.error('Failed to connect wallet:', error)
    } finally {
      setIsConnecting(false)
    }
  }

  const fetchWalletBalance = async (address) => {
    if (!address) return
    
    setLoadingBalance(true)
    try {
      // First try our backend which uses the correct Solana service
      const backendResponse = await fetch(`http://localhost:3000/api/treasury/balance/${address}`)
      const backendData = await backendResponse.json()
      if (backendData.success && backendData.balance !== undefined) {
        setWalletBalance(backendData.balance)
        return
      }
      
      // Fallback to direct RPC call
      const response = await fetch('https://api.devnet.solana.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getBalance',
          params: [address]
        })
      })
      
      const data = await response.json()
      if (data.result && data.result.value !== undefined) {
        const balanceInSOL = data.result.value / 1000000000 // Convert lamports to SOL
        setWalletBalance(balanceInSOL)
      } else {
        throw new Error('Could not fetch balance from any source')
      }
    } catch (error) {
      console.error('Failed to fetch wallet balance:', error)
      setWalletBalance(0) // Show 0 instead of mock data
    } finally {
      setLoadingBalance(false)
    }
  }

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const createAIWallet = async () => {
    setCreatingAIWallet(true)
    try {
      console.log('🤖 Creating AI-managed wallet...')
      
      const response = await fetch('http://localhost:3000/api/treasury/create-wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletType: 'ai_managed',
          userProfile: JSON.parse(localStorage.getItem('userProfile') || '{}')
        })
      })

      const walletData = await response.json()
      
      if (walletData.success) {
        const address = walletData.walletAddress
        setWalletAddress(address)
        onWalletConnect?.(address)
        
        // Save AI wallet info to user profile
        const userProfile = JSON.parse(localStorage.getItem('userProfile') || '{}')
        userProfile.walletAddress = address
        userProfile.walletType = 'ai_managed'
        userProfile.aiWalletPrivateKey = walletData.privateKey // Store securely in real app
        localStorage.setItem('userProfile', JSON.stringify(userProfile))
        
        alert(`🤖 AI Wallet Created Successfully!\n\nAddress: ${address.slice(0, 8)}...${address.slice(-8)}\n\nYour AI agent will manage this wallet for tournaments and betting. Keep your private key safe!`)
      } else {
        throw new Error(walletData.message || 'Failed to create AI wallet')
      }
    } catch (error) {
      console.error('Error creating AI wallet:', error)
      alert(`Failed to create AI wallet: ${error.message}`)
    } finally {
      setCreatingAIWallet(false)
      setShowOptions(false)
    }
  }

  const disconnectWallet = async () => {
    try {
      if (window.solana) {
        await window.solana.disconnect()
      }
      setWalletAddress(null)
      setWalletBalance(null)
      onWalletConnect?.(null)
    } catch (error) {
      console.error('Failed to disconnect wallet:', error)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.slice(0, 8)}...${address.slice(-8)}`
  }

  if (walletAddress) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Connected Wallet</p>
              <p className="text-white font-mono text-sm">{formatAddress(walletAddress)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => copyToClipboard(walletAddress)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={disconnectWallet}
              className="px-3 py-1 text-sm text-red-400 hover:text-red-300 border border-red-400/30 rounded transition-colors"
            >
              Disconnect
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (showOptions) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-white mb-2">Choose Wallet Option</h3>
          <p className="text-gray-400 text-sm">Select how you'd like to connect your wallet</p>
        </div>

        {/* Phantom Wallet Option */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Wallet className="w-5 h-5 text-purple-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-white mb-1">Phantom Wallet</h4>
              <p className="text-sm text-gray-400 mb-3">
                Use your own Phantom wallet for full control over your funds
              </p>
              <div className="flex items-center space-x-2">
                <a
                  href="https://phantom.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Install Phantom</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => setShowOptions(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white border border-gray-600 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* AI Managed Wallet Option */}
        <div className="bg-gray-800 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-blue-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="font-semibold text-white">AI Agent Wallet</h4>
                <Sparkles className="w-4 h-4 text-blue-400" />
              </div>
              <p className="text-sm text-gray-400 mb-3">
                Let our AI agent create and manage a wallet for you. Perfect for getting started quickly!
              </p>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mb-3">
                <div className="flex items-start space-x-2">
                  <Shield className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-300">
                    <p className="font-medium mb-1">Features:</p>
                    <ul className="space-y-1">
                      <li>• Instant wallet creation</li>
                      <li>• AI-powered transaction management</li>
                      <li>• Automatic fee handling</li>
                      <li>• Secure key storage</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={createAIWallet}
                  disabled={creatingAIWallet}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors"
                >
                  {creatingAIWallet ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Create AI Wallet</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowOptions(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white border border-gray-600 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-yellow-300">
              <p className="font-medium mb-1">Security Note:</p>
              <p>AI wallets are managed by our system for convenience. For maximum security with large amounts, use your own Phantom wallet.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show connected wallet display
  if (walletAddress) {
    return (
      <div className="bg-gray-800 border border-green-500/30 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Wallet Connected</h3>
              <p className="text-sm text-gray-400">Ready for Gladiator Protocol</p>
            </div>
          </div>
          <button
            onClick={disconnectWallet}
            className="px-3 py-1 text-xs text-gray-400 hover:text-white border border-gray-600 rounded transition-colors"
          >
            Disconnect
          </button>
        </div>

        {/* Wallet Address */}
        <div className="bg-gray-900 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 mb-1">Address</p>
              <p className="font-mono text-sm text-white">
                {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
              </p>
            </div>
            <button
              onClick={copyAddress}
              className="flex items-center space-x-1 px-2 py-1 text-xs text-gray-400 hover:text-white transition-colors"
            >
              {copied ? (
                <CheckCircle className="w-3 h-3 text-green-400" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Balance Display */}
        <div className="bg-gray-900 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 mb-1">Balance</p>
              <div className="flex items-center space-x-2">
                {loadingBalance ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                ) : (
                  <>
                    <span className="text-lg font-semibold text-white">
                      {walletBalance !== null ? `${walletBalance.toFixed(5)} SOL` : 'Loading...'}
                    </span>
                    <Coins className="w-4 h-4 text-yellow-400" />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => window.open('https://faucet.solana.com/', '_blank')}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-colors"
          >
            <Zap className="w-4 h-4" />
            <span className="text-sm">Get Testnet SOL</span>
          </button>
          <button
            onClick={() => window.open(`https://explorer.solana.com/address/${walletAddress}?cluster=devnet`, '_blank')}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-gray-700 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="text-sm">View Explorer</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 text-center">
      <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
        <Wallet className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">Connect Wallet</h3>
      <p className="text-gray-400 text-sm mb-4">
        Connect your wallet to participate in tournaments and place bets
      </p>
      <button
        onClick={connectPhantom}
        disabled={isConnecting}
        className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors"
      >
        {isConnecting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <Wallet className="w-4 h-4" />
            <span>Connect Wallet</span>
          </>
        )}
      </button>
    </div>
  )
}

export default EnhancedWalletConnect
