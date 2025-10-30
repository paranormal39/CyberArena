import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Trophy, Users, Clock, DollarSign, ArrowLeft, Play } from 'lucide-react'
import axios from 'axios'

const TournamentDetail = () => {
  const { id } = useParams()
  const [tournament, setTournament] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTournament()
  }, [id])

  const fetchTournament = async () => {
    try {
      const response = await axios.get(`/api/tournaments/${id}`)
      setTournament(response.data)
    } catch (error) {
      console.error('Error fetching tournament:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gaming-500"></div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="text-center py-12">
        <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-400 mb-2">Tournament not found</h3>
        <Link to="/tournaments" className="btn-primary">
          Back to Tournaments
        </Link>
      </div>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800'
      case 'active': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Back Button */}
      <Link
        to="/tournaments"
        className="flex items-center space-x-2 text-gaming-400 hover:text-gaming-300 transition-colors duration-200"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Tournaments</span>
      </Link>

      {/* Tournament Header */}
      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white mb-2">{tournament.name}</h1>
            <p className="text-gray-400 text-lg">{tournament.description}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(tournament.status)}`}>
            {tournament.status}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="text-center p-4 bg-gray-700/50 rounded-lg">
            <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{tournament.participants?.length || 0}</p>
            <p className="text-sm text-gray-400">of {tournament.max_players} players</p>
          </div>
          
          <div className="text-center p-4 bg-gray-700/50 rounded-lg">
            <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{tournament.entry_fee}</p>
            <p className="text-sm text-gray-400">tokens entry</p>
          </div>
          
          <div className="text-center p-4 bg-gray-700/50 rounded-lg">
            <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{tournament.prize_pool}</p>
            <p className="text-sm text-gray-400">tokens prize</p>
          </div>
          
          <div className="text-center p-4 bg-gray-700/50 rounded-lg">
            <Clock className="w-6 h-6 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{tournament.matches?.length || 0}</p>
            <p className="text-sm text-gray-400">matches</p>
          </div>
        </div>

        {tournament.status === 'open' && (
          <div className="mt-6 text-center">
            <button className="btn-primary text-lg px-8 py-3">
              Join Tournament
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Participants */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Participants</h2>
          {tournament.participants?.length > 0 ? (
            <div className="space-y-3">
              {tournament.participants.map((participant, index) => (
                <div key={participant.user_id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gaming-600 rounded-full flex items-center justify-center text-white font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-white">{participant.username}</p>
                      <p className="text-sm text-gray-400">
                        Joined {new Date(participant.registered_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No participants yet</p>
          )}
        </div>

        {/* Matches */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Matches</h2>
          {tournament.matches?.length > 0 ? (
            <div className="space-y-3">
              {tournament.matches.map((match) => (
                <div key={match.id} className="p-3 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Play className="w-4 h-4 text-gaming-400" />
                      <span className="text-white font-medium">
                        {match.player1_name} vs {match.player2_name}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      match.status === 'completed' ? 'bg-green-100 text-green-800' :
                      match.status === 'active' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {match.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Round {match.round}</span>
                    {match.player1_score !== null && match.player2_score !== null && (
                      <span className="text-white">
                        {match.player1_score} - {match.player2_score}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No matches scheduled</p>
          )}
        </div>
      </div>

      {/* Tournament Info */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Tournament Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-white mb-2">Format</h3>
            <p className="text-gray-400 capitalize">
              {tournament.format.replace('_', ' ')}
            </p>
          </div>
          <div>
            <h3 className="font-medium text-white mb-2">Created By</h3>
            <p className="text-gray-400">{tournament.creator_name || 'Unknown'}</p>
          </div>
          <div>
            <h3 className="font-medium text-white mb-2">Created</h3>
            <p className="text-gray-400">
              {new Date(tournament.created_at).toLocaleDateString()}
            </p>
          </div>
          <div>
            <h3 className="font-medium text-white mb-2">Start Time</h3>
            <p className="text-gray-400">
              {tournament.start_time ? new Date(tournament.start_time).toLocaleString() : 'TBD'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TournamentDetail
