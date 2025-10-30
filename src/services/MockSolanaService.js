// Mock Solana service for demo purposes

export class SolanaService {
    constructor() {
        this.mockWallet = 'demo_wallet_address_123';
        this.mockBalance = 1000;
    }

    async initialize() {
        console.log('✅ Mock Solana service initialized for demo');
    }

    async getBalance(publicKey) {
        return Math.random() * 100; // Mock balance
    }

    async getTokenBalance(walletAddress, tokenMint = null) {
        return Math.random() * 50; // Mock token balance
    }

    async transferSol(toAddress, amount) {
        return {
            success: true,
            signature: 'mock_signature_' + Date.now(),
            amount,
            from: this.mockWallet,
            to: toAddress
        };
    }

    async transferTokens(fromAddress, toAddress, amount, tokenMint = null) {
        return {
            success: true,
            signature: 'mock_token_signature_' + Date.now(),
            amount,
            from: fromAddress,
            to: toAddress,
            token: tokenMint || 'mock_token'
        };
    }

    async validateWalletAddress(address) {
        return address && address.length > 10; // Simple validation
    }

    async getTransactionHistory(address, limit = 10) {
        const transactions = [];
        for (let i = 0; i < Math.min(limit, 5); i++) {
            transactions.push({
                signature: 'mock_sig_' + i,
                slot: 123456 + i,
                blockTime: Date.now() - (i * 3600000),
                fee: 5000,
                status: 'success'
            });
        }
        return transactions;
    }

    async distributePrizes(tournament, winners) {
        const results = [];
        for (const winner of winners) {
            results.push({
                userId: winner.userId,
                prize: winner.prize,
                result: {
                    success: true,
                    signature: 'mock_prize_' + Date.now()
                }
            });
        }
        return results;
    }
}
