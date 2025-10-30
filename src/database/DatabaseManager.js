import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import crypto from 'crypto';

export class DatabaseManager {
    constructor() {
        this.db = null;
        this.encryptionKey = process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
    }

    async initialize() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database('./data/tournaments.db', (err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log('✅ Connected to SQLite database');
                    this.createTables().then(resolve).catch(reject);
                }
            });
        });
    }

    async createTables() {
        const tables = [
            // Users table
            `CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY,
                username TEXT,
                wallet_address TEXT,
                steam_id TEXT,
                wallet_linked_at DATETIME,
                steam_verified_at DATETIME,
                honesty_data TEXT DEFAULT '{"honestyScore":50,"verificationCount":0,"lastVerified":null,"honestyAchievements":[]}',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Tournaments table
            `CREATE TABLE IF NOT EXISTS tournaments (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT,
                max_players INTEGER,
                entry_fee REAL DEFAULT 0,
                prize_pool REAL DEFAULT 0,
                format TEXT DEFAULT 'single_elimination',
                status TEXT DEFAULT 'open',
                start_time DATETIME,
                created_by TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,
            
            // Tournament registrations
            `CREATE TABLE IF NOT EXISTS tournament_registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tournament_id TEXT,
                user_id TEXT,
                registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (tournament_id) REFERENCES tournaments (id),
                FOREIGN KEY (user_id) REFERENCES users (user_id)
            )`,
            
            // Matches table
            `CREATE TABLE IF NOT EXISTS matches (
                id TEXT PRIMARY KEY,
                tournament_id TEXT,
                player1_id TEXT,
                player2_id TEXT,
                round INTEGER,
                status TEXT DEFAULT 'pending',
                player1_score INTEGER,
                player2_score INTEGER,
                winner_id TEXT,
                wager_amount REAL DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                completed_at DATETIME,
                FOREIGN KEY (tournament_id) REFERENCES tournaments (id)
            )`,
            
            // Challenges table (for 1v1s)
            `CREATE TABLE IF NOT EXISTS challenges (
                id TEXT PRIMARY KEY,
                challenger_id TEXT,
                challenged_id TEXT,
                wager_amount REAL DEFAULT 0,
                status TEXT DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                accepted_at DATETIME,
                FOREIGN KEY (challenger_id) REFERENCES users (user_id),
                FOREIGN KEY (challenged_id) REFERENCES users (user_id)
            )`,
            
            // Gladiator pools table
            `CREATE TABLE IF NOT EXISTS gladiator_pools (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                market_id TEXT UNIQUE NOT NULL,
                challenger_handle TEXT NOT NULL,
                challenger_user_id TEXT NOT NULL,
                challenger_wallet TEXT NOT NULL,
                escrow_wallet TEXT,
                escrow_amount REAL DEFAULT 0,
                escrow_transaction TEXT,
                game TEXT NOT NULL,
                objective TEXT NOT NULL,
                confidence REAL NOT NULL,
                for_total REAL DEFAULT 0,
                against_total REAL DEFAULT 0,
                status TEXT DEFAULT 'open',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                expires_at DATETIME NOT NULL,
                resolved_at DATETIME
            )`,
            
            // Bets table
            `CREATE TABLE IF NOT EXISTS bets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pool_id TEXT,
                wallet_address TEXT,
                side TEXT,
                amount REAL,
                is_ai BOOLEAN DEFAULT 0,
                ai_wallet_name TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (pool_id) REFERENCES gladiator_pools (market_id)
            )`
        ];

        for (const table of tables) {
            await this.run(table);
        }

        // Insert demo data
        await this.insertDemoData();
    }

    async insertDemoData() {
        // Check if demo data already exists
        const existingTournament = await this.get("SELECT * FROM tournaments LIMIT 1");
        if (existingTournament) return;

        console.log('📊 Inserting demo data...');

        // Demo users
        const demoUsers = [
            {
                user_id: 'demo_user_1',
                username: 'ProGamer2024',
                wallet_address: this.encryptData('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'),
                steam_id: '76561198000000001'
            },
            {
                user_id: 'demo_user_2', 
                username: 'CS_Master',
                wallet_address: this.encryptData('8VtCXwAmkg7ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWN'),
                steam_id: '76561198000000002'
            },
            {
                user_id: 'demo_user_3',
                username: 'HeadshotKing',
                wallet_address: this.encryptData('7UtBXwAmkg6ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWO'),
                steam_id: '76561198000000003'
            }
        ];

        for (const user of demoUsers) {
            await this.run(
                `INSERT OR IGNORE INTO users (user_id, username, wallet_address, steam_id, wallet_linked_at, steam_verified_at) 
                 VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
                [user.user_id, user.username, user.wallet_address, user.steam_id]
            );
        }

        // Demo tournaments
        const demoTournaments = [
            {
                id: 'tournament_1',
                name: 'CS2 Weekly Championship',
                description: 'Weekly competitive tournament for CS2 players',
                max_players: 16,
                entry_fee: 10,
                prize_pool: 150,
                format: 'single_elimination',
                status: 'open',
                created_by: 'demo_user_1'
            },
            {
                id: 'tournament_2',
                name: 'Aim Masters Cup',
                description: '1v1 aim duel tournament',
                max_players: 8,
                entry_fee: 5,
                prize_pool: 35,
                format: '1v1_ladder',
                status: 'active',
                created_by: 'demo_user_2'
            }
        ];

        for (const tournament of demoTournaments) {
            await this.run(
                `INSERT OR IGNORE INTO tournaments (id, name, description, max_players, entry_fee, prize_pool, format, status, created_by) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [tournament.id, tournament.name, tournament.description, tournament.max_players, 
                 tournament.entry_fee, tournament.prize_pool, tournament.format, tournament.status, tournament.created_by]
            );
        }

        // Demo registrations
        await this.run(
            `INSERT OR IGNORE INTO tournament_registrations (tournament_id, user_id) VALUES (?, ?)`,
            ['tournament_1', 'demo_user_1']
        );
        await this.run(
            `INSERT OR IGNORE INTO tournament_registrations (tournament_id, user_id) VALUES (?, ?)`,
            ['tournament_1', 'demo_user_2']
        );

        // Demo matches
        await this.run(
            `INSERT OR IGNORE INTO matches (id, tournament_id, player1_id, player2_id, round, status, wager_amount) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            ['match_1', 'tournament_2', 'demo_user_1', 'demo_user_2', 1, 'active', 10]
        );

        console.log('✅ Demo data inserted');
    }

    // Utility methods
    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, changes: this.changes });
            });
        });
    }

    get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    // Mock encryption utilities for demo
    encryptData(text) {
        // Simple base64 encoding for demo (not secure for production)
        return Buffer.from(text).toString('base64');
    }

    decryptData(encryptedText) {
        try {
            return Buffer.from(encryptedText, 'base64').toString('utf8');
        } catch (error) {
            console.error('Decryption error:', error);
            return null;
        }
    }

    // API Methods for frontend
    async getTournaments(filters = {}) {
        let sql = `
            SELECT t.*, 
                   COUNT(tr.user_id) as player_count,
                   u.username as creator_name
            FROM tournaments t
            LEFT JOIN tournament_registrations tr ON t.id = tr.tournament_id
            LEFT JOIN users u ON t.created_by = u.user_id
        `;
        
        const params = [];
        if (filters.status) {
            sql += ' WHERE t.status = ?';
            params.push(filters.status);
        }
        
        sql += ' GROUP BY t.id ORDER BY t.created_at DESC';
        
        return await this.all(sql, params);
    }

    async getTournament(id) {
        return await this.get(
            `SELECT t.*, u.username as creator_name 
             FROM tournaments t 
             LEFT JOIN users u ON t.created_by = u.user_id 
             WHERE t.id = ?`, 
            [id]
        );
    }

    async createTournament(data) {
        const id = 'tournament_' + Date.now();
        await this.run(
            `INSERT INTO tournaments (id, name, description, max_players, entry_fee, prize_pool, format, created_by) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, data.name, data.description, data.max_players, data.entry_fee, data.prize_pool, data.format, data.created_by]
        );
        return id;
    }

    async getUser(userId) {
        const user = await this.get('SELECT * FROM users WHERE user_id = ?', [userId]);
        if (user && user.wallet_address) {
            user.wallet_address = this.decryptData(user.wallet_address);
        }
        return user;
    }

    async updateUser(userId, data) {
        const fields = [];
        const params = [];
        
        Object.keys(data).forEach(key => {
            fields.push(`${key} = ?`);
            params.push(key === 'wallet_address' ? this.encryptData(data[key]) : data[key]);
        });
        
        params.push(userId);
        
        return await this.run(
            `UPDATE users SET ${fields.join(', ')} WHERE user_id = ?`,
            params
        );
    }

    async createUser(userData) {
        return await this.run(
            `INSERT OR REPLACE INTO users (user_id, username, wallet_address, steam_id) VALUES (?, ?, ?, ?)`,
            [userData.user_id, userData.username, userData.wallet_address ? this.encryptData(userData.wallet_address) : null, userData.steam_id]
        );
    }

    async getMatches(filters = {}) {
        let sql = `
            SELECT m.*, 
                   u1.username as player1_name,
                   u2.username as player2_name,
                   t.name as tournament_name
            FROM matches m
            LEFT JOIN users u1 ON m.player1_id = u1.user_id
            LEFT JOIN users u2 ON m.player2_id = u2.user_id
            LEFT JOIN tournaments t ON m.tournament_id = t.id
        `;
        
        const params = [];
        const conditions = [];
        
        if (filters.status) {
            conditions.push('m.status = ?');
            params.push(filters.status);
        }
        
        if (filters.tournament_id) {
            conditions.push('m.tournament_id = ?');
            params.push(filters.tournament_id);
        }
        
        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }
        
        sql += ' ORDER BY m.created_at DESC';
        
        return await this.all(sql, params);
    }

    async createMatch(matchData) {
        const id = 'match_' + Date.now();
        await this.run(
            `INSERT INTO matches (id, tournament_id, player1_id, player2_id, round, wager_amount) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, matchData.tournament_id, matchData.player1_id, matchData.player2_id, matchData.round, matchData.wager_amount || 0]
        );
        return id;
    }

    async getBotStats() {
        const stats = {};
        
        stats.total_users = (await this.get('SELECT COUNT(*) as count FROM users')).count;
        stats.total_tournaments = (await this.get('SELECT COUNT(*) as count FROM tournaments')).count;
        stats.total_matches = (await this.get('SELECT COUNT(*) as count FROM matches')).count;
        stats.active_tournaments = (await this.get("SELECT COUNT(*) as count FROM tournaments WHERE status = 'open' OR status = 'active'")).count;
        stats.completed_matches = (await this.get("SELECT COUNT(*) as count FROM matches WHERE status = 'completed'")).count;
        
        return stats;
    }

    async close() {
        return new Promise((resolve) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) console.error('Error closing database:', err);
                    else console.log('✅ Database connection closed');
                    resolve();
                });
            } else {
                resolve();
            }
        });
    }

    // User management methods for honesty scoring
    async getUserById(userId) {
        return new Promise((resolve, reject) => {
            const query = `SELECT * FROM users WHERE user_id = ?`;
            this.db.get(query, [userId], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    // Parse JSON fields if they exist
                    if (row && row.honesty_data) {
                        try {
                            const honestyData = JSON.parse(row.honesty_data);
                            row.honestyScore = honestyData.honestyScore;
                            row.verificationCount = honestyData.verificationCount;
                            row.lastVerified = honestyData.lastVerified;
                            row.honestyAchievements = honestyData.honestyAchievements;
                        } catch (e) {
                            console.error('Error parsing honesty data:', e);
                        }
                    }
                    resolve(row);
                }
            });
        });
    }

    async updateUser(userId, userData) {
        return new Promise((resolve, reject) => {
            // Prepare honesty data as JSON
            const honestyData = {
                honestyScore: userData.honestyScore,
                verificationCount: userData.verificationCount,
                lastVerified: userData.lastVerified,
                honestyAchievements: userData.honestyAchievements,
                lastScoreChange: userData.lastScoreChange,
                lastScoreReason: userData.lastScoreReason
            };

            const query = `
                INSERT OR REPLACE INTO users (
                    user_id, username, wallet_address, steam_id, 
                    honesty_data, created_at
                ) VALUES (?, ?, ?, ?, ?, COALESCE(
                    (SELECT created_at FROM users WHERE user_id = ?), 
                    CURRENT_TIMESTAMP
                ))
            `;

            this.db.run(query, [
                userId,
                userData.username || null,
                userData.walletAddress || null,
                userData.steamId || null,
                JSON.stringify(honestyData),
                userId
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ changes: this.changes, lastID: this.lastID });
                }
            });
        });
    }

    async createUser(userData) {
        return new Promise((resolve, reject) => {
            const userId = userData.id || crypto.randomUUID();
            const honestyData = {
                honestyScore: 50,
                verificationCount: 0,
                lastVerified: null,
                honestyAchievements: []
            };

            const query = `
                INSERT INTO users (
                    user_id, username, wallet_address, steam_id, 
                    honesty_data, created_at
                ) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            `;

            this.db.run(query, [
                userId,
                userData.username || null,
                userData.walletAddress || null,
                userData.steamId || null,
                JSON.stringify(honestyData)
            ], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ userId, changes: this.changes, lastID: this.lastID });
                }
            });
        });
    }

    // Gladiator Pool Methods
    async getActivePools() {
        return await this.all(
            `SELECT * FROM gladiator_pools WHERE status = 'open' AND expires_at > datetime('now')`
        );
    }

    async getPool(marketId) {
        return await this.get(
            `SELECT * FROM gladiator_pools WHERE market_id = ?`,
            [marketId]
        );
    }

    async createPool(poolData) {
        console.log('🗄️ Database createPool called with:', JSON.stringify(poolData, null, 2));
        
        const id = 'pool_' + Date.now();
        
        // Ensure challenger object exists
        if (!poolData.challenger) {
            throw new Error('Pool data missing challenger information');
        }
        
        await this.run(
            `INSERT INTO gladiator_pools (
                id, market_id, challenger_handle, challenger_user_id, challenger_wallet,
                game, objective, confidence, expires_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, poolData.market_id, poolData.challenger.handle, 
                poolData.challenger.user_id, poolData.challenger.wallet,
                poolData.game, poolData.objective, poolData.confidence,
                poolData.expires_at
            ]
        );
        return { success: true, id: id };
    }

    async updatePool(marketId, updates) {
        const fields = [];
        const params = [];
        
        Object.keys(updates).forEach(key => {
            fields.push(`${key} = ?`);
            params.push(updates[key]);
        });
        
        params.push(marketId);
        
        return await this.run(
            `UPDATE gladiator_pools SET ${fields.join(', ')} WHERE market_id = ?`,
            params
        );
    }

    async updatePoolStatus(marketId, status) {
        return await this.run(
            `UPDATE gladiator_pools SET status = ? WHERE market_id = ?`,
            [status, marketId]
        );
    }

    async createBet(betData) {
        try {
            await this.run(
                `INSERT INTO bets (pool_id, wallet_address, side, amount, is_ai, ai_wallet_name) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    betData.poolId, betData.walletAddress, betData.side, 
                    betData.amount, betData.isAI ? 1 : 0, betData.aiWalletName
                ]
            );
            return { success: true };
        } catch (error) {
            console.error('Database bet creation error:', error);
            return { success: false, error: error.message };
        }
    }

    async getBetsForPool(marketId) {
        return await this.all(
            `SELECT * FROM bets WHERE pool_id = ?`,
            [marketId]
        );
    }
}

