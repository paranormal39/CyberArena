import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Users, Gamepad2, TrendingUp, Clock, Star, DollarSign } from 'lucide-react'
import axios from 'axios'
// import ElizaAgentChat from '../components/ElizaAgentChat'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [treasuryInfo, setTreasuryInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
    fetchTreasuryInfo()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTreasuryInfo = async () => {
    try {
      const response = await axios.get('/api/treasury/info')
      if (response.data.success) {
        setTreasuryInfo(response.data.treasury)
      }
    } catch (error) {
      console.error('Error fetching treasury info:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gaming-500"></div>
      </div>
    )
  }

  const statCards = [
    {
      title: 'Total Tournaments',
      value: stats?.total_tournaments || 0,
      icon: Trophy,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/10'
    },
    {
      title: 'Active Tournaments',
      value: stats?.active_tournaments || 0,
      icon: Clock,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10'
    },
    {
      title: 'Total Players',
      value: stats?.total_users || 0,
      icon: Users,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10'
    },
    {
      title: 'Total Matches',
      value: stats?.total_matches || 0,
      icon: Gamepad2,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10'
    },
    {
      title: 'Completed Matches',
      value: stats?.completed_matches || 0,
      icon: Star,
      color: 'text-orange-400',
      bgColor: 'bg-orange-400/10'
    },
    {
      title: 'Win Rate',
      value: stats?.completed_matches > 0 ? '85%' : '0%',
      icon: TrendingUp,
      color: 'text-pink-400',
      bgColor: 'bg-pink-400/10'
    },
    {
      title: 'AI Treasury Balance',
      value: treasuryInfo?.balance?.sol ? `${treasuryInfo.balance.sol.toFixed(4)} SOL` : '0.0000 SOL',
      icon: DollarSign,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10'
    }
  ]

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text mb-4">
          CS Tournament Bot Dashboard
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Manage Counter-Strike tournaments with Solana token integration, Steam verification, and automated Discord bot management.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card p-6 hover:scale-105 transition-transform duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                  <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tournaments */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Recent Tournaments</h2>
            <Link to="/tournaments" className="text-gaming-400 hover:text-gaming-300 text-sm">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {stats?.recentTournaments?.slice(0, 5).map((tournament) => (
              <div key={tournament.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                <div>
                  <p className="font-medium text-white">{tournament.name}</p>
                  <p className="text-sm text-gray-400">
                    {tournament.max_players} players • {tournament.entry_fee} tokens entry
                  </p>
                </div>
                <span className={`status-${tournament.status}`}>
                  {tournament.status}
                </span>
              </div>
            )) || (
              <p className="text-gray-400 text-center py-4">No recent tournaments</p>
            )}
          </div>
        </div>

        {/* Recent Matches */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Recent Matches</h2>
            <Link to="/matches" className="text-gaming-400 hover:text-gaming-300 text-sm">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {stats?.recentMatches?.slice(0, 5).map((match) => (
              <div key={match.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                <div>
                  <p className="font-medium text-white">
                    {match.player1_name} vs {match.player2_name}
                  </p>
                  <p className="text-sm text-gray-400">
                    {match.tournament_name || 'Challenge Match'}
                  </p>
                </div>
                <span className={`status-${match.status}`}>
                  {match.status}
                </span>
              </div>
            )) || (
              <p className="text-gray-400 text-center py-4">No recent matches</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/tournaments/create"
            className="flex items-center space-x-3 p-4 bg-green-600/20 border border-green-600/30 rounded-lg hover:bg-green-600/30 transition-colors duration-200"
          >
            <Trophy className="w-6 h-6 text-green-400" />
            <div>
              <p className="font-medium text-white">Create Tournament</p>
              <p className="text-sm text-gray-400">Start a new CS2 tournament</p>
            </div>
          </Link>
          
          <Link
            to="/tournaments"
            className="flex items-center space-x-3 p-4 bg-blue-600/20 border border-blue-600/30 rounded-lg hover:bg-blue-600/30 transition-colors duration-200"
          >
            <Users className="w-6 h-6 text-blue-400" />
            <div>
              <p className="font-medium text-white">Join Tournament</p>
              <p className="text-sm text-gray-400">Find active tournaments</p>
            </div>
          </Link>
          
          <Link
            to="/matches"
            className="flex items-center space-x-3 p-4 bg-purple-600/20 border border-purple-600/30 rounded-lg hover:bg-purple-600/30 transition-colors duration-200"
          >
            <Gamepad2 className="w-6 h-6 text-purple-400" />
            <div>
              <p className="font-medium text-white">View Matches</p>
              <p className="text-sm text-gray-400">Check match results</p>
            </div>
          </Link>

          <Link
            to="/battle-royale-betting"
            className="flex items-center space-x-3 p-4 bg-green-600/20 border border-green-600/30 rounded-lg hover:bg-green-600/30 transition-colors duration-200"
          >
            <DollarSign className="w-6 h-6 text-green-400" />
            <div>
              <p className="font-medium text-white">Battle Royale Betting</p>
              <p className="text-sm text-gray-400">Bet on your BR performance</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Treasury Info */}
      {treasuryInfo && (
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">🏦 AI Treasury System</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-700/30 rounded-lg">
              <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Balance</p>
              <p className="text-lg font-semibold text-green-400">
                {treasuryInfo.balance?.sol?.toFixed(4) || '0.0000'} SOL
              </p>
            </div>
            <div className="text-center p-4 bg-gray-700/30 rounded-lg">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                <span className="text-white text-sm font-bold">🌐</span>
              </div>
              <p className="text-sm text-gray-400">Network</p>
              <p className="text-lg font-semibold text-blue-400">
                {treasuryInfo.network?.toUpperCase() || 'DEVNET'}
              </p>
            </div>
            <div className="text-center p-4 bg-gray-700/30 rounded-lg">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                <span className="text-white text-sm font-bold">🔑</span>
              </div>
              <p className="text-sm text-gray-400">Wallet</p>
              <p className="text-xs font-mono text-purple-400">
                {treasuryInfo.publicKey?.slice(0, 8)}...{treasuryInfo.publicKey?.slice(-8)}
              </p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-sm text-blue-400">
              💡 <strong>AI Treasury:</strong> Manages all battle royale betting payouts automatically. 
              Fund with devnet SOL to enable real betting transactions.
            </p>
          </div>
        </div>
      )}

      {/* AI Assistant and Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Assistant */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">🤖 Tournament Assistant</h2>
          <div className="card p-6">
            <p className="text-gray-400">AI Assistant temporarily disabled for debugging</p>
          </div>
        </div>

        {/* Platform Features */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-center p-4">
              <div className="w-12 h-12 gradient-gaming rounded-lg flex items-center justify-center mx-auto mb-3">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-medium text-white mb-2">Tournament Management</h3>
              <p className="text-sm text-gray-400">Create and manage CS2 tournaments with multiple formats</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-yellow-400" />
              </div>
              <h3 className="font-medium text-white mb-2">Solana Integration</h3>
              <p className="text-sm text-gray-400">Token-based entry fees and prize distribution</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="font-medium text-white mb-2">Steam Verification</h3>
              <p className="text-sm text-gray-400">Verify CS2 ownership and player profiles</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Gamepad2 className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="font-medium text-white mb-2">AI Assistant</h3>
              <p className="text-sm text-gray-400">Smart tournament coordination and wallet management</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
