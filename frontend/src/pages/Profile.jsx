import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  User, 
  Wallet, 
  Trophy, 
  Target,
  Calendar,
  MapPin,
  Edit,
  ExternalLink,
  Copy,
  CheckCircle,
  Star,
  Gamepad2,
  TrendingUp
} from 'lucide-react'

const Profile = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [copied, setCopied] = useState(false)

  // Mock user data - in real app this would come from API/context
  const userData = {
    id: 'user_123',
    username: 'ProGamer2024',
    email: 'progamer@example.com',
    bio: 'Competitive CS2 player with 5+ years of experience. Love tactical gameplay and team coordination. Always looking for new challenges and tournaments to compete in!',
    country: 'United States',
    profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
    joinDate: '2024-01-15',
    isPrivate: false,
    
    // Steam data
    steam: {
      connected: true,
      steamId: '76561198123456789',
      username: 'ProGamer2024',
      profileUrl: 'https://steamcommunity.com/profiles/76561198123456789',
      avatar: 'https://avatars.steamstatic.com/b5bd56c1aa4644a474a2e4972be27ef9e82e517e_full.jpg'
    },
    
    // Wallet data
    wallet: {
      connected: true,
      address: 'DsVmA5hWGAnPs2btLnuAaLF2jjFP1jo3xWgvsQxH7xJv',
      balance: 12.45
    },
    
    // Gaming stats
    stats: {
      tournamentsJoined: 15,
      tournamentsWon: 4,
      totalEarnings: 8.75,
      winRate: 68.2,
      currentRank: 'Elite',
      totalMatches: 47,
      matchesWon: 32
    },
    
    // Favorite games
    favoriteGames: [
      { id: 'cs2', name: 'Counter-Strike 2', icon: '🔫', playtime: 1250 },
      { id: 'valorant', name: 'Valorant', icon: '🎯', playtime: 890 },
      { id: 'apex', name: 'Apex Legends', icon: '🏃', playtime: 567 }
    ],
    
    // Recent tournaments
    recentTournaments: [
      {
        id: 1,
        name: 'CS2 Weekly Championship',
        game: 'Counter-Strike 2',
        placement: 1,
        prize: 2.5,
        date: '2024-10-15',
        participants: 16
      },
      {
        id: 2,
        name: 'Aim Masters Cup',
        game: 'Counter-Strike 2',
        placement: 3,
        prize: 0.8,
        date: '2024-10-10',
        participants: 8
      },
      {
        id: 3,
        name: 'Friday Night Fights',
        game: 'Counter-Strike 2',
        placement: 2,
        prize: 1.2,
        date: '2024-10-05',
        participants: 12
      }
    ],
    
    // Achievements
    achievements: [
      { id: 1, name: 'First Victory', description: 'Won your first tournament', icon: '🏆', unlocked: true },
      { id: 2, name: 'Hat Trick', description: 'Won 3 tournaments', icon: '🎯', unlocked: true },
      { id: 3, name: 'Earnings Master', description: 'Earned 5+ SOL in prizes', icon: '💰', unlocked: true },
      { id: 4, name: 'Consistency King', description: 'Top 3 in 5 consecutive tournaments', icon: '👑', unlocked: false },
      { id: 5, name: 'Century Club', description: 'Play 100 matches', icon: '💯', unlocked: false }
    ]
  }

  const copyWalletAddress = () => {
    navigator.clipboard.writeText(userData.wallet.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatAddress = (address) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getPlacementColor = (placement) => {
    switch (placement) {
      case 1: return 'text-yellow-400'
      case 2: return 'text-gray-300'
      case 3: return 'text-orange-400'
      default: return 'text-gray-400'
    }
  }

  const getPlacementIcon = (placement) => {
    switch (placement) {
      case 1: return '🥇'
      case 2: return '🥈'
      case 3: return '🥉'
      default: return `#${placement}`
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'achievements', label: 'Achievements', icon: Star },
    { id: 'games', label: 'Games', icon: Gamepad2 }
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-8 fade-in">
      {/* Profile Header */}
      <div className="card p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
          {/* Profile Image */}
          <div className="relative">
            <img
              src={userData.profileImage}
              alt={userData.username}
              className="w-24 h-24 rounded-full object-cover border-4 border-gaming-500"
            />
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-4 border-gray-900 flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
          </div>
          
          {/* Profile Info */}
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-3xl font-bold text-white">{userData.username}</h1>
              <span className="px-3 py-1 bg-gaming-600 text-white text-sm rounded-full">
                {userData.stats.currentRank}
              </span>
            </div>
            
            <p className="text-gray-400 mb-4 max-w-2xl">{userData.bio}</p>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{userData.country}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Joined {formatDate(userData.joinDate)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Trophy className="w-4 h-4" />
                <span>{userData.stats.tournamentsWon} Wins</span>
              </div>
              <div className="flex items-center space-x-1">
                <TrendingUp className="w-4 h-4" />
                <span>{userData.stats.winRate}% Win Rate</span>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex flex-col space-y-2">
            <Link to="/profile/edit" className="btn-secondary flex items-center space-x-2">
              <Edit className="w-4 h-4" />
              <span>Edit Profile</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Connected Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Steam Account */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Gamepad2 className="w-5 h-5 text-blue-400" />
              <span>Steam Account</span>
            </h3>
            {userData.steam.connected && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                Connected
              </span>
            )}
          </div>
          
          {userData.steam.connected ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <img
                  src={userData.steam.avatar}
                  alt="Steam Avatar"
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="font-medium text-white">{userData.steam.username}</p>
                  <p className="text-sm text-gray-400">Steam Profile</p>
                </div>
              </div>
              <a
                href={userData.steam.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 text-sm"
              >
                <span>View Steam Profile</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-400 mb-3">No Steam account connected</p>
              <button className="btn-primary text-sm">Connect Steam</button>
            </div>
          )}
        </div>

        {/* Wallet */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Wallet className="w-5 h-5 text-purple-400" />
              <span>Solana Wallet</span>
            </h3>
            {userData.wallet.connected && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                Connected
              </span>
            )}
          </div>
          
          {userData.wallet.connected ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Address:</span>
                <div className="flex items-center space-x-2">
                  <span className="text-white font-mono text-sm">
                    {formatAddress(userData.wallet.address)}
                  </span>
                  <button
                    onClick={copyWalletAddress}
                    className="text-gray-400 hover:text-white"
                  >
                    {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Balance:</span>
                <span className="text-white font-semibold">{userData.wallet.balance} SOL</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-400 mb-3">No wallet connected</p>
              <button className="btn-primary text-sm">Connect Wallet</button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{userData.stats.tournamentsWon}</p>
          <p className="text-sm text-gray-400">Tournaments Won</p>
        </div>
        <div className="card p-4 text-center">
          <Target className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{userData.stats.winRate}%</p>
          <p className="text-sm text-gray-400">Win Rate</p>
        </div>
        <div className="card p-4 text-center">
          <Wallet className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{userData.stats.totalEarnings}</p>
          <p className="text-sm text-gray-400">SOL Earned</p>
        </div>
        <div className="card p-4 text-center">
          <Gamepad2 className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <p className="text-2xl font-bold text-white">{userData.stats.totalMatches}</p>
          <p className="text-sm text-gray-400">Matches Played</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-700">
          <nav className="flex space-x-8 px-6">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-gaming-500 text-gaming-400'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Recent Tournament Results</h3>
                <div className="space-y-3">
                  {userData.recentTournaments.slice(0, 3).map(tournament => (
                    <div key={tournament.id} className="flex items-center justify-between p-4 bg-gray-700/30 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`text-2xl ${getPlacementColor(tournament.placement)}`}>
                          {getPlacementIcon(tournament.placement)}
                        </div>
                        <div>
                          <p className="font-medium text-white">{tournament.name}</p>
                          <p className="text-sm text-gray-400">{tournament.game} • {tournament.participants} players</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gaming-400">+{tournament.prize} SOL</p>
                        <p className="text-sm text-gray-400">{formatDate(tournament.date)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Favorite Games</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {userData.favoriteGames.map(game => (
                    <div key={game.id} className="p-4 bg-gray-700/30 rounded-lg">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="text-2xl">{game.icon}</div>
                        <div>
                          <p className="font-medium text-white">{game.name}</p>
                          <p className="text-sm text-gray-400">{game.playtime} hours played</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tournaments' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Tournament History</h3>
              <div className="space-y-3">
                {userData.recentTournaments.map(tournament => (
                  <div key={tournament.id} className="flex items-center justify-between p-4 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`text-2xl ${getPlacementColor(tournament.placement)}`}>
                        {getPlacementIcon(tournament.placement)}
                      </div>
                      <div>
                        <p className="font-medium text-white">{tournament.name}</p>
                        <p className="text-sm text-gray-400">{tournament.game} • {tournament.participants} players</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gaming-400">+{tournament.prize} SOL</p>
                      <p className="text-sm text-gray-400">{formatDate(tournament.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Achievements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userData.achievements.map(achievement => (
                  <div key={achievement.id} className={`p-4 rounded-lg border ${
                    achievement.unlocked 
                      ? 'bg-gaming-500/10 border-gaming-500/30' 
                      : 'bg-gray-700/30 border-gray-600 opacity-60'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{achievement.icon}</div>
                      <div>
                        <p className={`font-medium ${achievement.unlocked ? 'text-white' : 'text-gray-400'}`}>
                          {achievement.name}
                        </p>
                        <p className="text-sm text-gray-400">{achievement.description}</p>
                      </div>
                      {achievement.unlocked && (
                        <CheckCircle className="w-5 h-5 text-gaming-400 ml-auto" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'games' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Game Library</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {userData.favoriteGames.map(game => (
                  <div key={game.id} className="p-4 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="text-3xl">{game.icon}</div>
                      <div>
                        <p className="font-medium text-white">{game.name}</p>
                        <p className="text-sm text-gray-400">{game.playtime} hours</p>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Recent Activity</span>
                      <span className="text-gaming-400">2 hours ago</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
