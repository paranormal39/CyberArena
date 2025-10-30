// Steam Integration Service for Frontend

class SteamIntegrationService {
  constructor() {
    this.apiKey = process.env.REACT_APP_STEAM_API_KEY || 'demo_key'
    this.baseUrl = 'https://api.steampowered.com'
  }

  // Mock Steam OAuth flow
  async initiateAuth() {
    return new Promise((resolve) => {
      // In a real implementation, this would redirect to Steam OAuth
      // For demo purposes, we'll simulate the flow
      setTimeout(() => {
        const mockSteamData = {
          steamId: '76561198' + Math.floor(Math.random() * 100000000),
          username: 'ProGamer' + Math.floor(Math.random() * 10000),
          profileUrl: 'https://steamcommunity.com/profiles/76561198123456789',
          avatar: 'https://avatars.steamstatic.com/b5bd56c1aa4644a474a2e4972be27ef9e82e517e_full.jpg',
          realName: 'John Doe',
          countryCode: 'US',
          stateCode: 'CA',
          cityId: 5392171
        }
        resolve(mockSteamData)
      }, 2000)
    })
  }

  // Get player summary
  async getPlayerSummary(steamId) {
    try {
      // Mock response for demo
      return {
        steamId,
        username: 'ProGamer2024',
        realName: 'John Doe',
        profileUrl: `https://steamcommunity.com/profiles/${steamId}`,
        avatar: 'https://avatars.steamstatic.com/b5bd56c1aa4644a474a2e4972be27ef9e82e517e_full.jpg',
        profileState: 1,
        visibility: 3,
        profileCreated: 1234567890,
        lastLogoff: Date.now() - 3600000, // 1 hour ago
        countryCode: 'US',
        stateCode: 'CA',
        cityId: 5392171
      }
    } catch (error) {
      console.error('Error fetching player summary:', error)
      throw new Error('Failed to fetch Steam profile')
    }
  }

  // Get owned games
  async getOwnedGames(steamId) {
    try {
      // Mock games data
      const mockGames = [
        {
          appId: 730,
          name: 'Counter-Strike 2',
          playtimeForever: 1250, // minutes
          playtime2Weeks: 120,
          imgIconUrl: 'e3f595a92552da3d664ad00277fad2107345f743',
          imgLogoUrl: 'fcf5c69894d8b8b3fb8b8f5c6d0c6b8c8b8c8b8c'
        },
        {
          appId: 570,
          name: 'Dota 2',
          playtimeForever: 890,
          playtime2Weeks: 45,
          imgIconUrl: 'd4f836839254be08d8e9dd333ecc9a01782c26d2',
          imgLogoUrl: '0ca84c6c0c6c0c6c0c6c0c6c0c6c0c6c0c6c0c6c'
        },
        {
          appId: 252490,
          name: 'Rust',
          playtimeForever: 567,
          playtime2Weeks: 0,
          imgIconUrl: 'c3d5f6f7f8f9f0f1f2f3f4f5f6f7f8f9f0f1f2f3',
          imgLogoUrl: 'f4f5f6f7f8f9f0f1f2f3f4f5f6f7f8f9f0f1f2f3'
        }
      ]

      return {
        gameCount: mockGames.length,
        games: mockGames
      }
    } catch (error) {
      console.error('Error fetching owned games:', error)
      throw new Error('Failed to fetch Steam games')
    }
  }

  // Get CS2 stats (if available)
  async getCS2Stats(steamId) {
    try {
      // Mock CS2 statistics
      return {
        kills: 15420,
        deaths: 12350,
        assists: 8970,
        kdr: 1.25,
        headshots: 6180,
        headshotPercentage: 40.1,
        roundsPlayed: 3450,
        roundsWon: 1890,
        winRate: 54.8,
        mvps: 245,
        bombsDefused: 89,
        bombsPlanted: 156,
        pistolRoundsWon: 234,
        clutchesWon: 67,
        rank: 'Legendary Eagle Master',
        rankNumber: 14,
        lastMatchDate: Date.now() - 86400000 // 1 day ago
      }
    } catch (error) {
      console.error('Error fetching CS2 stats:', error)
      return null
    }
  }

  // Validate Steam ID format
  validateSteamId(steamId) {
    // Steam ID 64-bit format validation
    const steamId64Regex = /^7656119[0-9]{10}$/
    return steamId64Regex.test(steamId)
  }

  // Convert Steam ID formats
  convertSteamId(steamId, targetFormat = 'steamid64') {
    // Simplified conversion for demo
    if (targetFormat === 'steamid64') {
      return steamId
    }
    // Add other format conversions as needed
    return steamId
  }

  // Get achievement data for supported games
  async getAchievements(steamId, appId) {
    try {
      const mockAchievements = {
        730: [ // CS2
          {
            name: 'Win a match',
            displayName: 'First Victory',
            description: 'Win your first competitive match',
            icon: 'achievement_icon_url',
            achieved: 1,
            unlockTime: 1234567890
          },
          {
            name: 'Get 100 kills',
            displayName: 'Centurion',
            description: 'Get 100 kills in competitive matches',
            icon: 'achievement_icon_url',
            achieved: 1,
            unlockTime: 1234567890
          }
        ]
      }

      return {
        achievements: mockAchievements[appId] || [],
        success: true
      }
    } catch (error) {
      console.error('Error fetching achievements:', error)
      return { achievements: [], success: false }
    }
  }

  // Check if user owns specific games
  async checkGameOwnership(steamId, gameIds) {
    try {
      const ownedGames = await this.getOwnedGames(steamId)
      const ownedAppIds = ownedGames.games.map(game => game.appId)
      
      return gameIds.reduce((acc, gameId) => {
        acc[gameId] = ownedAppIds.includes(gameId)
        return acc
      }, {})
    } catch (error) {
      console.error('Error checking game ownership:', error)
      return {}
    }
  }

  // Get recent activity
  async getRecentActivity(steamId) {
    try {
      return {
        lastOnline: Date.now() - 3600000, // 1 hour ago
        currentGame: null,
        recentGames: [
          {
            appId: 730,
            name: 'Counter-Strike 2',
            playtime2Weeks: 120,
            lastPlayed: Date.now() - 7200000 // 2 hours ago
          }
        ]
      }
    } catch (error) {
      console.error('Error fetching recent activity:', error)
      return null
    }
  }

  // Format playtime from minutes to readable format
  formatPlaytime(minutes) {
    if (minutes < 60) {
      return `${minutes} minutes`
    } else if (minutes < 1440) {
      const hours = Math.floor(minutes / 60)
      return `${hours} hour${hours !== 1 ? 's' : ''}`
    } else {
      const hours = Math.floor(minutes / 60)
      return `${hours} hours`
    }
  }

  // Get Steam profile privacy level
  getPrivacyLevel(visibility) {
    switch (visibility) {
      case 1: return 'Private'
      case 2: return 'Friends Only'
      case 3: return 'Public'
      default: return 'Unknown'
    }
  }

  // Generate Steam profile URL
  getSteamProfileUrl(steamId) {
    return `https://steamcommunity.com/profiles/${steamId}`
  }

  // Generate game icon URL
  getGameIconUrl(appId, iconHash) {
    return `https://media.steampowered.com/steamcommunity/public/images/apps/${appId}/${iconHash}.jpg`
  }
}

export default new SteamIntegrationService()
