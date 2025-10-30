// Real Tournament Service with Tracker.gg Integration

class RealTournamentService {
  constructor() {
    // Hardcode for now to avoid process.env issues in browser
    this.apiEndpoint = 'http://localhost:3000'
  }

  // Create a new tournament
  async createTournament(tournamentData) {
    try {
      console.log('🏆 Creating tournament:', tournamentData.name)
      
      const response = await fetch(`${this.apiEndpoint}/api/tournaments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: tournamentData.name,
          game: tournamentData.game,
          maxPlayers: tournamentData.maxPlayers,
          entryFee: tournamentData.entryFee,
          prizePool: tournamentData.prizePool,
          description: tournamentData.description,
          rules: tournamentData.rules,
          startDate: tournamentData.startDate,
          endDate: tournamentData.endDate,
          format: tournamentData.format || 'single-elimination',
          status: 'upcoming'
        })
      })

      const data = await response.json()
      
      if (data.success || response.ok) {
        return {
          success: true,
          tournament: data.tournament || data,
          message: `🏆 Tournament "${tournamentData.name}" created successfully!`
        }
      } else {
        throw new Error(data.error || 'Failed to create tournament')
      }
    } catch (error) {
      console.error('Tournament creation error:', error)
      return {
        success: false,
        error: error.message,
        message: '❌ Failed to create tournament. Please try again.'
      }
    }
  }

  // Get all tournaments
  async getTournaments(status = null) {
    try {
      const url = status 
        ? `${this.apiEndpoint}/api/tournaments?status=${status}`
        : `${this.apiEndpoint}/api/tournaments`
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (response.ok) {
        // Ensure we have the right data structure
        const tournaments = Array.isArray(data) ? data : (data.tournaments || [])
        
        return {
          success: true,
          tournaments: tournaments.map(t => ({
            ...t,
            status: t.status || 'upcoming',
            currentPlayers: t.player_count || 0,
            maxPlayers: t.max_players || 16,
            prizePool: t.prize_pool || 0,
            game: t.game || 'CS2'
          }))
        }
      } else {
        throw new Error(data.error || 'Failed to fetch tournaments')
      }
    } catch (error) {
      console.error('Error fetching tournaments:', error)
      // Return demo data if API fails
      return {
        success: true,
        tournaments: [
          {
            id: 'demo_1',
            name: 'Apex Legends Championship',
            game: 'Apex Legends',
            status: 'upcoming',
            currentPlayers: 8,
            maxPlayers: 20,
            prizePool: 2.5,
            description: 'Battle royale tournament with real SOL prizes'
          },
          {
            id: 'demo_2', 
            name: 'CS2 Weekly Cup',
            game: 'CS2',
            status: 'active',
            currentPlayers: 12,
            maxPlayers: 16,
            prizePool: 1.8,
            description: 'Competitive CS2 tournament'
          }
        ],
        error: error.message
      }
    }
  }

  // Get recent matches for a player using Tracker.gg
  async getRecentMatches(game, platform, username) {
    try {
      console.log(`🔍 Fetching recent ${game} matches for ${username}`)
      
      const response = await fetch(
        `${this.apiEndpoint}/api/tracker/${game}/matches/${platform}/${encodeURIComponent(username)}`
      )
      
      const data = await response.json()
      
      if (data.success) {
        return {
          success: true,
          matches: data.matches || [],
          playerStats: data.playerStats,
          message: `Found ${data.matches?.length || 0} recent matches`
        }
      } else {
        throw new Error(data.error || 'Failed to fetch matches')
      }
    } catch (error) {
      console.error('Error fetching recent matches:', error)
      // Return demo matches for testing
      return {
        success: true,
        matches: this.getDemoMatches(game),
        error: error.message,
        message: `Demo matches for ${username} (API unavailable)`
      }
    }
  }

  // Get player stats from Tracker.gg
  async getPlayerStats(game, platform, username) {
    try {
      console.log(`📊 Fetching ${game} stats for ${username}`)
      
      const response = await fetch(
        `${this.apiEndpoint}/api/tracker/${game}/stats/${platform}/${encodeURIComponent(username)}`
      )
      
      const data = await response.json()
      
      if (data.success) {
        return {
          success: true,
          stats: data.data || data.stats,
          message: `Stats loaded for ${username}`
        }
      } else {
        throw new Error(data.error || 'Failed to fetch player stats')
      }
    } catch (error) {
      console.error('Error fetching player stats:', error)
      return {
        success: true,
        stats: this.getDemoPlayerStats(game),
        error: error.message,
        message: `Demo stats for ${username} (API unavailable)`
      }
    }
  }

  // Verify bet result using real Tracker.gg data
  async verifyBetResult(bet, playerInfo) {
    try {
      console.log('🔍 Verifying bet result with real data:', bet.id)
      
      const response = await fetch(`${this.apiEndpoint}/api/tracker/verify-bet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bet: bet,
          playerInfo: playerInfo
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        return {
          success: true,
          verification: data.verification,
          message: data.verification.verified 
            ? `✅ Bet verified: ${data.verification.reason}`
            : `❌ Bet not verified: ${data.verification.reason}`
        }
      } else {
        throw new Error(data.error || 'Verification failed')
      }
    } catch (error) {
      console.error('Bet verification error:', error)
      return {
        success: false,
        verification: { verified: false, reason: 'Verification system error' },
        error: error.message
      }
    }
  }

  // Join a tournament
  async joinTournament(tournamentId, playerData) {
    try {
      console.log('🎮 Joining tournament:', tournamentId)
      
      const response = await fetch(`${this.apiEndpoint}/api/tournaments/${tournamentId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          playerId: playerData.id,
          username: playerData.username,
          steamId: playerData.steamId,
          trackerUsername: playerData.trackerUsername,
          platform: playerData.platform
        })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        return {
          success: true,
          message: `🎉 Successfully joined tournament!`,
          registration: data
        }
      } else {
        throw new Error(data.error || 'Failed to join tournament')
      }
    } catch (error) {
      console.error('Tournament join error:', error)
      return {
        success: false,
        error: error.message,
        message: '❌ Failed to join tournament. Please try again.'
      }
    }
  }

  // Get tournament details
  async getTournament(tournamentId) {
    try {
      const response = await fetch(`${this.apiEndpoint}/api/tournaments/${tournamentId}`)
      const data = await response.json()
      
      if (response.ok) {
        return {
          success: true,
          tournament: data.tournament || data
        }
      } else {
        throw new Error(data.error || 'Tournament not found')
      }
    } catch (error) {
      console.error('Error fetching tournament:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Enhanced match analysis for confidence betting
  async analyzePlayerPerformance(game, platform, username, matchCount = 10) {
    try {
      const matchesResult = await this.getRecentMatches(game, platform, username)
      
      if (!matchesResult.success) {
        throw new Error(matchesResult.error)
      }

      const matches = matchesResult.matches.slice(0, matchCount)
      
      if (matches.length === 0) {
        return {
          success: false,
          message: 'No recent matches found for analysis'
        }
      }

      // Analyze performance metrics
      const analysis = this.calculatePerformanceMetrics(matches, game)
      
      return {
        success: true,
        analysis,
        matches,
        recommendations: this.generateBettingRecommendations(analysis),
        message: `Analyzed ${matches.length} recent matches`
      }
    } catch (error) {
      console.error('Performance analysis error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Calculate performance metrics
  calculatePerformanceMetrics(matches, game) {
    const totalMatches = matches.length
    
    let wins = 0
    let top3 = 0
    let top5 = 0
    let top10 = 0
    let totalKills = 0
    let totalDamage = 0
    
    matches.forEach(match => {
      if (match.placement === 1) wins++
      if (match.placement <= 3) top3++
      if (match.placement <= 5) top5++
      if (match.placement <= 10) top10++
      totalKills += match.kills || 0
      totalDamage += match.damage || 0
    })
    
    return {
      totalMatches,
      winRate: ((wins / totalMatches) * 100).toFixed(1),
      top3Rate: ((top3 / totalMatches) * 100).toFixed(1),
      top5Rate: ((top5 / totalMatches) * 100).toFixed(1),
      top10Rate: ((top10 / totalMatches) * 100).toFixed(1),
      avgKills: (totalKills / totalMatches).toFixed(1),
      avgDamage: Math.round(totalDamage / totalMatches),
      consistency: this.calculateConsistency(matches),
      trend: this.calculateTrend(matches)
    }
  }

  // Calculate consistency score
  calculateConsistency(matches) {
    if (matches.length < 3) return 50
    
    const placements = matches.map(m => m.placement)
    const avgPlacement = placements.reduce((a, b) => a + b, 0) / placements.length
    const variance = placements.reduce((acc, p) => acc + Math.pow(p - avgPlacement, 2), 0) / placements.length
    
    // Lower variance = higher consistency (inverted scale 0-100)
    return Math.max(0, Math.min(100, 100 - (variance / 10)))
  }

  // Calculate performance trend
  calculateTrend(matches) {
    if (matches.length < 5) return 'insufficient_data'
    
    const recentMatches = matches.slice(0, Math.floor(matches.length / 2))
    const olderMatches = matches.slice(Math.floor(matches.length / 2))
    
    const recentAvgPlacement = recentMatches.reduce((acc, m) => acc + m.placement, 0) / recentMatches.length
    const olderAvgPlacement = olderMatches.reduce((acc, m) => acc + m.placement, 0) / olderMatches.length
    
    if (recentAvgPlacement < olderAvgPlacement - 2) return 'improving'
    if (recentAvgPlacement > olderAvgPlacement + 2) return 'declining'
    return 'stable'
  }

  // Generate betting recommendations
  generateBettingRecommendations(analysis) {
    const recommendations = []
    
    // Win rate recommendations
    if (parseFloat(analysis.winRate) >= 15) {
      recommendations.push({
        type: 'win',
        confidence: 'high',
        amount: 0.3,
        reason: `${analysis.winRate}% win rate is excellent`
      })
    } else if (parseFloat(analysis.winRate) >= 8) {
      recommendations.push({
        type: 'win',
        confidence: 'medium',
        amount: 0.1,
        reason: `${analysis.winRate}% win rate is above average`
      })
    }
    
    // Top 3 recommendations
    if (parseFloat(analysis.top3Rate) >= 30) {
      recommendations.push({
        type: 'top3',
        confidence: 'high',
        amount: 0.2,
        reason: `${analysis.top3Rate}% top 3 rate is very good`
      })
    }
    
    // Kill-based recommendations
    if (parseFloat(analysis.avgKills) >= 4) {
      recommendations.push({
        type: 'kills5',
        confidence: 'medium',
        amount: 0.15,
        reason: `${analysis.avgKills} average kills suggests aggressive playstyle`
      })
    }
    
    // Trend-based adjustments
    if (analysis.trend === 'improving') {
      recommendations.forEach(rec => {
        rec.confidence = rec.confidence === 'medium' ? 'high' : rec.confidence
        rec.reason += ' (improving trend)'
      })
    } else if (analysis.trend === 'declining') {
      recommendations.forEach(rec => {
        rec.amount *= 0.7 // Reduce bet amounts
        rec.reason += ' (declining trend - reduced bet)'
      })
    }
    
    return recommendations
  }

  // Generate demo matches for testing
  getDemoMatches(game) {
    const now = new Date()
    const matches = []
    
    for (let i = 0; i < 8; i++) {
      const matchTime = new Date(now - (i * 2 * 60 * 60 * 1000)) // 2 hours apart
      const placement = Math.floor(Math.random() * 20) + 1
      const kills = Math.floor(Math.random() * 12)
      const damage = Math.floor(Math.random() * 2000) + 200
      
      matches.push({
        id: `demo_match_${i}`,
        placement,
        kills,
        damage,
        timestamp: matchTime.toISOString(),
        mode: game === 'apex' ? 'Battle Royale' : 'Trios',
        duration: Math.floor(Math.random() * 1200) + 300 // 5-25 minutes
      })
    }
    
    return matches
  }

  // Generate demo player stats
  getDemoPlayerStats(game) {
    return {
      wins: Math.floor(Math.random() * 50) + 10,
      kills: Math.floor(Math.random() * 1000) + 200,
      winRate: (Math.random() * 15 + 5).toFixed(1),
      level: Math.floor(Math.random() * 200) + 50,
      rank: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'][Math.floor(Math.random() * 5)],
      kd: (Math.random() * 2 + 0.5).toFixed(2)
    }
  }
}

export default RealTournamentService
