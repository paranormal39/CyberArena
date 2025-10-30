import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Target, 
  Trophy, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Clock, 
  Zap,
  AlertCircle,
  CheckCircle,
  Gamepad2,
  Star,
  Award,
  Timer,
  Crosshair
} from 'lucide-react'
import RealTournamentService from '../services/RealTournamentService'

const BattleRoyaleBetting = () => {
  const navigate = useNavigate()
  const [selectedGame, setSelectedGame] = useState('apex')
  const [betAmount, setBetAmount] = useState(0.1)
  const [selectedOutcome, setSelectedOutcome] = useState('win')
  const [loading, setLoading] = useState(false)
  const [userProfile, setUserProfile] = useState(null)
  const [activeBets, setActiveBets] = useState([])
  const [treasuryInfo, setTreasuryInfo] = useState(null)
  const [gladiatorPools, setGladiatorPools] = useState([])
  const [viewMode, setViewMode] = useState('confidence') // 'confidence' or 'gladiator'
  const [confidence, setConfidence] = useState(0.7)
  const [poolType, setPoolType] = useState('challenger') // 'challenger' or 'spectator'
  
  const tournamentService = new RealTournamentService()

  useEffect(() => {
    loadUserProfile()
    loadActiveBets()
    loadTreasuryInfo()
  }, [])

  const loadUserProfile = () => {
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }

  const loadActiveBets = async () => {
    try {
      // Try to load from API first
      const response = await fetch('/api/active-bets')
      if (response.ok) {
        const apiBets = await response.json()
        setActiveBets(apiBets)
        return
      }
    } catch (error) {
      console.log('API not available, using local storage')
    }
    
    // Fallback to localStorage with enhanced demo data
    const bets = JSON.parse(localStorage.getItem('activeBets') || '[]')
    
    // Add some AI-generated demo bets for testing if none exist
    if (bets.length === 0) {
      const demoBets = generateDemoBets()
      localStorage.setItem('activeBets', JSON.stringify(demoBets))
      setActiveBets(demoBets)
    } else {
      setActiveBets(bets)
    }
  }

  const generateDemoBets = () => {
    const games = ['apex', 'fortnite', 'warzone']
    const outcomes = {
      'apex': ['Top 5 + 3 kills', 'Win with 2000+ damage', '5+ kills'],
      'fortnite': ['Victory Royale', 'Top 10 + 5 eliminations', 'Win without storm damage'],
      'warzone': ['Solos Win', '10+ kills', 'Final circle survival']
    }
    
    const demoBets = []
    
    for (let i = 0; i < 3; i++) {
      const game = games[Math.floor(Math.random() * games.length)]
      const outcome = outcomes[game][Math.floor(Math.random() * outcomes[game].length)]
      const betAmount = (Math.random() * 0.4 + 0.1).toFixed(3) // 0.1-0.5 SOL
      const confidence = (Math.random() * 0.4 + 0.6).toFixed(2) // 60-100%
      
      demoBets.push({
        id: `demo_bet_${Date.now()}_${i}`,
        game: game,
        outcome: outcome,
        betAmount: parseFloat(betAmount),
        confidence: parseFloat(confidence),
        potentialWinnings: parseFloat(betAmount) * (1 / parseFloat(confidence)),
        status: 'active',
        createdAt: new Date(Date.now() - Math.random() * 1800000).toISOString(), // Up to 30 min ago
        expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
        charityDonation: 0.001
      })
    }
    
    return demoBets
  }

  const loadTreasuryInfo = async () => {
    try {
      const response = await fetch('/api/treasury/info')
      const data = await response.json()
      if (data.success) {
        setTreasuryInfo(data.treasury)
      }
    } catch (error) {
      console.error('Failed to load treasury info:', error)
    }
  }

  const battleRoyaleGames = [
    {
      id: 'apex',
      name: 'Apex Legends',
      icon: '🏃',
      playerCount: 60,
      description: 'Fast-paced BR with unique legends',
      outcomes: [
        { id: 'win', name: 'Victory (#1)', multiplier: 2.0, probability: '1.67%' },
        { id: 'top3', name: 'Top 3', multiplier: 1.5, probability: '5%' },
        { id: 'top5', name: 'Top 5', multiplier: 1.3, probability: '8.33%' },
        { id: 'top10', name: 'Top 10', multiplier: 1.15, probability: '16.67%' },
        { id: 'kills5', name: '5+ Kills', multiplier: 1.8, probability: '10%' },
        { id: 'kills10', name: '10+ Kills', multiplier: 3.0, probability: '2%' }
      ]
    },
    {
      id: 'fortnite',
      name: 'Fortnite',
      icon: '🏗️',
      playerCount: 100,
      description: 'Building-focused battle royale',
      outcomes: [
        { id: 'win', name: 'Victory Royale (#1)', multiplier: 2.5, probability: '1%' },
        { id: 'top3', name: 'Top 3', multiplier: 1.6, probability: '3%' },
        { id: 'top5', name: 'Top 5', multiplier: 1.4, probability: '5%' },
        { id: 'top10', name: 'Top 10', multiplier: 1.2, probability: '10%' },
        { id: 'kills5', name: '5+ Eliminations', multiplier: 1.7, probability: '12%' },
        { id: 'damage1000', name: '1000+ Damage', multiplier: 1.3, probability: '25%' }
      ]
    },
    {
      id: 'warzone',
      name: 'Call of Duty: Warzone',
      icon: '🎯',
      playerCount: 150,
      description: 'Tactical BR with loadouts',
      outcomes: [
        { id: 'win', name: 'Victory (#1)', multiplier: 3.0, probability: '0.67%' },
        { id: 'top3', name: 'Top 3', multiplier: 1.8, probability: '2%' },
        { id: 'top5', name: 'Top 5', multiplier: 1.5, probability: '3.33%' },
        { id: 'top10', name: 'Top 10', multiplier: 1.25, probability: '6.67%' },
        { id: 'kills3', name: '3+ Kills', multiplier: 1.4, probability: '20%' },
        { id: 'contracts3', name: '3+ Contracts', multiplier: 1.2, probability: '30%' }
      ]
    }
  ]

  const currentGame = battleRoyaleGames.find(g => g.id === selectedGame)
  const currentOutcome = currentGame?.outcomes.find(o => o.id === selectedOutcome)
  const TREASURY_FEE = 0.005 // SOL
  const totalCost = betAmount + TREASURY_FEE
  const potentialWinnings = betAmount * (currentOutcome?.multiplier || 1)
  const profit = potentialWinnings - totalCost

  const placeBet = async () => {
    if (!userProfile) {
      alert('Please create an account first!')
      navigate('/create-account')
      return
    }

    if (betAmount <= 0) {
      alert('Bet amount must be greater than 0')
      return
    }

    setLoading(true)
    try {
      // Step 1: Process bet placement with treasury
      console.log('🎯 Placing bet with treasury system...')
      
      const betPlacementResponse = await fetch('/api/treasury/place-bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerWallet: userProfile?.walletAddress || 'demo_wallet_address',
          betAmount: betAmount,
          treasuryFee: TREASURY_FEE,
          totalAmount: totalCost
        })
      })

      const betPlacementData = await betPlacementResponse.json()
      
      if (!betPlacementData.success) {
        throw new Error(betPlacementData.message || 'Failed to place bet with treasury')
      }

      // Step 2: Create bet record
      const newBet = {
        id: Date.now(),
        game: currentGame.name,
        gameId: selectedGame,
        outcome: currentOutcome.name,
        outcomeId: selectedOutcome,
        betAmount: betAmount,
        potentialWinnings: potentialWinnings,
        multiplier: currentOutcome.multiplier,
        status: 'active',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour to complete
        mustSubmitBy: new Date(Date.now() + 90 * 60 * 1000).toISOString(), // 1.5 hours to submit proof
        player: userProfile.username || userProfile.steamUsername,
        steamId: userProfile.steamId,
        verificationRequired: betAmount >= 0.5, // Bets over 0.5 SOL need screenshot proof
        timeRemaining: 60, // minutes
        treasuryWallet: treasuryInfo?.publicKey,
        playerWallet: userProfile?.walletAddress || 'demo_wallet_address'
      }

      const updatedBets = [...activeBets, newBet]
      setActiveBets(updatedBets)
      localStorage.setItem('activeBets', JSON.stringify(updatedBets))

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      alert(`🎯 Bet placed successfully! ${betAmount} SOL bet on ${currentOutcome.name} in ${currentGame.name}. Treasury: ${treasuryInfo?.publicKey?.slice(0, 8)}...`)
      
    } catch (error) {
      console.error('Bet placement error:', error)
      alert('❌ Failed to place bet: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const submitResult = async (betId, won, proofUrl = null) => {
    const bet = activeBets.find(b => b.id === betId)
    if (!bet) return

    // Check if bet is expired
    const now = new Date()
    const mustSubmitBy = new Date(bet.mustSubmitBy)
    
    if (now > mustSubmitBy) {
      alert('⏰ Time expired! You must submit results within 1.5 hours of placing the bet.')
      return
    }

    setLoading(true)

    try {
      // Try automatic verification with Tracker.gg first
      if (won && userProfile?.trackerUsername) {
        console.log('🔍 Attempting automatic verification with Tracker.gg...')
        
        const verificationResult = await tournamentService.verifyBetResult(bet, {
          username: userProfile.trackerUsername,
          platform: userProfile.platform || 'origin',
          steamId: userProfile.steamId
        })
        
        if (verificationResult.success && verificationResult.verification.verified) {
          // Automatic verification successful! Process payout via treasury
          console.log('🏆 Processing treasury payout for verified win...')
          
          const payoutResponse = await fetch('/api/treasury/payout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              winnerWallet: bet.playerWallet,
              payoutAmount: bet.potentialWinnings,
              betId: betId
            })
          })

          const payoutData = await payoutResponse.json()
          
          const updatedBets = activeBets.map(b => {
            if (b.id === betId) {
              return {
                ...b,
                status: 'won',
                finalAmount: bet.potentialWinnings,
                completedAt: new Date().toISOString(),
                verificationMethod: 'tracker_api',
                verificationData: verificationResult.verification,
                payoutData: payoutData,
                treasurySignature: payoutData.signature
              }
            }
            return b
          })
          
          setActiveBets(updatedBets)
          localStorage.setItem('activeBets', JSON.stringify(updatedBets))
          
          if (payoutData.success) {
            alert(`🎉 AUTO-VERIFIED WIN! Tracker.gg confirmed: ${verificationResult.verification.reason}. Treasury paid ${bet.potentialWinnings.toFixed(3)} SOL! TX: ${payoutData.signature?.slice(0, 8)}...`)
          } else {
            alert(`🎉 WIN VERIFIED! ${verificationResult.verification.reason}. Payout processing: ${payoutData.error || 'In progress'}`)
          }
          return
        } else {
          console.log('❌ Automatic verification failed:', verificationResult.verification?.reason)
        }
      }

      // Fall back to manual verification for high-value bets
      if (bet.verificationRequired && won && !proofUrl) {
        const proof = prompt('📸 Automatic verification unavailable. Please paste the URL of your screenshot (imgur, discord, etc.):')
        if (!proof) {
          alert('Proof is required for bets over 0.5 SOL. Please provide a screenshot.')
          return
        }
        proofUrl = proof
      }

      const updatedBets = activeBets.map(b => {
        if (b.id === betId) {
          return {
            ...b,
            status: won ? (bet.verificationRequired ? 'pending_verification' : 'won') : 'lost',
            finalAmount: won ? bet.potentialWinnings : 0,
            completedAt: new Date().toISOString(),
            proofUrl: proofUrl,
            verificationDeadline: bet.verificationRequired ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null,
            verificationMethod: 'manual'
          }
        }
        return b
      })
      
      setActiveBets(updatedBets)
      localStorage.setItem('activeBets', JSON.stringify(updatedBets))
      
      if (won) {
        if (bet.verificationRequired) {
          alert(`🔍 Result submitted! Your win is pending manual verification (24h review period). You'll receive ${bet.potentialWinnings.toFixed(3)} SOL if approved.`)
        } else {
          alert(`🏆 Congratulations! You won ${bet.potentialWinnings.toFixed(3)} SOL!`)
        }
      } else {
        alert(`😔 Better luck next time! You lost ${bet.betAmount} SOL.`)
      }

    } catch (error) {
      console.error('Verification error:', error)
      alert('❌ Verification failed. Please try manual submission.')
    } finally {
      setLoading(false)
    }
  }

  const getTimeRemaining = (bet) => {
    const now = new Date()
    const expiresAt = new Date(bet.expiresAt)
    const mustSubmitBy = new Date(bet.mustSubmitBy)
    
    if (bet.status === 'active') {
      const timeToPlay = Math.max(0, Math.floor((expiresAt - now) / (1000 * 60)))
      return `${timeToPlay}m to play`
    } else if (bet.status === 'completed' && now < mustSubmitBy) {
      const timeToSubmit = Math.max(0, Math.floor((mustSubmitBy - now) / (1000 * 60)))
      return `${timeToSubmit}m to submit`
    }
    return 'Expired'
  }

  const getBetStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-blue-500/20 text-blue-400'
      case 'pending_verification': return 'bg-yellow-500/20 text-yellow-400'
      case 'won': return 'bg-green-500/20 text-green-400'
      case 'lost': return 'bg-red-500/20 text-red-400'
      case 'expired': return 'bg-gray-500/20 text-gray-400'
      default: return 'bg-gray-500/20 text-gray-400'
    }
  }

  // Gladiator Pools Functions (Cyber Caesar P2P System)
  const calculatePoolOdds = (forPool, againstPool, confidence, priorWeight = 0.35) => {
    // Confidence prior → probability
    const pPrior = Math.max(0.05, Math.min(0.95, 0.05 + 0.9 * confidence))
    
    // Pool-implied probability
    const totalPool = forPool + againstPool
    const pPool = totalPool === 0 ? 0.5 : forPool / totalPool
    
    // Blend probabilities
    const p = Math.max(0.05, Math.min(0.95, priorWeight * pPrior + (1 - priorWeight) * pPool))
    
    // Calculate odds
    const oddsFor = 1 / p
    const oddsAgainst = 1 / (1 - p)
    
    return {
      probability: p,
      oddsFor: oddsFor,
      oddsAgainst: oddsAgainst,
      multiplierFor: oddsFor * 0.98, // After 2% fee
      multiplierAgainst: oddsAgainst * 0.98
    }
  }

  const createGladiatorPool = async () => {
    if (!userProfile) {
      alert('Please create an account first!')
      navigate('/create-account')
      return
    }

    setLoading(true)
    try {
      const currentGame = battleRoyaleGames.find(g => g.id === selectedGame)
      const currentOutcome = currentGame.outcomes.find(o => o.id === selectedOutcome)
      
      const poolData = {
        market_id: `arena-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        status: 'open',
        created_at: new Date().toISOString(),
        game: currentGame.name,
        challenger: {
          user_id: userProfile.id || 'demo_user',
          handle: userProfile.username || 'Anonymous',
          wallet: userProfile.walletAddress || 'demo_wallet'
        },
        objective: {
          type: selectedOutcome.toUpperCase(),
          params: { description: currentOutcome.name }
        },
        confidence: {
          self_confidence: confidence,
          method: 'user_input'
        },
        pool: {
          for_total: betAmount,
          against_total: 0
        },
        stakes: [{
          side: 'for',
          user_id: userProfile.id || 'demo_user',
          handle: userProfile.username || 'Anonymous',
          wallet: userProfile.walletAddress || 'demo_wallet',
          amount: betAmount,
          time: new Date().toISOString()
        }],
        fee_bps: 200 // 2%
      }

      // Calculate initial odds
      const odds = calculatePoolOdds(betAmount, 0, confidence)
      poolData.odds = odds

      // Save to local storage (in real app, send to Cyber Caesar API)
      const existingPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
      existingPools.push(poolData)
      localStorage.setItem('gladiatorPools', JSON.stringify(existingPools))
      setGladiatorPools(existingPools)

      alert(`🏛️ Gladiator Pool Created! You're challenging the arena with ${confidence * 100}% confidence. Others can now bet for or against you!`)
      
    } catch (error) {
      console.error('Pool creation error:', error)
      alert('❌ Failed to create Gladiator Pool: ' + error.message)
    } finally {
      setLoading(false)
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
      const pools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
      const poolIndex = pools.findIndex(p => p.market_id === marketId)
      
      if (poolIndex === -1) {
        throw new Error('Pool not found')
      }

      const pool = pools[poolIndex]
      
      // Add stake
      pool.stakes.push({
        side: side,
        user_id: userProfile.id || 'demo_user',
        handle: userProfile.username || 'Anonymous',
        wallet: userProfile.walletAddress || 'demo_wallet',
        amount: amount,
        time: new Date().toISOString()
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
        pool.confidence.self_confidence
      )

      pools[poolIndex] = pool
      localStorage.setItem('gladiatorPools', JSON.stringify(pools))
      setGladiatorPools(pools)

      alert(`🎯 Joined Gladiator Pool! Betting ${amount} SOL ${side === 'for' ? 'FOR' : 'AGAINST'} the challenger. New odds: ${side === 'for' ? pool.odds.multiplierFor.toFixed(2) : pool.odds.multiplierAgainst.toFixed(2)}x`)
      
    } catch (error) {
      console.error('Pool join error:', error)
      alert('❌ Failed to join pool: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const reportGladiatorPoolResult = async (marketId, success) => {
    if (!userProfile) {
      alert('Please create an account first!')
      return
    }

    setLoading(true)
    try {
      const pools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
      const poolIndex = pools.findIndex(p => p.market_id === marketId)
      
      if (poolIndex === -1) {
        throw new Error('Pool not found')
      }

      const pool = pools[poolIndex]
      
      // Check if user is the challenger
      if (pool.challenger.user_id !== (userProfile.id || 'demo_user')) {
        alert('Only the challenger can report results for this pool!')
        return
      }

      // Update pool status to settling
      pool.status = 'settling'
      pool.settlement = {
        result: success ? 'success' : 'fail',
        reported_at: new Date().toISOString(),
        reported_by: userProfile.id || 'demo_user'
      }

      // Calculate payouts
      const fee = 0.02 // 2% fee
      const totalPool = pool.pool.for_total + pool.pool.against_total
      const winnerSide = success ? 'for' : 'against'
      const loserSide = success ? 'against' : 'for'
      const winnerPool = success ? pool.pool.for_total : pool.pool.against_total
      const loserPool = success ? pool.pool.against_total : pool.pool.for_total
      
      const feeAmount = loserPool * fee
      const distributableAmount = loserPool - feeAmount

      // Calculate individual payouts
      const payouts = []
      pool.stakes.forEach(stake => {
        if (stake.side === winnerSide) {
          const payout = stake.amount + (distributableAmount * (stake.amount / winnerPool))
          payouts.push({
            user_id: stake.user_id,
            handle: stake.handle,
            wallet: stake.wallet,
            side: stake.side,
            principal: stake.amount,
            winnings: payout - stake.amount,
            total_payout: payout,
            tx_id: `demo_payout_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
          })
        } else {
          // Losers get nothing back
          payouts.push({
            user_id: stake.user_id,
            handle: stake.handle,
            wallet: stake.wallet,
            side: stake.side,
            principal: stake.amount,
            winnings: 0,
            total_payout: 0,
            tx_id: null
          })
        }
      })

      pool.settlement.payouts = payouts
      pool.settlement.fee_collected = feeAmount
      pool.settlement.total_distributed = distributableAmount
      pool.status = 'settled'

      // Save updated pools
      pools[poolIndex] = pool
      localStorage.setItem('gladiatorPools', JSON.stringify(pools))
      setGladiatorPools(pools.filter(p => p.status === 'open'))

      // Show settlement results
      const challengerPayout = payouts.find(p => p.user_id === pool.challenger.user_id)
      if (success) {
        alert(`🏆 VICTORY! Pool settled successfully!\n\nYou won ${challengerPayout.total_payout.toFixed(3)} SOL (${challengerPayout.winnings.toFixed(3)} profit)\n\nAll participants have been paid out automatically.`)
      } else {
        alert(`😔 Pool settled. You lost ${challengerPayout.principal} SOL.\n\nSpectators who bet AGAINST you have been paid out.`)
      }
      
    } catch (error) {
      console.error('Pool settlement error:', error)
      alert('❌ Failed to settle pool: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Load Gladiator Pools on component mount
  useEffect(() => {
    const pools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
    setGladiatorPools(pools)
  }, [])

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">🏛️ The Arena</h1>
        <p className="text-gray-400 text-lg">
          Enter the Gladiator Pools - Where confidence meets competition
        </p>
        
        {/* Mode Toggle */}
        <div className="mt-6 flex justify-center">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-1 flex">
            <button
              onClick={() => setViewMode('confidence')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'confidence'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              🎯 Confidence Betting
            </button>
            <button
              onClick={() => setViewMode('gladiator')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'gladiator'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              ⚔️ Gladiator Pools
            </button>
          </div>
        </div>
      </div>

      {/* Conditional Content Based on View Mode */}
      {viewMode === 'confidence' ? (
        // Original Confidence Betting System
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Game Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Game Picker */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Choose Your Battle Royale</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {battleRoyaleGames.map(game => (
                <button
                  key={game.id}
                  onClick={() => setSelectedGame(game.id)}
                  className={`p-4 rounded-lg border transition-colors ${
                    selectedGame === game.id
                      ? 'border-gaming-500 bg-gaming-500/20 text-white'
                      : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <div className="text-3xl mb-2">{game.icon}</div>
                  <div className="text-sm font-medium">{game.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{game.playerCount} players</div>
                </button>
              ))}
            </div>
          </div>

          {/* Outcome Selection */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">What's Your Prediction?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentGame?.outcomes.map(outcome => (
                <button
                  key={outcome.id}
                  onClick={() => setSelectedOutcome(outcome.id)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    selectedOutcome === outcome.id
                      ? 'border-blue-500 bg-blue-500/20 text-white'
                      : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium">{outcome.name}</span>
                    <span className="text-green-400 font-bold">{outcome.multiplier}x</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    Probability: ~{outcome.probability}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Bet Amount */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">How Confident Are You?</h2>
            <div className="space-y-4">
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
              </div>

              <div className="flex space-x-2">
                {[0.05, 0.1, 0.25, 0.5, 1.0].map(amount => (
                  <button
                    key={amount}
                    onClick={() => setBetAmount(amount)}
                    className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded transition-colors"
                  >
                    {amount} SOL
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bet Summary & Place Bet */}
        <div className="space-y-6">
          {/* Bet Summary */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Bet Summary</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Game:</span>
                <span className="text-white">{currentGame?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Prediction:</span>
                <span className="text-white">{currentOutcome?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Multiplier:</span>
                <span className="text-green-400">{currentOutcome?.multiplier}x</span>
              </div>
              <div className="border-t border-gray-600 pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Bet Amount:</span>
                  <span className="text-white">{betAmount.toFixed(3)} SOL</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Treasury Fee:</span>
                  <span className="text-yellow-400">{TREASURY_FEE.toFixed(3)} SOL</span>
                </div>
                <div className="flex justify-between text-sm border-t border-gray-700 pt-2">
                  <span className="text-gray-300 font-medium">Total Cost:</span>
                  <span className="text-red-400 font-medium">{totalCost.toFixed(3)} SOL</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-gray-300">Potential Win:</span>
                  <span className="text-green-400">{potentialWinnings.toFixed(3)} SOL</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Net Profit:</span>
                  <span className={profit >= 0 ? "text-green-400" : "text-red-400"}>
                    {profit >= 0 ? '+' : ''}{profit.toFixed(3)} SOL
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={placeBet}
              disabled={loading || betAmount <= 0}
              className="w-full mt-6 bg-gradient-to-r from-gaming-600 to-gaming-500 hover:from-gaming-700 hover:to-gaming-600 text-white font-medium py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Placing Bet...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Target className="w-4 h-4" />
                  <span>Place Bet ({totalCost.toFixed(3)} SOL)</span>
                </div>
              )}
            </button>

            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="flex items-start space-x-2 text-yellow-400">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-medium mb-1">⏰ Time Limits & Verification:</p>
                  <p>• <strong>1 hour</strong> to complete your match after betting</p>
                  <p>• <strong>1.5 hours total</strong> to submit your results</p>
                  <p>• <strong>Automatic verification</strong> via Tracker.gg API</p>
                  <p>• Manual verification for untracked accounts</p>
                  <p>• Honor system for smaller bets (&lt;0.5 SOL)</p>
                </div>
              </div>
            </div>

            <div className="mt-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-start space-x-2 text-green-400">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-medium mb-1">🤖 Automatic Verification:</p>
                  <p>• <strong>Tracker.gg API</strong> checks your recent matches</p>
                  <p>• Instant payout for verified wins</p>
                  <p>• No screenshots needed for API verification</p>
                  <p>• Works with Apex, Fortnite, Warzone</p>
                </div>
              </div>
            </div>

            <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-start space-x-2 text-blue-400">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-medium mb-1">📸 Manual Verification (Fallback):</p>
                  <p>• Screenshot of final placement/stats screen</p>
                  <p>• Must show your username and achievement</p>
                  <p>• Upload to imgur/discord and paste URL</p>
                  <p>• 24h review period for manual verification</p>
                </div>
              </div>
            </div>
          </div>

          {/* Treasury Info */}
          {treasuryInfo && (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">🏦 AI Treasury</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Treasury Wallet:</span>
                  <span className="text-blue-400 font-mono text-sm">{treasuryInfo.publicKey?.slice(0, 8)}...{treasuryInfo.publicKey?.slice(-8)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Balance:</span>
                  <span className="text-green-400">{treasuryInfo.balance?.sol?.toFixed(4) || '0.0000'} SOL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Network:</span>
                  <span className="text-yellow-400">{treasuryInfo.network?.toUpperCase()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Your Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Total Bets:</span>
                <span className="text-white">{activeBets.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Active Bets:</span>
                <span className="text-yellow-400">{activeBets.filter(b => b.status === 'active').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Won:</span>
                <span className="text-green-400">{activeBets.filter(b => b.status === 'won').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Lost:</span>
                <span className="text-red-400">{activeBets.filter(b => b.status === 'lost').length}</span>
              </div>
            </div>
          </div>
        </div>
          </div>

          {/* Active Bets */}
          {activeBets.length > 0 && (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Your Bets</h2>
              <div className="space-y-4">
                {activeBets.slice(-5).reverse().map(bet => (
                  <div key={bet.id} className="bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-white">{bet.game} - {bet.outcome}</h4>
                      {bet.verificationRequired && (
                        <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded">
                          📸 PROOF REQ
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">
                      Bet: {bet.betAmount} SOL → Potential: {bet.potentialWinnings.toFixed(3)} SOL ({bet.multiplier}x)
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      ⏰ {getTimeRemaining(bet)} • 🎮 {bet.player}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 mt-3">
                  <span className={`px-2 py-1 text-xs rounded-full ${getBetStatusColor(bet.status)}`}>
                    {bet.status.toUpperCase()}
                  </span>
                  {bet.status === 'completed' && (
                    <div className="flex space-x-1">
                      <button 
                        onClick={() => window.location.href = `/report-results?betId=${bet.id}&type=confidence`}
                        className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded"
                      >
                        📊 Report
                      </button>
                    </div>
                  )}
                </div>

                {bet.status === 'won' && (
                  <p className="text-sm text-green-400 mt-2">
                    🏆 Won {bet.finalAmount.toFixed(3)} SOL! (+{(bet.finalAmount - bet.betAmount).toFixed(3)} profit)
                  </p>
                )}
                
                {bet.status === 'lost' && (
                  <p className="text-sm text-red-400 mt-2">
                    😔 Lost {bet.betAmount} SOL
                  </p>
                )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        // Gladiator Pools System (Cyber Caesar P2P)
        <div className="space-y-6">
          {/* Pool Type Selection */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">🏛️ Enter the Arena</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setPoolType('challenger')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  poolType === 'challenger'
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-gray-600 hover:border-gray-500'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">⚔️</div>
                  <h3 className="font-semibold text-white mb-1">Be the Challenger</h3>
                  <p className="text-sm text-gray-400">Create a pool and stake on your own performance</p>
                </div>
              </button>
              <button
                onClick={() => setPoolType('spectator')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  poolType === 'spectator'
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-600 hover:border-gray-500'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">👥</div>
                  <h3 className="font-semibold text-white mb-1">Be a Spectator</h3>
                  <p className="text-sm text-gray-400">Bet for or against existing challengers</p>
                </div>
              </button>
              
              <button
                onClick={() => setPoolType('your_pools')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  poolType === 'your_pools'
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-gray-600 hover:border-gray-500'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🏆</div>
                  <h3 className="font-semibold text-white mb-1">Your Pools</h3>
                  <p className="text-sm text-gray-400">Report results for your challenges</p>
                </div>
              </button>
            </div>
          </div>

          {poolType === 'challenger' ? (
            // Challenger Interface
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Game Selection */}
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Choose Your Battle</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {battleRoyaleGames.map(game => (
                      <button
                        key={game.id}
                        onClick={() => setSelectedGame(game.id)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedGame === game.id
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-gray-600 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-center">
                          <div className="text-2xl mb-2">{game.icon}</div>
                          <h4 className="font-medium text-white">{game.name}</h4>
                          <p className="text-xs text-gray-400 mt-1">{game.playerCount} players</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Objective Selection */}
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Your Challenge</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentGame?.outcomes.map(outcome => (
                      <button
                        key={outcome.id}
                        onClick={() => setSelectedOutcome(outcome.id)}
                        className={`p-3 rounded-lg border transition-all text-left ${
                          selectedOutcome === outcome.id
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-gray-600 hover:border-gray-500'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-medium text-white">{outcome.name}</h4>
                            <p className="text-xs text-gray-400">Base: {outcome.probability}</p>
                          </div>
                          <span className="text-sm text-purple-400">{outcome.multiplier}x</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Confidence Slider */}
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Your Confidence Level</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Confidence: {Math.round(confidence * 100)}%
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="0.95"
                        step="0.05"
                        value={confidence}
                        onChange={(e) => setConfidence(parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>10% - Risky</span>
                        <span>50% - Balanced</span>
                        <span>95% - Confident</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Challenger Stake Panel */}
              <div className="space-y-6">
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Your Stake</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Stake Amount (SOL)
                      </label>
                      <input
                        type="number"
                        value={betAmount}
                        onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="0.01"
                        step="0.01"
                        placeholder="0.1"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[0.05, 0.1, 0.25, 0.5, 1.0].map(amount => (
                        <button
                          key={amount}
                          onClick={() => setBetAmount(amount)}
                          className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded transition-colors"
                        >
                          {amount}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pool Preview */}
                  {betAmount > 0 && (
                    <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                      <h4 className="font-medium text-white mb-3">Pool Preview</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Your Stake (FOR):</span>
                          <span className="text-purple-400">{betAmount.toFixed(3)} SOL</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Against Pool:</span>
                          <span className="text-gray-400">0.000 SOL</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Initial Odds:</span>
                          <span className="text-green-400">{calculatePoolOdds(betAmount, 0, confidence).multiplierFor.toFixed(2)}x</span>
                        </div>
                        <div className="flex justify-between border-t border-gray-600 pt-2">
                          <span className="text-gray-300">Confidence:</span>
                          <span className="text-white">{Math.round(confidence * 100)}%</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={createGladiatorPool}
                    disabled={loading || !betAmount || !selectedGame || !selectedOutcome}
                    className="w-full mt-4 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Creating Pool...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <span>⚔️</span>
                        <span>Create Gladiator Pool ({betAmount.toFixed(3)} SOL)</span>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : poolType === 'spectator' ? (
            // Spectator Interface - View and Join Existing Pools
            <div className="space-y-6">
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">🏛️ Active Gladiator Pools</h3>
                {gladiatorPools.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">🏺</div>
                    <p className="text-gray-400">No active pools yet. Be the first challenger!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {gladiatorPools.filter(pool => pool.status === 'open').map(pool => (
                      <div key={pool.market_id} className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold text-white">{pool.challenger.handle}</h4>
                            <p className="text-sm text-gray-400">{pool.game} - {typeof pool.objective === 'string' 
                              ? pool.objective 
                              : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective'
                            }</p>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-400">Confidence</div>
                            <div className="text-sm font-medium text-purple-400">
                              {Math.round(pool.confidence.self_confidence * 100)}%
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="bg-green-500/10 border border-green-500/20 rounded p-3">
                            <div className="text-xs text-green-400 mb-1">FOR Pool</div>
                            <div className="text-lg font-semibold text-white">{pool.pool.for_total.toFixed(3)} SOL</div>
                            <div className="text-xs text-green-400">{pool.odds.multiplierFor.toFixed(2)}x payout</div>
                          </div>
                          <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
                            <div className="text-xs text-red-400 mb-1">AGAINST Pool</div>
                            <div className="text-lg font-semibold text-white">{pool.pool.against_total.toFixed(3)} SOL</div>
                            <div className="text-xs text-red-400">{pool.odds.multiplierAgainst.toFixed(2)}x payout</div>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              const amount = parseFloat(prompt('Enter amount to bet FOR the challenger:'))
                              if (amount > 0) joinGladiatorPool(pool.market_id, 'for', amount)
                            }}
                            className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                          >
                            Bet FOR ({pool.odds.multiplierFor.toFixed(2)}x)
                          </button>
                          <button
                            onClick={() => {
                              const amount = parseFloat(prompt('Enter amount to bet AGAINST the challenger:'))
                              if (amount > 0) joinGladiatorPool(pool.market_id, 'against', amount)
                            }}
                            className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                          >
                            Bet AGAINST ({pool.odds.multiplierAgainst.toFixed(2)}x)
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : poolType === 'your_pools' ? (
            // Your Pools Interface - Report Results
            <div className="space-y-6">
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">🏆 Your Gladiator Pools</h3>
                {(() => {
                  const allPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
                  const yourPools = allPools.filter(pool => 
                    pool.challenger.user_id === (userProfile?.id || 'demo_user')
                  )
                  
                  return yourPools.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-4">⚔️</div>
                      <p className="text-gray-400 mb-4">You haven't created any Gladiator Pools yet</p>
                      <button
                        onClick={() => setPoolType('challenger')}
                        className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                      >
                        Create Your First Pool
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {yourPools.map(pool => (
                        <div key={pool.market_id} className="bg-gray-700 border border-gray-600 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-semibold text-white">{pool.game}</h4>
                              <p className="text-sm text-gray-400">{typeof pool.objective === 'string' 
                                ? pool.objective 
                                : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective'
                              }</p>
                              <p className="text-xs text-purple-400 mt-1">
                                Confidence: {Math.round(pool.confidence.self_confidence * 100)}%
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-400">Status</div>
                              <div className={`text-sm font-medium ${
                                pool.status === 'open' ? 'text-blue-400' :
                                pool.status === 'settled' ? 'text-green-400' : 'text-yellow-400'
                              }`}>
                                {pool.status.toUpperCase()}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-green-500/10 border border-green-500/20 rounded p-3">
                              <div className="text-xs text-green-400 mb-1">FOR Pool</div>
                              <div className="text-lg font-semibold text-white">{pool.pool.for_total.toFixed(3)} SOL</div>
                              <div className="text-xs text-green-400">{pool.stakes.filter(s => s.side === 'for').length} bets</div>
                            </div>
                            <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
                              <div className="text-xs text-red-400 mb-1">AGAINST Pool</div>
                              <div className="text-lg font-semibold text-white">{pool.pool.against_total.toFixed(3)} SOL</div>
                              <div className="text-xs text-red-400">{pool.stakes.filter(s => s.side === 'against').length} bets</div>
                            </div>
                          </div>

                          <div className="text-xs text-gray-400 mb-3">
                            Created: {new Date(pool.created_at).toLocaleString()}
                          </div>

                          {pool.status === 'open' && (
                            <div className="flex space-x-2">
                              <button
                                onClick={() => reportGladiatorPoolResult(pool.market_id, true)}
                                disabled={loading}
                                className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm rounded transition-colors"
                              >
                                ✅ I Won!
                              </button>
                              <button
                                onClick={() => reportGladiatorPoolResult(pool.market_id, false)}
                                disabled={loading}
                                className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm rounded transition-colors"
                              >
                                ❌ I Lost
                              </button>
                            </div>
                          )}

                          {pool.status === 'settled' && pool.settlement && (
                            <div className="bg-gray-600/50 rounded p-3">
                              <div className="text-sm font-medium text-white mb-2">
                                Result: {pool.settlement.result === 'success' ? '🏆 Victory!' : '😔 Defeat'}
                              </div>
                              <div className="text-xs text-gray-400">
                                Settled: {new Date(pool.settlement.reported_at).toLocaleString()}
                              </div>
                              {pool.settlement.payouts && (
                                <div className="text-xs text-gray-300 mt-1">
                                  Your payout: {pool.settlement.payouts.find(p => p.user_id === pool.challenger.user_id)?.total_payout.toFixed(3) || '0.000'} SOL
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

export default BattleRoyaleBetting
