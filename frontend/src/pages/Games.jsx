import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gamepad2, Trophy, Users, Star, ExternalLink, Plus } from 'lucide-react'

const Games = () => {
  const [selectedCategory, setSelectedCategory] = useState('All')

  const games = [
    {
      id: 'cs2',
      name: 'Counter-Strike 2',
      icon: '🔫',
      category: 'FPS',
      popularity: 95,
      description: 'Tactical first-person shooter with competitive 5v5 matches',
      platforms: ['Steam', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Round Robin', '1v1 Ladder'],
      playerCount: '5v5, 1v1',
      status: 'active',
      activeTournaments: 12,
      totalPlayers: 1250,
      prizePool: '15.5 SOL',
      features: ['Steam Integration', 'Anti-cheat', 'Live Scoring', 'Replay System']
    },
    {
      id: 'valorant',
      name: 'Valorant',
      icon: '🎯',
      category: 'FPS',
      popularity: 92,
      description: 'Character-based tactical shooter with unique agent abilities',
      platforms: ['Riot Games', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Swiss System'],
      playerCount: '5v5, 1v1',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Riot API', 'Agent Selection', 'Ability Tracking', 'Round Analysis']
    },
    {
      id: 'lol',
      name: 'League of Legends',
      icon: '⚔️',
      category: 'MOBA',
      popularity: 98,
      description: 'Strategic multiplayer online battle arena with champions',
      platforms: ['Riot Games', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Round Robin'],
      playerCount: '5v5',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Champion Draft', 'Item Builds', 'Objective Control', 'Team Fights']
    },
    {
      id: 'dota2',
      name: 'Dota 2',
      icon: '🛡️',
      category: 'MOBA',
      popularity: 85,
      description: 'Complex strategic MOBA with deep mechanics and hero diversity',
      platforms: ['Steam', 'PC'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', 'Swiss System'],
      playerCount: '5v5',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Hero Draft', 'Item Complexity', 'Roshan Pit', 'Ancient Defense']
    },
    {
      id: 'rocket_league',
      name: 'Rocket League',
      icon: '🚗',
      category: 'Sports',
      popularity: 88,
      description: 'Vehicular soccer with aerial mechanics and team coordination',
      platforms: ['Epic Games', 'Steam', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', '1v1 Ladder'],
      playerCount: '3v3, 2v2, 1v1',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Car Customization', 'Aerial Plays', 'Boost Management', 'Goal Replays']
    },
    {
      id: 'apex',
      name: 'Apex Legends',
      icon: '🏃',
      category: 'Battle Royale',
      popularity: 90,
      description: 'Character-based battle royale with unique legend abilities',
      platforms: ['EA', 'Steam', 'Console'],
      tournamentFormats: ['Battle Royale', 'Arena Mode'],
      playerCount: '3-player squads',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Legend Abilities', 'Ring Management', 'Third Parties', 'Respawn System']
    },
    {
      id: 'fortnite',
      name: 'Fortnite',
      icon: '🏗️',
      category: 'Battle Royale',
      popularity: 94,
      description: 'Building-based battle royale with creative construction mechanics',
      platforms: ['Epic Games', 'Console', 'Mobile'],
      tournamentFormats: ['Battle Royale', 'Arena Mode', 'Creative'],
      playerCount: 'Solo, Duos, Squads',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Building System', 'Storm Circles', 'Weapon Variety', 'Creative Mode']
    },
    {
      id: 'overwatch2',
      name: 'Overwatch 2',
      icon: '🦸',
      category: 'FPS',
      popularity: 82,
      description: 'Hero-based team shooter with role-based gameplay',
      platforms: ['Battle.net', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination'],
      playerCount: '5v5',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Hero Roles', 'Ultimate Abilities', 'Payload Maps', 'Team Composition']
    },
    {
      id: 'fifa',
      name: 'FIFA 24',
      icon: '⚽',
      category: 'Sports',
      popularity: 87,
      description: 'Realistic football simulation with authentic teams and players',
      platforms: ['EA', 'Console', 'PC'],
      tournamentFormats: ['Single Elimination', 'Round Robin', '1v1 Ladder'],
      playerCount: '1v1, 2v2',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Ultimate Team', 'Career Mode', 'Online Seasons', 'Skill Moves']
    },
    {
      id: 'street_fighter',
      name: 'Street Fighter 6',
      icon: '👊',
      category: 'Fighting',
      popularity: 78,
      description: 'Classic 2D fighting game with diverse character roster',
      platforms: ['Steam', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', '1v1 Ladder'],
      playerCount: '1v1',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Frame Data', 'Combo System', 'EX Moves', 'Critical Arts']
    },
    {
      id: 'tekken',
      name: 'Tekken 8',
      icon: '🥊',
      category: 'Fighting',
      popularity: 75,
      description: '3D fighting game with complex martial arts combat',
      platforms: ['Steam', 'Console'],
      tournamentFormats: ['Single Elimination', 'Double Elimination', '1v1 Ladder'],
      playerCount: '1v1',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['3D Movement', 'Juggle Combos', 'Rage Arts', 'King of Iron Fist']
    },
    {
      id: 'chess',
      name: 'Chess.com',
      icon: '♟️',
      category: 'Strategy',
      popularity: 85,
      description: 'Classic strategy game with online competitive play',
      platforms: ['Web', 'Mobile', 'PC'],
      tournamentFormats: ['Swiss System', 'Round Robin', '1v1 Ladder'],
      playerCount: '1v1',
      status: 'coming_soon',
      activeTournaments: 0,
      totalPlayers: 0,
      prizePool: '0 SOL',
      features: ['Time Controls', 'Rating System', 'Analysis Board', 'Opening Theory']
    }
  ]

  const categories = ['All', ...new Set(games.map(game => game.category))]
  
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

  const activeGames = games.filter(game => game.status === 'active')
  const comingSoonGames = games.filter(game => game.status === 'coming_soon')

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text mb-4">Supported Games</h1>
        <p className="text-gray-400 text-lg max-w-3xl mx-auto">
          Create tournaments for your favorite games with crypto prizes and automated management. 
          More games are being added regularly!
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6 text-center">
          <Gamepad2 className="w-8 h-8 text-gaming-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{games.length}</p>
          <p className="text-sm text-gray-400">Total Games</p>
        </div>
        <div className="card p-6 text-center">
          <Trophy className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{activeGames.length}</p>
          <p className="text-sm text-gray-400">Available Now</p>
        </div>
        <div className="card p-6 text-center">
          <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">1,250+</p>
          <p className="text-sm text-gray-400">Active Players</p>
        </div>
        <div className="card p-6 text-center">
          <Star className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">15.5</p>
          <p className="text-sm text-gray-400">SOL in Prizes</p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center">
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGames.map((game) => (
          <div
            key={game.id}
            className={`card p-6 transition-all duration-200 ${
              game.status === 'active' 
                ? 'hover:scale-105 hover:border-gaming-500' 
                : 'opacity-80'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">{game.icon}</div>
                <div>
                  <h3 className="font-semibold text-white text-lg">{game.name}</h3>
                  <p className="text-sm text-gray-400">{game.category}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(game.status)}`}>
                {getStatusText(game.status)}
              </span>
            </div>

            <p className="text-sm text-gray-400 mb-4">{game.description}</p>

            {/* Stats */}
            {game.status === 'active' && (
              <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gray-700/30 rounded-lg">
                <div className="text-center">
                  <p className="text-lg font-bold text-white">{game.activeTournaments}</p>
                  <p className="text-xs text-gray-400">Tournaments</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-white">{game.totalPlayers}</p>
                  <p className="text-xs text-gray-400">Players</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gaming-400">{game.prizePool}</p>
                  <p className="text-xs text-gray-400">Prizes</p>
                </div>
              </div>
            )}

            {/* Details */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Popularity</span>
                <div className="flex items-center space-x-2">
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

            {/* Features */}
            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-xs text-gray-400 mb-2">Key Features:</p>
              <div className="flex flex-wrap gap-1">
                {game.features.slice(0, 3).map((feature) => (
                  <span key={feature} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                    {feature}
                  </span>
                ))}
                {game.features.length > 3 && (
                  <span className="text-xs text-gray-400">+{game.features.length - 3}</span>
                )}
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-4 pt-4 border-t border-gray-700">
              {game.status === 'active' ? (
                <Link
                  to="/tournaments/create"
                  className="w-full flex items-center justify-center space-x-2 btn-primary text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Tournament</span>
                </Link>
              ) : (
                <div className="text-center">
                  <p className="text-yellow-400 text-sm">🚀 Coming Soon!</p>
                  <p className="text-xs text-gray-500 mt-1">Follow us for updates</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Roadmap */}
      <div className="card p-8">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Development Roadmap</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-green-400 mb-4">✅ Currently Available</h3>
            <div className="space-y-3">
              {activeGames.map((game) => (
                <div key={game.id} className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg">
                  <div className="text-xl">{game.icon}</div>
                  <div>
                    <p className="font-medium text-white">{game.name}</p>
                    <p className="text-sm text-gray-400">{game.activeTournaments} active tournaments</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-yellow-400 mb-4">🚧 Coming Soon</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {comingSoonGames.map((game) => (
                <div key={game.id} className="flex items-center space-x-3 p-3 bg-yellow-500/10 rounded-lg">
                  <div className="text-xl">{game.icon}</div>
                  <div>
                    <p className="font-medium text-white">{game.name}</p>
                    <p className="text-sm text-gray-400">In development</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Community Request */}
      <div className="card p-8 text-center bg-gradient-to-r from-gaming-600/20 to-purple-600/20 border-gaming-500/50">
        <h2 className="text-2xl font-bold text-white mb-4">Don't See Your Game?</h2>
        <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
          We're constantly adding new games based on community demand. 
          Let us know what games you'd like to see tournaments for!
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="btn-primary">
            Request a Game
          </button>
          <a
            href="https://discord.gg/tournament-bot"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            <span>Join Discord</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  )
}

export default Games
