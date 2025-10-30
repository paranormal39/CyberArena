import { Plugin } from '@elizaos/core';

/**
 * Confidence Betting Plugin for ElizaOS
 * Integrates with existing battle royale betting system
 */
export class ConfidenceBettingPlugin extends Plugin {
  constructor() {
    super({
      name: 'confidence-betting',
      description: 'AI-powered confidence betting for battle royale games',
      version: '1.0.0'
    });
    
    this.actions = [
      {
        name: 'PLACE_CONFIDENCE_BET',
        description: 'Place a confidence bet on battle royale performance',
        handler: this.placeConfidenceBet.bind(this),
        examples: [
          'I want to bet 0.1 SOL that I\'ll win my next Apex match',
          'Place a bet on getting top 3 in Apex',
          'Bet 0.5 SOL on 5+ kills in my next game'
        ]
      },
      {
        name: 'CHECK_RECENT_MATCHES',
        description: 'Check recent Apex Legends matches for verification',
        handler: this.checkRecentMatches.bind(this),
        examples: [
          'Check my recent Apex matches',
          'Show my latest game results',
          'Verify my last match performance'
        ]
      },
      {
        name: 'VERIFY_BET_RESULT',
        description: 'Verify bet results using Tracker.gg API',
        handler: this.verifyBetResult.bind(this),
        examples: [
          'Verify my bet result',
          'Check if I won my confidence bet',
          'Auto-verify my latest bet'
        ]
      }
    ];
  }

  async initialize(runtime) {
    this.runtime = runtime;
    this.trackerAPI = runtime.services?.trackerAPI;
    this.treasuryService = runtime.services?.treasury;
    console.log('🎯 Confidence Betting Plugin initialized');
    return true;
  }

  async placeConfidenceBet(runtime, message, state, options) {
    try {
      const { content, userId } = message;
      const betData = this.parseBetRequest(content);
      
      if (!betData.game || !betData.outcome || !betData.amount) {
        return {
          text: '🎯 To place a confidence bet, specify: game, outcome, and amount.\n\nExample: "Bet 0.1 SOL on winning my next Apex match"',
          action: 'BET_PARSING_ERROR'
        };
      }

      // Create bet record
      const bet = {
        id: `bet_${Date.now()}`,
        userId,
        game: betData.game,
        outcome: betData.outcome,
        amount: betData.amount,
        multiplier: this.getMultiplier(betData.game, betData.outcome),
        status: 'active',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
      };

      const potentialWin = bet.amount * bet.multiplier;
      
      return {
        text: `🎯 **Confidence Bet Placed!**

🎮 **Game**: ${bet.game}
🏆 **Prediction**: ${bet.outcome}
💰 **Bet Amount**: ${bet.amount} SOL
📈 **Multiplier**: ${bet.multiplier}x
🎁 **Potential Win**: ${potentialWin.toFixed(3)} SOL

⏰ You have 1 hour to complete your match. Good luck!

I'll automatically verify your results using Tracker.gg when you're done.`,
        action: 'CONFIDENCE_BET_PLACED',
        data: { bet }
      };
    } catch (error) {
      return {
        text: '❌ Failed to place confidence bet. Please try again with a clear format.',
        action: 'BET_PLACEMENT_ERROR'
      };
    }
  }

  async checkRecentMatches(runtime, message, state, options) {
    try {
      const { userId } = message;
      
      if (!this.trackerAPI) {
        return {
          text: '❌ Tracker.gg API not available. Please configure your API key.',
          action: 'TRACKER_API_UNAVAILABLE'
        };
      }

      // Get user's tracker info (would be stored in user profile)
      const userProfile = await this.getUserProfile(userId);
      if (!userProfile?.trackerUsername) {
        return {
          text: '🔗 Please link your Tracker.gg profile first to check recent matches.\n\nUse: "Link my tracker profile [username]"',
          action: 'TRACKER_PROFILE_MISSING'
        };
      }

      const matches = await this.trackerAPI.getRecentMatches(
        'apex',
        userProfile.platform || 'origin',
        userProfile.trackerUsername,
        5
      );

      if (!matches.success) {
        return {
          text: '❌ Could not fetch recent matches. Please check your Tracker.gg profile.',
          action: 'MATCHES_FETCH_ERROR'
        };
      }

      const matchList = matches.matches.map((match, index) => 
        `${index + 1}. **Placement**: #${match.placement} | **Kills**: ${match.kills} | **Time**: ${new Date(match.timestamp).toLocaleString()}`
      ).join('\n');

      return {
        text: `🎮 **Your Recent Apex Matches**\n\n${matchList}\n\n💡 I can automatically verify confidence bets using this data!`,
        action: 'RECENT_MATCHES_DISPLAYED',
        data: { matches: matches.matches }
      };
    } catch (error) {
      return {
        text: '❌ Error checking recent matches. Please try again.',
        action: 'MATCHES_CHECK_ERROR'
      };
    }
  }

  async verifyBetResult(runtime, message, state, options) {
    try {
      const { userId } = message;
      
      // Get user's active bets
      const activeBets = await this.getActiveBets(userId);
      if (activeBets.length === 0) {
        return {
          text: '📊 No active confidence bets to verify. Place a bet first!',
          action: 'NO_ACTIVE_BETS'
        };
      }

      const bet = activeBets[0]; // Most recent bet
      const userProfile = await this.getUserProfile(userId);
      
      if (!this.trackerAPI || !userProfile?.trackerUsername) {
        return {
          text: '❌ Cannot auto-verify without Tracker.gg profile. Please verify manually.',
          action: 'AUTO_VERIFICATION_UNAVAILABLE'
        };
      }

      const verification = await this.trackerAPI.verifyBetResult(bet, {
        username: userProfile.trackerUsername,
        platform: userProfile.platform || 'origin'
      });

      if (verification.verified) {
        // Process payout
        const payout = bet.amount * bet.multiplier;
        
        return {
          text: `🎉 **BET VERIFIED - YOU WON!**

✅ **Verification**: ${verification.reason}
🏆 **Confidence**: ${verification.confidence}%
💰 **Payout**: ${payout.toFixed(3)} SOL

Your winnings are being processed to your wallet!`,
          action: 'BET_VERIFIED_WON',
          data: { bet, verification, payout }
        };
      } else {
        return {
          text: `😔 **Bet Result**: ${verification.reason}

Better luck next time! Your confidence betting skills will improve.`,
          action: 'BET_VERIFIED_LOST',
          data: { bet, verification }
        };
      }
    } catch (error) {
      return {
        text: '❌ Error verifying bet result. Please try manual verification.',
        action: 'BET_VERIFICATION_ERROR'
      };
    }
  }

  // Helper methods
  parseBetRequest(content) {
    const lowerContent = content.toLowerCase();
    
    // Parse game
    let game = 'Apex Legends';
    if (lowerContent.includes('fortnite')) game = 'Fortnite';
    if (lowerContent.includes('warzone')) game = 'Warzone';
    
    // Parse outcome
    let outcome = 'win';
    if (lowerContent.includes('top 3')) outcome = 'top3';
    if (lowerContent.includes('top 5')) outcome = 'top5';
    if (lowerContent.includes('top 10')) outcome = 'top10';
    if (lowerContent.includes('5+ kills') || lowerContent.includes('5 kills')) outcome = 'kills5';
    if (lowerContent.includes('10+ kills') || lowerContent.includes('10 kills')) outcome = 'kills10';
    
    // Parse amount
    const amountMatch = content.match(/([\d.]+)\s*sol/i);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : 0.1;
    
    return { game, outcome, amount };
  }

  getMultiplier(game, outcome) {
    const multipliers = {
      'Apex Legends': {
        'win': 2.0,
        'top3': 1.5,
        'top5': 1.3,
        'top10': 1.15,
        'kills5': 1.8,
        'kills10': 3.0
      },
      'Fortnite': {
        'win': 2.5,
        'top3': 1.6,
        'top5': 1.4,
        'top10': 1.2,
        'kills5': 1.7
      },
      'Warzone': {
        'win': 3.0,
        'top3': 1.8,
        'top5': 1.5,
        'top10': 1.25,
        'kills3': 1.4
      }
    };
    
    return multipliers[game]?.[outcome] || 1.5;
  }

  async getUserProfile(userId) {
    // Mock implementation - would integrate with actual user storage
    return {
      trackerUsername: 'demo_user',
      platform: 'origin'
    };
  }

  async getActiveBets(userId) {
    // Mock implementation - would integrate with actual bet storage
    return [];
  }
}

export default ConfidenceBettingPlugin;
