import React, { useState } from 'react'
import { Gamepad2, Trophy, Users, Star } from 'lucide-react'

const GameSelector = ({ selectedGame, onGameSelect }) => {
  const games = [
    {
      id: 'cs2',
      name: 'Counter-Strike 2',
      icon: '🔫',
      category: 'FPS',
      popularity: 95,
      description: 'Tactical first-person shooter',
      platforms: ['Steam', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Round Robin', '1v1 Ladder'],
      playerCount: '5v5, 1v1',
      status: 'active'
    },
    {
      id: 'valorant',
      name: 'Valorant',
      icon: '🎯',
      category: 'FPS',
      popularity: 92,
      description: 'Character-based tactical shooter',
      platforms: ['Riot Games', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Swiss System'],
      playerCount: '5v5, 1v1',
      status: 'coming_soon'
    },
    {
      id: 'lol',
      name: 'League of Legends',
      icon: '⚔️',
      category: 'MOBA',
      popularity: 98,
      description: 'Multiplayer online battle arena',
      platforms: ['Riot Games', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Round Robin'],
      playerCount: '5v5',
      status: 'coming_soon'
    },
    {
      id: 'dota2',
      name: 'Dota 2',
      icon: '🛡️',
      category: 'MOBA',
      popularity: 85,
      description: 'Complex strategic MOBA',
      platforms: ['Steam', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Swiss System'],
      playerCount: '5v5',
      status: 'coming_soon'
    },
    {
      id: 'rocket_league',
      name: 'Rocket League',
      icon: '🚗',
      category: 'Sports',
      popularity: 88,
      description: 'Vehicular soccer game',
      platforms: ['Epic Games', 'Steam', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', '1v1 Ladder'],
      playerCount: '3v3, 2v2, 1v1',
      status: 'coming_soon'
    },
    {
      id: 'apex',
      name: 'Apex Legends',
      icon: '🏃',
      category: 'Battle Royale',
      popularity: 90,
      description: 'Character-based battle royale',
      platforms: ['EA', 'Steam', 'Console'],
      tournamentFormats: ['Battle Royale', 'Arena Mode'],
      playerCount: '3-player squads',
      status: 'coming_soon'
    },
    {
      id: 'fortnite',
      name: 'Fortnite',
      icon: '🏗️',
      category: 'Battle Royale',
      popularity: 94,
      description: 'Building-based battle royale',
      platforms: ['Epic Games', 'Console', 'Mobile'],
      tournamentFormats: ['Battle Royale', 'Arena Mode', 'Creative'],
      playerCount: 'Solo, Duos, Squads',
      status: 'coming_soon'
    },
    {
      id: 'overwatch2',
      name: 'Overwatch 2',
      icon: '🦸',
      category: 'FPS',
      popularity: 82,
      description: 'Hero-based team shooter',
      platforms: ['Battle.net', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination'],
      playerCount: '5v5',
      status: 'coming_soon'
    },
    {
      id: 'fifa',
      name: 'FIFA 24',
      icon: '⚽',
      category: 'Sports',
      popularity: 87,
      description: 'Football simulation',
      platforms: ['EA', 'Console', 'PC'],
      tournamentFormats: ['Single Elimination', 'Round Robin', '1v1 Ladder'],
      playerCount: '1v1, 2v2',
      status: 'coming_soon'
    },
    {
      id: 'street_fighter',
      name: 'Street Fighter 6',
      icon: '👊',
      category: 'Fighting',
      popularity: 78,
      description: 'Classic fighting game',
      platforms: ['Steam', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', '1v1 Ladder'],
      playerCount: '1v1',
      status: 'coming_soon'
    },
    {
      id: 'tekken',
      name: 'Tekken 8',
      icon: '🥊',
      category: 'Fighting',
      popularity: 75,
      description: '3D fighting game',
      platforms: ['Steam', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', '1v1 Ladder'],
      playerCount: '1v1',
      status: 'coming_soon'
    },
    {
      id: 'chess',
      name: 'Chess.com',
      icon: '♟️',
      category: 'Strategy',
      popularity: 85,
      description: 'Classic strategy game',
      platforms: ['Web', 'Mobile', 'PC'],
      tournamentFormats: ['Swiss System', 'Round Robin', '1v1 Ladder'],
      playerCount: '1v1',
      status: 'coming_soon'
    }
  ]

  const categories = [...new Set(games.map(game => game.category))]
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredGames = selectedCategory === 'All' 
    ? games 
    : games.filter(game => game.category === selectedCategory)

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'coming_soon': return 'bg-yellow-100 text-yellow-800'
      case 'beta': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Available Now'
      case 'coming_soon': return 'Coming Soon'
      case 'beta': return 'Beta'
      default: return 'Unknown'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Select Game</h2>
        <p className="text-gray-400">Choose which game you want to create tournaments for</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
            selectedCategory === 'All'
              ? 'bg-gaming-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          All Games
        </button>
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
              selectedCategory === category
                ? 'bg-gaming-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGames.map((game) => (
          <div
            key={game.id}
            onClick={() => game.status === 'active' && onGameSelect?.(game)}
            className={`card p-4 transition-all duration-200 ${
              game.status === 'active' 
                ? 'hover:scale-105 cursor-pointer hover:border-gaming-500' 
                : 'opacity-60 cursor-not-allowed'
            } ${selectedGame?.id === game.id ? 'border-gaming-500 bg-gaming-500/10' : ''}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{game.icon}</div>
                <div>
                  <h3 className="font-semibold text-white">{game.name}</h3>
                  <p className="text-sm text-gray-400">{game.category}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(game.status)}`}>
                {getStatusText(game.status)}
              </span>
            </div>

            <p className="text-sm text-gray-400 mb-3">{game.description}</p>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Popularity</span>
                <div className="flex items-center space-x-1">
                  <div className="w-16 bg-gray-700 rounded-full h-1">
                    <div 
                      className="bg-gaming-500 h-1 rounded-full" 
                      style={{ width: `${game.popularity}%` }}
                    ></div>
                  </div>
                  <span className="text-white font-medium">{game.popularity}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-500">Players</span>
                <span className="text-white">{game.playerCount}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-500">Platforms</span>
                <span className="text-white text-right">{game.platforms.join(', ')}</span>
              </div>
            </div>

            {game.status === 'active' && (
              <div className="mt-3 pt-3 border-t border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Tournament Formats</span>
                  <Gamepad2 className="w-4 h-4 text-gaming-400" />
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {game.tournamentFormats.slice(0, 2).map((format) => (
                    <span key={format} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                      {format}
                    </span>
                  ))}
                  {game.tournamentFormats.length > 2 && (
                    <span className="text-xs text-gray-400">+{game.tournamentFormats.length - 2} more</span>
                  )}
                </div>
              </div>
            )}

            {game.status === 'coming_soon' && (
              <div className="mt-3 pt-3 border-t border-gray-700">
                <p className="text-xs text-yellow-400 text-center">
                  🚀 Coming in future updates!
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Selected Game Info */}
      {selectedGame && (
        <div className="card p-4 border-gaming-500 bg-gaming-500/10">
          <div className="flex items-center space-x-3 mb-3">
            <div className="text-3xl">{selectedGame.icon}</div>
            <div>
              <h3 className="text-lg font-semibold text-white">{selectedGame.name}</h3>
              <p className="text-gaming-400">Selected for tournament creation</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Available Formats:</span>
              <div className="mt-1 space-y-1">
                {selectedGame.tournamentFormats.map((format) => (
                  <div key={format} className="flex items-center space-x-2">
                    <Trophy className="w-3 h-3 text-gaming-400" />
                    <span className="text-white">{format}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <span className="text-gray-400">Player Configuration:</span>
              <div className="mt-1">
                <div className="flex items-center space-x-2">
                  <Users className="w-3 h-3 text-gaming-400" />
                  <span className="text-white">{selectedGame.playerCount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GameSelector
