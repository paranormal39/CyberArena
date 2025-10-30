import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import SteamWebAPI from '../services/SteamWebAPI.js';
import TrackerGGAPI from '../services/TrackerGGAPI.js';
import TreasuryService from '../services/TreasuryService.js';
import elizaRoutes from './elizaRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class APIServer {
    constructor({ database, solanaService, steamService, treasuryService, elizaAgent }) {
        this.database = database;
        this.solanaService = solanaService;
        this.steamService = steamService;
        this.treasuryService = treasuryService || new TreasuryService();
        this.elizaAgent = elizaAgent;
        this.steamAPI = new SteamWebAPI();
        this.trackerAPI = new TrackerGGAPI();
        this.app = express();
        this.server = null;
        
        this.setupMiddleware();
        this.setupRoutes();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use(express.static(path.join(__dirname, '../../frontend/dist')));
    }

    setupRoutes() {
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({ status: 'ok', timestamp: new Date().toISOString() });
        });
        
        // API Routes
        this.app.get('/api/tournaments', this.getTournaments.bind(this));
        this.app.get('/api/tournaments/:id', this.getTournament.bind(this));
        this.app.post('/api/tournaments', this.createTournament.bind(this));
        
        this.app.get('/api/matches', this.getMatches.bind(this));
        this.app.get('/api/matches/:id', this.getMatch.bind(this));
        
        this.app.get('/api/users/:id', this.getUser.bind(this));
        this.app.post('/api/users', this.createUser.bind(this));
        this.app.put('/api/users/:id', this.updateUser.bind(this));
        
        this.app.get('/api/stats', this.getStats.bind(this));
        this.app.get('/api/steam/:steamId', this.getSteamProfile.bind(this));
        
        // Real Steam API routes
        this.app.get('/api/steam/player/:steamId', this.getRealSteamProfile.bind(this));
        this.app.get('/api/steam/cs2-stats/:steamId', this.getCS2Stats.bind(this));
        this.app.get('/api/steam/owns-game/:steamId/:appId?', this.checkGameOwnership.bind(this));
        this.app.get('/auth/steam/callback', this.handleSteamCallback.bind(this));
        
        // Tracker.gg API routes
        this.app.get('/api/tracker/:game/stats/:platform/:username', this.getTrackerStats.bind(this));
        this.app.get('/api/tracker/:game/matches/:platform/:username', this.getRecentMatches.bind(this));
        this.app.post('/api/tracker/verify-bet', this.verifyBetWithTracker.bind(this));
        
        // Treasury API routes
        this.app.get('/api/treasury/info', this.getTreasuryInfo.bind(this));
        this.app.get('/api/treasury/balance', this.getTreasuryBalance.bind(this));
        this.app.get('/api/treasury/wallet-stats/:address', this.getWalletStats.bind(this));
        this.app.post('/api/treasury/create-wallet', this.createWallet.bind(this));
        this.app.post('/api/treasury/collect-fee', this.collectFee.bind(this));
        this.app.post('/api/treasury/place-bet', this.placeBet.bind(this));
        this.app.post('/api/treasury/payout', this.processPayout.bind(this));
        this.app.post('/api/treasury/airdrop', this.requestTreasuryAirdrop.bind(this));
        
        // Honesty scoring and AI verification routes
        this.app.get('/api/honesty/score/:userId', this.getHonestyScore.bind(this));
        this.app.post('/api/honesty/verify', this.verifyHonesty.bind(this));
        this.app.post('/api/honesty/update-score', this.updateHonestyScore.bind(this));
        
        // ElizaOS AI Agent routes
        this.app.use('/api/eliza', elizaRoutes);
        
        // Enhanced wallet routes with charity system
        this.app.get('/api/wallet/balance/:walletAddress', this.getWalletBalance.bind(this));
        this.app.post('/api/wallet/validate-balance', this.validateBalance.bind(this));
        this.app.get('/api/wallet/charities', this.getCharities.bind(this));
        this.app.post('/api/wallet/set-charity', this.setCharity.bind(this));
        this.app.post('/api/wallet/place-bet', this.placeBetWithCharity.bind(this));
        this.app.post('/api/wallet/payout', this.payoutWithCharity.bind(this));
        
        // Match verification endpoint for report results page
        this.app.post('/api/verify/match', this.verifyMatchResult.bind(this));
        
        // Gladiator Pools endpoints
        this.app.get('/api/gladiator-pools', this.getGladiatorPools.bind(this));
        this.app.post('/api/gladiator-pools', this.createGladiatorPool.bind(this));
        this.app.post('/api/gladiator-pools/:id/join', this.joinGladiatorPool.bind(this));
        
        // Treasury funding endpoint
        this.app.post('/api/treasury/fund-wallet', this.fundWallet.bind(this));
        
        // Testnet airdrop endpoint
        this.app.post('/api/treasury/airdrop', this.requestAirdrop.bind(this));
        
        // Balance check endpoint
        this.app.get('/api/treasury/balance/:address', this.getWalletBalance.bind(this));
        
        // Simulate match completion and fund distribution
        this.app.post('/api/gladiator-pools/:poolId/complete', this.completeMatch.bind(this));
        
        // Clean up inactive/expired pools
        this.app.delete('/api/gladiator-pools/cleanup', this.cleanupInactivePools.bind(this));
        
        // Serve frontend for all other routes
        this.app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
        });
    }

    async getTournaments(req, res) {
        try {
            const { status } = req.query;
            const tournaments = await this.database.getTournaments({ status });
            res.json(tournaments);
        } catch (error) {
            console.error('Error fetching tournaments:', error);
            res.status(500).json({ error: 'Failed to fetch tournaments' });
        }
    }

    async getTournament(req, res) {
        try {
            const { id } = req.params;
            const tournament = await this.database.getTournament(id);
            
            if (!tournament) {
                return res.status(404).json({ error: 'Tournament not found' });
            }

            // Get participants
            const participants = await this.database.all(
                `SELECT u.user_id, u.username, tr.registered_at 
                 FROM tournament_registrations tr 
                 JOIN users u ON tr.user_id = u.user_id 
                 WHERE tr.tournament_id = ?`,
                [id]
            );

            // Get matches
            const matches = await this.database.getMatches({ tournament_id: id });

            res.json({
                ...tournament,
                participants,
                matches
            });
        } catch (error) {
            console.error('Error fetching tournament:', error);
            res.status(500).json({ error: 'Failed to fetch tournament' });
        }
    }

    async createTournament(req, res) {
        try {
            const tournamentData = req.body;
            const id = await this.database.createTournament(tournamentData);
            const tournament = await this.database.getTournament(id);
            res.status(201).json(tournament);
        } catch (error) {
            console.error('Error creating tournament:', error);
            res.status(500).json({ error: 'Failed to create tournament' });
        }
    }

    async getMatches(req, res) {
        try {
            const { status, tournament_id } = req.query;
            const matches = await this.database.getMatches({ status, tournament_id });
            res.json(matches);
        } catch (error) {
            console.error('Error fetching matches:', error);
            res.status(500).json({ error: 'Failed to fetch matches' });
        }
    }

    async getMatch(req, res) {
        try {
            const { id } = req.params;
            const match = await this.database.get(
                `SELECT m.*, 
                        u1.username as player1_name,
                        u2.username as player2_name,
                        t.name as tournament_name
                 FROM matches m
                 LEFT JOIN users u1 ON m.player1_id = u1.user_id
                 LEFT JOIN users u2 ON m.player2_id = u2.user_id
                 LEFT JOIN tournaments t ON m.tournament_id = t.id
                 WHERE m.id = ?`,
                [id]
            );

            if (!match) {
                return res.status(404).json({ error: 'Match not found' });
            }

            res.json(match);
        } catch (error) {
            console.error('Error fetching match:', error);
            res.status(500).json({ error: 'Failed to fetch match' });
        }
    }

    async getUser(req, res) {
        try {
            const { id } = req.params;
            const user = await this.database.getUser(id);
            
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Get user stats
            const stats = await this.getUserStats(id);
            
            // Get Steam profile if available
            let steamProfile = null;
            if (user.steam_id) {
                steamProfile = await this.steamService.getPlayerSummary(user.steam_id);
            }

            res.json({
                ...user,
                stats,
                steamProfile
            });
        } catch (error) {
            console.error('Error fetching user:', error);
            res.status(500).json({ error: 'Failed to fetch user' });
        }
    }

    async createUser(req, res) {
        try {
            const userData = req.body;
            await this.database.createUser(userData);
            const user = await this.database.getUser(userData.user_id);
            res.status(201).json(user);
        } catch (error) {
            console.error('Error creating user:', error);
            res.status(500).json({ error: 'Failed to create user' });
        }
    }

    async updateUser(req, res) {
        try {
            const { id } = req.params;
            const userData = req.body;
            
            await this.database.updateUser(id, userData);
            const user = await this.database.getUser(id);
            
            res.json(user);
        } catch (error) {
            console.error('Error updating user:', error);
            res.status(500).json({ error: 'Failed to update user' });
        }
    }

    async getStats(req, res) {
        try {
            const stats = await this.database.getBotStats();
            
            // Add additional stats
            const recentTournaments = await this.database.all(
                'SELECT * FROM tournaments ORDER BY created_at DESC LIMIT 5'
            );
            
            const recentMatches = await this.database.all(
                `SELECT m.*, u1.username as player1_name, u2.username as player2_name 
                 FROM matches m 
                 LEFT JOIN users u1 ON m.player1_id = u1.user_id 
                 LEFT JOIN users u2 ON m.player2_id = u2.user_id 
                 ORDER BY m.created_at DESC LIMIT 10`
            );

            res.json({
                ...stats,
                recentTournaments,
                recentMatches
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
            res.status(500).json({ error: 'Failed to fetch stats' });
        }
    }

    async getSteamProfile(req, res) {
        try {
            const { steamId } = req.params;
            const profile = await this.steamService.getPlayerSummary(steamId);
            
            if (!profile) {
                return res.status(404).json({ error: 'Steam profile not found' });
            }

            // Get additional Steam data
            const stats = await this.steamService.getPlayerStats(steamId);
            const ownedGames = await this.steamService.getOwnedGames(steamId);
            const level = await this.steamService.getPlayerLevel(steamId);

            res.json({
                profile,
                stats,
                ownedGames,
                level
            });
        } catch (error) {
            console.error('Error fetching Steam profile:', error);
            res.status(500).json({ error: 'Failed to fetch Steam profile' });
        }
    }

    async getUserStats(userId) {
        try {
            const tournaments = await this.database.get(
                'SELECT COUNT(*) as count FROM tournament_registrations WHERE user_id = ?',
                [userId]
            );

            const matches = await this.database.all(
                'SELECT * FROM matches WHERE player1_id = ? OR player2_id = ?',
                [userId, userId]
            );

            const wins = matches.filter(match => match.winner_id === userId).length;
            const totalMatches = matches.length;
            const winRate = totalMatches > 0 ? (wins / totalMatches * 100).toFixed(1) : 0;

            return {
                tournaments_played: tournaments.count,
                total_matches: totalMatches,
                matches_won: wins,
                win_rate: winRate,
                tokens_earned: 0 // Would calculate from actual transactions
            };
        } catch (error) {
            console.error('Error calculating user stats:', error);
            return {
                tournaments_played: 0,
                total_matches: 0,
                matches_won: 0,
                win_rate: 0,
                tokens_earned: 0
            };
        }
    }

    async start() {
        const port = process.env.API_PORT || 3000;
        const host = process.env.API_HOST || 'localhost';
        
        // Make ElizaOS agent available to routes
        this.app.locals.elizaAgent = this.elizaAgent;
        
        return new Promise((resolve) => {
            this.server = this.app.listen(port, host, () => {
                console.log(`✅ API Server running on http://${host}:${port}`);
                if (this.elizaAgent) {
                    console.log(`🤖 ElizaOS Agent available at /api/eliza/*`);
                }
                resolve();
            });
        });
    }

    // Real Steam API methods
    async getRealSteamProfile(req, res) {
        try {
            const { steamId } = req.params;
            console.log(`🔍 Getting Steam profile for: ${steamId}`);
            
            const profileData = await this.steamAPI.getPlayerSummary(steamId);
            res.json(profileData);
        } catch (error) {
            console.error('Steam profile error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getCS2Stats(req, res) {
        try {
            const { steamId } = req.params;
            console.log(`📊 Getting CS2 stats for: ${steamId}`);
            
            const statsData = await this.steamAPI.getCS2Stats(steamId);
            res.json(statsData);
        } catch (error) {
            console.error('CS2 stats error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async checkGameOwnership(req, res) {
        try {
            const { steamId, appId = '730' } = req.params;
            console.log(`🎮 Checking game ownership for: ${steamId}, App ID: ${appId}`);
            
            const ownershipData = await this.steamAPI.checkGameOwnership(steamId, appId);
            res.json(ownershipData);
        } catch (error) {
            console.error('Game ownership error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async handleSteamCallback(req, res) {
        try {
            console.log('🔐 Steam callback received:', req.query);
            
            const steamId = this.steamAPI.verifySteamLogin(req.query);
            
            if (steamId) {
                console.log(`✅ Steam login verified for: ${steamId}`);
                // Redirect back to frontend with Steam ID
                res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/create-account?steam_id=${steamId}&steam_connected=true`);
            } else {
                console.log('❌ Invalid Steam login');
                res.status(400).json({ success: false, message: 'Invalid Steam login' });
            }
        } catch (error) {
            console.error('Steam callback error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Tracker.gg API methods
    async getTrackerStats(req, res) {
        try {
            const { game, platform, username } = req.params;
            console.log(`📊 Getting ${game} stats for ${username} on ${platform}`);
            
            let statsData;
            switch (game) {
                case 'apex':
                    statsData = await this.trackerAPI.getApexStats(platform, username);
                    break;
                case 'fortnite':
                    statsData = await this.trackerAPI.getFortniteStats(platform, username);
                    break;
                case 'warzone':
                    statsData = await this.trackerAPI.getWarzoneStats(platform, username);
                    break;
                default:
                    return res.status(400).json({ success: false, message: 'Unsupported game' });
            }
            
            res.json(statsData);
        } catch (error) {
            console.error('Tracker stats error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getRecentMatches(req, res) {
        try {
            const { game, platform, username } = req.params;
            const { limit = 10 } = req.query;
            
            console.log(`🎮 Getting recent ${game} matches for ${username}`);
            
            const matchesData = await this.trackerAPI.getRecentMatches(game, platform, username, limit);
            res.json(matchesData);
        } catch (error) {
            console.error('Recent matches error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async verifyBetWithTracker(req, res) {
        try {
            const { bet, playerInfo } = req.body;
            
            if (!bet || !playerInfo) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Bet and player info required' 
                });
            }

            console.log(`🔍 Verifying bet ${bet.id} for ${playerInfo.username}`);
            
            const verification = await this.trackerAPI.verifyBetResult(bet, playerInfo);
            
            res.json({
                success: true,
                verification: verification
            });
        } catch (error) {
            console.error('Bet verification error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Treasury API methods
    async getTreasuryInfo(req, res) {
        try {
            const info = this.treasuryService.getTreasuryInfo();
            const balance = await this.treasuryService.getTreasuryBalance();
            
            res.json({
                success: true,
                treasury: {
                    ...info,
                    balance: balance
                }
            });
        } catch (error) {
            console.error('Treasury info error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getTreasuryBalance(req, res) {
        try {
            const balance = await this.treasuryService.getTreasuryBalance();
            res.json({
                success: true,
                balance: balance
            });
        } catch (error) {
            console.error('Treasury balance error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async placeBet(req, res) {
        try {
            const { playerWallet, betAmount } = req.body;
            
            if (!playerWallet || !betAmount) {
                return res.status(400).json({
                    success: false,
                    message: 'Player wallet and bet amount required'
                });
            }

            console.log(`💸 Processing bet placement: ${betAmount} SOL from ${playerWallet}`);
            
            const result = await this.treasuryService.processBetPlacement(playerWallet, betAmount);
            res.json(result);
        } catch (error) {
            console.error('Bet placement error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async processPayout(req, res) {
        try {
            const { winnerWallet, payoutAmount, betId } = req.body;
            
            if (!winnerWallet || !payoutAmount) {
                return res.status(400).json({
                    success: false,
                    message: 'Winner wallet and payout amount required'
                });
            }

            console.log(`🏆 Processing payout: ${payoutAmount} SOL to ${winnerWallet}`);
            
            const result = await this.treasuryService.processBetPayout(winnerWallet, payoutAmount, betId);
            res.json(result);
        } catch (error) {
            console.error('Payout error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async requestTreasuryAirdrop(req, res) {
        try {
            const { amount = 2 } = req.body;
            
            console.log(`🚰 Requesting treasury airdrop: ${amount} SOL`);
            
            const result = await this.treasuryService.requestAirdrop(amount);
            res.json(result);
        } catch (error) {
            console.error('Airdrop error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getWalletStats(req, res) {
        try {
            const { address } = req.params;
            
            console.log(`📊 Getting wallet stats for: ${address}`);
            
            // Get wallet balance from Solana
            const balance = await this.solanaService.getBalance(address);
            
            // Mock additional stats for now - in real app, query blockchain
            const stats = {
                success: true,
                balance: balance || 0,
                transactionCount: Math.floor(Math.random() * 50) + 1,
                lastActivity: new Date().toISOString(),
                nftCount: Math.floor(Math.random() * 10),
                network: 'devnet'
            };
            
            res.json(stats);
        } catch (error) {
            console.error('Wallet stats error:', error);
            res.status(500).json({ 
                success: false, 
                message: error.message,
                balance: 0,
                transactionCount: 0,
                lastActivity: new Date().toISOString(),
                nftCount: 0,
                network: 'devnet'
            });
        }
    }

    async createWallet(req, res) {
        try {
            const { walletType, userProfile } = req.body;
            
            console.log(`🤖 Creating ${walletType} wallet for user`);
            
            // Generate new wallet using Solana service
            const walletData = await this.solanaService.generateWallet();
            
            res.json({
                success: true,
                walletAddress: walletData.publicKey,
                privateKey: walletData.privateKey, // In production, store securely
                walletType: walletType,
                message: 'Wallet created successfully'
            });
        } catch (error) {
            console.error('Wallet creation error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async collectFee(req, res) {
        try {
            const { creatorWallet, feeAmount, feeType, tournamentName } = req.body;
            
            console.log(`💰 Collecting ${feeAmount} SOL fee for ${feeType}`);
            
            // Process fee collection via treasury
            const result = await this.treasuryService.collectFee(creatorWallet, feeAmount, feeType);
            
            res.json({
                success: true,
                signature: result.signature || 'demo_tx_' + Date.now(),
                message: `Fee collected successfully`,
                feeAmount: feeAmount,
                feeType: feeType
            });
        } catch (error) {
            console.error('Fee collection error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Honesty scoring and AI verification methods
    async getHonestyScore(req, res) {
        try {
            const { userId } = req.params;
            
            console.log(`📊 Getting honesty score for user: ${userId}`);
            
            // Get user's honesty score from database
            const user = await this.database.getUserById(userId);
            
            const honestyData = {
                success: true,
                userId: userId,
                honestyScore: user?.honestyScore || 50, // Default starting score
                verificationCount: user?.verificationCount || 0,
                lastVerified: user?.lastVerified || null,
                trustLevel: this.calculateTrustLevel(user?.honestyScore || 50),
                achievements: user?.honestyAchievements || []
            };
            
            res.json(honestyData);
        } catch (error) {
            console.error('Honesty score error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async verifyHonesty(req, res) {
        try {
            const { userId, claimType, claimData, evidence } = req.body;
            
            console.log(`🔍 AI verifying honesty claim for user: ${userId}`);
            console.log(`📋 Claim type: ${claimType}`);
            
            // AI verification logic
            const verification = await this.performAIVerification(claimType, claimData, evidence);
            
            // Update honesty score based on verification result
            if (verification.verified) {
                await this.updateUserHonestyScore(userId, verification.scoreChange, verification.reason);
            }
            
            res.json({
                success: true,
                verified: verification.verified,
                confidence: verification.confidence,
                reason: verification.reason,
                scoreChange: verification.scoreChange,
                newScore: verification.newScore
            });
        } catch (error) {
            console.error('Honesty verification error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async updateHonestyScore(req, res) {
        try {
            const { userId, scoreChange, reason } = req.body;
            
            console.log(`📈 Updating honesty score for user: ${userId} by ${scoreChange}`);
            
            const result = await this.updateUserHonestyScore(userId, scoreChange, reason);
            
            res.json({
                success: true,
                newScore: result.newScore,
                change: scoreChange,
                reason: reason
            });
        } catch (error) {
            console.error('Score update error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Helper methods for honesty system
    calculateTrustLevel(score) {
        if (score >= 90) return 'Highly Trusted';
        if (score >= 75) return 'Trusted';
        if (score >= 60) return 'Reliable';
        if (score >= 40) return 'Neutral';
        if (score >= 25) return 'Questionable';
        return 'Untrustworthy';
    }

    async performAIVerification(claimType, claimData, evidence) {
        // AI verification logic - this would integrate with actual AI services
        console.log(`🤖 AI analyzing ${claimType} claim...`);
        
        let verified = false;
        let confidence = 0;
        let reason = '';
        let scoreChange = 0;
        
        switch (claimType) {
            case 'tournament_result':
                // Verify tournament results against Tracker.gg API
                if (evidence.trackerData && evidence.screenshot) {
                    verified = await this.verifyTournamentResult(claimData, evidence);
                    confidence = verified ? 0.95 : 0.1;
                    reason = verified ? 'Tournament result verified via Tracker.gg API' : 'Could not verify tournament result';
                    scoreChange = verified ? +5 : -3;
                }
                break;
                
            case 'bet_outcome':
                // Verify betting outcomes
                if (evidence.gameData) {
                    verified = await this.verifyBetOutcome(claimData, evidence);
                    confidence = verified ? 0.9 : 0.2;
                    reason = verified ? 'Bet outcome verified via game API' : 'Bet outcome could not be verified';
                    scoreChange = verified ? +3 : -2;
                }
                break;
                
            case 'profile_info':
                // Verify profile information
                verified = await this.verifyProfileInfo(claimData, evidence);
                confidence = verified ? 0.8 : 0.3;
                reason = verified ? 'Profile information verified' : 'Profile information inconsistent';
                scoreChange = verified ? +2 : -1;
                break;
                
            default:
                reason = 'Unknown claim type';
                confidence = 0;
        }
        
        return {
            verified,
            confidence,
            reason,
            scoreChange,
            timestamp: new Date().toISOString()
        };
    }

    async verifyTournamentResult(claimData, evidence) {
        try {
            // Use Tracker.gg API to verify tournament results
            const { game, platform, username, claimedResult } = claimData;
            
            const recentMatches = await this.trackerAPI.getRecentMatches(game, platform, username);
            
            if (recentMatches.success && recentMatches.matches.length > 0) {
                // Check if claimed result matches recent match data
                const matchFound = recentMatches.matches.some(match => {
                    return this.matchesClaimedResult(match, claimedResult);
                });
                
                return matchFound;
            }
            
            return false;
        } catch (error) {
            console.error('Tournament result verification error:', error);
            return false;
        }
    }

    async verifyBetOutcome(claimData, evidence) {
        try {
            // Verify betting outcomes against game APIs
            const { betType, claimedOutcome, gameData } = claimData;
            
            // Simple verification logic - in real app, use more sophisticated checks
            if (gameData.kills >= 3 && claimedOutcome === '3+ kills') return true;
            if (gameData.placement <= 5 && claimedOutcome === 'top 5') return true;
            if (gameData.placement === 1 && claimedOutcome === 'win') return true;
            
            return false;
        } catch (error) {
            console.error('Bet outcome verification error:', error);
            return false;
        }
    }

    async verifyProfileInfo(claimData, evidence) {
        try {
            // Verify profile information consistency
            const { steamId, username, country } = claimData;
            
            if (evidence.steamProfile) {
                // Check if Steam profile matches claimed info
                return evidence.steamProfile.personaname === username;
            }
            
            return true; // Default to true for basic profile info
        } catch (error) {
            console.error('Profile verification error:', error);
            return false;
        }
    }

    matchesClaimedResult(match, claimedResult) {
        // Helper method to check if match data matches claimed result
        if (claimedResult.type === 'placement') {
            return match.placement <= claimedResult.value;
        }
        if (claimedResult.type === 'kills') {
            return match.kills >= claimedResult.value;
        }
        return false;
    }

    async updateUserHonestyScore(userId, scoreChange, reason) {
        try {
            // Get current user data
            let user = await this.database.getUserById(userId);
            
            if (!user) {
                // Create new user record
                user = {
                    id: userId,
                    honestyScore: 50,
                    verificationCount: 0,
                    honestyAchievements: []
                };
            }
            
            // Update score (clamp between 0-100)
            const newScore = Math.max(0, Math.min(100, (user.honestyScore || 50) + scoreChange));
            
            // Update user record
            const updatedUser = {
                ...user,
                honestyScore: newScore,
                verificationCount: (user.verificationCount || 0) + 1,
                lastVerified: new Date().toISOString(),
                lastScoreChange: scoreChange,
                lastScoreReason: reason
            };
            
            // Check for achievements
            this.checkHonestyAchievements(updatedUser);
            
            // Save to database
            await this.database.updateUser(userId, updatedUser);
            
            console.log(`✅ Updated honesty score for ${userId}: ${user.honestyScore || 50} → ${newScore} (${scoreChange > 0 ? '+' : ''}${scoreChange})`);
            
            return newScore;
        } catch (error) {
            console.error('Error updating honesty score:', error);
            return 50; // Default score
        }
    }

    // Enhanced wallet API methods with charity system
    async getWalletBalance(req, res) {
        try {
            const { walletAddress } = req.params;
            
            if (!walletAddress) {
                return res.status(400).json({
                    success: false,
                    error: 'Wallet address is required'
                });
            }

            const balanceResult = await this.treasuryService.getWalletBalance(walletAddress);
            
            res.json({
                success: balanceResult.success,
                balance: balanceResult.balance,
                lamports: balanceResult.lamports,
                wallet: walletAddress,
                network: 'devnet',
                error: balanceResult.error
            });
        } catch (error) {
            console.error('Balance check error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async validateBalance(req, res) {
        try {
            const { walletAddress, betAmount } = req.body;
            
            if (!walletAddress || !betAmount) {
                return res.status(400).json({
                    success: false,
                    error: 'Wallet address and bet amount are required'
                });
            }

            const validation = await this.treasuryService.validatePlayerBalance(walletAddress, betAmount);
            
            res.json({
                success: true,
                hasBalance: validation.hasBalance,
                currentBalance: validation.currentBalance,
                requiredAmount: validation.requiredAmount,
                shortfall: validation.shortfall,
                charityFee: this.treasuryService.charityFee,
                selectedCharity: this.treasuryService.selectedCharity.name
            });
        } catch (error) {
            console.error('Balance validation error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async getCharities(req, res) {
        try {
            const charities = this.treasuryService.getAvailableCharities();
            const stats = await this.treasuryService.getCharityStats();
            
            res.json({
                success: true,
                charities: charities,
                currentCharity: stats.currentCharity,
                feePerTransaction: stats.feePerTransaction,
                totalDonated: stats.totalDonated,
                transactionCount: stats.transactionCount
            });
        } catch (error) {
            console.error('Charities fetch error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async setCharity(req, res) {
        try {
            const { charityName } = req.body;
            
            if (!charityName) {
                return res.status(400).json({
                    success: false,
                    error: 'Charity name is required'
                });
            }

            const result = this.treasuryService.setSelectedCharity(charityName);
            
            res.json(result);
        } catch (error) {
            console.error('Set charity error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async placeBetWithCharity(req, res) {
        try {
            const { playerWallet, betAmount } = req.body;
            
            if (!playerWallet || !betAmount) {
                return res.status(400).json({
                    success: false,
                    error: 'Player wallet and bet amount are required'
                });
            }

            console.log(`💸 Processing bet with charity: ${betAmount} SOL from ${playerWallet}`);
            
            const result = await this.treasuryService.processBetPlacement(playerWallet, betAmount);
            
            res.json(result);
        } catch (error) {
            console.error('Bet placement error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async payoutWithCharity(req, res) {
        try {
            const { winnerWallet, payoutAmount, betId } = req.body;
            
            if (!winnerWallet || !payoutAmount) {
                return res.status(400).json({
                    success: false,
                    error: 'Winner wallet and payout amount are required'
                });
            }

            console.log(`🏆 Processing payout with charity tracking: ${payoutAmount} SOL to ${winnerWallet}`);
            
            const result = await this.treasuryService.processBetPayoutWithCharity(winnerWallet, payoutAmount, betId);
            
            res.json(result);
        } catch (error) {
            console.error('Payout error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    // Match verification for report results page
    async verifyMatchResult(req, res) {
        try {
            const { game, platform, username, objective, betId, steamId } = req.body;
            
            console.log(`🔍 Verifying match result for ${username} on ${platform} - ${game}`);
            
            // Use existing Tracker.gg verification
            const verification = await this.trackerAPI.verifyBetResult(
                { id: betId, outcome: objective, game: game },
                { username: username, platform: platform }
            );
            
            res.json({
                success: true,
                verification: verification
            });
        } catch (error) {
            console.error('Match verification error:', error);
            res.status(500).json({
                success: false,
                error: error.message,
                verification: {
                    verified: false,
                    reason: 'Verification service unavailable - you can still report manually'
                }
            });
        }
    }

    // Gladiator Pools API methods
    async getGladiatorPools(req, res) {
        try {
            console.log('📊 Getting Gladiator Pools');
            
            let pools = [];
            
            // Get real pools from database first
            if (this.database) {
                try {
                    const dbPools = await this.database.getActivePools();
                    if (dbPools && dbPools.length > 0) {
                        // Convert database format to API format
                        pools = dbPools.map(pool => ({
                            market_id: pool.market_id,
                            challenger: {
                                handle: pool.challenger_handle,
                                user_id: pool.challenger_user_id,
                                wallet: pool.challenger_wallet
                            },
                            game: pool.game,
                            objective: pool.objective,
                            confidence: pool.confidence,
                            pool: {
                                for_total: pool.for_total || 0,
                                against_total: pool.against_total || 0
                            },
                            stakes: [],
                            status: pool.status,
                            created_at: pool.created_at,
                            expires_at: pool.expires_at,
                            odds: {
                                probability: pool.confidence,
                                oddsFor: 1 / pool.confidence,
                                oddsAgainst: 1 / (1 - pool.confidence),
                                multiplierFor: (1 / pool.confidence) * 0.98,
                                multiplierAgainst: (1 / (1 - pool.confidence)) * 0.98,
                                forBetAdvantage: 1.1
                            }
                        }));
                    }
                } catch (dbError) {
                    console.error('Database pool query error:', dbError);
                }
            }
            
            // If no real pools, add some AI-generated ones for demo
            if (pools.length === 0) {
                pools = this.generateAIGladiatorPools();
            }
            
            res.json({
                success: true,
                pools: pools,
                count: pools.length
            });
        } catch (error) {
            console.error('Gladiator pools error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async createGladiatorPool(req, res) {
        try {
            const { challenger, game, objective, confidence, escrowAmount = 0.05, requireEscrow = false } = req.body;
            
            console.log('🏟️ Creating Gladiator Pool:', { challenger, game, objective, confidence, escrowAmount, requireEscrow });
            
            if (!challenger || !game || !objective || confidence === undefined) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: challenger, game, objective, confidence'
                });
            }

            // Check for existing active pool for this game and challenger
            if (this.database) {
                try {
                    const existingPools = await this.database.getActivePools();
                    const userActivePool = existingPools.find(pool => 
                        pool.challenger_user_id === challenger.user_id && 
                        pool.game === game && 
                        pool.status === 'open'
                    );
                    
                    if (userActivePool) {
                        return res.status(400).json({
                            success: false,
                            error: `You already have an active ${game} pool. Complete or wait for your current pool to expire before creating a new one.`
                        });
                    }
                } catch (dbError) {
                    console.error('❌ Database check failed:', dbError);
                }
            }

            // Validate wallet connection if escrow is required
            if (requireEscrow && (!challenger.wallet || challenger.wallet === 'demo_wallet')) {
                return res.status(400).json({
                    success: false,
                    error: 'Valid wallet connection required for escrow pools'
                });
            }

            // Validate escrow amount
            if (requireEscrow && (!escrowAmount || escrowAmount < 0.01)) {
                return res.status(400).json({
                    success: false,
                    error: 'Minimum escrow amount is 0.01 SOL'
                });
            }

            // Check challenger wallet balance if escrow is required
            if (requireEscrow && challenger.wallet) {
                try {
                    const balance = await this.solanaService.getBalance(challenger.wallet);
                    if (balance < escrowAmount) {
                        return res.status(400).json({
                            success: false,
                            error: `Insufficient funds. Required: ${escrowAmount} SOL, Available: ${balance} SOL`
                        });
                    }
                } catch (balanceError) {
                    console.error('❌ Balance check failed:', balanceError);
                    return res.status(400).json({
                        success: false,
                        error: 'Unable to verify wallet balance'
                    });
                }
            }

            // Generate unique market ID and escrow wallet
            const marketId = `pool_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
            
            // Create escrow wallet for this pool
            let escrowWallet = null;
            let escrowTransaction = null;
            
            try {
                // Create temporary escrow wallet
                const escrowResult = await this.treasuryService.createTemporaryWallet(marketId);
                escrowWallet = escrowResult.publicKey;
                
                console.log(`💰 Created escrow wallet for pool ${marketId}: ${escrowWallet}`);
                
                // Handle escrow fund transfer via ElizaOS agent
                if (challenger.wallet && escrowAmount > 0) {
                    console.log(`🔄 ElizaOS agent handling escrow: ${escrowAmount} SOL from ${challenger.wallet} to ${escrowWallet}`);
                    
                    try {
                        // Delegate escrow handling to ElizaOS agent
                        const elizaAgent = req.app.locals.elizaAgent;
                        if (elizaAgent && elizaAgent.isRunning) {
                            const escrowResult = await elizaAgent.handleEscrowOperation('create_escrow', {
                                poolId: marketId,
                                challengerWallet: challenger.wallet,
                                escrowWallet: escrowWallet,
                                amount: escrowAmount,
                                requireRealTransfer: requireEscrow
                            });
                            
                            if (escrowResult.success) {
                                escrowTransaction = escrowResult.transaction;
                                console.log(`✅ ElizaOS agent completed escrow: ${escrowTransaction.signature}`);
                            } else {
                                throw new Error(escrowResult.error || 'ElizaOS escrow operation failed');
                            }
                        } else {
                            // Fallback to simulated escrow if ElizaOS agent not available
                            escrowTransaction = {
                                from: challenger.wallet,
                                to: escrowWallet,
                                amount: escrowAmount,
                                signature: `fallback_escrow_${Date.now()}`,
                                status: 'simulated',
                                timestamp: new Date().toISOString()
                            };
                            console.log(`⚠️ ElizaOS agent unavailable, using fallback escrow simulation`);
                        }
                    } catch (escrowError) {
                        console.error('❌ ElizaOS escrow operation failed:', escrowError);
                        return res.status(400).json({
                            success: false,
                            error: `Escrow operation failed: ${escrowError.message}`
                        });
                    }
                }
                
            } catch (escrowError) {
                console.error('❌ Escrow setup failed:', escrowError);
            }


        // Create pool expires in 30 minutes
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

        // Create pool object with proper structure for database
        const newPool = {
            market_id: marketId,
            challenger: {
                handle: challenger.handle,
                user_id: challenger.user_id,
                wallet: challenger.wallet
            },
            escrow_wallet: escrowWallet,
            escrow_amount: escrowAmount,
            escrow_transaction: escrowTransaction?.signature,
            game: game,
            objective: objective,
            confidence: confidence,
            for_total: 0,
            against_total: 0,
            status: 'open',
            created_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString()
        };

        // Save to database
        if (this.database) {
            console.log('🔄 Saving pool to database:', JSON.stringify(newPool, null, 2));
            await this.database.createPool(newPool);
        }

        // Calculate odds
        const odds = {
            probability: confidence,
            oddsFor: 1 / confidence,
            oddsAgainst: 1 / (1 - confidence),
            multiplierFor: (1 / confidence) * 0.98,
            multiplierAgainst: (1 / (1 - confidence)) * 0.98,
            forBetAdvantage: 1.1 // FOR bets contribute 10% more to pool growth
        };

        const responsePool = {
            market_id: marketId,
            challenger: challenger,
            game: game,
            objective: objective,
            confidence: confidence,
            pool: {
                for_total: 0,
                against_total: 0
            },
            escrow: {
                wallet: escrowWallet,
                amount: escrowAmount,
                transaction: escrowTransaction
            },
            stakes: [],
            status: 'open',
            created_at: newPool.created_at,
            expires_at: newPool.expires_at,
            odds: odds
        };

        res.json({
            success: true,
            pool: responsePool,
            message: `Gladiator Pool created successfully${escrowWallet ? ' with escrow wallet' : ''}`,
            escrowInfo: escrowTransaction ? {
                message: `Escrow of ${escrowAmount} SOL ${escrowTransaction.status}. Transaction: ${escrowTransaction.signature}`,
                transaction: escrowTransaction
            } : null
        });
            
        } catch (error) {
            console.error('Create gladiator pool error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async joinGladiatorPool(req, res) {
        try {
            const { id } = req.params;
            const { side, amount, walletAddress } = req.body;
            
            console.log(`🎯 Joining Gladiator Pool ${id}: ${amount} SOL ${side}`);
            
            // Validate balance first
            const validation = await this.treasuryService.validatePlayerBalance(walletAddress, amount);
            
            if (!validation.hasBalance) {
                return res.status(400).json({
                    success: false,
                    error: `Insufficient balance. Need ${validation.requiredAmount?.toFixed(4)} SOL, have ${validation.currentBalance?.toFixed(4)} SOL`
                });
            }

            // Process bet transaction
            const betResult = await this.treasuryService.processBetPlacement(walletAddress, amount);
            
            if (!betResult.success) {
                return res.status(400).json({
                    success: false,
                    error: betResult.error || 'Failed to process bet transaction'
                });
            }

            res.json({
                success: true,
                transaction: betResult.signature || 'demo_tx',
                charityDonation: betResult.charityDonation,
                message: `Successfully joined pool with ${amount} SOL ${side} bet`
            });
        } catch (error) {
            console.error('Join pool error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    generateAIGladiatorPools() {
        const games = ['Apex Legends', 'Fortnite', 'Warzone', 'CS2'];
        const objectives = {
            'Apex Legends': [
                'Get Top 5 with 3+ kills in Ranked',
                'Win a match with 2000+ damage',
                'Get 5+ kills in a single match'
            ],
            'Fortnite': [
                'Win a Solo Victory Royale',
                'Get Top 10 with 5+ eliminations',
                'Win without taking storm damage'
            ],
            'Warzone': [
                'Win a Solos match',
                'Get 10+ kills in Battle Royale',
                'Survive to final circle'
            ],
            'CS2': [
                'Win 16-10 or better',
                'Get 25+ kills in competitive',
                'Win without losing pistol round'
            ]
        };

        const challengers = [
            'CyberNinja_AI', 'ProGamer_Zeus', 'SkillMaster_X', 'ElitePlayer_7',
            'GameChamp_99', 'VictorySeeker', 'RankedClimber', 'CompetitiveBeast'
        ];

        const pools = [];
        
        for (let i = 0; i < 3; i++) {
            const game = games[Math.floor(Math.random() * games.length)];
            const objective = objectives[game][Math.floor(Math.random() * objectives[game].length)];
            const challenger = challengers[Math.floor(Math.random() * challengers.length)];
            const confidence = 0.6 + Math.random() * 0.3; // 60-90% confidence
            
            const forTotal = Math.random() * 0.5 + 0.1; // 0.1-0.6 SOL
            const againstTotal = Math.random() * 0.3 + 0.05; // 0.05-0.35 SOL
            
            pools.push({
                market_id: `ai_pool_${Date.now()}_${i}`,
                challenger: {
                    handle: challenger,
                    user_id: `ai_challenger_${i}`,
                    wallet: `ai_wallet_${i}`
                },
                game: game,
                objective: {
                    type: 'custom',
                    params: {
                        description: objective
                    }
                },
                confidence: {
                    self_confidence: confidence,
                    reasoning: 'AI-generated challenge with dynamic confidence'
                },
                pool: {
                    for_total: forTotal,
                    against_total: againstTotal
                },
                stakes: [],
                status: 'open',
                created_at: new Date(Date.now() - Math.random() * 1800000).toISOString(), // Up to 30 min ago
                expires_at: new Date(Date.now() + 1800000).toISOString(), // 30 minutes from now
                odds: {
                    probability: confidence,
                    oddsFor: 1 / confidence,
                    oddsAgainst: 1 / (1 - confidence),
                    multiplierFor: (1 / confidence) * 0.98,
                    multiplierAgainst: (1 / (1 - confidence)) * 0.98
                }
            });
        }
        
        return pools;
    }

    /**
     * Fund a wallet from treasury
     */
    async fundWallet(req, res) {
        try {
            const { targetWallet, amount } = req.body;
            
            console.log(`💰 Funding ${amount} SOL to wallet: ${targetWallet}`);
            
            if (!targetWallet || !amount) {
                return res.status(400).json({
                    success: false,
                    error: 'Target wallet and amount are required'
                });
            }

            // Check treasury balance
            const treasuryBalance = await this.treasuryService.getBalance();
            
            if (treasuryBalance < amount) {
                return res.status(400).json({
                    success: false,
                    error: `Insufficient treasury balance. Have ${treasuryBalance.toFixed(4)} SOL, need ${amount} SOL`
                });
            }

            // Process funding transaction
            const fundingResult = await this.treasuryService.fundWallet(targetWallet, amount);
            
            if (!fundingResult.success) {
                return res.status(400).json({
                    success: false,
                    error: fundingResult.error || 'Failed to fund wallet'
                });
            }

            res.json({
                success: true,
                signature: fundingResult.signature || 'demo_funding_tx',
                message: `Successfully funded ${amount} SOL to wallet`,
                newBalance: treasuryBalance - amount
            });
            
        } catch (error) {
            console.error('Fund wallet error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    checkHonestyAchievements(user) {
        const achievements = user.honestyAchievements || [];
        
        // Achievement: First verification
        if (user.verificationCount === 1 && !achievements.includes('first_verification')) {
            achievements.push('first_verification');
        }
        
        // Achievement: Trusted status
        if (user.honestyScore >= 75 && !achievements.includes('trusted_member')) {
            achievements.push('trusted_member');
        }
        
        // Achievement: Highly trusted
        if (user.honestyScore >= 90 && !achievements.includes('highly_trusted')) {
            achievements.push('highly_trusted');
        }
        
        // Achievement: 10 verifications
        if (user.verificationCount >= 10 && !achievements.includes('veteran_verified')) {
            achievements.push('veteran_verified');
        }
        
        user.honestyAchievements = achievements;
    }

    async stop() {
        return new Promise((resolve) => {
            if (this.server) {
                this.server.close(() => {
                    console.log('✅ API Server stopped');
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }

    /**
     * Request testnet airdrop for user wallet
     */
    async requestAirdrop(req, res) {
        try {
            const { address, amount = 1.0 } = req.body;
            
            console.log(`💧 Airdrop request: ${amount} SOL to ${address}`);
            
            if (!address) {
                return res.status(400).json({
                    success: false,
                    error: 'Wallet address is required'
                });
            }

            // Limit airdrop amount for safety
            const maxAmount = 2.0;
            const airdropAmount = Math.min(amount, maxAmount);

            try {
                // Use treasury service to send funds
                const result = await this.treasuryService.fundWallet(address, airdropAmount);
                
                if (result.success) {
                    res.json({
                        success: true,
                        amount: airdropAmount,
                        signature: result.signature,
                        message: `Successfully sent ${airdropAmount} SOL to ${address}`
                    });
                } else {
                    res.status(500).json({
                        success: false,
                        error: result.error || 'Airdrop failed'
                    });
                }
            } catch (error) {
                console.error('Airdrop error:', error);
                res.status(500).json({
                    success: false,
                    error: 'Failed to process airdrop: ' + error.message
                });
            }
            
        } catch (error) {
            console.error('Airdrop request error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Get wallet balance for address
     */
    async getWalletBalance(req, res) {
        try {
            const { address } = req.params;
            
            if (!address) {
                return res.status(400).json({
                    success: false,
                    error: 'Wallet address is required'
                });
            }

            console.log(`💰 Checking balance for: ${address}`);

            try {
                // Use Solana service to get balance
                const balance = await this.solanaService.getBalance(address);
                
                res.json({
                    success: true,
                    address: address,
                    balance: balance,
                    balanceInSOL: balance,
                    network: 'devnet'
                });
                
            } catch (error) {
                console.error('Balance check error:', error);
                res.status(500).json({
                    success: false,
                    error: 'Failed to fetch balance: ' + error.message
                });
            }
            
        } catch (error) {
            console.error('Balance request error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async completeMatch(req, res) {
        try {
            const { poolId } = req.params;
            const { result, challengerWallet, apexUsername, verifyWithAPI = false } = req.body;
            
            console.log(`🏆 Completing match for pool ${poolId}: ${result}`);
            
            // Get pool data
            const pool = await this.database.getPool(poolId);
            if (!pool) {
                return res.status(404).json({
                    success: false,
                    error: 'Pool not found'
                });
            }

            if (pool.status !== 'open') {
                return res.status(400).json({
                    success: false,
                    error: 'Pool is not open'
                });
            }

            let challengerSuccess = result === 'success';
            let verificationResult = null;

            // 🔍 APEX API VERIFICATION (if requested)
            if (verifyWithAPI && apexUsername && pool.game === 'Apex Legends') {
                console.log(`🔍 Verifying Apex results for ${apexUsername}...`);
                
                try {
                    // Use Tracker.gg API to verify recent match results
                    const trackerResponse = await fetch(`https://public-api.tracker.gg/v2/apex/standard/profile/origin/${apexUsername}`, {
                        headers: {
                            'TRN-Api-Key': process.env.TRACKER_GG_API_KEY
                        }
                    });
                    
                    if (trackerResponse.ok) {
                        const trackerData = await trackerResponse.json();
                        const recentMatches = trackerData.data?.segments?.filter(s => s.type === 'match')?.slice(0, 5) || [];
                        
                        // Check if any recent match meets the objective
                        const objectiveText = pool.objective.toLowerCase();
                        let apiVerifiedSuccess = false;
                        
                        for (const match of recentMatches) {
                            const placement = match.stats?.placement?.value || 999;
                            const kills = match.stats?.kills?.value || 0;
                            
                            // Parse objective (e.g., "Get Top 5 with 3+ kills")
                            if (objectiveText.includes('top 5') && placement <= 5 && 
                                objectiveText.includes('3+') && kills >= 3) {
                                apiVerifiedSuccess = true;
                                break;
                            }
                        }
                        
                        verificationResult = {
                            verified: true,
                            apiResult: apiVerifiedSuccess,
                            matchesFound: recentMatches.length,
                            message: apiVerifiedSuccess ? 'Objective verified via Apex API!' : 'Objective not met in recent matches'
                        };
                        
                        // Override result with API verification
                        challengerSuccess = apiVerifiedSuccess;
                        console.log(`✅ API Verification: ${apiVerifiedSuccess ? 'SUCCESS' : 'FAILED'}`);
                        
                    } else {
                        verificationResult = {
                            verified: false,
                            error: 'Could not fetch Apex data',
                            message: 'Using manual result due to API error'
                        };
                    }
                } catch (apiError) {
                    console.error('❌ Apex API verification failed:', apiError);
                    verificationResult = {
                        verified: false,
                        error: apiError.message,
                        message: 'Using manual result due to API error'
                    };
                }
            }

            const escrowAmount = pool.escrow_amount || 0;
            const totalBettingPool = (pool.for_total || 0) + (pool.against_total || 0);
            
            // 💰 FUND DISTRIBUTION TO YOUR ACCOUNT
            let distributions = [];
            let totalDistributed = 0;

            // 1. Handle challenger escrow + winnings
            if (escrowAmount > 0) {
                if (challengerSuccess) {
                    // Calculate total payout: escrow + share of betting pool
                    const bettingWinnings = totalBettingPool * 0.6; // 60% of betting pool to challenger
                    const challengerPayout = escrowAmount + bettingWinnings;
                    
                    distributions.push({
                        recipient: challengerWallet || pool.challenger_wallet,
                        amount: challengerPayout,
                        type: 'challenger_win',
                        transaction: `payout_${poolId}_${Date.now()}`,
                        breakdown: {
                            escrowReturn: escrowAmount,
                            bettingWinnings: bettingWinnings,
                            total: challengerPayout
                        }
                    });
                    totalDistributed += challengerPayout;
                    console.log(`💰 Challenger wins: ${challengerPayout} SOL (${escrowAmount} escrow + ${bettingWinnings} winnings)`);
                } else {
                    // Challenger loses escrow, goes to betting winners
                    console.log(`💸 Challenger loses ${escrowAmount} SOL escrow`);
                }
            }

            // 2. Handle betting pool distribution to spectators
            if (totalBettingPool > 0) {
                const winningBets = challengerSuccess ? (pool.for_total || 0) : (pool.against_total || 0);
                
                if (winningBets > 0 && !challengerSuccess) {
                    // Distribute to betting winners (when challenger fails)
                    const platformFee = totalBettingPool * 0.05; // 5% platform fee
                    const distributionPool = totalBettingPool - platformFee + escrowAmount;
                    
                    distributions.push({
                        recipient: 'betting_winners',
                        amount: distributionPool,
                        type: 'betting_winnings',
                        transaction: `betting_payout_${poolId}_${Date.now()}`
                    });
                    totalDistributed += distributionPool;
                    console.log(`🎰 Betting winners receive: ${distributionPool} SOL`);
                }
            }

            // Update pool status
            await this.database.updatePool(poolId, {
                status: 'completed',
                resolved_at: new Date().toISOString()
            });

            console.log(`✅ Match completed for pool ${poolId}. Total distributed: ${totalDistributed} SOL`);

            // Create dramatic payout message
            let payoutMessage = '';
            if (challengerSuccess) {
                payoutMessage = `🏆 VICTORY! You proved the AI bots wrong!\n\n`;
                payoutMessage += `💰 Total Payout: ${totalDistributed.toFixed(4)} SOL\n`;
                payoutMessage += `📊 Breakdown:\n`;
                distributions.forEach(dist => {
                    if (dist.type === 'challenger_win') {
                        payoutMessage += `  • Escrow Return: ${dist.breakdown?.escrowReturn || 0} SOL\n`;
                        payoutMessage += `  • Betting Winnings: ${dist.breakdown?.bettingWinnings.toFixed(4) || 0} SOL\n`;
                    }
                });
                payoutMessage += `\n🤖 The skeptical AI bots have been silenced!`;
                payoutMessage += `\n${verificationResult?.verified ? '✅ API Verified Result' : '📝 Manual Result'}`;
            } else {
                payoutMessage = `💸 Challenge Failed - AI bots were right this time!\n\n`;
                payoutMessage += `The betting pool winners receive ${totalDistributed.toFixed(4)} SOL\n`;
                payoutMessage += `Your escrow has been distributed to the winners.\n`;
                payoutMessage += `\n🤖 AI bots: "We told you so!"`;
            }

            res.json({
                success: true,
                result: challengerSuccess ? 'success' : 'failed',
                apiVerification: verificationResult,
                distributions: distributions,
                totalDistributed: totalDistributed,
                message: payoutMessage,
                dramaticResult: {
                    victory: challengerSuccess,
                    aiBotsWrong: challengerSuccess,
                    payoutAmount: totalDistributed,
                    escrowReturned: challengerSuccess ? escrowAmount : 0,
                    bettingWinnings: challengerSuccess ? (totalDistributed - escrowAmount) : 0
                }
            });

        } catch (error) {
            console.error('Complete match error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async cleanupInactivePools(req, res) {
        try {
            console.log('🧹 Cleaning up inactive/expired pools...');
            
            if (!this.database) {
                return res.status(500).json({
                    success: false,
                    error: 'Database not available'
                });
            }

            // Get all pools
            const allPools = await this.database.all('SELECT * FROM gladiator_pools');
            const now = new Date();
            let cleanedCount = 0;

            for (const pool of allPools) {
                const expiresAt = new Date(pool.expires_at);
                const isExpired = now > expiresAt;
                const isCompleted = pool.status === 'completed';
                const isOld = (now - new Date(pool.created_at)) > (24 * 60 * 60 * 1000); // 24 hours old

                // Clean up if expired, completed, or very old
                if (isExpired || isCompleted || isOld) {
                    await this.database.run('DELETE FROM gladiator_pools WHERE market_id = ?', [pool.market_id]);
                    console.log(`🗑️ Cleaned up pool: ${pool.market_id} (${pool.challenger_handle})`);
                    cleanedCount++;
                }
            }

            console.log(`✅ Cleanup complete: ${cleanedCount} pools removed`);

            res.json({
                success: true,
                cleanedCount: cleanedCount,
                message: `Cleaned up ${cleanedCount} inactive pools`
            });

        } catch (error) {
            console.error('Cleanup pools error:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async stop() {
        return new Promise((resolve) => {
            if (this.server) {
                this.server.close(() => {
                    console.log('✅ API Server stopped');
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }
}
