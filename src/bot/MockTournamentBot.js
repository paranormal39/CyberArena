// Mock Tournament Bot for demo (no Discord dependency)

export class TournamentBot {
    constructor({ database, solanaService, steamService }) {
        this.database = database;
        this.solanaService = solanaService;
        this.steamService = steamService;
        console.log('🤖 Mock Tournament Bot initialized (Discord features disabled for demo)');
    }

    async initialize() {
        console.log('✅ Mock Discord bot initialized for demo');
        // In a real implementation, this would connect to Discord
    }

    async shutdown() {
        console.log('🛑 Mock Discord bot shutdown');
    }
}
