import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Trophy, 
  Users, 
  Gamepad2, 
  TrendingUp, 
  Clock, 
  Star, 
  DollarSign,
  Target,
  Bot,
  Plus,
  Eye,
  BarChart3,
  Zap,
  Award,
  RefreshCw,
  MapPin, 
  Calendar,
  ExternalLink,
  User,
  Activity,
  Shield,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import RealTournamentService from '../services/RealTournamentService'
import { initializeDemoBets } from '../utils/demoData'

const EnhancedDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [tournaments, setTournaments] = useState([])
  const [recentMatches, setRecentMatches] = useState([])
  const [playerStats, setPlayerStats] = useState(null)
  const [treasuryInfo, setTreasuryInfo] = useState(null)
  const [activeBets, setActiveBets] = useState([])
  const [loading, setLoading] = useState(false)
  const [userProfile, setUserProfile] = useState(null)
  const [tournamentService, setTournamentService] = useState(null)

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'betting', label: 'Confidence Betting', icon: Target },
    { id: 'matches', label: 'Your Bets', icon: Target },
    { id: 'players', label: 'Players & Stats', icon: Users },
  ]

  useEffect(() => {
    // Initialize service
    setTournamentService(new RealTournamentService())
    loadUserProfile()
    loadActiveBets()
    
    // Check for expired pools every minute
    const expiredPoolsInterval = setInterval(() => {
      checkExpiredPools()
    }, 60000) // Check every 60 seconds
    
    return () => clearInterval(expiredPoolsInterval)
  }, [])

  useEffect(() => {
    // Load data when service is ready
    if (tournamentService) {
      loadDashboardData()
    }
  }, [tournamentService])

  const loadUserProfile = () => {
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }

  const loadDashboardData = async () => {
    if (!tournamentService) return
    
    setLoading(true)
    try {
      const [tournamentsResult, treasuryResult] = await Promise.all([
        tournamentService.getTournaments(),
        fetch('http://localhost:3000/api/treasury/info').then(r => r.json()).catch(() => ({ success: false }))
      ])
      
      if (tournamentsResult.success) {
        setTournaments(tournamentsResult.tournaments)
      }
      
      if (treasuryResult.success) {
        setTreasuryInfo(treasuryResult.treasury)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadRecentMatches = async () => {
    if (!userProfile?.trackerUsername || !tournamentService) return
    
    const result = await tournamentService.getRecentMatches(
      'apex', 
      userProfile.platform || 'origin', 
      userProfile.trackerUsername
    )
    
    if (result.success) {
      setRecentMatches(result.matches)
    }
  }

  const loadActiveBets = () => {
    // Load confidence bets
    const confidenceBets = initializeDemoBets()
    
    // Load Gladiator Pools (user's own pools)
    const allPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
    const userPools = allPools.filter(pool => 
      pool.challenger.user_id === (userProfile?.id || 'demo_user')
    )
    
    // Convert Gladiator Pools to bet format
    const gladiatorBets = userPools.map(pool => ({
      id: pool.market_id,
      type: 'gladiator_pool',
      game: pool.game,
      outcome: typeof pool.objective === 'string' 
        ? pool.objective 
        : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective',
      betAmount: pool.stakes.find(s => s.user_id === pool.challenger.user_id)?.amount || 0,
      potentialWinnings: pool.pool.for_total + pool.pool.against_total,
      multiplier: pool.odds?.multiplierFor || 1,
      status: pool.status === 'open' ? 'active' : pool.status,
      player: pool.challenger.handle,
      playerWallet: pool.challenger.wallet,
      createdAt: pool.created_at,
      expiresAt: new Date(new Date(pool.created_at).getTime() + 30 * 60 * 1000).toISOString(), // 30 min timeout
      mustSubmitBy: new Date(new Date(pool.created_at).getTime() + 60 * 60 * 1000).toISOString(), // 1 hour to submit
      verificationRequired: false,
      confidence: pool.confidence.self_confidence,
      poolData: pool // Store original pool data
    }))
    
    // Combine both types of bets
    const allBets = [...confidenceBets, ...gladiatorBets]
    setActiveBets(allBets)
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

  const checkExpiredPools = () => {
    const allPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
    let poolsUpdated = false
    
    const updatedPools = allPools.map(pool => {
      if (pool.status === 'open') {
        const now = new Date()
        const createdAt = new Date(pool.created_at)
        const timeoutAt = new Date(createdAt.getTime() + 30 * 60 * 1000) // 30 minutes
        
        if (now > timeoutAt) {
          // Pool expired - return funds to treasury
          pool.status = 'expired'
          pool.settlement = {
            result: 'timeout',
            reported_at: now.toISOString(),
            reason: 'Pool expired after 30 minutes - funds returned to treasury'
          }
          
          // Calculate refunds (return all stakes to participants)
          const refunds = pool.stakes.map(stake => ({
            user_id: stake.user_id,
            handle: stake.handle,
            wallet: stake.wallet,
            refund_amount: stake.amount,
            tx_id: `refund_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
          }))
          
          pool.settlement.refunds = refunds
          poolsUpdated = true
          
          console.log(`🕐 Pool ${pool.market_id} expired - returning ${pool.pool.for_total + pool.pool.against_total} SOL to participants`)
        }
      }
      return pool
    })
    
    if (poolsUpdated) {
      localStorage.setItem('gladiatorPools', JSON.stringify(updatedPools))
      loadActiveBets() // Refresh the bets display
    }
  }

  const getTimeRemaining = (bet) => {
    const now = new Date()
    const expiresAt = new Date(bet.expiresAt)
    const mustSubmitBy = new Date(bet.mustSubmitBy)
    
    if (bet.status === 'active') {
      const timeToPlay = Math.max(0, Math.floor((expiresAt - now) / (1000 * 60)))
      if (timeToPlay === 0 && bet.type === 'gladiator_pool') {
        // Check for expired pools
        checkExpiredPools()
        return 'Expired'
      }
      return `${timeToPlay}m to play`
    } else if (bet.status === 'completed' && now < mustSubmitBy) {
      const timeToSubmit = Math.max(0, Math.floor((mustSubmitBy - now) / (1000 * 60)))
      return `${timeToSubmit}m to submit`
    }
    return 'Expired'
  }

  const getHonestyScore = async (userId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/honesty/score/${userId}`)
      const data = await response.json()
      return data.success ? data : null
    } catch (error) {
      console.error('Error fetching honesty score:', error)
      return null
    }
  }

  const getTrustBadge = (score) => {
    if (score >= 90) {
      return { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Highly Trusted' }
    } else if (score >= 75) {
      return { icon: Shield, color: 'text-blue-400', bg: 'bg-blue-400/10', label: 'Trusted' }
    } else if (score >= 60) {
      return { icon: CheckCircle, color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Reliable' }
    } else if (score >= 40) {
      return { icon: User, color: 'text-gray-400', bg: 'bg-gray-400/10', label: 'Neutral' }
    } else {
      return { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10', label: 'Questionable' }
    }
  }

  const quickStats = [
    {
      title: 'Active Tournaments',
      value: tournaments.filter(t => t.status === 'active').length,
      icon: Trophy,
      color: 'text-yellow-400',
      bg: 'bg-yellow-400/10'
    },
    {
      title: 'Total Players',
      value: tournaments.reduce((acc, t) => acc + (t.currentPlayers || 0), 0),
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10'
    },
    {
      title: 'Prize Pool',
      value: `${tournaments.reduce((acc, t) => acc + (t.prizePool || 0), 0).toFixed(2)} SOL`,
      icon: DollarSign,
      color: 'text-green-400',
      bg: 'bg-green-400/10'
    },
    {
      title: 'Treasury Balance',
      value: treasuryInfo ? `${(Number(treasuryInfo.balance) || 0).toFixed(4)} SOL` : '0.0000 SOL',
      icon: Zap,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10'
    }
  ]

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <div key={index} className={`${stat.bg} border border-gray-700 rounded-lg p-4`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">{stat.title}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/tournaments/create"
            className="flex items-center space-x-3 p-4 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            <Plus className="w-6 h-6 text-white" />
            <div>
              <div className="font-semibold text-white">Create Tournament</div>
              <div className="text-sm text-green-100">Set up a new competition</div>
            </div>
          </Link>
          
          <Link
            to="/battle-royale-betting"
            className="flex items-center space-x-3 p-4 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Target className="w-6 h-6 text-white" />
            <div>
              <div className="font-semibold text-white">Place Confidence Bet</div>
              <div className="text-sm text-blue-100">Bet on your next match</div>
            </div>
          </Link>
          
          <Link
            to="/ai-friend"
            className="flex items-center space-x-3 p-4 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            <Bot className="w-6 h-6 text-white" />
            <div>
              <div className="font-semibold text-white">Chat with AI</div>
              <div className="text-sm text-purple-100">Get gaming advice</div>
            </div>
          </Link>
          
          <Link
            to="/spectator-pools"
            className="flex items-center space-x-3 p-4 bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
          >
            <Users className="w-6 h-6 text-white" />
            <div>
              <div className="font-semibold text-white">Spectator Pools</div>
              <div className="text-sm text-orange-100">Bet on other players</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Latest Tournaments</h3>
          {tournaments.slice(0, 3).map(tournament => (
            <div key={tournament.id} className="flex items-center justify-between py-2 border-b border-gray-700 last:border-0">
              <div>
                <div className="font-medium text-white">{tournament.name}</div>
                <div className="text-sm text-gray-400">{tournament.game}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-green-400">{tournament.prizePool} SOL</div>
                <div className="text-xs text-gray-500">{tournament.currentPlayers}/{tournament.maxPlayers} players</div>
              </div>
            </div>
          ))}
          {tournaments.length === 0 && (
            <p className="text-gray-400 text-center py-4">No tournaments yet</p>
          )}
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Your Bets</h3>
            <span className="text-sm text-gray-400">{activeBets.length} active</span>
          </div>
          {activeBets.length > 0 ? (
            <div className="space-y-3">
              {activeBets.slice(0, 3).map(bet => (
                <div key={bet.id} className="border border-gray-700 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="font-medium text-white text-sm">{bet.game} - {bet.outcome}</div>
                      <div className="text-xs text-gray-400">{bet.betAmount} SOL → {bet.potentialWinnings?.toFixed(3)} SOL</div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${getBetStatusColor(bet.status)}`}>
                      {bet.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">{getTimeRemaining(bet)}</span>
                    {bet.status === 'completed' && (
                      <div className="flex space-x-1">
                        <button className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded">
                          Won
                        </button>
                        <button className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded">
                          Lost
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {activeBets.length > 3 && (
                <div className="text-center">
                  <button 
                    onClick={() => window.location.href = '/betting'}
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    View all {activeBets.length} bets →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-400 mb-2">No active bets</p>
              <button 
                onClick={() => window.location.href = '/betting'}
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                Place your first bet →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderTournaments = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">All Tournaments</h2>
        <Link
          to="/tournaments/create"
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
        >
          Create Tournament
        </Link>
      </div>
      
      {tournaments.length === 0 ? (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No tournaments available</p>
          <Link
            to="/tournaments/create"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Create Your First Tournament
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tournaments.map(tournament => (
            <div key={tournament.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-white">{tournament.name}</h3>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  tournament.status === 'active' ? 'bg-green-500/20 text-green-400' :
                  tournament.status === 'upcoming' ? 'bg-blue-500/20 text-blue-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {tournament.status?.toUpperCase()}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Game:</span>
                  <span className="text-white">{tournament.game}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Players:</span>
                  <span className="text-white">{tournament.currentPlayers}/{tournament.maxPlayers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Prize Pool:</span>
                  <span className="text-green-400">{tournament.prizePool} SOL</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Creator Trust:</span>
                  <TournamentCreatorTrust creatorId={tournament.created_by} />
                </div>
              </div>
              
              <button className="w-full mt-3 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors">
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderBetting = () => (
    <div className="space-y-6">
      <div className="text-center">
        <Target className="w-16 h-16 text-blue-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Confidence Betting</h2>
        <p className="text-gray-400 mb-6">Bet on your gaming performance with AI-powered insights</p>
        <Link
          to="/battle-royale-betting"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Start Betting
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <Award className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <h3 className="font-semibold text-white">Win Bets</h3>
          <p className="text-sm text-gray-400">Bet on victory</p>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <TrendingUp className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <h3 className="font-semibold text-white">Placement Bets</h3>
          <p className="text-sm text-gray-400">Top 3, 5, or 10</p>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <Zap className="w-8 h-8 text-red-400 mx-auto mb-2" />
          <h3 className="font-semibold text-white">Kill Bets</h3>
          <p className="text-sm text-gray-400">5+ eliminations</p>
        </div>
      </div>
    </div>
  )

  const renderBets = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">Your Bets</h2>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-400">{activeBets.length} total bets</span>
          <button
            onClick={loadActiveBets}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {activeBets.length === 0 ? (
        <div className="text-center py-12">
          <Target className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No bets placed yet</p>
          <Link
            to="/betting"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Place Your First Bet
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {activeBets.map(bet => (
            <div key={bet.id} className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{bet.game} - {bet.outcome}</h3>
                    <span className={`px-3 py-1 text-sm rounded-full ${getBetStatusColor(bet.status)}`}>
                      {bet.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">Bet Amount:</span>
                      <div className="text-white font-medium">{bet.betAmount} SOL</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Potential Win:</span>
                      <div className="text-green-400 font-medium">{bet.potentialWinnings?.toFixed(3)} SOL</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Multiplier:</span>
                      <div className="text-blue-400 font-medium">{bet.multiplier}x</div>
                    </div>
                    <div>
                      <span className="text-gray-400">Time:</span>
                      <div className="text-white">{getTimeRemaining(bet)}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-400">
                  Created: {new Date(bet.createdAt).toLocaleString()}
                </div>
                
                {bet.status === 'completed' && bet.type !== 'gladiator_pool' && (
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => window.location.href = `/report-results?betId=${bet.id}&type=confidence`}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
                    >
                      📊 Report Result
                    </button>
                  </div>
                )}
                
                {bet.type === 'gladiator_pool' && bet.status === 'active' && (
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => {
                        window.location.href = `/report-results?betId=${bet.id}&type=gladiator_pool`
                      }}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors"
                    >
                      🏛️ Report Result
                    </button>
                  </div>
                )}
                
                {bet.status === 'active' && (
                  <div className="text-blue-400 text-sm font-medium">
                    🎮 Currently Playing
                  </div>
                )}
                
                {bet.status === 'pending_verification' && (
                  <div className="text-yellow-400 text-sm font-medium">
                    🔍 Awaiting Verification
                  </div>
                )}
                
                {bet.status === 'won' && (
                  <div className="text-green-400 text-sm font-medium">
                    🏆 Won {bet.finalAmount?.toFixed(3)} SOL
                  </div>
                )}
                
                {bet.status === 'lost' && (
                  <div className="text-red-400 text-sm font-medium">
                    😔 Lost {bet.betAmount} SOL
                  </div>
                )}
                
                {bet.status === 'expired' && (
                  <div className="text-gray-400 text-sm font-medium">
                    🕐 Expired - {bet.type === 'gladiator_pool' ? 'Funds Refunded' : 'Time Up'}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderPlayers = () => (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">Player Statistics</h2>
      
      {playerStats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{playerStats.wins}</div>
            <div className="text-sm text-gray-400">Total Wins</div>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">{playerStats.kills}</div>
            <div className="text-sm text-gray-400">Total Kills</div>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-400">{playerStats.winRate}%</div>
            <div className="text-sm text-gray-400">Win Rate</div>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-yellow-400">{playerStats.level}</div>
            <div className="text-sm text-gray-400">Level</div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No player statistics available</p>
          <p className="text-sm text-gray-500">Link your gaming profile to see detailed stats</p>
        </div>
      )}
    </div>
  )

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview()
      case 'tournaments': return renderTournaments()
      case 'betting': return renderBetting()
      case 'matches': return renderBets()
      case 'players': return renderPlayers()
      default: return renderOverview()
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">Tournament Dashboard</h1>
        <p className="text-gray-400 text-lg">
          Manage tournaments, track performance, and engage with AI-powered gaming
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-1">
        <div className="flex space-x-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          renderTabContent()
        )}
      </div>
    </div>
  )
}

// Component to display tournament creator trust score
const TournamentCreatorTrust = ({ creatorId }) => {
  const [honestyData, setHonestyData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHonestyScore = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/honesty/score/${creatorId}`)
        const data = await response.json()
        if (data.success) {
          setHonestyData(data)
        }
      } catch (error) {
        console.error('Error fetching honesty score:', error)
      } finally {
        setLoading(false)
      }
    }

    if (creatorId) {
      fetchHonestyScore()
    } else {
      setLoading(false)
    }
  }, [creatorId])

  if (loading) {
    return <div className="w-4 h-4 animate-spin border border-gray-400 border-t-transparent rounded-full"></div>
  }

  if (!honestyData) {
    return <span className="text-gray-500 text-xs">Unknown</span>
  }

  const getTrustBadge = (score) => {
    if (score >= 90) {
      return { icon: CheckCircle, color: 'text-green-400', label: 'Highly Trusted', score }
    } else if (score >= 75) {
      return { icon: Shield, color: 'text-blue-400', label: 'Trusted', score }
    } else if (score >= 60) {
      return { icon: CheckCircle, color: 'text-yellow-400', label: 'Reliable', score }
    } else if (score >= 40) {
      return { icon: User, color: 'text-gray-400', label: 'Neutral', score }
    } else {
      return { icon: AlertTriangle, color: 'text-red-400', label: 'Questionable', score }
    }
  }

  const badge = getTrustBadge(honestyData.honestyScore)
  const IconComponent = badge.icon

  return (
    <div className="flex items-center space-x-1" title={`${badge.label} (${badge.score}/100)`}>
      <IconComponent className={`w-3 h-3 ${badge.color}`} />
      <span className={`text-xs ${badge.color}`}>
        {badge.score}
      </span>
    </div>
  )
}

export default EnhancedDashboard
