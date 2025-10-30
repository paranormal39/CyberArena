import fetch from 'node-fetch'
import crypto from 'crypto'

class SteamWebAPI {
  constructor() {
    // Get your Steam Web API key from: https://steamcommunity.com/dev/apikey
    this.apiKey = process.env.STEAM_API_KEY || 'YOUR_STEAM_API_KEY_HERE'
    this.baseUrl = 'https://api.steampowered.com'
    
    if (!this.apiKey || this.apiKey === 'YOUR_STEAM_API_KEY_HERE') {
      console.warn('⚠️  Steam API key not configured. Get one from: https://steamcommunity.com/dev/apikey')
    } else {
      console.log('✅ Steam API key configured successfully')
    }
  }

  // Verify Steam OpenID response
  verifySteamLogin(params) {
    try {
      // Extract Steam ID from claimed_id
      const claimedId = params['openid.claimed_id']
      if (!claimedId) return null

      const steamIdMatch = claimedId.match(/\/id\/(\d+)$/)
      if (!steamIdMatch) return null

      const steamId = steamIdMatch[1]
      
      // In production, you should verify the OpenID signature
      // For demo purposes, we'll trust the Steam ID if it's present
      return steamId
    } catch (error) {
      console.error('Steam login verification error:', error)
      return null
    }
  }

  // Get player summary
  async getPlayerSummary(steamId) {
    try {
      const url = `${this.baseUrl}/ISteamUser/GetPlayerSummaries/v0002/?key=${this.apiKey}&steamids=${steamId}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.response && data.response.players && data.response.players.length > 0) {
        const player = data.response.players[0]
        return {
          success: true,
          data: {
            steamId: player.steamid,
            username: player.personaname,
            avatar: player.avatarfull,
            profileUrl: player.profileurl,
            visibility: this.getVisibilityString(player.communityvisibilitystate),
            level: await this.getPlayerLevel(steamId),
            country: player.loccountrycode || null,
            created: player.timecreated ? new Date(player.timecreated * 1000) : null
          }
        }
      } else {
        return {
          success: false,
          message: 'Player not found'
        }
      }
    } catch (error) {
      console.error('Get player summary error:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  // Get player level
  async getPlayerLevel(steamId) {
    try {
      const url = `${this.baseUrl}/IPlayerService/GetSteamLevel/v1/?key=${this.apiKey}&steamid=${steamId}`
      const response = await fetch(url)
      const data = await response.json()
      
      return data.response?.player_level || 0
    } catch (error) {
      console.error('Get player level error:', error)
      return 0
    }
  }

  // Check game ownership
  async checkGameOwnership(steamId, appId = '730') {
    try {
      const url = `${this.baseUrl}/IPlayerService/GetOwnedGames/v0001/?key=${this.apiKey}&steamid=${steamId}&format=json&include_appinfo=true&include_played_free_games=true`
      const response = await fetch(url)
      const data = await response.json()

      if (data.response && data.response.games) {
        const game = data.response.games.find(g => g.appid.toString() === appId.toString())
        return {
          owns: !!game,
          playtime: game ? Math.round(game.playtime_forever / 60) : 0, // Convert to hours
          lastPlayed: game && game.rtime_last_played ? new Date(game.rtime_last_played * 1000) : null
        }
      }

      return { owns: false, playtime: 0 }
    } catch (error) {
      console.error('Check game ownership error:', error)
      return { owns: false, playtime: 0 }
    }
  }

  // Get CS2 stats (using game stats API)
  async getCS2Stats(steamId) {
    try {
      const url = `${this.baseUrl}/ISteamUserStats/GetUserStatsForGame/v0002/?appid=730&key=${this.apiKey}&steamid=${steamId}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.playerstats && data.playerstats.stats) {
        const stats = data.playerstats.stats
        const getStatValue = (name) => {
          const stat = stats.find(s => s.name === name)
          return stat ? stat.value : 0
        }

        return {
          success: true,
          data: {
            totalKills: getStatValue('total_kills'),
            totalDeaths: getStatValue('total_deaths'),
            totalWins: getStatValue('total_wins'),
            totalLosses: getStatValue('total_losses'),
            totalRounds: getStatValue('total_rounds_played'),
            headshotPercentage: getStatValue('total_kills_headshot') / Math.max(getStatValue('total_kills'), 1) * 100,
            accuracy: getStatValue('total_shots_hit') / Math.max(getStatValue('total_shots_fired'), 1) * 100,
            kdr: getStatValue('total_kills') / Math.max(getStatValue('total_deaths'), 1),
            winRate: getStatValue('total_wins') / Math.max(getStatValue('total_wins') + getStatValue('total_losses'), 1) * 100
          }
        }
      } else {
        return {
          success: false,
          message: 'Stats not available (profile may be private)'
        }
      }
    } catch (error) {
      console.error('Get CS2 stats error:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  // Get player achievements for CS2
  async getCS2Achievements(steamId) {
    try {
      const url = `${this.baseUrl}/ISteamUserStats/GetPlayerAchievements/v0001/?appid=730&key=${this.apiKey}&steamid=${steamId}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.playerstats && data.playerstats.achievements) {
        const achievements = data.playerstats.achievements
        const unlockedCount = achievements.filter(a => a.achieved === 1).length
        
        return {
          success: true,
          data: {
            total: achievements.length,
            unlocked: unlockedCount,
            percentage: (unlockedCount / achievements.length) * 100,
            achievements: achievements.map(a => ({
              name: a.apiname,
              unlocked: a.achieved === 1,
              unlockTime: a.unlocktime ? new Date(a.unlocktime * 1000) : null
            }))
          }
        }
      } else {
        return {
          success: false,
          message: 'Achievements not available'
        }
      }
    } catch (error) {
      console.error('Get CS2 achievements error:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  // Helper function to convert visibility state
  getVisibilityString(state) {
    switch (state) {
      case 1: return 'private'
      case 2: return 'friends'
      case 3: return 'public'
      default: return 'unknown'
    }
  }

  // Validate player for tournament
  async validatePlayerForTournament(steamId, requirements = {}) {
    try {
      const [playerData, ownership, stats] = await Promise.all([
        this.getPlayerSummary(steamId),
        this.checkGameOwnership(steamId),
        this.getCS2Stats(steamId)
      ])

      const validation = {
        isValid: true,
        issues: [],
        player: playerData.data,
        ownership,
        stats: stats.data
      }

      // Check requirements
      if (requirements.mustOwnCS2 && !ownership.owns) {
        validation.isValid = false
        validation.issues.push('Must own Counter-Strike 2')
      }

      if (requirements.minPlaytime && ownership.playtime < requirements.minPlaytime) {
        validation.isValid = false
        validation.issues.push(`Must have at least ${requirements.minPlaytime} hours in CS2`)
      }

      if (requirements.minLevel && playerData.data?.level < requirements.minLevel) {
        validation.isValid = false
        validation.issues.push(`Steam level must be at least ${requirements.minLevel}`)
      }

      if (requirements.publicProfile && playerData.data?.visibility !== 'public') {
        validation.isValid = false
        validation.issues.push('Steam profile must be public for stat verification')
      }

      if (requirements.minWins && stats.data?.totalWins < requirements.minWins) {
        validation.isValid = false
        validation.issues.push(`Must have at least ${requirements.minWins} competitive wins`)
      }

      return validation
    } catch (error) {
      return {
        isValid: false,
        issues: ['Failed to validate Steam account'],
        error: error.message
      }
    }
  }
}

export default SteamWebAPI
