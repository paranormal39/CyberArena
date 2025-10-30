import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Users, Clock, DollarSign, Plus } from 'lucide-react'
import axios from 'axios'

const Tournaments = () => {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchTournaments()
  }, [filter])

  const fetchTournaments = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {}
      const response = await axios.get('/api/tournaments', { params })
      setTournaments(response.data)
    } catch (error) {
      console.error('Error fetching tournaments:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800'
      case 'active': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  const getFormatDisplay = (format) => {
    return format.replace('_', ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Tournaments</h1>
          <p className="text-gray-400 mt-1">Browse and join Counter-Strike tournaments</p>
        </div>
        <Link
          to="/tournaments/create"
          className="flex items-center space-x-2 btn-primary"
        >
          <Plus className="w-4 h-4" />
          <span>Create Tournament</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex space-x-2">
        {['all', 'open', 'active', 'completed'].map((status) => (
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

      {/* Tournaments Grid */}
      {tournaments.length === 0 ? (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No tournaments found</h3>
          <p className="text-gray-500 mb-6">Be the first to create a tournament!</p>
          <Link to="/tournaments/create" className="btn-primary">
            Create Tournament
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <div key={tournament.id} className="card p-6 hover:scale-105 transition-transform duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-2">{tournament.name}</h3>
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">{tournament.description}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tournament.status)}`}>
                  {tournament.status}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2 text-gray-400">
                    <Users className="w-4 h-4" />
                    <span>Players</span>
                  </div>
                  <span className="text-white font-medium">
                    {tournament.player_count || 0}/{tournament.max_players}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2 text-gray-400">
                    <DollarSign className="w-4 h-4" />
                    <span>Entry Fee</span>
                  </div>
                  <span className="text-white font-medium">{tournament.entry_fee} tokens</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2 text-gray-400">
                    <Trophy className="w-4 h-4" />
                    <span>Prize Pool</span>
                  </div>
                  <span className="text-white font-medium">{tournament.prize_pool} tokens</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>Format</span>
                  </div>
                  <span className="text-white font-medium">{getFormatDisplay(tournament.format)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Created by {tournament.creator_name || 'Unknown'}
                </div>
                <Link
                  to={`/tournaments/${tournament.id}`}
                  className="btn-primary text-sm"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Tournaments
