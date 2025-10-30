import { config } from 'dotenv';
import { TournamentBot } from './bot/MockTournamentBot.js';
import { DatabaseManager } from './database/DatabaseManager.js';
import { SolanaService } from './services/SolanaService.js';
import { SteamService } from './services/SteamService.js';
import TreasuryService from './services/TreasuryService.js';
import { APIServer } from './api/APIServer.js';
import { ElizaTournamentAgent } from './agents/ElizaTournamentAgent.js';
import steamRoutes from './routes/steamRoutes.js';

// Load environment variables
config();

class TournamentBotApp {
    constructor() {
        this.bot = null;
        this.database = null;
        this.solanaService = null;
        this.steamService = null;
        this.treasuryService = null;
        this.elizaAgent = null;
        this.apiServer = null;
    }

    async initialize() {
        try {
            console.log('🚀 Initializing CS Tournament Bot...');

            // Initialize database
            this.database = new DatabaseManager();
            await this.database.initialize();
            console.log('✅ Database initialized');

            // Initialize Solana service
            this.solanaService = new SolanaService();
            await this.solanaService.initialize();
            console.log('✅ Solana service initialized');

            // Initialize Steam service
            this.steamService = new SteamService();
            await this.steamService.initialize();
            console.log('✅ Steam service initialized');

            // Initialize Treasury service
            this.treasuryService = new TreasuryService();
            console.log('✅ Treasury service initialized');

            // Initialize ElizaOS Tournament Agent
            try {
                this.elizaAgent = new ElizaTournamentAgent({
                    database: this.database,
                    treasuryService: this.treasuryService,
                    steamService: this.steamService
                });
                await this.elizaAgent.initialize();
                console.log('✅ ElizaOS Tournament Agent initialized');
            } catch (error) {
                console.error('⚠️ Failed to initialize ElizaOS Agent:', error.message);
                console.log('🔄 Continuing without ElizaOS Agent...');
                this.elizaAgent = null;
            }

            // Initialize API server
            this.apiServer = new APIServer({
                database: this.database,
                solanaService: this.solanaService,
                steamService: this.steamService,
                treasuryService: this.treasuryService,
                elizaAgent: this.elizaAgent
            });
            await this.apiServer.start();
            console.log('✅ API server started');

            // Initialize Discord bot
            this.bot = new TournamentBot({
                database: this.database,
                solanaService: this.solanaService,
                steamService: this.steamService
            });
            await this.bot.initialize();
            console.log('✅ Discord bot initialized');

            console.log('🎮 CS Tournament Bot is ready!');
            console.log(`📊 API Server: http://${process.env.API_HOST}:${process.env.API_PORT}`);
            
        } catch (error) {
            console.error('❌ Failed to initialize bot:', error);
            process.exit(1);
        }
    }

    async shutdown() {
        console.log('🛑 Shutting down CS Tournament Bot...');
        
        if (this.elizaAgent) {
            await this.elizaAgent.shutdown();
        }
        
        if (this.bot) {
            await this.bot.shutdown();
        }
        
        if (this.apiServer) {
            await this.apiServer.stop();
        }
        
        if (this.database) {
            await this.database.close();
        }
        
        console.log('✅ Shutdown complete');
        process.exit(0);
    }
}

// Handle graceful shutdown
const app = new TournamentBotApp();

process.on('SIGINT', () => app.shutdown());
process.on('SIGTERM', () => app.shutdown());
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    app.shutdown();
});

// Start the application
app.initialize();
