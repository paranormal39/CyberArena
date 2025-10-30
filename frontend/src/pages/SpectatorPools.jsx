import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { initializeDemoPools } from '../utils/demoData'
import { 
  Users, 
  Trophy, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  Zap,
  AlertCircle,
  CheckCircle,
  Bot,
  Star,
  Award,
  Timer,
  Target,
  ArrowLeft,
  RefreshCw
} from 'lucide-react'

const SpectatorPools = () => {
  const navigate = useNavigate()
  const [gladiatorPools, setGladiatorPools] = useState([])
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedPool, setSelectedPool] = useState(null)
  const [betAmount, setBetAmount] = useState(0.1)
  const [showCreatePool, setShowCreatePool] = useState(false)
  const [newPool, setNewPool] = useState({
    game: 'Apex Legends',
    objective: '',
    confidence: 0.75,
    handle: '',
    escrowAmount: 0.05
  })

  useEffect(() => {
    loadUserProfile()
    loadGladiatorPools()
    
    // Auto-refresh pools every 30 seconds
    const interval = setInterval(() => {
      loadGladiatorPools()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const loadUserProfile = () => {
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }

  const loadGladiatorPools = async () => {
    try {
      console.log('🔄 Loading gladiator pools from API...')
      // Add cache-busting timestamp to prevent caching issues
      const timestamp = Date.now()
      const response = await fetch(`http://localhost:3000/api/gladiator-pools?t=${timestamp}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache'
        }
      })
      
      if (response.ok) {
        const result = await response.json()
        console.log('🔍 Full API response:', result)
        
        if (result.success && result.pools) {
          console.log(`✅ Loaded ${result.pools.length} pools from API`)
          
          // Debug: Log each pool's status
          result.pools.forEach((pool, index) => {
            console.log(`Pool ${index + 1}: ${pool.challenger?.handle || 'Unknown'} - Status: ${pool.status}`)
          })
          
          const openPools = result.pools.filter(pool => pool.status === 'open')
          console.log(`🎯 Filtered to ${openPools.length} open pools`)
          setGladiatorPools(openPools)
        } else {
          console.log('⚠️ API response format unexpected:', result)
          setGladiatorPools([])
        }
      } else {
        console.error('❌ API request failed:', response.status, response.statusText)
        setGladiatorPools([])
      }
    } catch (error) {
      console.error('❌ Failed to load pools from API:', error)
      setGladiatorPools([])
    }
  }

  const initializeEnhancedDemoPools = () => {
    const existingPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
    
    // If no pools exist, create some AI-generated ones for solo testing
    if (existingPools.length === 0) {
      const aiGeneratedPools = [
        {
          market_id: `ai_pool_${Date.now()}_1`,
          challenger: {
            handle: "CyberNinja_AI",
            user_id: "ai_challenger_1",
            wallet: "ai_wallet_1"
          },
          game: "Apex Legends",
          objective: {
            type: "placement_and_kills",
            params: {
              description: "Get Top 5 with 3+ kills in Ranked",
              min_placement: 5,
              min_kills: 3
            }
          },
          confidence: {
            self_confidence: 0.75,
            reasoning: "Strong mechanical skills, good game sense"
          },
          pool: {
            for_total: 0.15,
            against_total: 0.08
          },
          stakes: [
            {
              side: "for",
              user_id: "spectator_1",
              handle: "BetMaster",
              wallet: "demo_wallet_1",
              amount: 0.15,
              time: new Date(Date.now() - 300000).toISOString()
            },
            {
              side: "against",
              user_id: "spectator_2", 
              handle: "SkepticalSam",
              wallet: "demo_wallet_2",
              amount: 0.08,
              time: new Date(Date.now() - 180000).toISOString()
            }
          ],
          status: "open",
          created_at: new Date(Date.now() - 900000).toISOString(),
          expires_at: new Date(Date.now() + 3600000).toISOString()
        },
        {
          market_id: `ai_pool_${Date.now()}_2`,
          challenger: {
            handle: "ProGamer_Zeus",
            user_id: "ai_challenger_2", 
            wallet: "ai_wallet_2"
          },
          game: "Fortnite",
          objective: {
            type: "victory_royale",
            params: {
              description: "Win a Solo Victory Royale",
              placement: 1
            }
          },
          confidence: {
            self_confidence: 0.85,
            reasoning: "Recent win streak, excellent building skills"
          },
          pool: {
            for_total: 0.25,
            against_total: 0.12
          },
          stakes: [
            {
              side: "for",
              user_id: "spectator_3",
              handle: "TrustingTom",
              wallet: "demo_wallet_3", 
              amount: 0.25,
              time: new Date(Date.now() - 450000).toISOString()
            },
            {
              side: "against",
              user_id: "spectator_4",
              handle: "DoubtfulDave",
              wallet: "demo_wallet_4",
              amount: 0.12,
              time: new Date(Date.now() - 120000).toISOString()
            }
          ],
          status: "open",
          created_at: new Date(Date.now() - 1200000).toISOString(),
          expires_at: new Date(Date.now() + 2700000).toISOString()
        }
      ]

      // Calculate odds for each pool
      aiGeneratedPools.forEach(pool => {
        pool.odds = calculatePoolOdds(
          pool.pool.for_total,
          pool.pool.against_total,
          pool.confidence
        )
      })

      localStorage.setItem('gladiatorPools', JSON.stringify(aiGeneratedPools))
      return aiGeneratedPools
    }
    
    return existingPools
  }

  const refreshPools = () => {
    setRefreshing(true)
    setTimeout(() => {
      loadGladiatorPools()
      setRefreshing(false)
    }, 1000)
  }

  const calculatePoolOdds = (forPool, againstPool, confidence, priorWeight = 0.35) => {
    const pPrior = Math.max(0.05, Math.min(0.95, 0.05 + 0.9 * confidence))
    const totalPool = forPool + againstPool
    const pPool = totalPool === 0 ? 0.5 : forPool / totalPool
    const p = Math.max(0.05, Math.min(0.95, priorWeight * pPrior + (1 - priorWeight) * pPool))
    
    return {
      probability: p,
      oddsFor: 1 / p,
      oddsAgainst: 1 / (1 - p),
      multiplierFor: (1 / p) * 0.98,
      multiplierAgainst: (1 / (1 - p)) * 0.98
    }
  }

  const joinGladiatorPool = async (marketId, side, amount) => {
    if (!userProfile) {
      alert('Please create an account first!')
      navigate('/create-account')
      return
    }

    setLoading(true)
    try {
      // First validate balance and process Solana transaction
      const walletAddress = userProfile.walletAddress || 'demo_wallet'
      
      // Check balance before betting
      const balanceResponse = await fetch(`/api/wallet/validate-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: walletAddress,
          betAmount: amount
        })
      })

      const balanceCheck = await balanceResponse.json()
      
      if (!balanceCheck.hasBalance) {
        throw new Error(`Insufficient balance. Need ${balanceCheck.requiredAmount?.toFixed(4)} SOL, have ${balanceCheck.currentBalance?.toFixed(4)} SOL`)
      }

      // Process the bet with charity fee
      const betResponse = await fetch('/api/wallet/place-bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerWallet: walletAddress,
          betAmount: amount
        })
      })

      const betResult = await betResponse.json()
      
      if (!betResult.success) {
        throw new Error(betResult.error || 'Failed to process bet transaction')
      }

      // Update local pool data
      const pools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
      const poolIndex = pools.findIndex(p => p.market_id === marketId)
      
      if (poolIndex === -1) {
        throw new Error('Pool not found')
      }

      const pool = pools[poolIndex]
      
      // Add stake with transaction info
      pool.stakes.push({
        side: side,
        user_id: userProfile.id || 'demo_user',
        handle: userProfile.username || 'Anonymous',
        wallet: walletAddress,
        amount: amount,
        time: new Date().toISOString(),
        transaction: betResult.signature || 'demo_tx',
        charityDonation: betResult.charityDonation
      })

      // Update pool totals
      if (side === 'for') {
        pool.pool.for_total += amount
      } else {
        pool.pool.against_total += amount
      }

      // Recalculate odds
      pool.odds = calculatePoolOdds(
        pool.pool.for_total, 
        pool.pool.against_total, 
        pool.confidence
      )

      pools[poolIndex] = pool
      localStorage.setItem('gladiatorPools', JSON.stringify(pools))
      setGladiatorPools(pools.filter(p => p.status === 'open'))

      // Show success message with charity info
      const charityInfo = betResult.charityDonation 
        ? `\n💝 ${betResult.charityDonation.amount} SOL donated to ${betResult.charityDonation.charity}`
        : ''
      
      alert(`🎯 Gladiator Pool Bet Placed!\n\nBetting ${amount} SOL ${side === 'for' ? 'FOR' : 'AGAINST'} ${pool.challenger.handle}\nNew odds: ${side === 'for' ? pool.odds.multiplierFor.toFixed(2) : pool.odds.multiplierAgainst.toFixed(2)}x${charityInfo}`)
      
      setSelectedPool(null)
      setBetAmount(0.1)
      
    } catch (error) {
      console.error('Pool join error:', error)
      alert('❌ Failed to join pool: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const createGladiatorPool = async () => {
    // 1. Check if user has an account
    if (!userProfile) {
      alert('⚠️ Please create an account first!')
      navigate('/create-account')
      return
    }

    // 2. Validate form fields
    if (!newPool.objective.trim()) {
      alert('⚠️ Please fill in the objective field')
      return
    }

    // 3. Check if profile has a name set
    const profileName = userProfile?.username || userProfile?.handle || userProfile?.name
    if (!profileName) {
      alert('❌ Profile name not set!\n\nPlease update your profile with a username/handle before creating pools.\n\nYour pools will use "Anonymous" as the challenger name.')
    }

    // 3. Check wallet connection
    if (!userProfile.walletAddress) {
      alert('💰 Wallet Required!\n\nYou need to connect a Phantom wallet or create an AI wallet to create gladiator pools.\n\nPlease connect your wallet first.')
      // Trigger wallet connection flow
      return
    }

    // 4. Validate escrow amount
    if (!newPool.escrowAmount || newPool.escrowAmount <= 0) {
      alert('⚠️ Please set a valid escrow amount (minimum 0.01 SOL)')
      return
    }

    // 5. Check wallet balance
    try {
      const balanceResponse = await fetch(`/api/treasury/balance/${userProfile.walletAddress}`)
      const balanceData = await balanceResponse.json()
      
      if (!balanceData.success || balanceData.balance < newPool.escrowAmount) {
        alert(`💰 Insufficient Funds!\n\nRequired: ${newPool.escrowAmount} SOL\nAvailable: ${balanceData.balance || 0} SOL\n\nPlease add more SOL to your wallet or reduce the escrow amount.`)
        return
      }
    } catch (error) {
      console.error('Balance check failed:', error)
      alert('❌ Unable to verify wallet balance. Please try again.')
      return
    }

    setLoading(true)
    try {
      const challengerName = userProfile?.username || userProfile?.handle || userProfile?.name || newPool.handle || 'Anonymous'
      
      const poolData = {
        challenger: {
          handle: challengerName,
          user_id: userProfile?.id || userProfile?.user_id || 'demo_user',
          wallet: userProfile?.walletAddress || userProfile?.wallet
        },
        game: newPool.game,
        objective: newPool.objective,
        confidence: newPool.confidence,
        escrowAmount: newPool.escrowAmount,
        requireEscrow: true // Flag to ensure escrow is processed
      }

      // Create pool via API with full validation and escrow
      console.log('🏟️ Creating gladiator pool with escrow validation:', poolData)
      
      const response = await fetch('http://localhost:3000/api/gladiator-pools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(poolData)
      })

      const result = await response.json()
      
      if (result.success) {
        // Pool created successfully with escrow
        const escrowInfo = result.escrowInfo || {}
        const transaction = escrowInfo.transaction || {}
        
        let successMsg = `🎯 Gladiator Pool Created Successfully!\n\n`
        successMsg += `Challenger: ${newPool.handle}\n`
        successMsg += `Objective: ${newPool.objective}\n`
        successMsg += `Confidence: ${Math.round(newPool.confidence * 100)}%\n`
        
        if (transaction.signature) {
          successMsg += `\n💰 Escrow: ${newPool.escrowAmount} SOL\n`
          successMsg += `Status: ${transaction.status || 'completed'}\n`
          successMsg += `Transaction: ${transaction.signature}\n`
        }
        
        successMsg += `\n🤖 AI spectators will start betting within 2-3 minutes!`
        
        alert(successMsg)
        
        // Reset form
        setNewPool({
          handle: '',
          game: 'Apex Legends',
          objective: '',
          confidence: 0.7,
          escrowAmount: 0.05
        })
        setShowCreatePool(false)
        
        // Refresh pools list immediately and force reload
        setTimeout(() => {
          loadGladiatorPools()
        }, 500)
        
        // Also refresh after a short delay to catch any async updates
        setTimeout(() => {
          loadGladiatorPools()
        }, 2000)
        
      } else {
        // Handle specific error cases
        let errorMsg = '❌ Failed to Create Pool\n\n'
        
        if (result.error.includes('wallet connection')) {
          errorMsg += '💰 Wallet Connection Required!\n\n'
          errorMsg += 'Please connect your Phantom wallet or create an AI wallet to participate in gladiator pools.'
        } else if (result.error.includes('Insufficient funds')) {
          errorMsg += '💸 Insufficient Funds!\n\n'
          errorMsg += result.error + '\n\n'
          errorMsg += 'Please add more SOL to your wallet or reduce the escrow amount.'
        } else if (result.error.includes('balance')) {
          errorMsg += '🔍 Balance Check Failed!\n\n'
          errorMsg += 'Unable to verify your wallet balance. Please check your connection and try again.'
        } else {
          errorMsg += result.error
        }
        
        alert(errorMsg)
      }  
      loadGladiatorPools()
      
    } catch (error) {
      console.error('Create pool error:', error)
      alert('❌ Failed to create pool: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const getTrustLevel = (confidence) => {
    if (confidence >= 0.9) return { label: 'Highly Confident', color: 'text-green-400', bg: 'bg-green-400/10' }
    if (confidence >= 0.75) return { label: 'Very Confident', color: 'text-blue-400', bg: 'bg-blue-400/10' }
    if (confidence >= 0.6) return { label: 'Confident', color: 'text-yellow-400', bg: 'bg-yellow-400/10' }
    if (confidence >= 0.4) return { label: 'Moderate', color: 'text-orange-400', bg: 'bg-orange-400/10' }
    return { label: 'Low Confidence', color: 'text-red-400', bg: 'bg-red-400/10' }
  }

  const getTimeAgo = (timestamp) => {
    const now = new Date()
    const created = new Date(timestamp)
    const diffMinutes = Math.floor((now - created) / (1000 * 60))
    
    if (diffMinutes < 1) return 'Just now'
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`
    return `${Math.floor(diffMinutes / 1440)}d ago`
  }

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
            <h1 className="text-3xl font-bold text-white">👥 Spectator Pools</h1>
          </div>
          <p className="text-gray-400">
            Bet for or against challengers in active Gladiator Pools
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={refreshPools}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <div className="text-right">
            <div className="text-sm text-gray-400">Active Pools</div>
            <div className="text-xl font-bold text-white">{gladiatorPools.length}</div>
          </div>
        </div>
      </div>

      {/* Pool Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Trophy className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{gladiatorPools.length}</p>
              <p className="text-sm text-gray-400">Active Pools</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {gladiatorPools.reduce((acc, pool) => acc + pool.pool.for_total + pool.pool.against_total, 0).toFixed(2)}
              </p>
              <p className="text-sm text-gray-400">Total Volume (SOL)</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {gladiatorPools.reduce((acc, pool) => acc + pool.stakes.length, 0)}
              </p>
              <p className="text-sm text-gray-400">Total Bets</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {gladiatorPools.length > 0 ? 
                  (gladiatorPools.reduce((acc, pool) => acc + pool.confidence, 0) / gladiatorPools.length * 100).toFixed(0) + '%'
                  : '0%'
                }
              </p>
              <p className="text-sm text-gray-400">Avg Confidence</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Pools */}
      {gladiatorPools.length === 0 ? (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
          <div className="text-6xl mb-4">🏺</div>
          <h3 className="text-xl font-semibold text-white mb-2">No Active Pools</h3>
          <p className="text-gray-400 mb-6">
            There are no active Gladiator Pools at the moment. Check back later or create your own!
          </p>
          <div className="mb-4">
            <button
              onClick={() => {
                console.log('🔄 Manual refresh clicked')
                loadGladiatorPools()
              }}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors mr-4"
            >
              🔄 Force Refresh Pools
            </button>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => navigate('/betting')}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              Place Confidence Bet
            </button>
            <button
              onClick={() => setShowCreatePool(true)}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors"
            >
              Create Gladiator Pool
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {gladiatorPools.map(pool => {
            const trustLevel = getTrustLevel(pool.confidence)
            const totalPool = (pool.pool?.for_total || 0) + (pool.pool?.against_total || 0)
            
            return (
              <div key={pool.market_id} className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition-colors">
                {/* Pool Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-bold text-white text-lg">{pool.challenger.handle}</h3>
                      <Bot className="w-4 h-4 text-purple-400" />
                    </div>
                    <p className="text-sm text-gray-400">{pool.game}</p>
                    <p className="text-sm text-purple-400 font-medium">
                      {typeof pool.objective === 'string' 
                        ? pool.objective 
                        : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective'
                      }
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Created</div>
                    <div className="text-sm text-gray-300">{getTimeAgo(pool.created_at)}</div>
                  </div>
                </div>

                {/* Confidence Badge */}
                <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs mb-4 ${trustLevel.bg}`}>
                  <Star className={`w-3 h-3 ${trustLevel.color}`} />
                  <span className={trustLevel.color}>
                    {Math.round(pool.confidence * 100)}% - {trustLevel.label}
                  </span>
                </div>

                {/* Pool Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-green-400">FOR Pool</span>
                      <CheckCircle className="w-3 h-3 text-green-400" />
                    </div>
                    <div className="text-lg font-bold text-white">{pool.pool.for_total.toFixed(3)} SOL</div>
                    <div className="text-xs text-green-400">{pool.odds.multiplierFor.toFixed(2)}x payout</div>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-red-400">AGAINST Pool</span>
                      <AlertCircle className="w-3 h-3 text-red-400" />
                    </div>
                    <div className="text-lg font-bold text-white">{pool.pool.against_total.toFixed(3)} SOL</div>
                    <div className="text-xs text-red-400">{pool.odds.multiplierAgainst.toFixed(2)}x payout</div>
                  </div>
                </div>

                {/* Pool Details */}
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Volume:</span>
                    <span className="text-white font-medium">{totalPool.toFixed(3)} SOL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Bets:</span>
                    <span className="text-white">{pool.stakes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Implied Probability:</span>
                    <span className="text-white">{Math.round(pool.odds.probability * 100)}%</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedPool(pool)}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                  >
                    Place Bet
                  </button>
                  <button
                    onClick={() => {
                      // Show pool details modal
                      const objectiveText = typeof pool.objective === 'string' 
                        ? pool.objective 
                        : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective'
                      alert(`Pool Details:\n\nChallenger: ${pool.challenger.handle}\nObjective: ${objectiveText}\nConfidence: ${Math.round(pool.confidence * 100)}%\nCreated: ${new Date(pool.created_at).toLocaleString()}`)
                    }}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors"
                  >
                    Details
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Betting Modal */}
      {selectedPool && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">
              Bet on {selectedPool.challenger.handle}
            </h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <p className="text-sm text-gray-400 mb-2">Objective</p>
                <p className="text-white">
                  {typeof selectedPool.objective === 'string' 
                    ? selectedPool.objective 
                    : selectedPool.objective?.params?.description || selectedPool.objective?.description || 'Challenge objective'
                  }
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-400 mb-2">Challenger Confidence</p>
                <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs ${getTrustLevel(selectedPool.confidence).bg}`}>
                  <span className={getTrustLevel(selectedPool.confidence).color}>
                    {Math.round(selectedPool.confidence * 100)}%
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bet Amount (SOL)
                </label>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0.01"
                  step="0.01"
                  placeholder="0.1"
                />
                <div className="flex space-x-2 mt-2">
                  {[0.05, 0.1, 0.25, 0.5, 1.0].map(amount => (
                    <button
                      key={amount}
                      onClick={() => setBetAmount(amount)}
                      className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs rounded transition-colors"
                    >
                      {amount}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => joinGladiatorPool(selectedPool.market_id, 'for', betAmount)}
                disabled={loading || !betAmount}
                className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg transition-colors"
              >
                Bet FOR ({selectedPool.odds.multiplierFor.toFixed(2)}x)
              </button>
              <button
                onClick={() => joinGladiatorPool(selectedPool.market_id, 'against', betAmount)}
                disabled={loading || !betAmount}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors"
              >
                Bet AGAINST ({selectedPool.odds.multiplierAgainst.toFixed(2)}x)
              </button>
            </div>

            <button
              onClick={() => setSelectedPool(null)}
              className="w-full mt-3 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Create Pool Modal */}
      {showCreatePool && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">
              Create Gladiator Pool
            </h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Challenger
                </label>
                <div className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-xs font-bold">
                      {(userProfile?.username || userProfile?.handle || userProfile?.name || 'A')[0].toUpperCase()}
                    </div>
                    <span>{userProfile?.username || userProfile?.handle || userProfile?.name || 'Anonymous'}</span>
                    {(!userProfile?.username && !userProfile?.handle && !userProfile?.name) && (
                      <span className="text-xs text-yellow-400 ml-2">(Create profile to set name)</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Game
                </label>
                <select
                  value={newPool.game}
                  onChange={(e) => setNewPool({...newPool, game: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Apex Legends">Apex Legends</option>
                  <option value="Fortnite">Fortnite</option>
                  <option value="Warzone">Warzone</option>
                  <option value="CS2">CS2</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Challenge Objective
                </label>
                <textarea
                  value={newPool.objective}
                  onChange={(e) => setNewPool({...newPool, objective: e.target.value})}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="e.g., Get Top 5 with 3+ kills in Ranked"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confidence Level: {Math.round(newPool.confidence * 100)}%
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="0.95"
                  step="0.05"
                  value={newPool.confidence}
                  onChange={(e) => setNewPool({...newPool, confidence: parseFloat(e.target.value)})}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>50%</span>
                  <span>95%</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Escrow Amount: {newPool.escrowAmount} SOL
                </label>
                <input
                  type="range"
                  min="0.01"
                  max="0.5"
                  step="0.01"
                  value={newPool.escrowAmount}
                  onChange={(e) => setNewPool({...newPool, escrowAmount: parseFloat(e.target.value)})}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0.01 SOL</span>
                  <span>0.5 SOL</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Funds held in escrow until challenge completion
                </p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={createGladiatorPool}
                disabled={loading || !newPool.objective.trim()}
                className="flex-1 px-4 py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-lg transition-colors"
              >
                {loading ? 'Creating...' : 'Create Pool'}
              </button>
              <button
                onClick={() => setShowCreatePool(false)}
                className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SpectatorPools
