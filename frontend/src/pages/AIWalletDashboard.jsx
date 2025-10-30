import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Wallet, 
  Bot, 
  Users, 
  Plus,
  DollarSign,
  TrendingUp,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  ArrowLeft,
  Zap,
  Settings,
  UserPlus
} from 'lucide-react'

const AIWalletDashboard = () => {
  const navigate = useNavigate()
  const [aiWallets, setAiWallets] = useState([])
  const [playerWallets, setPlayerWallets] = useState([])
  const [loading, setLoading] = useState(false)
  const [showPrivateKeys, setShowPrivateKeys] = useState({})
  const [simulationActive, setSimulationActive] = useState(false)
  const [stats, setStats] = useState({
    totalWallets: 0,
    totalBalance: 0,
    totalBets: 0,
    activeSimulation: false
  })

  useEffect(() => {
    loadWalletData()
    const interval = setInterval(loadWalletData, 15000) // Refresh every 15 seconds
    return () => clearInterval(interval)
  }, [])

  const loadWalletData = async () => {
    try {
      // Load AI wallets
      const aiResponse = await fetch('/api/eliza/wallets')
      if (aiResponse.ok) {
        const aiData = await aiResponse.json()
        if (aiData.success) {
          setAiWallets(aiData.wallets.wallets || [])
          setSimulationActive(aiData.wallets.simulationActive)
          setStats(prev => ({
            ...prev,
            totalWallets: aiData.wallets.walletCount,
            totalBalance: aiData.wallets.totalBalance,
            totalBets: aiData.wallets.totalBets,
            activeSimulation: aiData.wallets.simulationActive
          }))
        }
      }

      // Load player wallets (from localStorage for now)
      const savedPlayerWallets = JSON.parse(localStorage.getItem('aiManagedPlayerWallets') || '[]')
      setPlayerWallets(savedPlayerWallets)
      
    } catch (error) {
      console.error('Failed to load wallet data:', error)
    }
  }

  const createPlayerWallet = async () => {
    setLoading(true)
    try {
      const playerName = prompt('Enter player name/handle:')
      if (!playerName) return

      // Generate new wallet
      const response = await fetch('/api/eliza/wallets/create-player', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Add to local storage
          const newWallet = {
            id: Date.now(),
            playerName: playerName,
            publicKey: data.wallet.publicKey,
            privateKey: data.wallet.privateKey,
            balance: 0.1, // Starting balance
            createdAt: new Date().toISOString(),
            totalBets: 0,
            isAIManaged: true
          }

          const updatedWallets = [...playerWallets, newWallet]
          setPlayerWallets(updatedWallets)
          localStorage.setItem('aiManagedPlayerWallets', JSON.stringify(updatedWallets))
          
          alert(`✅ Player wallet created for ${playerName}!\n\nAddress: ${data.wallet.publicKey}\nStarting balance: 0.1 SOL`)
          loadWalletData()
        }
      }
    } catch (error) {
      alert('❌ Failed to create player wallet: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const fundWallet = async (walletAddress, amount = 0.1) => {
    setLoading(true)
    try {
      const response = await fetch('/api/treasury/fund-wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetWallet: walletAddress,
          amount: amount
        })
      })

      const data = await response.json()
      if (data.success) {
        alert(`💰 Funded ${amount} SOL to wallet!\n\nTransaction: ${data.signature || 'demo_tx'}`)
        loadWalletData()
      } else {
        alert('❌ Failed to fund wallet: ' + data.error)
      }
    } catch (error) {
      alert('❌ Error funding wallet: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    alert('📋 Copied to clipboard!')
  }

  const togglePrivateKey = (walletId) => {
    setShowPrivateKeys(prev => ({
      ...prev,
      [walletId]: !prev[walletId]
    }))
  }

  const WalletCard = ({ wallet, type = 'ai' }) => (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          {type === 'ai' ? (
            <Bot className="w-5 h-5 text-purple-400" />
          ) : (
            <Users className="w-5 h-5 text-blue-400" />
          )}
          <div>
            <h3 className="font-medium text-white">{wallet.name || wallet.playerName}</h3>
            <p className="text-xs text-gray-400">
              {type === 'ai' ? 'AI Bot' : 'Player Wallet'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-white">{wallet.balance?.toFixed(3) || '0.000'} SOL</div>
          <div className="text-xs text-gray-400">{wallet.totalBets || 0} bets</div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Public Key:</span>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-gray-300">
              {wallet.publicKey?.substring(0, 8)}...{wallet.publicKey?.substring(-4)}
            </span>
            <button
              onClick={() => copyToClipboard(wallet.publicKey)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
            >
              <Copy className="w-3 h-3" />
            </button>
          </div>
        </div>

        {wallet.privateKey && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Private Key:</span>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-gray-300">
                {showPrivateKeys[wallet.id || wallet.publicKey] 
                  ? wallet.privateKey?.substring(0, 16) + '...'
                  : '••••••••••••••••'
                }
              </span>
              <button
                onClick={() => togglePrivateKey(wallet.id || wallet.publicKey)}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                {showPrivateKeys[wallet.id || wallet.publicKey] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </button>
            </div>
          </div>
        )}

        {type === 'ai' && wallet.risk && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Risk Profile:</span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              wallet.risk === 'high' ? 'bg-red-500/20 text-red-400' :
              wallet.risk === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-green-500/20 text-green-400'
            }`}>
              {wallet.risk}
            </span>
          </div>
        )}
      </div>

      <div className="flex space-x-2 mt-3">
        <button
          onClick={() => fundWallet(wallet.publicKey, 0.1)}
          disabled={loading}
          className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs rounded transition-colors"
        >
          Fund 0.1 SOL
        </button>
        <button
          onClick={() => copyToClipboard(wallet.publicKey)}
          className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition-colors"
        >
          Copy Address
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <button
              onClick={() => navigate('/')}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-3xl font-bold text-white">🤖 AI Wallet Management</h1>
          </div>
          <p className="text-gray-400">
            Manage AI-controlled wallets and player wallets with AI assistance
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={loadWalletData}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            onClick={createPlayerWallet}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? 'Creating...' : 'Create Player Wallet'}</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Wallet className="w-8 h-8 text-purple-400" />
            <div>
              <p className="text-2xl font-bold text-white">{stats.totalWallets + playerWallets.length}</p>
              <p className="text-sm text-gray-400">Total Wallets</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-green-400" />
            <div>
              <p className="text-2xl font-bold text-white">
                {(stats.totalBalance + playerWallets.reduce((sum, w) => sum + (w.balance || 0), 0)).toFixed(2)}
              </p>
              <p className="text-sm text-gray-400">Total Balance (SOL)</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-8 h-8 text-blue-400" />
            <div>
              <p className="text-2xl font-bold text-white">{stats.totalBets}</p>
              <p className="text-sm text-gray-400">Total Bets Placed</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Zap className="w-8 h-8 text-yellow-400" />
            <div>
              <p className="text-lg font-bold text-white">
                {stats.activeSimulation ? 'Active' : 'Inactive'}
              </p>
              <p className="text-sm text-gray-400">AI Simulation</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Wallets Section */}
      <div>
        <div className="flex items-center space-x-3 mb-4">
          <Bot className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">AI Bot Wallets</h2>
          <div className="text-sm text-gray-400">({aiWallets.length} wallets)</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {aiWallets.map((wallet, index) => (
            <WalletCard key={index} wallet={wallet} type="ai" />
          ))}
        </div>
      </div>

      {/* Player Wallets Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Users className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">AI-Managed Player Wallets</h2>
            <div className="text-sm text-gray-400">({playerWallets.length} wallets)</div>
          </div>
        </div>
        
        {playerWallets.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Player Wallets</h3>
            <p className="text-gray-400 mb-4">
              Create AI-managed wallets for players who opt-in to automated wallet management.
            </p>
            <button
              onClick={createPlayerWallet}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors"
            >
              Create First Player Wallet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playerWallets.map((wallet) => (
              <WalletCard key={wallet.id} wallet={wallet} type="player" />
            ))}
          </div>
        )}
      </div>

      {/* Treasury Info */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-400 mb-3">Treasury Wallet Information</h3>
        <p className="text-gray-300 mb-3">
          Fund the treasury wallet to enable automatic wallet funding and AI operations:
        </p>
        <div className="bg-gray-900 p-3 rounded border font-mono text-sm text-white mb-3">
          2VCT2zqy9mSySsuaXjX6prZi41Ake2bPDgy4UGdywwJh
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-400">
          <a 
            href="https://faucet.solana.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            🚰 Solana Devnet Faucet
          </a>
          <span>•</span>
          <span>Request 2-5 SOL for testing</span>
        </div>
      </div>
    </div>
  )
}

export default AIWalletDashboard
