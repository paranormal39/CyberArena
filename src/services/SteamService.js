import axios from 'axios';

export class SteamService {
    constructor() {
        this.apiKey = process.env.STEAM_API_KEY;
        this.baseUrl = 'https://api.steampowered.com';
    }

    async initialize() {
        if (!this.apiKey) {
            console.warn('⚠️ Steam API key not provided, using mock data');
            this.useMockData = true;
        } else {
            console.log('✅ Steam service initialized');
            this.useMockData = false;
        }
    }

    async getPlayerSummary(steamId) {
        if (this.useMockData) {
            return this.getMockPlayerSummary(steamId);
        }

        try {
            const response = await axios.get(`${this.baseUrl}/ISteamUser/GetPlayerSummaries/v0002/`, {
                params: {
                    key: this.apiKey,
                    steamids: steamId
                }
            });

            const players = response.data.response.players;
            return players.length > 0 ? players[0] : null;
        } catch (error) {
            console.error('Error fetching Steam player summary:', error);
            return this.getMockPlayerSummary(steamId);
        }
    }

    async getPlayerStats(steamId, appId = 730) { // CS2 App ID
        if (this.useMockData) {
            return this.getMockPlayerStats(steamId);
        }

        try {
            const response = await axios.get(`${this.baseUrl}/ISteamUserStats/GetUserStatsForGame/v0002/`, {
                params: {
                    key: this.apiKey,
                    steamid: steamId,
                    appid: appId
                }
            });

            return response.data.playerstats;
        } catch (error) {
            console.error('Error fetching Steam player stats:', error);
            return this.getMockPlayerStats(steamId);
        }
    }

    async getOwnedGames(steamId) {
        if (this.useMockData) {
            return this.getMockOwnedGames(steamId);
        }

        try {
            const response = await axios.get(`${this.baseUrl}/IPlayerService/GetOwnedGames/v0001/`, {
                params: {
                    key: this.apiKey,
                    steamid: steamId,
                    format: 'json',
                    include_appinfo: true
                }
            });

            return response.data.response;
        } catch (error) {
            console.error('Error fetching owned games:', error);
            return this.getMockOwnedGames(steamId);
        }
    }

    async validateSteamId(steamId) {
        try {
            const profile = await this.getPlayerSummary(steamId);
            return profile !== null;
        } catch (error) {
            return false;
        }
    }

    extractSteamIdFromUrl(url) {
        // Handle different Steam URL formats
        const patterns = [
            /steamcommunity\.com\/id\/([^\/]+)/,
            /steamcommunity\.com\/profiles\/([^\/]+)/,
            /^(\d{17})$/ // Direct Steam ID
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) {
                return match[1];
            }
        }

        return null;
    }

    // Mock data for demo purposes
    getMockPlayerSummary(steamId) {
        const mockProfiles = {
            '76561198000000001': {
                steamid: '76561198000000001',
                communityvisibilitystate: 3,
                profilestate: 1,
                personaname: 'ProGamer2024',
                profileurl: 'https://steamcommunity.com/profiles/76561198000000001/',
                avatar: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb.jpg',
                avatarmedium: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_medium.jpg',
                avatarfull: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg',
                personastate: 1,
                realname: 'John Doe',
                timecreated: 1234567890,
                loccountrycode: 'US'
            },
            '76561198000000002': {
                steamid: '76561198000000002',
                communityvisibilitystate: 3,
                profilestate: 1,
                personaname: 'CS_Master',
                profileurl: 'https://steamcommunity.com/profiles/76561198000000002/',
                avatar: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb.jpg',
                avatarmedium: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_medium.jpg',
                avatarfull: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg',
                personastate: 1,
                realname: 'Jane Smith',
                timecreated: 1234567890,
                loccountrycode: 'CA'
            },
            '76561198000000003': {
                steamid: '76561198000000003',
                communityvisibilitystate: 3,
                profilestate: 1,
                personaname: 'HeadshotKing',
                profileurl: 'https://steamcommunity.com/profiles/76561198000000003/',
                avatar: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb.jpg',
                avatarmedium: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_medium.jpg',
                avatarfull: 'https://steamcdn-a.akamaihd.net/steamcommunity/public/images/avatars/fe/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg',
                personastate: 1,
                realname: 'Mike Johnson',
                timecreated: 1234567890,
                loccountrycode: 'UK'
            }
        };

        return mockProfiles[steamId] || null;
    }

    getMockPlayerStats(steamId) {
        return {
            steamID: steamId,
            gameName: 'Counter-Strike 2',
            stats: [
                { name: 'total_kills', value: Math.floor(Math.random() * 10000) + 1000 },
                { name: 'total_deaths', value: Math.floor(Math.random() * 8000) + 800 },
                { name: 'total_time_played', value: Math.floor(Math.random() * 500000) + 100000 },
                { name: 'total_planted_bombs', value: Math.floor(Math.random() * 500) + 50 },
                { name: 'total_defused_bombs', value: Math.floor(Math.random() * 300) + 30 },
                { name: 'total_wins', value: Math.floor(Math.random() * 2000) + 200 },
                { name: 'total_damage_done', value: Math.floor(Math.random() * 1000000) + 100000 },
                { name: 'total_money_earned', value: Math.floor(Math.random() * 10000000) + 1000000 }
            ]
        };
    }

    getMockOwnedGames(steamId) {
        return {
            game_count: 3,
            games: [
                {
                    appid: 730,
                    name: 'Counter-Strike 2',
                    playtime_forever: Math.floor(Math.random() * 5000) + 500,
                    img_icon_url: 'e3f595a92552da3d664ad00277fad2107345f743',
                    img_logo_url: 'cfa928ab4119dd137e50d728e8fe703e4e970aff'
                },
                {
                    appid: 570,
                    name: 'Dota 2',
                    playtime_forever: Math.floor(Math.random() * 3000) + 300,
                    img_icon_url: 'd4f836839254be08d8e9dd333ecc9a01782c26d2',
                    img_logo_url: '0ca84c2f7e60b2b4d6b2d0e4b8b6b8b6b8b6b8b6'
                },
                {
                    appid: 440,
                    name: 'Team Fortress 2',
                    playtime_forever: Math.floor(Math.random() * 2000) + 200,
                    img_icon_url: 'e3f595a92552da3d664ad00277fad2107345f743',
                    img_logo_url: 'cfa928ab4119dd137e50d728e8fe703e4e970aff'
                }
            ]
        };
    }

    async getPlayerLevel(steamId) {
        if (this.useMockData) {
            return Math.floor(Math.random() * 100) + 1;
        }

        try {
            const response = await axios.get(`${this.baseUrl}/IPlayerService/GetSteamLevel/v1/`, {
                params: {
                    key: this.apiKey,
                    steamid: steamId
                }
            });

            return response.data.response.player_level;
        } catch (error) {
            console.error('Error fetching Steam level:', error);
            return Math.floor(Math.random() * 100) + 1;
        }
    }

    async verifyCS2Ownership(steamId) {
        try {
            const ownedGames = await this.getOwnedGames(steamId);
            const hasCS2 = ownedGames.games?.some(game => game.appid === 730);
            return hasCS2;
        } catch (error) {
            console.error('Error verifying CS2 ownership:', error);
            return true; // Default to true for demo
        }
    }

    formatPlaytime(minutes) {
        const hours = Math.floor(minutes / 60);
        if (hours < 1) return `${minutes}m`;
        if (hours < 24) return `${hours}h ${minutes % 60}m`;
        
        const days = Math.floor(hours / 24);
        const remainingHours = hours % 24;
        return `${days}d ${remainingHours}h`;
    }

    calculateKDRatio(kills, deaths) {
        if (deaths === 0) return kills;
        return (kills / deaths).toFixed(2);
    }
}
