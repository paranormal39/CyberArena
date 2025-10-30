import fetch from 'node-fetch';

/**
 * System Integration Service
 * Connects tournament bot with existing DAO/treasury systems
 */
export class SystemIntegrationService {
  constructor(options = {}) {
    this.daoSystemUrl = options.daoSystemUrl || 'http://localhost:3001';
    this.treasuryUrl = options.treasuryUrl || 'http://localhost:3003';
    this.votingUrl = options.votingUrl || 'http://localhost:3002';
    this.midnightMcpUrl = options.midnightMcpUrl || 'http://localhost:3000';
    
    console.log('🔗 System Integration Service initialized');
  }

  /**
   * Connect tournament treasury with main DAO treasury
   */
  async syncTreasuryBalances() {
    try {
      // Get tournament bot treasury balance
      const tournamentTreasury = await this.getTournamentTreasuryBalance();
      
      // Get main DAO treasury balance
      const daoTreasury = await this.getDAOTreasuryBalance();
      
      return {
        success: true,
        tournament: tournamentTreasury,
        dao: daoTreasury,
        combined: {
          sol: (tournamentTreasury.sol || 0) + (daoTreasury.sol || 0),
          midnight: daoTreasury.midnight || 0
        }
      };
    } catch (error) {
      console.error('Treasury sync error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get tournament bot treasury balance
   */
  async getTournamentTreasuryBalance() {
    try {
      const response = await fetch(`${this.daoSystemUrl}/api/treasury/balance`);
      const data = await response.json();
      return data.success ? data.balance : { sol: 0 };
    } catch (error) {
      return { sol: 0 };
    }
  }

  /**
   * Get main DAO treasury balance
   */
  async getDAOTreasuryBalance() {
    try {
      const response = await fetch(`${this.treasuryUrl}/balance`);
      const data = await response.json();
      return {
        sol: data.solana || 0,
        midnight: data.midnight || 0
      };
    } catch (error) {
      return { sol: 0, midnight: 0 };
    }
  }

  /**
   * Create DAO proposal for tournament funding
   */
  async createTournamentFundingProposal(tournamentData) {
    try {
      const proposal = {
        title: `Fund Tournament: ${tournamentData.name}`,
        description: `Allocate ${tournamentData.prizePool} SOL for tournament prizes`,
        allocation: {
          reserves: 70,
          development: 10,
          incentives: 15,
          community: 5
        },
        requestedAmount: tournamentData.prizePool,
        tournamentId: tournamentData.id
      };

      const response = await fetch(`${this.daoSystemUrl}/api/proposal/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proposal)
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Proposal creation error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Enhanced Apex match tracking with real-time updates
   */
  async getEnhancedApexMatches(username, platform = 'origin') {
    try {
      // Get matches from Tracker.gg
      const trackerResponse = await fetch(`/api/tracker/apex/matches/${platform}/${username}`);
      const trackerData = await trackerResponse.json();
      
      if (!trackerData.success) {
        throw new Error('Failed to fetch Tracker.gg data');
      }

      // Enhance with additional analysis
      const enhancedMatches = trackerData.matches.map(match => ({
        ...match,
        performance: this.analyzeMatchPerformance(match),
        confidence: this.calculateConfidenceScore(match),
        betRecommendation: this.generateBetRecommendation(match)
      }));

      return {
        success: true,
        matches: enhancedMatches,
        summary: this.generatePlayerSummary(enhancedMatches),
        recommendations: this.generateBettingRecommendations(enhancedMatches)
      };
    } catch (error) {
      console.error('Enhanced match tracking error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Analyze individual match performance
   */
  analyzeMatchPerformance(match) {
    const { placement, kills, damage } = match;
    
    let score = 0;
    let rating = 'Poor';
    
    // Placement scoring (40% weight)
    if (placement === 1) score += 40;
    else if (placement <= 3) score += 30;
    else if (placement <= 5) score += 20;
    else if (placement <= 10) score += 10;
    
    // Kills scoring (35% weight)
    if (kills >= 10) score += 35;
    else if (kills >= 5) score += 25;
    else if (kills >= 3) score += 15;
    else if (kills >= 1) score += 5;
    
    // Damage scoring (25% weight)
    if (damage >= 2000) score += 25;
    else if (damage >= 1000) score += 15;
    else if (damage >= 500) score += 10;
    else if (damage >= 200) score += 5;
    
    if (score >= 80) rating = 'Excellent';
    else if (score >= 60) rating = 'Good';
    else if (score >= 40) rating = 'Average';
    else if (score >= 20) rating = 'Below Average';
    
    return { score, rating };
  }

  /**
   * Calculate confidence score for betting
   */
  calculateConfidenceScore(match) {
    const recentPerformance = match.performance.score;
    const consistency = 75; // Would calculate from match history
    
    return Math.min(100, (recentPerformance + consistency) / 2);
  }

  /**
   * Generate bet recommendation based on performance
   */
  generateBetRecommendation(match) {
    const confidence = match.confidence || this.calculateConfidenceScore(match);
    
    if (confidence >= 80) {
      return {
        recommended: true,
        outcome: 'win',
        amount: 0.5,
        reason: 'High confidence based on recent performance'
      };
    } else if (confidence >= 60) {
      return {
        recommended: true,
        outcome: 'top3',
        amount: 0.2,
        reason: 'Moderate confidence, safer bet recommended'
      };
    } else {
      return {
        recommended: false,
        reason: 'Low confidence, practice more before betting'
      };
    }
  }

  /**
   * Generate player performance summary
   */
  generatePlayerSummary(matches) {
    if (matches.length === 0) return null;
    
    const avgPlacement = matches.reduce((sum, m) => sum + m.placement, 0) / matches.length;
    const avgKills = matches.reduce((sum, m) => sum + m.kills, 0) / matches.length;
    const winRate = (matches.filter(m => m.placement === 1).length / matches.length) * 100;
    const top3Rate = (matches.filter(m => m.placement <= 3).length / matches.length) * 100;
    
    return {
      avgPlacement: avgPlacement.toFixed(1),
      avgKills: avgKills.toFixed(1),
      winRate: winRate.toFixed(1),
      top3Rate: top3Rate.toFixed(1),
      totalMatches: matches.length
    };
  }

  /**
   * Generate betting recommendations
   */
  generateBettingRecommendations(matches) {
    const summary = this.generatePlayerSummary(matches);
    const recommendations = [];
    
    if (parseFloat(summary.winRate) >= 10) {
      recommendations.push({
        type: 'win',
        confidence: 'high',
        amount: 0.3,
        reason: `${summary.winRate}% win rate suggests good winning potential`
      });
    }
    
    if (parseFloat(summary.top3Rate) >= 25) {
      recommendations.push({
        type: 'top3',
        confidence: 'medium',
        amount: 0.2,
        reason: `${summary.top3Rate}% top 3 rate is above average`
      });
    }
    
    if (parseFloat(summary.avgKills) >= 3) {
      recommendations.push({
        type: 'kills5',
        confidence: 'medium',
        amount: 0.15,
        reason: `${summary.avgKills} average kills suggests aggressive playstyle`
      });
    }
    
    return recommendations;
  }

  /**
   * Submit confidence bet to integrated system
   */
  async submitConfidenceBet(betData) {
    try {
      // Submit to tournament bot treasury
      const treasuryResponse = await fetch('/api/treasury/place-bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerWallet: betData.playerWallet,
          betAmount: betData.amount
        })
      });

      const treasuryResult = await treasuryResponse.json();
      
      if (!treasuryResult.success) {
        throw new Error(treasuryResult.message);
      }

      // Create bet record with enhanced tracking
      const enhancedBet = {
        ...betData,
        id: `bet_${Date.now()}`,
        treasuryTx: treasuryResult.transaction,
        createdAt: new Date().toISOString(),
        status: 'active',
        autoVerification: true,
        enhancedTracking: true
      };

      return {
        success: true,
        bet: enhancedBet,
        message: 'Confidence bet placed with enhanced tracking!'
      };
    } catch (error) {
      console.error('Bet submission error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Check system health across all components
   */
  async checkSystemHealth() {
    const services = [
      { name: 'DAO System', url: this.daoSystemUrl, endpoint: '/health' },
      { name: 'Treasury', url: this.treasuryUrl, endpoint: '/health' },
      { name: 'Voting', url: this.votingUrl, endpoint: '/health' },
      { name: 'Midnight MCP', url: this.midnightMcpUrl, endpoint: '/health' }
    ];

    const healthChecks = await Promise.allSettled(
      services.map(async service => {
        try {
          const response = await fetch(`${service.url}${service.endpoint}`, {
            timeout: 5000
          });
          return {
            name: service.name,
            status: response.ok ? 'healthy' : 'unhealthy',
            url: service.url
          };
        } catch (error) {
          return {
            name: service.name,
            status: 'offline',
            url: service.url,
            error: error.message
          };
        }
      })
    );

    return {
      timestamp: new Date().toISOString(),
      services: healthChecks.map(result => result.value || result.reason)
    };
  }
}

export default SystemIntegrationService;
