import React, { useState, useEffect } from 'react'
import { 
  Wallet, 
  Bot, 
  Play, 
  Pause, 
  RefreshCw, 
  DollarSign,
  TrendingUp,
  Users,
  Zap,
  Copy,
  Eye,
  EyeOff
} from 'lucide-react'

// Individual Wallet Card Component
const WalletCard = ({ wallet, onCopy }) => {
  const [showPrivateKey, setShowPrivateKey] = useState(false)
  
  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text)
    onCopy(`${type} copied to clipboard!`)
  }

  const truncateAddress = (address) => {
    if (!address) return 'N/A'
    return `${address.substring(0, 8)}...${address.substring(address.length - 4)}`
  }

  return (
    <div className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-purple-500 transition-colors">
      {/* Wallet Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${
            wallet.balance > 0.05 ? 'bg-green-400' : 
            wallet.balance > 0.01 ? 'bg-yellow-400' : 'bg-red-400'
          }`}></div>
          <div>
            <h4 className="text-white font-medium">{wallet.name}</h4>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 text-xs rounded-full ${
                wallet.risk === 'high' ? 'bg-red-500/20 text-red-400' :
                wallet.risk === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-green-500/20 text-green-400'
              }`}>
                {wallet.risk} risk
              </span>
              <span className="px-2 py-1 text-xs bg-purple-500/20 text-purple-400 rounded-full">
                {wallet.persona}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-white">{wallet.balance.toFixed(3)} SOL</div>
          <div className="text-xs text-gray-400">
            {wallet.totalBets} bets • {Math.round((wallet.winRate || 0) * 100)}% win rate
          </div>
        </div>
      </div>

      {/* Public Key */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-400">Public Key</span>
          <button
            onClick={() => copyToClipboard(wallet.publicKey, 'Public key')}
            className="p-1 text-gray-400 hover:text-white transition-colors"
          >
            <Copy className="w-3 h-3" />
          </button>
        </div>
        <div className="bg-gray-800 p-2 rounded font-mono text-xs text-gray-300 break-all">
          {wallet.publicKey}
        </div>
      </div>

      {/* Private Key (toggleable) */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-400">Private Key</span>
          <div className="flex space-x-1">
            <button
              onClick={() => setShowPrivateKey(!showPrivateKey)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
            >
              {showPrivateKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            </button>
            {showPrivateKey && (
              <button
                onClick={() => copyToClipboard(wallet.privateKey, 'Private key')}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                <Copy className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
        <div className="bg-gray-800 p-2 rounded font-mono text-xs text-gray-300 break-all">
          {showPrivateKey ? wallet.privateKey : '••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••'}
        </div>
      </div>

      {/* Wallet Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-gray-800 p-2 rounded">
          <div className="text-xs text-gray-400">Balance</div>
          <div className="text-sm font-medium text-white">{wallet.balance.toFixed(3)}</div>
        </div>
        <div className="bg-gray-800 p-2 rounded">
          <div className="text-xs text-gray-400">Bets</div>
          <div className="text-sm font-medium text-white">{wallet.totalBets}</div>
        </div>
        <div className="bg-gray-800 p-2 rounded">
          <div className="text-xs text-gray-400">Win Rate</div>
          <div className="text-sm font-medium text-white">{Math.round((wallet.winRate || 0) * 100)}%</div>
        </div>
      </div>
    </div>
  )
}

const AIWalletManager = () => {
  const [walletInfo, setWalletInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [simulationActive, setSimulationActive] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    loadWalletInfo()
    // Refresh every 30 seconds
    const interval = setInterval(loadWalletInfo, 30000)
    return () => clearInterval(interval)
  }, [])

  // Handle copy message display
  const handleCopy = (message) => {
    setCopyMessage(message)
    setTimeout(() => setCopyMessage(''), 3000)
  }

  const loadWalletInfo = async () => {
    try {
      const response = await fetch('/api/eliza/wallets')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setWalletInfo(data.wallets)
          setSimulationActive(data.wallets.simulationActive)
          return
        }
      }
      
      console.error('❌ AI wallet API not available - please start the backend server')
      setWalletInfo(null)
      
    } catch (error) {
      console.error('❌ Failed to load AI wallet info:', error.message)
      setWalletInfo(null)
    }
  }

  const startSimulation = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/eliza/betting/start', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          setSimulationActive(true)
          alert(`🤖 AI Betting Simulation Started!\n\n${data.walletCount || 5} AI wallets are now placing bets automatically.`)
          loadWalletInfo()
        } else {
          alert('❌ Failed to start simulation: ' + data.error)
        }
      } else {
        alert('❌ Failed to start simulation - API not available')
      }
    } catch (error) {
      console.error('❌ API not available:', error)
      alert('❌ Cannot start simulation - please ensure backend server is running')
    } finally {
      setLoading(false)
    }
  }

  const stopSimulation = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/eliza/betting/stop', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          setSimulationActive(false)
          alert('⏹️ AI Betting Simulation Stopped!')
          loadWalletInfo()
        } else {
          alert('❌ Failed to stop simulation: ' + data.error)
        }
      } else {
        alert('❌ Failed to stop simulation - API not available')
      }
    } catch (error) {
      console.error('❌ API not available:', error)
      alert('❌ Cannot stop simulation - please ensure backend server is running')
    } finally {
      setLoading(false)
    }
  }

  const triggerManualBet = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/eliza/betting/trigger', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          alert('🎯 Manual AI Bet Triggered!')
          loadWalletInfo()
        } else {
          alert('❌ Failed to trigger bet: ' + data.error)
        }
      } else {
        alert('❌ Failed to trigger bet - API not available')
      }
    } catch (error) {
      console.error('❌ API not available:', error)
      alert('❌ Cannot trigger bet - please ensure backend server is running')
    } finally {
      setLoading(false)
    }
  }

  if (!walletInfo) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Bot className="w-6 h-6 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">AI Wallet Manager</h3>
        </div>
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-red-400 font-medium">❌ Backend Server Required</p>
          <p className="text-gray-400 text-sm mt-2">Please start the backend server to manage AI wallets</p>
          <button
            onClick={loadWalletInfo}
            className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Bot className="w-6 h-6 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">AI Wallet Manager</h3>
          {simulationActive && (
            <div className="flex items-center space-x-1 px-2 py-1 bg-green-500/20 rounded-full">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-400">ACTIVE</span>
            </div>
          )}
        </div>
        <button
          onClick={loadWalletInfo}
          className="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-700 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-400">Wallets</span>
          </div>
          <div className="text-xl font-bold text-white">{walletInfo.walletCount}</div>
        </div>
        <div className="bg-gray-700 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-400">Total Balance</span>
          </div>
          <div className="text-xl font-bold text-white">{walletInfo.totalBalance.toFixed(2)} SOL</div>
        </div>
        <div className="bg-gray-700 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-gray-400">Total Bets</span>
          </div>
          <div className="text-xl font-bold text-white">{walletInfo.totalBets}</div>
        </div>
        <div className="bg-gray-700 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-gray-400">Status</span>
          </div>
          <div className="text-sm font-bold text-white">
            {simulationActive ? 'Running' : 'Stopped'}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex space-x-3 mb-6">
        {!simulationActive ? (
          <button
            onClick={startSimulation}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>{loading ? 'Starting...' : 'Start Simulation'}</span>
          </button>
        ) : (
          <button
            onClick={stopSimulation}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <Pause className="w-4 h-4" />
            <span>{loading ? 'Stopping...' : 'Stop Simulation'}</span>
          </button>
        )}
        
        <button
          onClick={triggerManualBet}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg transition-colors"
        >
          <Zap className="w-4 h-4" />
          <span>{loading ? 'Triggering...' : 'Manual Bet'}</span>
        </button>
      </div>

      {/* Copy Message */}
      {copyMessage && (
        <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg">
          <p className="text-green-400 text-sm">✅ {copyMessage}</p>
        </div>
      )}

      {/* AI Wallets Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-medium text-white">AI Wallet Cards</h4>
          <span className="text-sm text-gray-400">
            {walletInfo.wallets.length} wallets • {walletInfo.totalBalance.toFixed(3)} SOL total
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
          {walletInfo.wallets.map((wallet, index) => (
            <WalletCard 
              key={wallet.publicKey || index} 
              wallet={wallet} 
              onCopy={handleCopy}
            />
          ))}
        </div>
      </div>

      {/* Treasury Wallet Info */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <h4 className="text-sm font-medium text-blue-400 mb-2">Treasury Wallet</h4>
        <p className="text-xs text-gray-300 mb-2">
          Fund this wallet to enable AI betting simulation:
        </p>
        <div className="font-mono text-sm text-white bg-gray-900 p-2 rounded border">
          2VCT2zqy9mSySsuaXjX6prZi41Ake2bPDgy4UGdywwJh
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Get devnet SOL from: <a href="https://faucet.solana.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">https://faucet.solana.com/</a>
        </p>
      </div>
    </div>
  )
}

export default AIWalletManager
