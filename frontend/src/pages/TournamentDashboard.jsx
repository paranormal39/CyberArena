import React, { useState, useEffect } from 'react'
import { 
  Trophy, 
  Users, 
  Calendar, 
  Target, 
  TrendingUp,
  Clock,
  Star,
  Award,
  GamepadIcon,
  RefreshCw,
  Plus,
  Eye
} from 'lucide-react'
import RealTournamentService from '../services/RealTournamentService'

const TournamentDashboard = () => {
  const [tournaments, setTournaments] = useState([])
  const [recentMatches, setRecentMatches] = useState([])
  const [playerStats, setPlayerStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [userProfile, setUserProfile] = useState(null)
  const [selectedGame, setSelectedGame] = useState('apex')
  const [trackerUsername, setTrackerUsername] = useState('')
  const [platform, setPlatform] = useState('origin')

  const tournamentService = new RealTournamentService()

  useEffect(() => {
    loadUserProfile()
    loadTournaments()
  }, [])

  const loadUserProfile = () => {
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      const profile = JSON.parse(savedProfile)
      setUserProfile(profile)
      if (profile.trackerUsername) {
        setTrackerUsername(profile.trackerUsername)
        setPlatform(profile.platform || 'origin')
        loadRecentMatches(profile.trackerUsername, profile.platform || 'origin')
      }
    }
  }

  const loadTournaments = async () => {
    setLoading(true)
    try {
      const result = await tournamentService.getTournaments()
      if (result.success) {
        setTournaments(result.tournaments)
      }
    } catch (error) {
      console.error('Error loading tournaments:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadRecentMatches = async (username = trackerUsername, userPlatform = platform) => {
    if (!username) return
    
    setLoading(true)
    try {
      const [matchesResult, statsResult] = await Promise.all([
        tournamentService.getRecentMatches(selectedGame, userPlatform, username),
        tournamentService.getPlayerStats(selectedGame, userPlatform, username)
      ])
      
      if (matchesResult.success) {
        setRecentMatches(matchesResult.matches)
      }
      
      if (statsResult.success) {
        setPlayerStats(statsResult.stats)
      }
    } catch (error) {
      console.error('Error loading matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTrackerSubmit = async (e) => {
    e.preventDefault()
    if (!trackerUsername) return
    
    // Save to user profile
    const updatedProfile = {
      ...userProfile,
      trackerUsername,
      platform
    }
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile))
    setUserProfile(updatedProfile)
    
    await loadRecentMatches()
  }

  const joinTournament = async (tournamentId) => {
    if (!userProfile) {
      alert('Please create an account first!')
      return
    }
    
    const result = await tournamentService.joinTournament(tournamentId, userProfile)
    if (result.success) {
      alert(result.message)
      loadTournaments() // Refresh tournaments
    } else {
      alert(result.message)
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const matchTime = new Date(timestamp)
    const diffMinutes = Math.floor((now - matchTime) / (1000 * 60))
    
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`
    return `${Math.floor(diffMinutes / 1440)}d ago`
  }

  const getPlacementColor = (placement) => {
    if (placement === 1) return 'text-yellow-400'
    if (placement <= 3) return 'text-green-400'
    if (placement <= 5) return 'text-blue-400'
    if (placement <= 10) return 'text-purple-400'
    return 'text-gray-400'
  }

  const getTournamentStatusColor = (status) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-500/20 text-blue-400'
      case 'active': return 'bg-green-500/20 text-green-400'
      case 'completed': return 'bg-gray-500/20 text-gray-400'
      default: return 'bg-gray-500/20 text-gray-400'
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">🏆 Tournament Dashboard</h1>
        <p className="text-gray-400 text-lg">
          Manage tournaments and track your gaming performance
        </p>
      </div>

      {/* Tracker.gg Setup */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">📊 Link Your Gaming Profile</h2>
        <form onSubmit={handleTrackerSubmit} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Game</label>
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value)}
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="apex">Apex Legends</option>
              <option value="fortnite">Fortnite</option>
              <option value="warzone">Call of Duty: Warzone</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="origin">Origin/EA</option>
              <option value="steam">Steam</option>
              <option value="psn">PlayStation</option>
              <option value="xbl">Xbox</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Username</label>
            <input
              type="text"
              value={trackerUsername}
              onChange={(e) => setTrackerUsername(e.target.value)}
              placeholder="Your in-game username"
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !trackerUsername}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Load Stats'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tournaments Section */}
        <div className="space-y-6">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white">🏆 Active Tournaments</h2>
              <button
                onClick={loadTournaments}
                disabled={loading}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            {tournaments.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No tournaments available</p>
                <p className="text-sm text-gray-500 mt-2">Create a tournament to get started!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tournaments.slice(0, 5).map(tournament => (
                  <div key={tournament.id} className="bg-gray-700 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium text-white">{tournament.name}</h3>
                        <p className="text-sm text-gray-400">{tournament.game}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getTournamentStatusColor(tournament.status)}`}>
                        {tournament.status?.toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-400">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {tournament.currentPlayers || 0}/{tournament.maxPlayers}
                        </span>
                        <span className="flex items-center">
                          <Trophy className="w-4 h-4 mr-1" />
                          {tournament.prizePool} SOL
                        </span>
                      </div>
                      
                      {tournament.status === 'upcoming' && (
                        <button
                          onClick={() => joinTournament(tournament.id)}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
                        >
                          Join
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Player Stats */}
          {playerStats && (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">📊 Your Stats ({selectedGame})</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{playerStats.wins || 0}</div>
                  <div className="text-sm text-gray-400">Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">{playerStats.kills || 0}</div>
                  <div className="text-sm text-gray-400">Total Kills</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">{playerStats.winRate || 0}%</div>
                  <div className="text-sm text-gray-400">Win Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">{playerStats.level || 0}</div>
                  <div className="text-sm text-gray-400">Level</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recent Matches Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">🎮 Recent Matches</h2>
            <button
              onClick={() => loadRecentMatches()}
              disabled={loading || !trackerUsername}
              className="p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          {!trackerUsername ? (
            <div className="text-center py-8">
              <GamepadIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Link your gaming profile to see recent matches</p>
            </div>
          ) : recentMatches.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No recent matches found</p>
              <p className="text-sm text-gray-500 mt-2">Play some games and check back!</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recentMatches.map((match, index) => (
                <div key={match.id || index} className="bg-gray-700 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-lg font-bold ${getPlacementColor(match.placement)}`}>
                          #{match.placement}
                        </span>
                        <span className="text-sm text-gray-400">{match.mode || 'Battle Royale'}</span>
                      </div>
                      <div className="text-xs text-gray-500">{formatTimeAgo(match.timestamp)}</div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-sm text-white">{match.kills || 0} kills</div>
                      <div className="text-xs text-gray-400">{match.damage || 0} damage</div>
                    </div>
                  </div>
                  
                  {/* Performance indicators */}
                  <div className="flex space-x-2">
                    {match.placement === 1 && (
                      <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded">
                        🏆 WIN
                      </span>
                    )}
                    {match.placement <= 3 && match.placement > 1 && (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">
                        🥉 TOP 3
                      </span>
                    )}
                    {(match.kills || 0) >= 5 && (
                      <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded">
                        🔥 5+ KILLS
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TournamentDashboard
