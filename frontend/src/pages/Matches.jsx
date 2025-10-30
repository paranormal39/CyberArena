import React, { useState, useEffect } from 'react'
import { Gamepad2, Clock, Trophy, Users } from 'lucide-react'
import axios from 'axios'

const Matches = () => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchMatches()
  }, [filter])

  const fetchMatches = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {}
      const response = await axios.get('/api/matches', { params })
      setMatches(response.data)
    } catch (error) {
      console.error('Error fetching matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'active': return 'bg-yellow-100 text-yellow-800'
      case 'pending': return 'bg-blue-100 text-blue-800'
      case 'disputed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gaming-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Matches</h1>
        <p className="text-gray-400 mt-1">View all tournament matches and results</p>
      </div>

      {/* Filters */}
      <div className="flex space-x-2">
        {['all', 'pending', 'active', 'completed', 'disputed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
              filter === status
                ? 'bg-gaming-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Matches List */}
      {matches.length === 0 ? (
        <div className="text-center py-12">
          <Gamepad2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No matches found</h3>
          <p className="text-gray-500">Matches will appear here once tournaments start</p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => (
            <div key={match.id} className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gaming-600/20 rounded-lg flex items-center justify-center">
                    <Gamepad2 className="w-6 h-6 text-gaming-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {match.player1_name} vs {match.player2_name}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {match.tournament_name || 'Challenge Match'} • Round {match.round}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(match.status)}`}>
                  {match.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-400">Created</p>
                    <p className="text-white font-medium">
                      {new Date(match.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {match.player1_score !== null && match.player2_score !== null && (
                  <div className="flex items-center space-x-2">
                    <Trophy className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Score</p>
                      <p className="text-white font-medium">
                        {match.player1_score} - {match.player2_score}
                      </p>
                    </div>
                  </div>
                )}

                {match.winner_id && (
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Winner</p>
                      <p className="text-white font-medium">
                        {match.winner_id === match.player1_id ? match.player1_name : match.player2_name}
                      </p>
                    </div>
                  </div>
                )}

                {match.wager_amount > 0 && (
                  <div className="flex items-center space-x-2">
                    <Trophy className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Wager</p>
                      <p className="text-white font-medium">{match.wager_amount} tokens</p>
                    </div>
                  </div>
                )}
              </div>

              {match.status === 'active' && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Match in progress</p>
                    <div className="flex space-x-2">
                      <button className="btn-secondary text-sm">View Details</button>
                      <button className="btn-primary text-sm">Submit Score</button>
                    </div>
                  </div>
                </div>
              )}

              {match.status === 'pending' && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Waiting for players to start</p>
                    <button className="btn-primary text-sm">Start Match</button>
                  </div>
                </div>
              )}

              {match.status === 'disputed' && (
                <div className="mt-4 pt-4 border-t border-gray-700 bg-red-500/10 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-red-400">Match result disputed - awaiting admin review</p>
                    <button className="btn-secondary text-sm">View Dispute</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Matches
