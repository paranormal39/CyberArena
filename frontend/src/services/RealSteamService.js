// Real Steam Web API Integration
class RealSteamService {
  constructor() {
    // Frontend doesn't need the API key - all Steam API calls go through backend
    this.steamAppId = '730' // CS2 App ID
    this.steamLoginUrl = 'https://steamcommunity.com/openid/login'
    this.backendUrl = 'http://localhost:3000'
  }

  // Step 1: Initiate Steam OpenID Login
  initiateLogin() {
    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': `${window.location.origin}/auth/steam/callback`,
      'openid.realm': window.location.origin,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select'
    })

    // Redirect to Steam login
    window.location.href = `${this.steamLoginUrl}?${params.toString()}`
  }

  // Step 2: Handle Steam callback (called from backend)
  async handleSteamCallback(steamId) {
    try {
      // Get player summary from Steam API via our backend
      const response = await fetch(`${this.backendUrl}/api/steam/player/${steamId}`)
      const playerData = await response.json()

      if (playerData.success) {
        return {
          success: true,
          player: playerData.data
        }
      } else {
        throw new Error(playerData.message || 'Failed to get Steam data')
      }
    } catch (error) {
      console.error('Steam callback error:', error)
      return {
        success: false,
        message: error.message
      }
    }
  }

  // Get player's CS2 stats
  async getCS2Stats(steamId) {
    try {
      const response = await fetch(`${this.backendUrl}/api/steam/cs2-stats/${steamId}`)
      const statsData = await response.json()

      return {
        success: true,
        stats: statsData.data || {
          totalKills: 0,
          totalDeaths: 0,
          totalWins: 0,
          totalLosses: 0,
          hoursPlayed: 0,
          rank: 'Unranked'
        }
      }
    } catch (error) {
      console.error('CS2 stats error:', error)
      return {
        success: false,
        stats: null
      }
    }
  }

  // Check if player owns CS2
  async checkGameOwnership(steamId, appId = '730') {
    try {
      const response = await fetch(`${this.backendUrl}/api/steam/owns-game/${steamId}/${appId}`)
      const ownershipData = await response.json()

      return {
        success: true,
        ownsGame: ownershipData.owns || false,
        playtime: ownershipData.playtime || 0
      }
    } catch (error) {
      console.error('Game ownership check error:', error)
      return {
        success: false,
        ownsGame: false
      }
    }
  }

  // Get player's recent matches (if available)
  async getRecentMatches(steamId) {
    try {
      const response = await fetch(`${this.backendUrl}/api/steam/recent-matches/${steamId}`)
      const matchData = await response.json()

      return {
        success: true,
        matches: matchData.data || []
      }
    } catch (error) {
      console.error('Recent matches error:', error)
      return {
        success: false,
        matches: []
      }
    }
  }

  // Validate Steam profile for tournament eligibility
  async validateForTournament(steamId, requirements = {}) {
    try {
      const [playerData, cs2Stats, ownership] = await Promise.all([
        this.handleSteamCallback(steamId),
        this.getCS2Stats(steamId),
        this.checkGameOwnership(steamId)
      ])

      const validation = {
        isValid: true,
        issues: [],
        player: playerData.player,
        stats: cs2Stats.stats,
        ownsCS2: ownership.ownsGame
      }

      // Check requirements
      if (requirements.mustOwnCS2 && !ownership.ownsGame) {
        validation.isValid = false
        validation.issues.push('Must own Counter-Strike 2')
      }

      if (requirements.minPlaytime && ownership.playtime < requirements.minPlaytime) {
        validation.isValid = false
        validation.issues.push(`Must have at least ${requirements.minPlaytime} hours in CS2`)
      }

      if (requirements.minLevel && playerData.player?.level < requirements.minLevel) {
        validation.isValid = false
        validation.issues.push(`Steam level must be at least ${requirements.minLevel}`)
      }

      if (requirements.publicProfile && playerData.player?.visibility !== 'public') {
        validation.isValid = false
        validation.issues.push('Steam profile must be public')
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

export default new RealSteamService()
