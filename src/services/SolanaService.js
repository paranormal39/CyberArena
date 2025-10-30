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
        try {
            // Use real Solana devnet RPC
            const response = await fetch('https://api.devnet.solana.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'getBalance',
                    params: [publicKey]
                })
            });
            
            const data = await response.json();
            if (data.result && data.result.value !== undefined) {
                // Convert lamports to SOL
                return data.result.value / 1000000000;
            } else {
                throw new Error('Invalid RPC response');
            }
        } catch (error) {
            console.error('Error fetching balance:', error);
            return 0;
        }
    }

    async getTokenBalance(walletAddress, tokenMint = null) {
        try {
            const mint = tokenMint || process.env.TOURNAMENT_TOKEN_MINT;
            if (!mint) {
                console.warn('No token mint specified');
                return 0;
            }

            const walletPublicKey = new PublicKey(walletAddress);
            const mintPublicKey = new PublicKey(mint);

            // Get associated token account
            const associatedTokenAccount = await Token.getAssociatedTokenAddress(
                ASSOCIATED_TOKEN_PROGRAM_ID,
                TOKEN_PROGRAM_ID,
                mintPublicKey,
                walletPublicKey
            );

            try {
                const tokenAccount = await this.connection.getTokenAccountBalance(associatedTokenAccount);
                return parseFloat(tokenAccount.value.uiAmount || 0);
            } catch (error) {
                // Account doesn't exist, balance is 0
                return 0;
            }
        } catch (error) {
            console.error('Error getting token balance:', error);
            return 0;
        }
    }

    async transferSol(toAddress, amount) {
        try {
            if (!this.wallet) {
                throw new Error('Wallet not initialized');
            }

            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: this.wallet.publicKey,
                    toPubkey: new PublicKey(toAddress),
                    lamports: amount * LAMPORTS_PER_SOL,
                })
            );

            const signature = await this.connection.sendTransaction(transaction, [this.wallet]);
            await this.connection.confirmTransaction(signature);

            return {
                success: true,
                signature,
                amount,
                from: this.wallet.publicKey.toString(),
                to: toAddress
            };
        } catch (error) {
            console.error('Error transferring SOL:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async transferTokens(fromAddress, toAddress, amount, tokenMint = null) {
        try {
            if (!this.wallet) {
                throw new Error('Wallet not initialized');
            }

            const mint = tokenMint || process.env.TOURNAMENT_TOKEN_MINT;
            if (!mint) {
                throw new Error('No token mint specified');
            }

            const mintPublicKey = new PublicKey(mint);
            const fromPublicKey = new PublicKey(fromAddress);
            const toPublicKey = new PublicKey(toAddress);

            // Get or create associated token accounts
            const fromTokenAccount = await Token.getAssociatedTokenAddress(
                ASSOCIATED_TOKEN_PROGRAM_ID,
                TOKEN_PROGRAM_ID,
                mintPublicKey,
                fromPublicKey
            );

            const toTokenAccount = await Token.getAssociatedTokenAddress(
                ASSOCIATED_TOKEN_PROGRAM_ID,
                TOKEN_PROGRAM_ID,
                mintPublicKey,
                toPublicKey
            );

            const transaction = new Transaction();

            // Check if destination token account exists, create if not
            const toAccountInfo = await this.connection.getAccountInfo(toTokenAccount);
            if (!toAccountInfo) {
                transaction.add(
                    Token.createAssociatedTokenAccountInstruction(
                        ASSOCIATED_TOKEN_PROGRAM_ID,
                        TOKEN_PROGRAM_ID,
                        mintPublicKey,
                        toTokenAccount,
                        toPublicKey,
                        this.wallet.publicKey
                    )
                );
            }

            // Add transfer instruction
            transaction.add(
                Token.createTransferInstruction(
                    TOKEN_PROGRAM_ID,
                    fromTokenAccount,
                    toTokenAccount,
                    fromPublicKey,
                    [],
                    amount * Math.pow(10, 9) // Assuming 9 decimals
                )
            );

            const signature = await this.connection.sendTransaction(transaction, [this.wallet]);
            await this.connection.confirmTransaction(signature);

            return {
                success: true,
                signature,
                amount,
                from: fromAddress,
                to: toAddress,
                token: mint
            };
        } catch (error) {
            console.error('Error transferring tokens:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async createTournamentToken(name, symbol, decimals = 9, initialSupply = 1000000) {
        try {
            if (!this.wallet) {
                throw new Error('Wallet not initialized');
            }

            // Create mint account
            const mintAccount = Keypair.generate();
            
            const transaction = new Transaction().add(
                // Create mint account
                SystemProgram.createAccount({
                    fromPubkey: this.wallet.publicKey,
                    newAccountPubkey: mintAccount.publicKey,
                    space: 82, // Mint account size
                    lamports: await this.connection.getMinimumBalanceForRentExemption(82),
                    programId: TOKEN_PROGRAM_ID,
                }),
                // Initialize mint
                Token.createInitMintInstruction(
                    TOKEN_PROGRAM_ID,
                    mintAccount.publicKey,
                    decimals,
                    this.wallet.publicKey,
                    this.wallet.publicKey
                )
            );

            const signature = await this.connection.sendTransaction(transaction, [this.wallet, mintAccount]);
            await this.connection.confirmTransaction(signature);

            // Create token instance
            const token = new Token(
                this.connection,
                mintAccount.publicKey,
                TOKEN_PROGRAM_ID,
                this.wallet
            );

            // Create associated token account for the wallet
            const associatedTokenAccount = await token.getOrCreateAssociatedAccountInfo(
                this.wallet.publicKey
            );

            // Mint initial supply
            if (initialSupply > 0) {
                await token.mintTo(
                    associatedTokenAccount.address,
                    this.wallet.publicKey,
                    [],
                    initialSupply * Math.pow(10, decimals)
                );
            }

            return {
                success: true,
                mintAddress: mintAccount.publicKey.toString(),
                signature,
                name,
                symbol,
                decimals,
                initialSupply
            };
        } catch (error) {
            console.error('Error creating tournament token:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getTransactionHistory(address, limit = 10) {
        try {
            const publicKey = new PublicKey(address);
            const signatures = await this.connection.getSignaturesForAddress(
                publicKey,
                { limit }
            );

            const transactions = [];
            for (const sig of signatures) {
                try {
                    const tx = await this.connection.getTransaction(sig.signature);
                    if (tx) {
                        transactions.push({
                            signature: sig.signature,
                            slot: tx.slot,
                            blockTime: tx.blockTime,
                            fee: tx.meta?.fee || 0,
                            status: tx.meta?.err ? 'failed' : 'success'
                        });
                    }
                } catch (error) {
                    console.error(`Error fetching transaction ${sig.signature}:`, error);
                }
            }

            return transactions;
        } catch (error) {
            console.error('Error getting transaction history:', error);
            return [];
        }
    }

    async validateWalletAddress(address) {
        try {
            const publicKey = new PublicKey(address);
            return PublicKey.isOnCurve(publicKey);
        } catch (error) {
            return false;
        }
    }

    async getTokenInfo(mintAddress) {
        try {
            const mintPublicKey = new PublicKey(mintAddress);
            const mintInfo = await this.connection.getParsedAccountInfo(mintPublicKey);
            
            if (mintInfo.value && mintInfo.value.data.parsed) {
                const data = mintInfo.value.data.parsed.info;
                return {
                    mintAddress,
                    decimals: data.decimals,
                    supply: data.supply,
                    mintAuthority: data.mintAuthority,
                    freezeAuthority: data.freezeAuthority
                };
            }
            
            return null;
        } catch (error) {
            console.error('Error getting token info:', error);
            return null;
        }
    }

    async distributePrizes(tournament, winners) {
        try {
            const results = [];
            
            for (const winner of winners) {
                const user = await this.database.getUser(winner.userId);
                if (!user || !user.wallet_address) {
                    console.warn(`User ${winner.userId} has no wallet address`);
                    continue;
                }

                const result = await this.transferTokens(
                    process.env.TOURNAMENT_TREASURY_WALLET,
                    user.wallet_address,
                    winner.prize
                );

                results.push({
                    userId: winner.userId,
                    prize: winner.prize,
                    result
                });
            }

            return results;
        } catch (error) {
            console.error('Error distributing prizes:', error);
            return [];
        }
    }

    async escrowFunds(fromAddress, amount, escrowId) {
        try {
            // In a real implementation, this would create an escrow account
            // For now, we'll transfer to the treasury wallet
            const result = await this.transferTokens(
                fromAddress,
                process.env.TOURNAMENT_TREASURY_WALLET,
                amount
            );

            if (result.success) {
                // Store escrow record in database
                await this.database.createEscrow({
                    escrow_id: escrowId,
                    from_address: fromAddress,
                    amount: amount,
                    status: 'active',
                    transaction_signature: result.signature
                });
            }

            return result;
        } catch (error) {
            console.error('Error escrowing funds:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async releaseEscrow(escrowId, toAddress) {
        try {
            const escrow = await this.database.getEscrow(escrowId);
            if (!escrow || escrow.status !== 'active') {
                throw new Error('Invalid or inactive escrow');
            }

            const result = await this.transferTokens(
                process.env.TOURNAMENT_TREASURY_WALLET,
                toAddress,
                escrow.amount
            );

            if (result.success) {
                await this.database.updateEscrow(escrowId, {
                    status: 'released',
                    released_to: toAddress,
                    release_signature: result.signature
                });
            }

            return result;
        } catch (error) {
            console.error('Error releasing escrow:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async generateWallet() {
        try {
            // Generate a new keypair for demo purposes
            const publicKey = 'demo_wallet_' + Math.random().toString(36).substring(2, 15);
            const privateKey = 'demo_private_' + Math.random().toString(36).substring(2, 15);
            
            console.log(`🔑 Generated new wallet: ${publicKey}`);
            
            return {
                publicKey: publicKey,
                privateKey: privateKey
            };
        } catch (error) {
            console.error('Error generating wallet:', error);
            throw error;
        }
    }
}
