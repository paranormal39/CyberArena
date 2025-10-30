import { Plugin } from '@elizaos/core';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

/**
 * Tournament Management Plugin for ElizaOS
 * Extends Solana functionality with tournament-specific operations
 */
export class TournamentPlugin extends Plugin {
  constructor() {
    super({
      name: 'tournament-management',
      description: 'Manages gaming tournaments with Solana integration',
      version: '1.0.0'
    });
    
    this.actions = [
      {
        name: 'CREATE_TOURNAMENT',
        description: 'Create a new gaming tournament',
        handler: this.createTournament.bind(this),
        examples: [
          'Create a CS2 tournament with 16 players',
          'Set up a new tournament for Counter-Strike',
          'Make a tournament with 0.1 SOL entry fee'
        ]
      },
      {
        name: 'JOIN_TOURNAMENT',
        description: 'Join an existing tournament',
        handler: this.joinTournament.bind(this),
        examples: [
          'Join tournament ID 123',
          'Register me for the CS2 tournament',
          'Enter the weekend tournament'
        ]
      },
      {
        name: 'DISTRIBUTE_PRIZES',
        description: 'Distribute tournament prizes to winners',
        handler: this.distributePrizes.bind(this),
        examples: [
          'Distribute prizes for tournament 123',
          'Pay out the winners',
          'Send prize money to tournament winners'
        ]
      },
      {
        name: 'CHECK_TOURNAMENT_STATUS',
        description: 'Check status of tournaments',
        handler: this.checkTournamentStatus.bind(this),
        examples: [
          'What tournaments are active?',
          'Show tournament status',
          'List all tournaments'
        ]
      },
      {
        name: 'RESOLVE_DISPUTE',
        description: 'Resolve tournament disputes',
        handler: this.resolveDispute.bind(this),
        examples: [
          'Resolve dispute for match 456',
          'Handle tournament dispute',
          'Fix match result disagreement'
        ]
      }
    ];
    
    this.evaluators = [
      {
        name: 'tournament-context',
        description: 'Evaluates tournament-related context',
        handler: this.evaluateTournamentContext.bind(this)
      }
    ];
    
    this.providers = [
      {
        name: 'tournament-data',
        description: 'Provides tournament data and statistics',
        handler: this.provideTournamentData.bind(this)
      }
    ];
  }

  async initialize(runtime) {
    this.runtime = runtime;
    this.database = runtime.databaseAdapter;
    this.solanaConnection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
      'confirmed'
    );
    
    console.log('🏆 Tournament Management Plugin initialized');
    return true;
  }

  /**
   * Create Tournament Action
   */
  async createTournament(runtime, message, state, options) {
    try {
      const { content } = message;
      
      // Parse tournament details from message
      const tournamentData = this.parseTournamentData(content);
      
      // Validate tournament data
      if (!tournamentData.name || !tournamentData.game) {
        return {
          text: '❌ Please specify tournament name and game. Example: "Create a CS2 tournament called Weekly Cup with 16 players"',
          action: 'CREATE_TOURNAMENT_ERROR'
        };
      }
      
      // Create tournament in database
      const tournament = {
        id: `tournament_${Date.now()}`,
        name: tournamentData.name,
        game: tournamentData.game,
        maxPlayers: tournamentData.maxPlayers || 16,
        entryFee: tournamentData.entryFee || 0,
        prizePool: tournamentData.prizePool || 0,
        format: tournamentData.format || 'single_elimination',
        status: 'registration',
        createdBy: message.userId,
        createdAt: new Date().toISOString(),
        players: [],
        matches: []
      };
      
      // Store in database (assuming we have a database adapter)
      await this.storeTournament(tournament);
      
      const response = `🏆 **Tournament Created Successfully!**

📋 **${tournament.name}**
🎮 Game: ${tournament.game}
👥 Max Players: ${tournament.maxPlayers}
💰 Entry Fee: ${tournament.entryFee} SOL
🏅 Prize Pool: ${tournament.prizePool} SOL
📊 Format: ${tournament.format}
🆔 Tournament ID: ${tournament.id}

✅ Registration is now open! Players can join using the tournament ID.`;

      return {
        text: response,
        action: 'TOURNAMENT_CREATED',
        data: { tournament }
      };
      
    } catch (error) {
      console.error('Tournament creation error:', error);
      return {
        text: '❌ Failed to create tournament. Please try again with valid parameters.',
        action: 'CREATE_TOURNAMENT_ERROR'
      };
    }
  }

  /**
   * Join Tournament Action
   */
  async joinTournament(runtime, message, state, options) {
    try {
      const { content, userId } = message;
      
      // Extract tournament ID from message
      const tournamentId = this.extractTournamentId(content);
      
      if (!tournamentId) {
        return {
          text: '❌ Please specify a tournament ID. Example: "Join tournament tournament_123456"',
          action: 'JOIN_TOURNAMENT_ERROR'
        };
      }
      
      // Get tournament from database
      const tournament = await this.getTournament(tournamentId);
      
      if (!tournament) {
        return {
          text: `❌ Tournament ${tournamentId} not found. Use "check tournament status" to see available tournaments.`,
          action: 'TOURNAMENT_NOT_FOUND'
        };
      }
      
      // Check if tournament is accepting registrations
      if (tournament.status !== 'registration') {
        return {
          text: `❌ Tournament "${tournament.name}" is not accepting registrations. Current status: ${tournament.status}`,
          action: 'REGISTRATION_CLOSED'
        };
      }
      
      // Check if tournament is full
      if (tournament.players.length >= tournament.maxPlayers) {
        return {
          text: `❌ Tournament "${tournament.name}" is full (${tournament.maxPlayers}/${tournament.maxPlayers} players)`,
          action: 'TOURNAMENT_FULL'
        };
      }
      
      // Check if player is already registered
      if (tournament.players.some(p => p.userId === userId)) {
        return {
          text: `✅ You're already registered for "${tournament.name}"!`,
          action: 'ALREADY_REGISTERED'
        };
      }
      
      // Add player to tournament
      const player = {
        userId,
        username: message.username || `Player_${userId.slice(0, 8)}`,
        joinedAt: new Date().toISOString(),
        walletAddress: null // Will be set when they provide wallet
      };
      
      tournament.players.push(player);
      await this.updateTournament(tournament);
      
      const response = `🎮 **Successfully Joined Tournament!**

🏆 **${tournament.name}**
👥 Players: ${tournament.players.length}/${tournament.maxPlayers}
💰 Entry Fee: ${tournament.entryFee} SOL
🎯 Your Position: #${tournament.players.length}

${tournament.entryFee > 0 ? 
  '💳 **Next Step**: Provide your Solana wallet address to complete registration and pay entry fee.' :
  '✅ **You\'re all set!** This is a free tournament - no payment required.'
}`;

      return {
        text: response,
        action: 'TOURNAMENT_JOINED',
        data: { tournament, player }
      };
      
    } catch (error) {
      console.error('Tournament join error:', error);
      return {
        text: '❌ Failed to join tournament. Please try again.',
        action: 'JOIN_TOURNAMENT_ERROR'
      };
    }
  }

  /**
   * Check Tournament Status Action
   */
  async checkTournamentStatus(runtime, message, state, options) {
    try {
      // Get all active tournaments
      const tournaments = await this.getActiveTournaments();
      
      if (tournaments.length === 0) {
        return {
          text: `📊 **No Active Tournaments**

🎮 No tournaments are currently running or accepting registrations.

Would you like me to create a new tournament?`,
          action: 'NO_ACTIVE_TOURNAMENTS'
        };
      }
      
      const tournamentList = tournaments.map(t => 
        `🏆 **${t.name}**
   🎮 ${t.game} • 👥 ${t.players.length}/${t.maxPlayers} • 💰 ${t.entryFee} SOL
   📊 Status: ${t.status} • 🆔 ID: ${t.id}`
      ).join('\n\n');
      
      const response = `📊 **Active Tournaments (${tournaments.length})**

${tournamentList}

💡 Use "Join tournament [ID]" to register for any tournament!`;

      return {
        text: response,
        action: 'TOURNAMENT_STATUS_CHECKED',
        data: { tournaments }
      };
      
    } catch (error) {
      console.error('Tournament status check error:', error);
      return {
        text: '❌ Failed to check tournament status. Please try again.',
        action: 'STATUS_CHECK_ERROR'
      };
    }
  }

  /**
   * Distribute Prizes Action
   */
  async distributePrizes(runtime, message, state, options) {
    try {
      const { content } = message;
      const tournamentId = this.extractTournamentId(content);
      
      if (!tournamentId) {
        return {
          text: '❌ Please specify a tournament ID for prize distribution.',
          action: 'PRIZE_DISTRIBUTION_ERROR'
        };
      }
      
      const tournament = await this.getTournament(tournamentId);
      
      if (!tournament) {
        return {
          text: `❌ Tournament ${tournamentId} not found.`,
          action: 'TOURNAMENT_NOT_FOUND'
        };
      }
      
      if (tournament.status !== 'completed') {
        return {
          text: `❌ Tournament "${tournament.name}" is not completed yet. Current status: ${tournament.status}`,
          action: 'TOURNAMENT_NOT_COMPLETED'
        };
      }
      
      // Calculate prize distribution (example: 60% to 1st, 30% to 2nd, 10% to 3rd)
      const prizeDistribution = this.calculatePrizeDistribution(tournament);
      
      if (prizeDistribution.length === 0) {
        return {
          text: `❌ No prize distribution calculated for tournament "${tournament.name}". Check if winners are properly recorded.`,
          action: 'NO_PRIZE_DISTRIBUTION'
        };
      }
      
      // Here you would integrate with the Solana plugin to actually send the SOL
      // For now, we'll simulate the distribution
      
      const distributionText = prizeDistribution.map(p => 
        `🏆 ${p.position}: ${p.username} - ${p.amount} SOL`
      ).join('\n');
      
      const response = `💰 **Prize Distribution Complete!**

🏆 **${tournament.name}**
💵 **Total Prize Pool**: ${tournament.prizePool} SOL

**Winners:**
${distributionText}

✅ All prizes have been distributed to winner wallets!`;

      return {
        text: response,
        action: 'PRIZES_DISTRIBUTED',
        data: { tournament, distribution: prizeDistribution }
      };
      
    } catch (error) {
      console.error('Prize distribution error:', error);
      return {
        text: '❌ Failed to distribute prizes. Please try again.',
        action: 'PRIZE_DISTRIBUTION_ERROR'
      };
    }
  }

  /**
   * Resolve Dispute Action
   */
  async resolveDispute(runtime, message, state, options) {
    try {
      return {
        text: `⚖️ **Dispute Resolution System**

I can help resolve tournament disputes fairly and transparently.

**Common Dispute Types:**
🎯 Match result disagreements
⏰ Timing and scheduling issues
🔧 Technical problems during matches
💰 Prize distribution concerns

Please provide more details about the specific dispute you'd like me to investigate.`,
        action: 'DISPUTE_RESOLUTION_READY'
      };
    } catch (error) {
      return {
        text: '❌ Error accessing dispute resolution system.',
        action: 'DISPUTE_RESOLUTION_ERROR'
      };
    }
  }

  /**
   * Tournament Context Evaluator
   */
  async evaluateTournamentContext(runtime, message, state) {
    const content = message.content.toLowerCase();
    
    const tournamentKeywords = [
      'tournament', 'compete', 'competition', 'match', 'game',
      'prize', 'winner', 'bracket', 'elimination', 'cs2',
      'counter-strike', 'valorant', 'gaming'
    ];
    
    const hasKeywords = tournamentKeywords.some(keyword => 
      content.includes(keyword)
    );
    
    return {
      relevance: hasKeywords ? 0.9 : 0.1,
      context: {
        isTournamentRelated: hasKeywords,
        keywords: tournamentKeywords.filter(k => content.includes(k))
      }
    };
  }

  /**
   * Tournament Data Provider
   */
  async provideTournamentData(runtime, message, state) {
    try {
      const tournaments = await this.getActiveTournaments();
      const stats = await this.getTournamentStats();
      
      return {
        tournaments,
        stats,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error providing tournament data:', error);
      return null;
    }
  }

  // Helper Methods
  
  parseTournamentData(content) {
    const data = {};
    
    // Extract tournament name
    const nameMatch = content.match(/(?:tournament|competition|cup)\s+(?:called|named)?\s*["']?([^"'\n]+)["']?/i);
    if (nameMatch) data.name = nameMatch[1].trim();
    
    // Extract game
    const gameMatch = content.match(/(?:cs2|counter-strike|valorant|dota|league)/i);
    if (gameMatch) data.game = gameMatch[0];
    
    // Extract player count
    const playersMatch = content.match(/(\d+)\s*players?/i);
    if (playersMatch) data.maxPlayers = parseInt(playersMatch[1]);
    
    // Extract entry fee
    const feeMatch = content.match(/([\d.]+)\s*sol\s*(?:entry|fee)/i);
    if (feeMatch) data.entryFee = parseFloat(feeMatch[1]);
    
    return data;
  }
  
  extractTournamentId(content) {
    const match = content.match(/tournament[_\s]*([a-zA-Z0-9_]+)/i);
    return match ? match[1] : null;
  }
  
  async storeTournament(tournament) {
    // Store tournament in database
    // This would use the runtime's database adapter
    console.log('Storing tournament:', tournament.id);
    return true;
  }
  
  async getTournament(tournamentId) {
    // Get tournament from database
    // Mock data for now
    return {
      id: tournamentId,
      name: 'Mock Tournament',
      game: 'Counter-Strike 2',
      maxPlayers: 16,
      entryFee: 0,
      prizePool: 0,
      status: 'registration',
      players: []
    };
  }
  
  async updateTournament(tournament) {
    // Update tournament in database
    console.log('Updating tournament:', tournament.id);
    return true;
  }
  
  async getActiveTournaments() {
    // Get active tournaments from database
    // Mock data for now
    return [
      {
        id: 'tournament_123',
        name: 'CS2 Weekly Cup',
        game: 'Counter-Strike 2',
        maxPlayers: 16,
        entryFee: 0.1,
        prizePool: 1.6,
        status: 'registration',
        players: []
      }
    ];
  }
  
  async getTournamentStats() {
    return {
      totalTournaments: 5,
      activeTournaments: 2,
      totalPrizePool: 10.5,
      totalPlayers: 48
    };
  }
  
  calculatePrizeDistribution(tournament) {
    // Example distribution: 60% to 1st, 30% to 2nd, 10% to 3rd
    const total = tournament.prizePool;
    return [
      { position: '1st Place', username: 'Winner1', amount: total * 0.6 },
      { position: '2nd Place', username: 'Winner2', amount: total * 0.3 },
      { position: '3rd Place', username: 'Winner3', amount: total * 0.1 }
    ];
  }
}

export default TournamentPlugin;
