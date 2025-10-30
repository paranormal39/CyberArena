import React, { useState, useEffect } from 'react'
import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Clock, 
  Users,
  Zap,
  CheckCircle,
  AlertCircle,
  Loader
} from 'lucide-react'

const GladiatorPoolBetting = ({ walletAddress, walletBalance }) => {
  const [pools, setPools] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPool, setSelectedPool] = useState(null)
  const [betSide, setBetSide] = useState('for')
  const [betAmount, setBetAmount] = useState(0.01)
  const [betting, setBetting] = useState(false)
  const [lastBet, setLastBet] = useState(null)

  useEffect(() => {
    loadPools()
    const interval = setInterval(loadPools, 10000) // Refresh every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const loadPools = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/gladiator-pools')
      const data = await response.json()
      if (data.success) {
        setPools(data.pools.filter(pool => pool.status === 'open'))
      }
    } catch (error) {
      console.error('Failed to load pools:', error)
    } finally {
      setLoading(false)
    }
  }

  const placeBet = async () => {
    if (!selectedPool || !walletAddress || betting) return
    
    setBetting(true)
    try {
      // For demo purposes, we'll simulate the bet
      // In a real implementation, this would use Phantom wallet to sign a transaction
      
      const betData = {
        poolId: selectedPool.market_id,
        walletAddress: walletAddress,
        side: betSide,
        amount: betAmount,
        isAI: false
      }

      // Simulate transaction delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Update pool locally for demo
      const updatedPools = pools.map(pool => {
        if (pool.market_id === selectedPool.market_id) {
          const updated = { ...pool }
          if (betSide === 'for') {
            updated.pool.for_total += betAmount
          } else {
            updated.pool.against_total += betAmount
          }
          return updated
        }
        return pool
      })
      
      setPools(updatedPools)
      setLastBet({ pool: selectedPool.challenger.handle, side: betSide, amount: betAmount })
      setSelectedPool(null)
      
    } catch (error) {
      console.error('Bet failed:', error)
      alert('Bet failed: ' + error.message)
    } finally {
      setBetting(false)
    }
  }

  const formatTimeLeft = (expiresAt) => {
    const now = new Date()
    const expires = new Date(expiresAt)
    const diff = expires - now
    
    if (diff <= 0) return 'Expired'
    
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    }
    return `${minutes}m`
  }

  if (!walletAddress) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 text-center">
        <AlertCircle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Connect Wallet to Bet</h3>
        <p className="text-gray-400">
          Connect your Phantom wallet to participate in gladiator pools
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 text-center">
        <Loader className="w-8 h-8 text-blue-400 mx-auto mb-4 animate-spin" />
        <p className="text-gray-400">Loading gladiator pools...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
              <Target className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Gladiator Protocol</h2>
              <p className="text-gray-400">Bet on player challenges</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Your Balance</p>
            <p className="text-lg font-semibold text-white">
              {walletBalance ? `${walletBalance.toFixed(3)} SOL` : 'Loading...'}
            </p>
          </div>
        </div>

        {lastBet && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-green-400 text-sm">
                Successfully bet {lastBet.amount} SOL {lastBet.side.toUpperCase()} {lastBet.pool}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Active Pools */}
      <div className="grid gap-4">
        {pools.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 text-center">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Active Pools</h3>
            <p className="text-gray-400">
              Create a new gladiator pool or wait for others to create challenges
            </p>
          </div>
        ) : (
          pools.map((pool) => (
            <div key={pool.market_id} className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {pool.challenger.handle}
                  </h3>
                  <p className="text-gray-400 text-sm mb-2">{pool.game}</p>
                  <p className="text-white">
                    {typeof pool.objective === 'string' 
                      ? pool.objective 
                      : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective'
                    }
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 text-sm text-gray-400 mb-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatTimeLeft(pool.expires_at)}</span>
                  </div>
                  <div className="text-sm text-gray-400">
                    Confidence: {Math.round(pool.confidence * 100)}%
                  </div>
                </div>
              </div>

              {/* Pool Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-green-400 font-medium">FOR</span>
                    </div>
                    <span className="text-white font-semibold">
                      {pool.pool.for_total.toFixed(3)} SOL
                    </span>
                  </div>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingDown className="w-4 h-4 text-red-400" />
                      <span className="text-red-400 font-medium">AGAINST</span>
                    </div>
                    <span className="text-white font-semibold">
                      {pool.pool.against_total.toFixed(3)} SOL
                    </span>
                  </div>
                </div>
              </div>

              {/* Betting Interface */}
              <div className="border-t border-gray-700 pt-4">
                <button
                  onClick={() => setSelectedPool(selectedPool?.market_id === pool.market_id ? null : pool)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <Coins className="w-4 h-4" />
                  <span>Place Bet</span>
                </button>
              </div>

              {/* Bet Form */}
              {selectedPool?.market_id === pool.market_id && (
                <div className="mt-4 p-4 bg-gray-900 rounded-lg border border-gray-600">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button
                      onClick={() => setBetSide('for')}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        betSide === 'for'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      Bet FOR
                    </button>
                    <button
                      onClick={() => setBetSide('against')}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        betSide === 'against'
                          ? 'bg-red-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      Bet AGAINST
                    </button>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm text-gray-400 mb-2">
                      Bet Amount (SOL)
                    </label>
                    <input
                      type="number"
                      min="0.001"
                      max={walletBalance || 0}
                      step="0.001"
                      value={betAmount}
                      onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={placeBet}
                      disabled={betting || betAmount <= 0 || betAmount > (walletBalance || 0)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                    >
                      {betting ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          <span>Placing Bet...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4" />
                          <span>Confirm Bet</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setSelectedPool(null)}
                      className="px-4 py-2 text-gray-400 hover:text-white border border-gray-600 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default GladiatorPoolBetting
