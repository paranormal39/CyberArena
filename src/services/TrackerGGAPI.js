import fetch from 'node-fetch'

class TrackerGGAPI {
  constructor() {
    // Get your Tracker.gg API key from: https://tracker.gg/developers
    this.apiKey = process.env.TRACKER_GG_API_KEY || 'YOUR_TRACKER_GG_API_KEY_HERE'
    this.baseUrl = 'https://public-api.tracker.gg/v2'
    
    if (!this.apiKey || this.apiKey === 'YOUR_TRACKER_GG_API_KEY_HERE') {
      console.warn('⚠️  Tracker.gg API key not configured. Get one from: https://tracker.gg/developers')
    } else {
      console.log('✅ Tracker.gg API key configured successfully')
    }
  }

  // Get headers for API requests
  getHeaders() {
    return {
      'TRN-Api-Key': this.apiKey,
      'Content-Type': 'application/json',
      'User-Agent': 'CS-Tournament-Bot/1.0'
    }
  }

  // Apex Legends Stats
  async getApexStats(platform, username) {
    try {
      const response = await fetch(
        `${this.baseUrl}/apex/standard/profile/${platform}/${encodeURIComponent(username)}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        throw new Error(`Tracker.gg API error: ${response.status}`)
      }

      const data = await response.json()
      return {
        success: true,
        data: this.parseApexStats(data)
      }
    } catch (error) {
      console.error('Apex stats error:', error)
      return {
        success: false,
        error: error.message,
        // Return mock data for demo
        data: this.getMockApexStats()
      }
    }
  }

  // Fortnite Stats
  async getFortniteStats(platform, username) {
    try {
      const response = await fetch(
        `${this.baseUrl}/fortnite/standard/profile/${platform}/${encodeURIComponent(username)}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        throw new Error(`Tracker.gg API error: ${response.status}`)
      }

      const data = await response.json()
      return {
        success: true,
        data: this.parseFortniteStats(data)
      }
    } catch (error) {
      console.error('Fortnite stats error:', error)
      return {
        success: false,
        error: error.message,
        data: this.getMockFortniteStats()
      }
    }
  }

  // Call of Duty: Warzone Stats
  async getWarzoneStats(platform, username) {
    try {
      const response = await fetch(
        `${this.baseUrl}/warzone/standard/profile/${platform}/${encodeURIComponent(username)}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        throw new Error(`Tracker.gg API error: ${response.status}`)
      }

      const data = await response.json()
      return {
        success: true,
        data: this.parseWarzoneStats(data)
      }
    } catch (error) {
      console.error('Warzone stats error:', error)
      return {
        success: false,
        error: error.message,
        data: this.getMockWarzoneStats()
      }
    }
  }

  // Get recent matches for verification
  async getRecentMatches(game, platform, username, limit = 10) {
    try {
      const response = await fetch(
        `${this.baseUrl}/${game}/standard/matches/${platform}/${encodeURIComponent(username)}?type=recent&limit=${limit}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        throw new Error(`Tracker.gg API error: ${response.status}`)
      }

      const data = await response.json()
      return {
        success: true,
        matches: this.parseRecentMatches(game, data)
      }
    } catch (error) {
      console.error('Recent matches error:', error)
      return {
        success: false,
        error: error.message,
        matches: this.getMockRecentMatches(game)
      }
    }
  }

  // Verify a specific bet result
  async verifyBetResult(bet, playerInfo) {
    try {
      console.log(`🔍 Verifying bet: ${bet.outcome} in ${bet.gameId}`)
      
      // Get recent matches from the time the bet was placed
      const matches = await this.getRecentMatches(
        bet.gameId, 
        playerInfo.platform || 'origin', 
        playerInfo.username,
        5
      )

      if (!matches.success) {
        return {
          verified: false,
          reason: 'Could not fetch recent matches',
          confidence: 0
        }
      }

      // Find matches that occurred after the bet was placed
      const betTime = new Date(bet.createdAt)
      const relevantMatches = matches.matches.filter(match => {
        const matchTime = new Date(match.timestamp)
        return matchTime > betTime
      })

      if (relevantMatches.length === 0) {
        return {
          verified: false,
          reason: 'No matches found after bet was placed',
          confidence: 0
        }
      }

      // Check if any match meets the bet criteria
      const verification = this.checkBetCriteria(bet, relevantMatches)
      
      return {
        verified: verification.success,
        reason: verification.reason,
        confidence: verification.confidence,
        matchData: verification.matchData
      }

    } catch (error) {
      console.error('Bet verification error:', error)
      return {
        verified: false,
        reason: 'Verification system error',
        confidence: 0
      }
    }
  }

  // Check if matches meet bet criteria
  checkBetCriteria(bet, matches) {
    const { outcomeId, gameId } = bet

    for (const match of matches) {
      switch (gameId) {
        case 'apex':
          return this.verifyApexCriteria(outcomeId, match)
        case 'fortnite':
          return this.verifyFortniteCriteria(outcomeId, match)
        case 'warzone':
          return this.verifyWarzoneCriteria(outcomeId, match)
      }
    }

    return {
      success: false,
      reason: 'No matches met the bet criteria',
      confidence: 0
    }
  }

  // Verify Apex Legends criteria
  verifyApexCriteria(outcomeId, match) {
    switch (outcomeId) {
      case 'win':
        if (match.placement === 1) {
          return {
            success: true,
            reason: `Victory confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'top3':
        if (match.placement <= 3) {
          return {
            success: true,
            reason: `Top 3 confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'top5':
        if (match.placement <= 5) {
          return {
            success: true,
            reason: `Top 5 confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'top10':
        if (match.placement <= 10) {
          return {
            success: true,
            reason: `Top 10 confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'kills5':
        if (match.kills >= 5) {
          return {
            success: true,
            reason: `5+ kills confirmed - Kills: ${match.kills}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'kills10':
        if (match.kills >= 10) {
          return {
            success: true,
            reason: `10+ kills confirmed - Kills: ${match.kills}`,
            confidence: 100,
            matchData: match
          }
        }
        break
    }

    return {
      success: false,
      reason: `Criteria not met in recent matches`,
      confidence: 0
    }
  }

  // Verify Fortnite criteria
  verifyFortniteCriteria(outcomeId, match) {
    switch (outcomeId) {
      case 'win':
        if (match.placement === 1) {
          return {
            success: true,
            reason: `Victory Royale confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'top3':
        if (match.placement <= 3) {
          return {
            success: true,
            reason: `Top 3 confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'kills5':
        if (match.eliminations >= 5) {
          return {
            success: true,
            reason: `5+ eliminations confirmed - Eliminations: ${match.eliminations}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'damage1000':
        if (match.damage >= 1000) {
          return {
            success: true,
            reason: `1000+ damage confirmed - Damage: ${match.damage}`,
            confidence: 100,
            matchData: match
          }
        }
        break
    }

    return {
      success: false,
      reason: `Criteria not met in recent matches`,
      confidence: 0
    }
  }

  // Verify Warzone criteria
  verifyWarzoneCriteria(outcomeId, match) {
    switch (outcomeId) {
      case 'win':
        if (match.placement === 1) {
          return {
            success: true,
            reason: `Victory confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'top3':
        if (match.placement <= 3) {
          return {
            success: true,
            reason: `Top 3 confirmed - Placement: #${match.placement}`,
            confidence: 100,
            matchData: match
          }
        }
        break
      case 'kills3':
        if (match.kills >= 3) {
          return {
            success: true,
            reason: `3+ kills confirmed - Kills: ${match.kills}`,
            confidence: 100,
            matchData: match
          }
        }
        break
    }

    return {
      success: false,
      reason: `Criteria not met in recent matches`,
      confidence: 0
    }
  }

  // Parse Apex stats from API response
  parseApexStats(data) {
    const stats = data.data?.segments?.[0]?.stats || {}
    return {
      level: stats.level?.value || 0,
      kills: stats.kills?.value || 0,
      wins: stats.wins?.value || 0,
      top3: stats.top3?.value || 0,
      matches: stats.matchesPlayed?.value || 0,
      winRate: stats.wins?.value && stats.matchesPlayed?.value 
        ? ((stats.wins.value / stats.matchesPlayed.value) * 100).toFixed(2)
        : 0
    }
  }

  // Parse Fortnite stats from API response
  parseFortniteStats(data) {
    const stats = data.data?.segments?.[0]?.stats || {}
    return {
      level: stats.level?.value || 0,
      wins: stats.placetop1?.value || 0,
      top3: stats.placetop3?.value || 0,
      top10: stats.placetop10?.value || 0,
      kills: stats.kills?.value || 0,
      matches: stats.matchesplayed?.value || 0,
      winRate: stats.placetop1?.value && stats.matchesplayed?.value 
        ? ((stats.placetop1.value / stats.matchesplayed.value) * 100).toFixed(2)
        : 0
    }
  }

  // Parse Warzone stats from API response
  parseWarzoneStats(data) {
    const stats = data.data?.segments?.[0]?.stats || {}
    return {
      level: stats.level?.value || 0,
      wins: stats.wins?.value || 0,
      top3: stats.topThree?.value || 0,
      top10: stats.topTen?.value || 0,
      kills: stats.kills?.value || 0,
      matches: stats.matchesPlayed?.value || 0,
      kd: stats.kdRatio?.value || 0,
      winRate: stats.wins?.value && stats.matchesPlayed?.value 
        ? ((stats.wins.value / stats.matchesPlayed.value) * 100).toFixed(2)
        : 0
    }
  }

  // Parse recent matches from API response
  parseRecentMatches(game, data) {
    const matches = data.data?.matches || []
    
    return matches.map(match => {
      const stats = match.segments?.[0]?.stats || {}
      
      return {
        id: match.attributes?.id || Date.now(),
        timestamp: match.metadata?.timestamp || new Date().toISOString(),
        mode: match.metadata?.mode || 'Unknown',
        placement: stats.placement?.value || 999,
        kills: stats.kills?.value || 0,
        eliminations: stats.eliminations?.value || 0,
        damage: stats.damage?.value || 0,
        duration: stats.timePlayed?.value || 0
      }
    })
  }

  // Mock data for demo purposes
  getMockApexStats() {
    return {
      level: 125,
      kills: 2847,
      wins: 89,
      top3: 234,
      matches: 567,
      winRate: 15.7
    }
  }

  getMockFortniteStats() {
    return {
      level: 78,
      wins: 45,
      top3: 123,
      top10: 289,
      kills: 1234,
      matches: 456,
      winRate: 9.9
    }
  }

  getMockWarzoneStats() {
    return {
      level: 89,
      wins: 23,
      top3: 67,
      top10: 145,
      kills: 789,
      matches: 234,
      kd: 1.34,
      winRate: 9.8
    }
  }

  getMockRecentMatches(game) {
    const now = Date.now()
    return [
      {
        id: 'match_1',
        timestamp: new Date(now - 10 * 60 * 1000).toISOString(), // 10 min ago
        mode: 'Battle Royale',
        placement: 1,
        kills: 8,
        eliminations: 8,
        damage: 1456,
        duration: 1234
      },
      {
        id: 'match_2',
        timestamp: new Date(now - 45 * 60 * 1000).toISOString(), // 45 min ago
        mode: 'Battle Royale',
        placement: 5,
        kills: 3,
        eliminations: 3,
        damage: 892,
        duration: 987
      }
    ]
  }
}

export default TrackerGGAPI
