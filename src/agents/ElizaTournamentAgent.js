import { AgentRuntime, elizaLogger } from '@elizaos/core';
import { solanaPlugin } from '@elizaos/plugin-solana';
// import { TournamentPlugin } from '../plugins/tournament-plugin.js'; // Temporarily disabled
import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import bs58 from 'bs58';
import fs from 'fs';
import path from 'path';

/**
 * ElizaOS Tournament Agent
 * Integrates ElizaOS with Solana plugin and custom tournament management
 */
export class ElizaTournamentAgent {
  constructor(options = {}) {
    this.options = options;
    this.runtime = null;
    this.isRunning = false;
    
    // Services from main tournament bot
    this.database = options.database;
    this.treasuryService = options.treasuryService;
    this.steamService = options.steamService;
    
    // Multi-wallet management for AI betting simulation
    this.aiWallets = [];
    this.bettingSimulation = {
      isActive: false,
      intervalId: null,
      walletCount: 5,
      betFrequency: 30000 // 30 seconds
    };
    
    console.log('🤖 ElizaOS Tournament Agent initialized with multi-wallet support');
  }

  async initialize() {
    try {
      // Load character configuration
      const characterPath = path.join(process.cwd(), 'src/character/tournament-coordinator.json');
      const character = JSON.parse(fs.readFileSync(characterPath, 'utf8'));
      
      // Initialize Solana connection and wallet
      const solanaConfig = await this.initializeSolanaConfig();
      
      // Set up Solana environment variables for ElizaOS plugin
      process.env.SOLANA_PRIVATE_KEY = solanaConfig.privateKey;
      process.env.SOLANA_PUBLIC_KEY = solanaConfig.publicKey;
      process.env.RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
      
      // Set up model provider for ElizaOS (using OpenAI as default)
      process.env.MODEL_PROVIDER = process.env.MODEL_PROVIDER || 'openai';
      if (!process.env.OPENAI_API_KEY) {
        // Use a mock API key for demo purposes - ElizaOS will handle gracefully
        process.env.OPENAI_API_KEY = 'demo-key-for-testing';
      }
      process.env.XAI_MODEL = process.env.XAI_MODEL || 'gpt-3.5-turbo';
      process.env.SMALL_OPENAI_MODEL = process.env.SMALL_OPENAI_MODEL || 'gpt-3.5-turbo';
      process.env.MEDIUM_OPENAI_MODEL = process.env.MEDIUM_OPENAI_MODEL || 'gpt-3.5-turbo';
      process.env.LARGE_OPENAI_MODEL = process.env.LARGE_OPENAI_MODEL || 'gpt-4';
      
      console.log('🔑 Solana environment configured for ElizaOS');
      console.log('🤖 Model provider configured for ElizaOS');
      console.log('💰 Agent wallet:', solanaConfig.publicKey);
      
      // Create runtime with plugins
      this.runtime = new AgentRuntime({
        character,
        plugins: [
          solanaPlugin
          // new TournamentPlugin() // Temporarily disabled
        ],
        providers: [],
        actions: [],
        evaluators: [],
        services: [], // ElizaOS expects an array, not an object
        modelProvider: 'openai', // Explicitly set model provider
        databaseAdapter: {
          // Simple mock database adapter
          async getMemories() { return []; },
          async getMemoryById() { return null; },
          async createMemory() { return {}; },
          async removeMemory() { return true; },
          async removeAllMemories() { return true; },
          async countMemories() { return 0; },
          async getCachedEmbeddings() { return []; },
          async log() { return true; },
          async getGoals() { return []; },
          async updateGoal() { return {}; },
          async createGoal() { return {}; },
          async removeGoal() { return true; },
          async removeAllGoals() { return true; },
          async getRoom() { return null; },
          async createRoom() { return {}; },
          async removeRoom() { return true; },
          async getRoomsForParticipant() { return []; },
          async getRoomsForParticipants() { return []; },
          async addParticipant() { return true; },
          async removeParticipant() { return true; },
          async getParticipantsForAccount() { return []; },
          async getParticipantsForRoom() { return []; },
          async getAccountById() { return null; },
          async createAccount() { return {}; },
          async getActorDetails() { return []; },
          async createRelationship() { return true; },
          async getRelationship() { return null; },
          async getRelationships() { return []; }
        }
      });

      // Initialize the runtime
      await this.runtime.initialize();
      
      this.isRunning = true;
      
      console.log('✅ ElizaOS Tournament Agent runtime initialized');
      console.log(`💰 Agent wallet: ${solanaConfig.publicKey}`);
      
      await this.checkTreasuryStatus();
      
      // Start betting simulation if configured
      if (this.options.autoStartBetting) {
        this.startBettingSimulation();
      }
      
      // Start gladiator pool cleanup timer (check every 5 minutes)
      this.startGladiatorPoolCleanup();
      
      // Start automatic AI betting (check every 2-3 minutes)
      this.startAutomaticAIBetting();
      
      console.log('🤖 ElizaOS Tournament Agent started successfully');
      this.isRunning = true;
      
      // Initialize AI wallets for betting simulation
      await this.initializeAIWallets();
      
    } catch (error) {
      console.error('❌ Failed to initialize ElizaOS agent:', error);
      throw error;
    }
  }

  /**
   * Initialize Solana configuration for the agent
   */
  async initializeSolanaConfig() {
    try {
      let keypair;
      
      // Try to load existing treasury wallet
      if (this.treasuryService && this.treasuryService.treasuryKeypair) {
        keypair = this.treasuryService.treasuryKeypair;
        console.log('✅ Using existing treasury wallet for ElizaOS agent');
      } else {
        // Generate new wallet for the agent
        keypair = Keypair.generate();
        console.log('🆕 Generated new wallet for ElizaOS agent');
        console.log('🔑 Private Key (save this!):', bs58.encode(keypair.secretKey));
      }
      
      return {
        privateKey: bs58.encode(keypair.secretKey),
        publicKey: keypair.publicKey.toString(),
        keypair
      };
    } catch (error) {
      console.error('❌ Failed to initialize Solana config:', error);
      throw error;
    }
  }

  /**
   * Check treasury status and request airdrop if needed
   */
  async checkTreasuryStatus() {
    try {
      const connection = new Connection(
        process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
        'confirmed'
      );
      
      const publicKey = new PublicKey(process.env.SOLANA_PUBLIC_KEY);
      const balance = await connection.getBalance(publicKey);
      const balanceSOL = balance / LAMPORTS_PER_SOL;
      
      console.log('🏦 ElizaOS Agent Treasury Status:');
      console.log(`💰 Wallet: ${publicKey.toString()}`);
      console.log(`💰 Balance: ${balanceSOL.toFixed(4)} SOL`);
      
      // Request airdrop if balance is low (devnet only)
      if (balanceSOL < 0.1) {
        console.log('⚠️ Balance low, requesting airdrop...');
        
        try {
          const airdropSignature = await connection.requestAirdrop(
            publicKey,
            2 * LAMPORTS_PER_SOL
          );
          
          await connection.confirmTransaction(airdropSignature);
          
          const newBalance = await connection.getBalance(publicKey);
          const newBalanceSOL = newBalance / LAMPORTS_PER_SOL;
          
          console.log(`✅ Airdrop successful! New balance: ${newBalanceSOL.toFixed(4)} SOL`);
          
          return {
            success: true,
            balance: newBalanceSOL,
            airdropReceived: true
          };
        } catch (airdropError) {
          console.log('⚠️ Airdrop failed, manual funding may be required');
          console.log('🚰 Manual airdrop: solana airdrop 2 ' + publicKey.toString() + ' --url devnet');
        }
      }
      
      return {
        success: true,
        balance: balanceSOL,
        sufficient: balanceSOL >= 0.1
      };
      
    } catch (error) {
      console.error('❌ Treasury status check failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Process a message through the ElizaOS runtime
   */
  async processMessage(userId, content, context = {}) {
    try {
      if (!this.runtime || !this.isRunning) {
        throw new Error('Agent runtime not initialized');
      }

      // Create message object for ElizaOS
      const message = {
        userId,
        content: { text: content },
        agentId: this.runtime.agentId,
        roomId: context.roomId || `room_${userId}`,
        timestamp: Date.now()
      };

      // Process through runtime
      const response = await this.runtime.processActions(
        message,
        [],
        context.state || {},
        async (response) => {
          // Callback for handling responses
          return response;
        }
      );

      return {
        success: true,
        response: response?.text || 'I processed your request successfully!',
        action: response?.action,
        data: response?.data
      };

    } catch (error) {
      console.error('❌ Message processing error:', error);
      return {
        success: false,
        error: error.message,
        response: '🤖 I encountered an error processing your request. Please try again.'
      };
    }
  }

  /**
   * Handle tournament-specific operations
   */
  async handleTournamentOperation(operation, data) {
    try {
      switch (operation) {
        case 'create_tournament':
          return await this.createTournament(data);
        case 'join_tournament':
          return await this.joinTournament(data);
        case 'distribute_prizes':
          return await this.distributePrizes(data);
        case 'check_status':
          return await this.checkTournamentStatus();
        default:
          throw new Error(`Unknown operation: ${operation}`);
      }
    } catch (error) {
      console.error(`❌ Tournament operation error (${operation}):`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create tournament using ElizaOS actions
   */
  async createTournament(tournamentData) {
    const message = {
      userId: 'system',
      content: { 
        text: `Create a ${tournamentData.game} tournament called "${tournamentData.name}" with ${tournamentData.maxPlayers} players and ${tournamentData.entryFee} SOL entry fee`
      }
    };

    return await this.processMessage('system', message.content.text, {
      tournamentData
    });
  }

  /**
   * Join tournament using ElizaOS actions
   */
  async joinTournament(data) {
    const message = {
      userId: data.userId,
      content: { 
        text: `Join tournament ${data.tournamentId}`
      }
    };

    return await this.processMessage(data.userId, message.content.text, {
      tournamentId: data.tournamentId
    });
  }

  /**
   * Distribute prizes using Solana plugin
   */
  async distributePrizes(data) {
    const message = {
      userId: 'system',
      content: { 
        text: `Distribute prizes for tournament ${data.tournamentId}`
      }
    };

    return await this.processMessage('system', message.content.text, {
      tournamentId: data.tournamentId,
      winners: data.winners
    });
  }

  /**
   * Check tournament status
   */
  async checkTournamentStatus() {
    const message = {
      userId: 'system',
      content: { 
        text: 'What tournaments are currently active?'
      }
    };

    return await this.processMessage('system', message.content.text);
  }

  /**
   * Initialize AI wallets for betting simulation
   */
  async initializeAIWallets() {
    try {
      console.log('🤖 Initializing AI wallets for betting simulation...');
      
      const connection = new Connection(process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com');
      const aiWalletNames = [
        { name: 'BetMaster_AI', risk: 'high', persona: 'aggressive' },
        { name: 'CautiousBetter', risk: 'low', persona: 'conservative' },
        { name: 'HighRoller_Bot', risk: 'high', persona: 'confident' },
        { name: 'SkepticalSam', risk: 'medium', persona: 'analytical' },
        { name: 'TrustingTom', risk: 'medium', persona: 'optimistic' }
      ];

      this.aiWallets = [];

      for (const walletConfig of aiWalletNames) {
        const keypair = Keypair.generate();
        
        const aiWallet = {
          name: walletConfig.name,
          publicKey: keypair.publicKey.toString(),
          privateKey: bs58.encode(keypair.secretKey),
          keypair: keypair,
          balance: 0,
          totalBets: 0,
          winRate: 0,
          risk: walletConfig.risk,
          persona: walletConfig.persona,
          createdAt: new Date().toISOString(),
          isAI: true
        };

        // Fund wallet from treasury
        try {
          await this.fundWalletFromTreasury(aiWallet, 0.1);
          console.log(`💰 Funded AI wallet ${walletConfig.name}: ${aiWallet.publicKey}`);
        } catch (error) {
          console.log(`⚠️ Failed to fund AI wallet ${walletConfig.name}:`, error.message);
        }

        this.aiWallets.push(aiWallet);
      }

      console.log(`✅ Initialized ${this.aiWallets.length} AI wallets`);
      return this.aiWallets;
      
    } catch (error) {
      console.error('❌ Failed to initialize AI wallets:', error);
      throw error;
    }
  }

  /**
   * Fund wallet from treasury
   */
  async fundWalletFromTreasury(wallet, amount) {
    try {
      if (!this.treasuryService) {
        throw new Error('Treasury service not available');
      }

      // Use treasury service to send SOL to the wallet
      const result = await this.treasuryService.sendSOL(wallet.publicKey, amount);
      
      if (result.success) {
        wallet.balance = amount;
        console.log(`💰 Funded ${wallet.name || 'wallet'} with ${amount} SOL`);
        return result;
      } else {
        throw new Error(result.error || 'Treasury funding failed');
      }
      
    } catch (error) {
      console.error(`❌ Failed to fund wallet from treasury:`, error);
      throw error;
    }
  }

  /**
   * Start AI betting simulation
   */
  startBettingSimulation() {
    try {
      if (this.bettingSimulation.isActive) {
        return { success: false, error: 'Simulation already active' };
      }

      this.bettingSimulation.isActive = true;
      this.bettingSimulation.intervalId = setInterval(() => {
        this.simulateAIBetting().catch(error => {
          console.error('❌ AI betting simulation error:', error);
        });
      }, this.bettingSimulation.betFrequency);

      console.log('🎯 AI betting simulation started');
      return { 
        success: true, 
        walletCount: this.aiWallets.length,
        message: 'AI betting simulation started successfully'
      };
      
    } catch (error) {
      console.error('❌ Failed to start betting simulation:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Stop AI betting simulation
   */
  async stopBettingSimulation() {
    try {
      console.log('🛑 Stopping AI betting simulation...');
      
      this.bettingSimulation.isActive = false;
      
      if (this.bettingSimulation.interval) {
        clearInterval(this.bettingSimulation.interval);
        this.bettingSimulation.interval = null;
      }
      
      return {
        success: true,
        message: 'AI betting simulation stopped successfully'
      };
      
    } catch (error) {
      console.error('❌ Failed to stop betting simulation:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Simulate AI betting on available pools
   */
  async simulateAIBetting() {
    try {
      if (!this.database) {
        console.log('⚠️ Database not available for AI betting simulation');
        return;
      }

      // Get active gladiator pools
      const pools = await this.database.getActivePools();
      if (!pools || pools.length === 0) {
        console.log('📊 No active pools available for AI betting');
        return;
      }

      // Select random AI wallet and pool
      const randomWallet = this.aiWallets[Math.floor(Math.random() * this.aiWallets.length)];
      const randomPool = pools[Math.floor(Math.random() * pools.length)];

      if (!randomWallet || randomWallet.balance < 0.01) {
        console.log('💸 AI wallet has insufficient balance for betting');
        return;
      }

      // Determine bet side based on AI persona
      const side = this.determineAIBetSide(randomWallet, randomPool);
      const betAmount = this.calculateAIBetAmount(randomWallet);

      // Place the bet
      const result = await this.placeAIBet(randomPool, randomWallet, side, betAmount);
      
      if (result.success) {
        console.log(`🎯 AI ${randomWallet.name} placed ${betAmount} SOL bet ${side} on pool ${randomPool.market_id}`);
        
        // Update wallet stats
        randomWallet.totalBets++;
        randomWallet.balance -= betAmount;
        
        // Schedule result verification for 30 minutes
        setTimeout(() => {
          this.verifyBetResult(randomPool.id, randomWallet, side, betAmount);
        }, 30 * 60 * 1000); // 30 minutes
        
      } else {
        console.log(`❌ AI bet failed: ${result.error}`);
      }
      
    } catch (error) {
      console.error('❌ AI betting simulation error:', error);
    }
  }

  /**
   * Determine AI bet side based on persona and pool analysis
   * 🎭 DEMO MODE: AI bots are skeptical and bet AGAINST challengers for dramatic effect
   */
  determineAIBetSide(wallet, pool) {
    const odds = this.calculatePoolOdds(pool.for_total || 0, pool.against_total || 0, pool.confidence || 0.6);
    
    // 🎯 DEMO ENHANCEMENT: Make AI bots more skeptical for better demo drama
    switch (wallet.persona) {
      case 'aggressive':
        // Aggressive bettors are skeptical of high confidence claims
        return Math.random() > 0.25 ? 'against' : 'for'; // 75% against
        
      case 'conservative':
        // Conservative bettors doubt bold claims
        return Math.random() > 0.15 ? 'against' : 'for'; // 85% against
        
      case 'confident':
        // Confident bettors think they know better
        return Math.random() > 0.30 ? 'against' : 'for'; // 70% against
        
      case 'analytical':
        // Analytical bettors are naturally skeptical
        return Math.random() > 0.20 ? 'against' : 'for'; // 80% against
        
      case 'optimistic':
        // Even optimistic bots are doubtful of others
        return Math.random() > 0.35 ? 'against' : 'for'; // 65% against
        
      default:
        return Math.random() > 0.5 ? 'for' : 'against';
    }
  }

  /**
   * Calculate AI bet amount based on risk profile
   */
  calculateAIBetAmount(wallet) {
    const baseAmount = 0.01; // Minimum bet
    const maxAmount = wallet.balance * 0.1; // Max 10% of balance
    
    switch (wallet.risk) {
      case 'high':
        return Math.min(maxAmount, baseAmount * (2 + Math.random() * 3)); // 2-5x base
      case 'medium':
        return Math.min(maxAmount, baseAmount * (1 + Math.random() * 2)); // 1-3x base
      case 'low':
        return Math.min(maxAmount, baseAmount * (0.5 + Math.random())); // 0.5-1.5x base
      default:
        return baseAmount;
    }
  }

  /**
   * Place AI bet on pool
   */
  async placeAIBet(pool, aiWallet, side, amount) {
    try {
      if (!this.database) {
        throw new Error('Database not available');
      }

      // Create bet record
      const bet = {
        poolId: pool.market_id,
        walletAddress: aiWallet.publicKey,
        side: side,
        amount: amount,
        timestamp: new Date().toISOString(),
        isAI: true,
        aiWalletName: aiWallet.name
      };

      // Store bet in database
      const result = await this.database.createBet(bet);
      
      if (result.success) {
        // Update pool totals
        if (side === 'for') {
          pool.for_total = (pool.for_total || 0) + amount;
        } else {
          pool.against_total = (pool.against_total || 0) + amount;
        }
        
        await this.database.updatePool(pool.market_id, {
          for_total: pool.for_total,
          against_total: pool.against_total
        });
      }

      return result;
      
    } catch (error) {
      console.error('❌ Failed to place AI bet:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Verify bet result after 30 minutes
   */
  async verifyBetResult(poolId, wallet, side, amount) {
    try {
      console.log(`🔍 Verifying bet result for pool ${poolId} after 30 minutes`);
      
      if (!this.database) {
        console.log('⚠️ Database not available for result verification');
        return;
      }

      // Get updated pool data
      const pool = await this.database.getPool(poolId);
      if (!pool) {
        console.log(`⚠️ Pool ${poolId} not found for result verification`);
        return;
      }

      // Check if pool has been resolved
      if (pool.status === 'resolved') {
        const won = (side === 'for' && pool.result === 'for') || 
                   (side === 'against' && pool.result === 'against');
        
        if (won) {
          // Calculate winnings based on odds
          const odds = this.calculatePoolOdds(pool.for_total || 0, pool.against_total || 0, pool.confidence || 0.6);
          const winAmount = side === 'for' ? amount * odds.forOdds : amount * odds.againstOdds;
          
          wallet.balance += winAmount;
          wallet.winRate = (wallet.winRate * (wallet.totalBets - 1) + 1) / wallet.totalBets;
          
          console.log(`🎉 AI ${wallet.name} won ${winAmount.toFixed(3)} SOL on pool ${poolId}`);
        } else {
          wallet.winRate = (wallet.winRate * (wallet.totalBets - 1)) / wallet.totalBets;
          console.log(`💸 AI ${wallet.name} lost ${amount} SOL on pool ${poolId}`);
        }
      } else {
        console.log(`⏳ Pool ${poolId} still active, result verification pending`);
      }
      
    } catch (error) {
      console.error('❌ Bet result verification error:', error);
    }
  }

  /**
   * Calculate pool odds with FOR bet advantage
   */
  calculatePoolOdds(forPool, againstPool, confidence = 0.6, priorWeight = 0.35) {
    const totalPool = forPool + againstPool;
    
    if (totalPool === 0) {
      return { forOdds: 2.0, againstOdds: 2.0 };
    }

    // Apply FOR bet advantage - FOR bets contribute 1.1x to pool growth
    const forPoolAdvantage = 1.1;
    const adjustedForPool = forPool * forPoolAdvantage;
    const adjustedTotalPool = adjustedForPool + againstPool;

    // Bayesian approach with prior and FOR advantage
    const priorFor = priorWeight * confidence;
    const priorAgainst = priorWeight * (1 - confidence);
    
    const finalAdjustedFor = adjustedForPool + priorFor;
    const finalAdjustedAgainst = againstPool + priorAgainst;
    const finalAdjustedTotal = finalAdjustedFor + finalAdjustedAgainst;
    
    const forProbability = finalAdjustedFor / finalAdjustedTotal;
    const againstProbability = finalAdjustedAgainst / finalAdjustedTotal;
    
    return {
      forOdds: Math.max(1.01, 1 / forProbability),
      againstOdds: Math.max(1.01, 1 / againstProbability),
      forPoolAdvantage: forPoolAdvantage
    };
  }

  /**
   * Get AI wallet information
   */
  getAIWalletInfo() {
    try {
      const totalBalance = this.aiWallets.reduce((sum, wallet) => sum + wallet.balance, 0);
      const totalBets = this.aiWallets.reduce((sum, wallet) => sum + wallet.totalBets, 0);
      
      return {
        success: true,
        wallets: {
          walletCount: this.aiWallets.length,
          totalBalance: totalBalance,
          totalBets: totalBets,
          simulationActive: this.bettingSimulation.isActive,
          wallets: this.aiWallets.map(wallet => ({
            name: wallet.name,
            publicKey: wallet.publicKey,
            privateKey: wallet.privateKey,
            balance: wallet.balance,
            totalBets: wallet.totalBets,
            winRate: wallet.winRate,
            risk: wallet.risk,
            persona: wallet.persona
          }))
        }
      };
      
    } catch (error) {
      console.error('❌ Failed to get AI wallet info:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Fund all AI wallets from treasury
   */
  async fundAllAIWallets() {
    if (!this.aiWallets || this.aiWallets.length === 0) {
      return {
        success: false,
        error: 'No AI wallets to fund'
      };
    }

    console.log('💰 Starting AI wallet funding process...');
    
    let funded = 0;
    let totalAmount = 0;
    const errors = [];

    for (const wallet of this.aiWallets) {
      try {
        if (wallet.balance === 0) {
          console.log(`💸 Funding ${wallet.name} (${wallet.publicKey})...`);
          await this.fundWalletFromTreasury(wallet.publicKey, 1.0);
          wallet.balance = 1.0;
          funded++;
          totalAmount += 1.0;
          console.log(`✅ Successfully funded ${wallet.name} with 1.0 SOL`);
        } else {
          console.log(`✅ ${wallet.name} already has ${wallet.balance} SOL`);
        }
      } catch (error) {
        console.error(`❌ Failed to fund ${wallet.name}:`, error.message);
        errors.push(`${wallet.name}: ${error.message}`);
      }
    }

    const result = {
      success: funded > 0,
      funded: funded,
      totalAmount: totalAmount,
      totalWallets: this.aiWallets.length,
      message: `Successfully funded ${funded}/${this.aiWallets.length} AI wallets`
    };

    if (errors.length > 0) {
      result.errors = errors;
      result.message += ` (${errors.length} errors)`;
    }

    console.log(`🎉 Funding complete: ${funded} wallets funded with ${totalAmount} SOL total`);
    
    return result;
  }

  /**
   * Start automatic AI betting timer
   */
  startAutomaticAIBetting() {
    console.log('🎯 Starting automatic AI betting (checks every 2-3 minutes)');
    
    // Random interval between 2-3 minutes to make it more natural
    const scheduleNextBetting = () => {
      const randomDelay = (2 + Math.random()) * 60 * 1000; // 2-3 minutes
      this.autoBettingTimeout = setTimeout(async () => {
        try {
          await this.simulateAIBetting();
          scheduleNextBetting(); // Schedule next betting round
        } catch (error) {
          console.error('❌ Automatic AI betting error:', error);
          scheduleNextBetting(); // Continue even if there's an error
        }
      }, randomDelay);
    };
    
    // Start the first betting check after 30 seconds
    setTimeout(() => {
      scheduleNextBetting();
    }, 30 * 1000);
  }

  /**
   * Start gladiator pool cleanup timer
   */
  startGladiatorPoolCleanup() {
    console.log('🧹 Starting gladiator pool cleanup timer (30-minute timeout)');
    
    // Check every 5 minutes for expired pools
    this.gladiatorCleanupInterval = setInterval(async () => {
      try {
        await this.cleanupExpiredGladiatorPools();
      } catch (error) {
        console.error('❌ Gladiator pool cleanup error:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes
  }

  /**
   * Clean up expired gladiator pools (older than 30 minutes)
   */
  async cleanupExpiredGladiatorPools() {
    try {
      const now = Date.now();
      const thirtyMinutesAgo = now - (30 * 60 * 1000);
      
      // Get active pools from database
      const activePools = await this.database.getActivePools();
      
      if (!activePools || activePools.length === 0) {
        return;
      }
      
      let expiredCount = 0;
      
      for (const pool of activePools) {
        const createdAt = new Date(pool.created_at).getTime();
        
        if (createdAt < thirtyMinutesAgo && pool.status === 'open') {
          console.log(`⏰ Disabling expired gladiator pool: ${pool.market_id} (${pool.challenger?.handle})`);
          
          // Handle escrow return for expired pools
          if (pool.escrow_wallet && pool.escrow_amount > 0) {
            await this.handleEscrowOperation('return_escrow', {
              poolId: pool.market_id,
              escrowWallet: pool.escrow_wallet,
              challengerWallet: pool.challenger.wallet,
              amount: pool.escrow_amount,
              reason: 'Pool expired - returning escrow to challenger'
            });
          }
          
          // Update pool status to expired
          await this.database.updatePoolStatus(pool.market_id, 'expired');
          expiredCount++;
        }
      }
      
      if (expiredCount > 0) {
        console.log(`🧹 Cleaned up ${expiredCount} expired gladiator pools`);
      }
      
    } catch (error) {
      console.error('❌ Failed to cleanup expired pools:', error);
    }
  }

  /**
   * Handle escrow operations for gladiator pools
   */
  async handleEscrowOperation(operation, params) {
    try {
      console.log(`🏦 ElizaOS handling escrow operation: ${operation}`, params);
      
      switch (operation) {
        case 'create_escrow':
          return await this.createEscrow(params);
        case 'return_escrow':
          return await this.returnEscrow(params);
        case 'distribute_escrow':
          return await this.distributeEscrow(params);
        default:
          throw new Error(`Unknown escrow operation: ${operation}`);
      }
    } catch (error) {
      console.error(`❌ Escrow operation ${operation} failed:`, error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create escrow for new pool
   */
  async createEscrow(params) {
    const { poolId, challengerWallet, escrowWallet, amount, requireRealTransfer } = params;
    
    try {
      if (requireRealTransfer && this.treasuryService) {
        // Attempt real transfer using treasury service
        console.log(`💰 ElizaOS executing real escrow transfer: ${amount} SOL`);
        const transferResult = await this.treasuryService.transferToEscrow(
          challengerWallet,
          escrowWallet,
          amount
        );
        
        return {
          success: transferResult.success,
          transaction: {
            from: challengerWallet,
            to: escrowWallet,
            amount: amount,
            signature: transferResult.signature,
            status: transferResult.success ? 'completed' : 'failed',
            timestamp: new Date().toISOString(),
            poolId: poolId
          },
          error: transferResult.error
        };
      } else {
        // Simulate escrow for demo
        console.log(`🎭 ElizaOS simulating escrow transfer: ${amount} SOL`);
        return {
          success: true,
          transaction: {
            from: challengerWallet,
            to: escrowWallet,
            amount: amount,
            signature: `eliza_escrow_${poolId}_${Date.now()}`,
            status: 'simulated',
            timestamp: new Date().toISOString(),
            poolId: poolId
          }
        };
      }
    } catch (error) {
      console.error('❌ ElizaOS escrow creation failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Return escrow to challenger (for expired or cancelled pools)
   */
  async returnEscrow(params) {
    const { poolId, escrowWallet, challengerWallet, amount, reason } = params;
    
    try {
      console.log(`🔄 ElizaOS returning escrow: ${amount} SOL to ${challengerWallet} (${reason})`);
      
      if (this.treasuryService) {
        const returnResult = await this.treasuryService.payoutFromEscrow(
          escrowWallet,
          challengerWallet,
          amount
        );
        
        console.log(`✅ ElizaOS escrow return ${returnResult.success ? 'completed' : 'failed'}`);
        return {
          success: returnResult.success,
          transaction: {
            from: escrowWallet,
            to: challengerWallet,
            amount: amount,
            signature: returnResult.signature,
            status: returnResult.success ? 'completed' : 'failed',
            timestamp: new Date().toISOString(),
            poolId: poolId,
            reason: reason
          }
        };
      } else {
        // Simulate return
        console.log(`🎭 ElizaOS simulating escrow return: ${amount} SOL`);
        return {
          success: true,
          transaction: {
            from: escrowWallet,
            to: challengerWallet,
            amount: amount,
            signature: `eliza_return_${poolId}_${Date.now()}`,
            status: 'simulated',
            timestamp: new Date().toISOString(),
            poolId: poolId,
            reason: reason
          }
        };
      }
    } catch (error) {
      console.error('❌ ElizaOS escrow return failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Distribute escrow based on pool results
   */
  async distributeEscrow(params) {
    const { poolId, escrowWallet, winners, totalPool, platformFee = 0.05 } = params;
    
    try {
      console.log(`🏆 ElizaOS distributing escrow for pool ${poolId}`);
      
      const distributions = [];
      const fee = totalPool * platformFee;
      const distributionAmount = totalPool - fee;
      
      // Distribute to winners proportionally
      for (const winner of winners) {
        const payout = (winner.betAmount / winners.reduce((sum, w) => sum + w.betAmount, 0)) * distributionAmount;
        
        if (this.treasuryService) {
          const payoutResult = await this.treasuryService.payoutFromEscrow(
            escrowWallet,
            winner.wallet,
            payout
          );
          
          distributions.push({
            recipient: winner.wallet,
            amount: payout,
            signature: payoutResult.signature,
            status: payoutResult.success ? 'completed' : 'failed'
          });
        } else {
          // Simulate distribution
          distributions.push({
            recipient: winner.wallet,
            amount: payout,
            signature: `eliza_payout_${poolId}_${Date.now()}`,
            status: 'simulated'
          });
        }
      }
      
      console.log(`✅ ElizaOS distributed escrow to ${winners.length} winners`);
      return {
        success: true,
        distributions: distributions,
        platformFee: fee,
        totalDistributed: distributionAmount
      };
      
    } catch (error) {
      console.error('❌ ElizaOS escrow distribution failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Settle gladiator pool with result verification and fund distribution
   */
  async settleGladiatorPool(params) {
    const { poolId, result, evidence, winners } = params;
    
    try {
      console.log(`🏆 ElizaOS settling gladiator pool ${poolId} with result: ${result}`);
      
      if (!this.database) {
        throw new Error('Database not available for pool settlement');
      }
      
      // Get pool data
      const pool = await this.database.getPool(poolId);
      if (!pool) {
        throw new Error(`Pool ${poolId} not found`);
      }
      
      if (pool.status !== 'open') {
        throw new Error(`Pool ${poolId} is not open for settlement (status: ${pool.status})`);
      }
      
      // Verify result if evidence provided
      let verified = false;
      let verificationScore = 0.5;
      
      if (evidence && evidence.type === 'tracker_gg') {
        try {
          // Use existing verification system
          verified = await this.verifyTournamentResult(evidence.claimData, evidence);
          verificationScore = verified ? 0.95 : 0.1;
          console.log(`🔍 ElizaOS result verification: ${verified ? 'VERIFIED' : 'FAILED'} (score: ${verificationScore})`);
        } catch (verifyError) {
          console.error('❌ ElizaOS verification failed:', verifyError);
          verificationScore = 0.3;
        }
      }
      
      // Calculate settlement details
      const totalBettingPool = (pool.pool?.for_total || 0) + (pool.pool?.against_total || 0);
      const escrowAmount = pool.escrow_amount || 0;
      const challengerSuccess = result === 'success';
      
      let settlements = [];
      
      // Handle challenger escrow
      if (escrowAmount > 0 && pool.escrow_wallet) {
        if (challengerSuccess) {
          // Return escrow to challenger
          const escrowReturn = await this.handleEscrowOperation('return_escrow', {
            poolId: poolId,
            escrowWallet: pool.escrow_wallet,
            challengerWallet: pool.challenger.wallet,
            amount: escrowAmount,
            reason: 'Challenge completed successfully'
          });
          settlements.push({
            type: 'escrow_return',
            recipient: pool.challenger.wallet,
            amount: escrowAmount,
            result: escrowReturn
          });
        } else {
          // Distribute escrow to betting pool winners (those who bet against)
          console.log(`💰 ElizaOS distributing challenger escrow to betting winners`);
        }
      }
      
      // Handle betting pool distribution
      if (totalBettingPool > 0) {
        const winningBets = challengerSuccess ? (pool.pool?.for_total || 0) : (pool.pool?.against_total || 0);
        const losingBets = challengerSuccess ? (pool.pool?.against_total || 0) : (pool.pool?.for_total || 0);
        
        if (winningBets > 0) {
          // Calculate platform fee and distribution
          const platformFee = totalBettingPool * 0.05; // 5% platform fee
          const distributionPool = totalBettingPool - platformFee;
          
          // In a real implementation, we'd get actual winners from the database
          // For now, simulate the distribution
          const distributionResult = await this.handleEscrowOperation('distribute_escrow', {
            poolId: poolId,
            escrowWallet: pool.escrow_wallet,
            winners: winners || [], // Winners would be calculated from actual bets
            totalPool: distributionPool,
            platformFee: 0.05
          });
          
          settlements.push({
            type: 'betting_distribution',
            totalPool: totalBettingPool,
            platformFee: platformFee,
            distributed: distributionPool,
            result: distributionResult
          });
        }
      }
      
      // Update pool status
      await this.database.updatePoolStatus(poolId, 'settled');
      await this.database.updatePool(poolId, {
        result: result,
        verification_score: verificationScore,
        settled_at: new Date().toISOString(),
        settlements: settlements
      });
      
      console.log(`✅ ElizaOS successfully settled pool ${poolId}`);
      
      return {
        success: true,
        poolId: poolId,
        result: result,
        verified: verified,
        verificationScore: verificationScore,
        settlements: settlements,
        totalDistributed: settlements.reduce((sum, s) => sum + (s.amount || 0), 0)
      };
      
    } catch (error) {
      console.error(`❌ ElizaOS pool settlement failed for ${poolId}:`, error);
      return {
        success: false,
        error: error.message,
        poolId: poolId
      };
    }
  }

  /**
   * Create a new player wallet managed by AI
   */
  async createPlayerWallet(playerName) {
    try {
      console.log(`👤 Creating AI-managed wallet for player: ${playerName}`);
      
      const connection = new Connection(process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com');
      const keypair = Keypair.generate();
      
      const newWallet = {
        playerName: playerName,
        publicKey: keypair.publicKey.toString(),
        privateKey: bs58.encode(keypair.secretKey),
        balance: 0,
        createdAt: new Date().toISOString(),
        totalBets: 0,
        isAIManaged: true
      };

      // Fund from treasury instead of airdrop
      try {
        await this.fundWalletFromTreasury(newWallet, 0.1);
        console.log(`💰 Funded player wallet ${playerName}: ${newWallet.publicKey}`);
      } catch (error) {
        console.log(`⚠️ Treasury funding failed for ${playerName}, wallet created without initial balance`);
      }

      return newWallet;
      
    } catch (error) {
      console.error('❌ Failed to create player wallet:', error);
      throw error;
    }
  }

  /**
   * Get agent statistics
   */
  getStats() {
    return {
      isRunning: this.isRunning,
      runtime: !!this.runtime,
      uptime: this.isRunning ? Date.now() - this.startTime : 0,
      walletAddress: process.env.SOLANA_PUBLIC_KEY
    };
  }

  /**
   * Shutdown the agent gracefully
   */
  async shutdown() {
    try {
      this.isRunning = false;
      
      if (this.runtime) {
        // ElizaOS runtime cleanup if available
        await this.runtime.stop?.();
      }
      
      console.log('🛑 ElizaOS Tournament Agent shutdown complete');
      return { success: true };
    } catch (error) {
      console.error('❌ Shutdown error:', error);
      return { success: false, error: error.message };
    }
  }
}

export default ElizaTournamentAgent;
