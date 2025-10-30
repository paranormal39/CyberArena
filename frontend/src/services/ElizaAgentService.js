// Eliza Agent Service for Tournament Bot

class ElizaAgentService {
  constructor() {
    this.agentEndpoint = process.env.REACT_APP_API_ENDPOINT || 'http://localhost:3000'
    this.agentId = 'tournament-coordinator-eliza'
  }

  // Create a wallet for new users via Eliza agent
  async createPlayerWallet(playerData) {
    try {
      console.log('🤖 Eliza Agent: Creating wallet for player:', playerData.username)
      
      // Simulate Eliza agent wallet creation
      const response = await this.simulateElizaRequest({
        action: 'create_wallet',
        player: {
          username: playerData.username,
          email: playerData.email,
          steamId: playerData.steamId,
          profileId: playerData.id
        }
      })

      return {
        success: true,
        wallet: {
          address: response.walletAddress,
          privateKey: response.encryptedPrivateKey, // Encrypted for security
          balance: 0,
          createdBy: 'eliza-agent',
          createdAt: new Date().toISOString()
        },
        message: `🎮 Welcome ${playerData.username}! I've created a secure wallet for you to participate in tournaments.`
      }
    } catch (error) {
      console.error('Error creating wallet via Eliza:', error)
      return {
        success: false,
        error: 'Failed to create wallet. Please try again.',
        message: '❌ Sorry, I encountered an issue creating your wallet. Please contact support.'
      }
    }
  }

  // Register player for free tournaments (no wallet required)
  async registerForFreeTournament(tournamentId, playerProfile) {
    try {
      console.log('🤖 Eliza Agent: Registering player for free tournament:', tournamentId)
      
      const response = await this.simulateElizaRequest({
        action: 'register_free_tournament',
        tournament: tournamentId,
        player: playerProfile
      })

      return {
        success: true,
        registration: {
          tournamentId,
          playerId: playerProfile.id,
          registeredAt: new Date().toISOString(),
          entryFee: 0,
          paymentMethod: 'profile_only'
        },
        message: `🎯 You're registered for the tournament! No wallet needed for this free event. Good luck, ${playerProfile.username}!`
      }
    } catch (error) {
      console.error('Error registering for free tournament:', error)
      return {
        success: false,
        error: 'Registration failed. Please try again.',
        message: '❌ Registration failed. Please check your profile and try again.'
      }
    }
  }

  // AI agent tournament recommendations
  async getTournamentRecommendations(playerProfile) {
    try {
      const response = await this.simulateElizaRequest({
        action: 'get_recommendations',
        player: playerProfile
      })

      return {
        success: true,
        recommendations: response.tournaments,
        message: `🎮 Based on your ${playerProfile.favoriteGames?.join(', ')} preferences, here are some tournaments you might enjoy!`
      }
    } catch (error) {
      console.error('Error getting recommendations:', error)
      return {
        success: false,
        recommendations: [],
        message: '🤔 I\'m having trouble finding recommendations right now. Check back soon!'
      }
    }
  }

  // AI agent chat for tournament assistance
  async chatWithAgent(message, playerContext) {
    try {
      // Try real ElizaOS agent first
      const response = await fetch(`${this.agentEndpoint}/api/eliza/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          userId: playerContext?.id || 'anonymous',
          context: playerContext
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          return {
            success: true,
            reply: data.response,
            suggestions: data.suggestions || []
          };
        }
        
        // If ElizaOS agent returned an error but has fallback
        if (data.fallback) {
          return {
            success: true,
            reply: data.response,
            suggestions: []
          };
        }
      }
      
      // Fallback to simulation if ElizaOS agent is unavailable
      console.log('ElizaOS agent unavailable, using fallback');
      const fallbackResponse = await this.simulateElizaRequest({
        action: 'chat',
        message,
        context: playerContext
      });

      return {
        success: true,
        reply: fallbackResponse.reply,
        suggestions: fallbackResponse.suggestions || [],
        fallback: true
      };
    } catch (error) {
      console.error('Error chatting with agent:', error);
      return {
        success: false,
        reply: '🤖 Sorry, I\'m having trouble understanding right now. Please try rephrasing your question.',
        suggestions: []
      };
    }
  }

  // Monitor tournament for AI interventions
  async monitorTournament(tournamentId) {
    try {
      const response = await this.simulateElizaRequest({
        action: 'monitor_tournament',
        tournament: tournamentId
      })

      return {
        success: true,
        monitoring: true,
        interventions: response.interventions || [],
        message: '🔍 Tournament monitoring active. I\'ll help resolve any issues that arise.'
      }
    } catch (error) {
      console.error('Error monitoring tournament:', error)
      return {
        success: false,
        monitoring: false,
        message: '⚠️ Monitoring unavailable. Manual oversight required.'
      }
    }
  }

  // Simulate Eliza agent requests (replace with real API calls)
  async simulateElizaRequest(request) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

    switch (request.action) {
      case 'create_wallet':
        return {
          walletAddress: this.generateMockWalletAddress(),
          encryptedPrivateKey: this.generateMockEncryptedKey(),
          success: true
        }

      case 'register_free_tournament':
        return {
          registrationId: 'reg_' + Date.now(),
          success: true
        }

      case 'get_recommendations':
        return {
          tournaments: this.generateMockRecommendations(request.player),
          success: true
        }

      case 'chat':
        return {
          reply: this.generateChatResponse(request.message, request.context),
          suggestions: this.generateChatSuggestions(request.message),
          success: true
        }

      case 'monitor_tournament':
        return {
          interventions: [],
          alerts: [],
          success: true
        }

      default:
        throw new Error('Unknown action: ' + request.action)
    }
  }

  // Helper methods for mock data
  generateMockWalletAddress() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789'
    let result = ''
    for (let i = 0; i < 44; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  generateMockEncryptedKey() {
    return 'enc_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  }

  generateMockRecommendations(player) {
    const recommendations = [
      {
        id: 'tournament_rec_1',
        name: 'CS2 Beginner Cup',
        game: 'Counter-Strike 2',
        entryFee: 0,
        prizePool: 5.0,
        maxPlayers: 16,
        startTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        reason: 'Perfect for your skill level'
      },
      {
        id: 'tournament_rec_2',
        name: 'Friday Night Gaming',
        game: 'Counter-Strike 2',
        entryFee: 0.1,
        prizePool: 2.5,
        maxPlayers: 8,
        startTime: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
        reason: 'Low entry fee, good practice'
      }
    ]

    // Filter based on player's favorite games
    return recommendations.filter(rec => 
      !player.favoriteGames || 
      player.favoriteGames.some(game => rec.game.toLowerCase().includes(game.toLowerCase()))
    )
  }

  generateChatResponse(message, context) {
    const responses = {
      'how do tournaments work': '🎮 Tournaments are competitions where players compete for prizes! You can join free tournaments with just your profile, or paid ones that require a wallet. I\'ll help you find the perfect tournament for your skill level.',
      'what games are supported': '🎯 We support Counter-Strike 2 (active) with Valorant, League of Legends, Dota 2, and more coming soon! Each game has different tournament formats.',
      'how do i get started': '🚀 First, create your profile and connect your Steam account. For free tournaments, that\'s all you need! For paid tournaments, I can help you set up a wallet.',
      'what are the rules': '📋 Each tournament has specific rules, but generally: be respectful, play fair, and have fun! Anti-cheat measures are in place to ensure fair play.',
      'how do prizes work': '💰 Free tournaments often have community prizes or recognition. Paid tournaments distribute SOL tokens automatically to winners based on placement.'
    }

    const lowerMessage = message.toLowerCase()
    for (const [key, response] of Object.entries(responses)) {
      if (lowerMessage.includes(key)) {
        return response
      }
    }

    return `🤖 I understand you're asking about "${message}". I'm here to help with tournaments, registration, and gaming questions. What specific aspect would you like to know more about?`
  }

  generateChatSuggestions(message) {
    return [
      'How do tournaments work?',
      'What games are supported?',
      'Show me free tournaments',
      'Help me create a wallet',
      'Find tournaments for my skill level'
    ]
  }

  // Check if player needs a wallet for tournament
  needsWalletForTournament(tournament) {
    return tournament.entryFee > 0 || tournament.prizePool > 0
  }

  // Get player's tournament eligibility
  async checkTournamentEligibility(playerId, tournamentId) {
    try {
      const response = await this.simulateElizaRequest({
        action: 'check_eligibility',
        player: playerId,
        tournament: tournamentId
      })

      return {
        eligible: true,
        requirements: response.requirements || [],
        message: response.message || 'You\'re eligible to join this tournament!'
      }
    } catch (error) {
      return {
        eligible: false,
        requirements: ['Valid profile required'],
        message: 'Please complete your profile to join tournaments.'
      }
    }
  }
}

export default new ElizaAgentService()
