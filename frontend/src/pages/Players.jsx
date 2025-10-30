import React, { useState, useEffect } from 'react'
import { Users, Trophy, Target, TrendingUp } from 'lucide-react'
import axios from 'axios'

const Players = () => {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPlayers()
  }, [])

  const fetchPlayers = async () => {
    try {
      // For demo, we'll use the demo users from the database
      const demoPlayers = [
        {
          user_id: 'demo_user_1',
          username: 'ProGamer2024',
          tournaments_played: 5,
          matches_won: 12,
          total_matches: 15,
          win_rate: 80,
          tokens_earned: 150,
          steam_verified: true,
          wallet_linked: true
        },
        {
          user_id: 'demo_user_2',
          username: 'CS_Master',
          tournaments_played: 3,
          matches_won: 8,
          total_matches: 12,
          win_rate: 67,
          tokens_earned: 95,
          steam_verified: true,
          wallet_linked: true
        },
        {
          user_id: 'demo_user_3',
          username: 'HeadshotKing',
          tournaments_played: 7,
          matches_won: 18,
          total_matches: 22,
          win_rate: 82,
          tokens_earned: 220,
          steam_verified: true,
          wallet_linked: true
        },
        {
          user_id: 'demo_user_4',
          username: 'AimBot_Legit',
          tournaments_played: 2,
          matches_won: 4,
          total_matches: 6,
          win_rate: 67,
          tokens_earned: 45,
          steam_verified: false,
          wallet_linked: true
        },
        {
          user_id: 'demo_user_5',
          username: 'ClutchMaster',
          tournaments_played: 4,
          matches_won: 9,
          total_matches: 14,
          win_rate: 64,
          tokens_earned: 78,
          steam_verified: true,
          wallet_linked: false
        }
      ]
      setPlayers(demoPlayers)
    } catch (error) {
      console.error('Error fetching players:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankColor = (winRate) => {
    if (winRate >= 80) return 'text-yellow-400'
    if (winRate >= 70) return 'text-purple-400'
    if (winRate >= 60) return 'text-blue-400'
    return 'text-gray-400'
  }

  const getRankTitle = (winRate) => {
    if (winRate >= 80) return 'Elite'
    if (winRate >= 70) return 'Expert'
    if (winRate >= 60) return 'Skilled'
    return 'Novice'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gaming-500"></div>
      </div>
    )
  }

  // Sort players by win rate
  const sortedPlayers = [...players].sort((a, b) => b.win_rate - a.win_rate)

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Players</h1>
        <p className="text-gray-400 mt-1">Tournament leaderboard and player statistics</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6 text-center">
          <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{players.length}</p>
          <p className="text-sm text-gray-400">Total Players</p>
        </div>
        <div className="card p-6 text-center">
          <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">
            {players.reduce((sum, p) => sum + p.tournaments_played, 0)}
          </p>
          <p className="text-sm text-gray-400">Tournaments Played</p>
        </div>
        <div className="card p-6 text-center">
          <Target className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">
            {players.reduce((sum, p) => sum + p.total_matches, 0)}
          </p>
          <p className="text-sm text-gray-400">Total Matches</p>
        </div>
        <div className="card p-6 text-center">
          <TrendingUp className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">
            {Math.round(players.reduce((sum, p) => sum + p.win_rate, 0) / players.length)}%
          </p>
          <p className="text-sm text-gray-400">Avg Win Rate</p>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-white mb-6">Leaderboard</h2>
        <div className="space-y-4">
          {sortedPlayers.map((player, index) => (
            <div key={player.user_id} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg hover:bg-gray-700/70 transition-colors duration-200">
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gaming-600 text-white font-bold">
                  {index + 1}
                </div>
                <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-gray-300" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-white">{player.username}</h3>
                    <span className={`text-sm font-medium ${getRankColor(player.win_rate)}`}>
                      {getRankTitle(player.win_rate)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <span>{player.tournaments_played} tournaments</span>
                    <span>{player.total_matches} matches</span>
                    <div className="flex items-center space-x-1">
                      {player.steam_verified && (
                        <span className="text-green-400">🎮</span>
                      )}
                      {player.wallet_linked && (
                        <span className="text-blue-400">💰</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <p className="text-lg font-bold text-white">{player.matches_won}</p>
                  <p className="text-xs text-gray-400">Wins</p>
                </div>
                <div className="text-center">
                  <p className={`text-lg font-bold ${getRankColor(player.win_rate)}`}>
                    {player.win_rate}%
                  </p>
                  <p className="text-xs text-gray-400">Win Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-yellow-400">{player.tokens_earned}</p>
                  <p className="text-xs text-gray-400">Tokens</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Player Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Top Performers</h2>
          <div className="space-y-3">
            {sortedPlayers.slice(0, 3).map((player, index) => (
              <div key={player.user_id} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-yellow-500 text-black' :
                    index === 1 ? 'bg-gray-400 text-black' :
                    'bg-orange-600 text-white'
                  }`}>
                    {index + 1}
                  </div>
                  <span className="text-white font-medium">{player.username}</span>
                </div>
                <span className={`font-bold ${getRankColor(player.win_rate)}`}>
                  {player.win_rate}% WR
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
              <div>
                <p className="text-white font-medium">ProGamer2024 won a match</p>
                <p className="text-sm text-gray-400">2 hours ago</p>
              </div>
              <Trophy className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
              <div>
                <p className="text-white font-medium">HeadshotKing joined tournament</p>
                <p className="text-sm text-gray-400">4 hours ago</p>
              </div>
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
              <div>
                <p className="text-white font-medium">CS_Master earned 25 tokens</p>
                <p className="text-sm text-gray-400">6 hours ago</p>
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Players
