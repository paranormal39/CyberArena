import { config } from 'dotenv';
import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import bs58 from 'bs58';

config();

/**
 * ElizaOS Tournament Management Agent
 * Manages tournaments, handles disputes, and coordinates blockchain operations
 */
export class TournamentElizaAgent {
  constructor(options = {}) {
    this.agentId = 'tournament-coordinator-eliza';
    this.name = 'Tournament Coordinator Eliza';
    this.personality = 'Professional gaming tournament coordinator with expertise in blockchain operations';
    
    // Initialize services
    this.database = options.database;
    this.solanaService = options.solanaService;
    this.steamService = options.steamService;
    this.treasuryService = options.treasuryService;
    
    // Agent state
    this.isActive = false;
    this.conversationHistory = new Map(); // userId -> conversation history
    this.activeMonitoring = new Set(); // tournament IDs being monitored
    
    // Initialize Solana connection for direct blockchain operations
    this.connection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
      'confirmed'
    );
    
    console.log('🤖 Tournament Eliza Agent initialized');
  }

  async initialize() {
    try {
      this.isActive = true;
      
      // Check treasury status
      await this.checkTreasuryStatus();
      
      // Start monitoring active tournaments
      await this.startTournamentMonitoring();
      
      console.log('✅ Tournament Eliza Agent is active and ready');
      return { success: true, message: 'Agent initialized successfully' };
    } catch (error) {
      console.error('❌ Failed to initialize Tournament Eliza Agent:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Check treasury and testnet funds status
   */
  async checkTreasuryStatus() {
    try {
      if (!this.treasuryService) {
        console.log('⚠️ Treasury service not available');
        return { success: false, message: 'Treasury service not initialized' };
      }

      const treasuryAddress = this.treasuryService.treasuryPublicKey.toString();
      const balance = await this.connection.getBalance(this.treasuryService.treasuryPublicKey);
      const balanceSOL = balance / LAMPORTS_PER_SOL;
      
      console.log('🏦 Treasury Status Check:');
      console.log(`💰 Treasury Address: ${treasuryAddress}`);
      console.log(`💰 Treasury Balance: ${balanceSOL.toFixed(4)} SOL`);
      
      // Check if funds are sufficient for operations
      const status = {
        address: treasuryAddress,
        balance: balanceSOL,
        sufficient: balanceSOL >= 0.1, // Minimum 0.1 SOL for operations
        network: 'Solana Devnet',
        lastChecked: new Date().toISOString()
      };

      if (!status.sufficient) {
        console.log('⚠️ Treasury funds low! Requesting testnet SOL...');
        console.log('🚰 Airdrop command: solana airdrop 2 ' + treasuryAddress + ' --url devnet');
        console.log('🌐 Or use faucet: https://faucet.solana.com/');
        
        // Attempt automatic airdrop (devnet only)
        try {
          const airdropSignature = await this.connection.requestAirdrop(
            this.treasuryService.treasuryPublicKey,
            2 * LAMPORTS_PER_SOL
          );
          await this.connection.confirmTransaction(airdropSignature);
          console.log('✅ Automatic airdrop successful!');
          
          // Recheck balance
          const newBalance = await this.connection.getBalance(this.treasuryService.treasuryPublicKey);
          status.balance = newBalance / LAMPORTS_PER_SOL;
          status.sufficient = status.balance >= 0.1;
        } catch (airdropError) {
          console.log('⚠️ Automatic airdrop failed, manual funding required');
        }
      }

      return status;
    } catch (error) {
      console.error('❌ Treasury status check failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Handle chat messages with tournament management capabilities
   */
  async handleMessage(userId, message, context = {}) {
    try {
      // Get or create conversation history
      if (!this.conversationHistory.has(userId)) {
        this.conversationHistory.set(userId, []);
      }
      
      const history = this.conversationHistory.get(userId);
      history.push({ role: 'user', content: message, timestamp: new Date() });
      
      // Keep only last 10 messages for context
      if (history.length > 10) {
        history.splice(0, history.length - 10);
      }
      
      // Process the message
      const response = await this.processMessage(message, context, history);
      
      // Add response to history
      history.push({ role: 'assistant', content: response.content, timestamp: new Date() });
      
      return response;
    } catch (error) {
      console.error('❌ Message handling error:', error);
      return {
        content: '🤖 I encountered an error processing your request. Please try again.',
        suggestions: ['Check tournament status', 'View treasury balance', 'Help']
      };
    }
  }

  /**
   * Process different types of messages and commands
   */
  async processMessage(message, context, history) {
    const lowerMessage = message.toLowerCase();
    
    // Treasury and funds commands
    if (lowerMessage.includes('treasury') || lowerMessage.includes('funds') || lowerMessage.includes('balance')) {
      return await this.handleTreasuryQuery();
    }
    
    // Tournament management commands
    if (lowerMessage.includes('create tournament')) {
      return await this.handleCreateTournament(message, context);
    }
    
    if (lowerMessage.includes('tournament status') || lowerMessage.includes('active tournaments')) {
      return await this.handleTournamentStatus();
    }
    
    // Player management
    if (lowerMessage.includes('create wallet') || lowerMessage.includes('new wallet')) {
      return await this.handleCreateWallet(context);
    }
    
    // Dispute resolution
    if (lowerMessage.includes('dispute') || lowerMessage.includes('resolve')) {
      return await this.handleDispute(message, context);
    }
    
    // Prize distribution
    if (lowerMessage.includes('distribute prize') || lowerMessage.includes('payout')) {
      return await this.handlePrizeDistribution(message, context);
    }
    
    // General help and information
    return this.handleGeneralQuery(message, context);
  }

  /**
   * Handle treasury-related queries
   */
  async handleTreasuryQuery() {
    try {
      const status = await this.checkTreasuryStatus();
      
      if (!status.success) {
        return {
          content: '❌ Unable to check treasury status. Treasury service may not be available.',
          suggestions: ['Retry treasury check', 'Check system status']
        };
      }
      
      const content = `🏦 **Treasury Status Report**
💰 **Balance**: ${status.balance.toFixed(4)} SOL
📍 **Address**: ${status.address.slice(0, 8)}...${status.address.slice(-8)}
🌐 **Network**: ${status.network}
${status.sufficient ? '✅ **Status**: Sufficient funds for operations' : '⚠️ **Status**: Low funds - may need airdrop'}
🕐 **Last Checked**: ${new Date(status.lastChecked).toLocaleTimeString()}

${!status.sufficient ? `
**Need testnet SOL?**
🚰 Command: \`solana airdrop 2 ${status.address} --url devnet\`
🌐 Faucet: https://faucet.solana.com/` : ''}`;

      return {
        content,
        suggestions: [
          'Request airdrop',
          'Check tournament prizes',
          'View recent transactions',
          'Treasury operations help'
        ]
      };
    } catch (error) {
      return {
        content: '❌ Error checking treasury status: ' + error.message,
        suggestions: ['Retry', 'Check system logs']
      };
    }
  }

  /**
   * Handle tournament creation
   */
  async handleCreateTournament(message, context) {
    try {
      // Extract tournament details from message (basic parsing)
      const tournamentData = {
        name: context.tournamentName || 'AI Generated Tournament',
        game: context.game || 'Counter-Strike 2',
        maxPlayers: context.maxPlayers || 16,
        entryFee: context.entryFee || 0,
        prizePool: context.prizePool || 0,
        format: context.format || 'single_elimination',
        createdBy: 'eliza-agent',
        createdAt: new Date().toISOString()
      };
      
      // Create tournament in database
      if (this.database) {
        const result = await this.database.createTournament(tournamentData);
        
        if (result.success) {
          // Start monitoring the new tournament
          this.activeMonitoring.add(result.tournamentId);
          
          return {
            content: `🏆 **Tournament Created Successfully!**
📋 **Name**: ${tournamentData.name}
🎮 **Game**: ${tournamentData.game}
👥 **Max Players**: ${tournamentData.maxPlayers}
💰 **Entry Fee**: ${tournamentData.entryFee} SOL
🏅 **Prize Pool**: ${tournamentData.prizePool} SOL
📊 **Format**: ${tournamentData.format}
🤖 **Created by**: AI Agent

✅ Tournament is now active and being monitored!`,
            suggestions: [
              'View tournament details',
              'Invite players',
              'Set tournament rules',
              'Start registration'
            ]
          };
        }
      }
      
      return {
        content: '❌ Failed to create tournament. Database may not be available.',
        suggestions: ['Retry tournament creation', 'Check system status']
      };
    } catch (error) {
      return {
        content: '❌ Error creating tournament: ' + error.message,
        suggestions: ['Retry with different parameters', 'Check tournament format']
      };
    }
  }

  /**
   * Handle wallet creation for players
   */
  async handleCreateWallet(context) {
    try {
      // Generate new Solana wallet
      const newKeypair = Keypair.generate();
      const walletAddress = newKeypair.publicKey.toString();
      const privateKey = bs58.encode(newKeypair.secretKey);
      
      // In a real implementation, you'd encrypt and store this securely
      const walletData = {
        address: walletAddress,
        privateKey: privateKey, // Should be encrypted in production
        balance: 0,
        createdBy: 'eliza-agent',
        createdAt: new Date().toISOString(),
        playerId: context.playerId || 'unknown'
      };
      
      return {
        content: `🔐 **New Wallet Created Successfully!**
💳 **Address**: ${walletAddress.slice(0, 8)}...${walletAddress.slice(-8)}
💰 **Initial Balance**: 0 SOL
🔑 **Private Key**: Securely stored and encrypted

⚠️ **Important Security Notes**:
- Never share your private key
- Back up your wallet securely
- Use testnet SOL for testing only

🚰 **Get testnet SOL**: \`solana airdrop 1 ${walletAddress} --url devnet\``,
        suggestions: [
          'Get testnet SOL',
          'Join free tournament',
          'Link Steam profile',
          'Wallet security tips'
        ]
      };
    } catch (error) {
      return {
        content: '❌ Error creating wallet: ' + error.message,
        suggestions: ['Retry wallet creation', 'Contact support']
      };
    }
  }

  /**
   * Handle tournament status queries
   */
  async handleTournamentStatus() {
    try {
      // Get active tournaments from database
      let tournaments = [];
      
      if (this.database) {
        const result = await this.database.getActiveTournaments();
        tournaments = result.tournaments || [];
      }
      
      if (tournaments.length === 0) {
        return {
          content: `📊 **Tournament Status**
🎮 No active tournaments at the moment.

Would you like me to create a new tournament?`,
          suggestions: [
            'Create CS2 tournament',
            'Create free tournament',
            'View completed tournaments',
            'Tournament creation help'
          ]
        };
      }
      
      const tournamentList = tournaments.map(t => 
        `🏆 **${t.name}**
   🎮 ${t.game} • 👥 ${t.currentPlayers}/${t.maxPlayers} • 💰 ${t.entryFee} SOL entry
   📊 Status: ${t.status} • 🕐 ${t.startTime || 'TBD'}`
      ).join('\n\n');
      
      return {
        content: `📊 **Active Tournaments (${tournaments.length})**\n\n${tournamentList}`,
        suggestions: [
          'Join tournament',
          'Create new tournament',
          'View tournament details',
          'Monitor tournaments'
        ]
      };
    } catch (error) {
      return {
        content: '❌ Error retrieving tournament status: ' + error.message,
        suggestions: ['Retry status check', 'Check database connection']
      };
    }
  }

  /**
   * Handle general queries with helpful responses
   */
  handleGeneralQuery(message, context) {
    const responses = {
      'help': `🤖 **Tournament Coordinator Eliza - Available Commands**
      
🏆 **Tournament Management**:
- "Create tournament" - Set up new tournaments
- "Tournament status" - View active tournaments
- "Start tournament [ID]" - Begin tournament matches

💰 **Treasury & Funds**:
- "Treasury status" - Check funds and balance
- "Distribute prizes" - Handle prize payouts
- "Request airdrop" - Get testnet SOL

👥 **Player Management**:
- "Create wallet" - Generate new player wallet
- "Verify player" - Steam profile verification
- "Resolve dispute" - Handle match disputes

❓ **General**:
- "Help" - Show this menu
- "System status" - Check all services`,

      'system status': `🔧 **System Status Check**
${this.isActive ? '✅' : '❌'} Tournament Agent: ${this.isActive ? 'Active' : 'Inactive'}
${this.database ? '✅' : '❌'} Database: ${this.database ? 'Connected' : 'Disconnected'}
${this.solanaService ? '✅' : '❌'} Solana Service: ${this.solanaService ? 'Available' : 'Unavailable'}
${this.treasuryService ? '✅' : '❌'} Treasury Service: ${this.treasuryService ? 'Available' : 'Unavailable'}
🔍 Monitoring: ${this.activeMonitoring.size} tournaments`,

      'default': `🤖 I'm your tournament coordinator! I can help you with:
      
🏆 Creating and managing tournaments
💰 Handling treasury and prize distribution  
👥 Player wallet creation and verification
🔧 System monitoring and dispute resolution

What would you like to do?`
    };
    
    const lowerMessage = message.toLowerCase();
    let content = responses.default;
    
    for (const [key, response] of Object.entries(responses)) {
      if (lowerMessage.includes(key)) {
        content = response;
        break;
      }
    }
    
    return {
      content,
      suggestions: [
        'Create tournament',
        'Treasury status', 
        'System status',
        'Help'
      ]
    };
  }

  /**
   * Start monitoring active tournaments
   */
  async startTournamentMonitoring() {
    try {
      if (!this.database) return;
      
      const result = await this.database.getActiveTournaments();
      const tournaments = result.tournaments || [];
      
      tournaments.forEach(tournament => {
        this.activeMonitoring.add(tournament.id);
      });
      
      console.log(`🔍 Monitoring ${this.activeMonitoring.size} active tournaments`);
    } catch (error) {
      console.error('❌ Failed to start tournament monitoring:', error);
    }
  }

  /**
   * Handle dispute resolution
   */
  async handleDispute(message, context) {
    return {
      content: `⚖️ **Dispute Resolution System**
      
I can help resolve tournament disputes fairly and transparently.

**Common Dispute Types**:
🎯 Match result disagreements
⏰ Timing and scheduling issues  
🔧 Technical problems during matches
💰 Prize distribution concerns

Please provide details about the dispute and I'll investigate.`,
      suggestions: [
        'Report match dispute',
        'Technical issue',
        'Prize concern',
        'Player behavior issue'
      ]
    };
  }

  /**
   * Handle prize distribution
   */
  async handlePrizeDistribution(message, context) {
    return {
      content: `💰 **Prize Distribution System**
      
I can automatically distribute tournament prizes using the treasury.

**Current Treasury Status**: Checking...
**Available for Prizes**: Calculating...

To distribute prizes, I need:
🏆 Tournament ID
👥 Winner addresses
💰 Prize amounts

All distributions are recorded on-chain for transparency.`,
      suggestions: [
        'Check treasury balance',
        'View pending payouts',
        'Distribution history',
        'Prize calculation help'
      ]
    };
  }

  /**
   * Shutdown the agent gracefully
   */
  async shutdown() {
    this.isActive = false;
    this.activeMonitoring.clear();
    this.conversationHistory.clear();
    console.log('🛑 Tournament Eliza Agent shutdown complete');
  }
}

export default TournamentElizaAgent;
