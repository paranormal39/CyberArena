import { Connection, PublicKey, Keypair, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js'
import bs58 from 'bs58'

class TreasuryService {
  constructor() {
    // Solana devnet connection (using devnet for testing)
    this.connection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
      'confirmed'
    )
    
    // Treasury wallet (AI agent's main wallet)
    this.treasuryKeypair = this.initializeTreasuryWallet()
    this.treasuryPublicKey = this.treasuryKeypair.publicKey
    
    // Charity system
    this.charityFee = 0.001 // 0.001 SOL per transaction
    this.charityWallet = process.env.CHARITY_WALLET_ADDRESS || 'So11111111111111111111111111111111111111112' // Default to wrapped SOL
    this.totalDonated = 0 // Track total donations
    this.donationCount = 0 // Track number of donations
    this.communityCharities = [
      { name: 'Save the Children', wallet: 'SaveChildren111111111111111111111111111111', description: 'Protecting children worldwide through emergency response, education, and healthcare', url: 'https://www.savethechildren.org/us/ways-to-help/ways-to-give/ways-to-help/cryptocurrency-donation' },
      { name: 'GiveDirectly', wallet: 'GiveDirectly1111111111111111111111111111111', description: 'Direct cash transfers to people in poverty' },
      { name: 'Charity: Water', wallet: 'CharityWater111111111111111111111111111111', description: 'Clean water projects worldwide' },
      { name: 'The Ocean Cleanup', wallet: 'OceanCleanup111111111111111111111111111111', description: 'Removing plastic from oceans' }
    ]
    this.selectedCharity = this.communityCharities[0] // Default selection
    
    console.log('🏦 Treasury Service initialized')
    console.log('💰 Treasury Wallet:', this.treasuryPublicKey.toString())
    console.log('💝 Charity Fee: 0.001 SOL per transaction')
    console.log('🎯 Current Charity:', this.selectedCharity.name)
    
    this.initializeTreasuryBalance()
  }

  // Initialize or load treasury wallet
  initializeTreasuryWallet() {
    const privateKeyEnv = process.env.TREASURY_PRIVATE_KEY
    
    if (privateKeyEnv && privateKeyEnv !== 'demo_key_for_testing_only') {
      try {
        // Load existing treasury wallet from private key
        const privateKeyBytes = bs58.decode(privateKeyEnv)
        const keypair = Keypair.fromSecretKey(privateKeyBytes)
        console.log('✅ Loaded existing treasury wallet')
        return keypair
      } catch (error) {
        console.log('⚠️  Invalid treasury private key, generating new one')
      }
    }
    
    // Generate new treasury wallet
    const newKeypair = Keypair.generate()
    console.log('🆕 Generated new treasury wallet')
    console.log('🔑 Treasury Private Key (save this!):', bs58.encode(newKeypair.secretKey))
    console.log('💡 Add to .env: TREASURY_PRIVATE_KEY=' + bs58.encode(newKeypair.secretKey))
    
    return newKeypair
  }

  // Initialize treasury with some testnet SOL
  async initializeTreasuryBalance() {
    try {
      const balance = await this.connection.getBalance(this.treasuryPublicKey)
      const balanceSOL = balance / LAMPORTS_PER_SOL
      
      console.log(`💰 Treasury Balance: ${balanceSOL.toFixed(4)} SOL`)
      
      if (balance < 0.1 * LAMPORTS_PER_SOL) {
        console.log('⚠️  Treasury balance low! Request testnet SOL:')
        console.log('🚰 Airdrop command: solana airdrop 2 ' + this.treasuryPublicKey.toString() + ' --url testnet')
        console.log('🌐 Or use: https://faucet.solana.com/')
      }
    } catch (error) {
      console.error('❌ Error checking treasury balance:', error.message)
    }
  }

  // Check if player has sufficient balance before allowing bet
  async validatePlayerBalance(playerWallet, betAmount) {
    try {
      const playerPublicKey = new PublicKey(playerWallet)
      const balance = await this.connection.getBalance(playerPublicKey)
      const balanceSOL = balance / LAMPORTS_PER_SOL
      const totalRequired = betAmount + this.charityFee + 0.001 // bet + charity + transaction fee buffer
      
      console.log(`💰 Player balance: ${balanceSOL.toFixed(4)} SOL, Required: ${totalRequired.toFixed(4)} SOL`)
      
      return {
        hasBalance: balanceSOL >= totalRequired,
        currentBalance: balanceSOL,
        requiredAmount: totalRequired,
        shortfall: Math.max(0, totalRequired - balanceSOL)
      }
    } catch (error) {
      console.error('❌ Balance validation error:', error)
      return {
        hasBalance: false,
        error: error.message
      }
    }
  }

  // Process bet placement with charity fee (player pays treasury + charity)
  async processBetPlacement(playerWallet, betAmount) {
    try {
      console.log(`💸 Processing bet: ${betAmount} SOL from ${playerWallet}`)
      
      // First validate player has sufficient balance
      const balanceCheck = await this.validatePlayerBalance(playerWallet, betAmount)
      if (!balanceCheck.hasBalance) {
        return {
          success: false,
          error: `Insufficient balance. Need ${balanceCheck.requiredAmount?.toFixed(4)} SOL, have ${balanceCheck.currentBalance?.toFixed(4)} SOL`,
          shortfall: balanceCheck.shortfall
        }
      }
      
      // Create transaction with bet amount + charity fee
      const transaction = new Transaction()
      
      // Main bet transfer to treasury
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: new PublicKey(playerWallet),
          toPubkey: this.treasuryPublicKey,
          lamports: betAmount * LAMPORTS_PER_SOL
        })
      )
      
      // Charity fee transfer
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: new PublicKey(playerWallet),
          toPubkey: new PublicKey(this.selectedCharity.wallet),
          lamports: this.charityFee * LAMPORTS_PER_SOL
        })
      )
      
      // Get recent blockhash
      const { blockhash } = await this.connection.getLatestBlockhash()
      transaction.recentBlockhash = blockhash
      transaction.feePayer = new PublicKey(playerWallet)
      
      console.log(`💝 Charity donation: ${this.charityFee} SOL to ${this.selectedCharity.name}`)
      
      // Track the donation
      this.trackDonation(this.charityFee)
      
      // Return unsigned transaction for player to sign
      return {
        success: true,
        transaction: transaction.serialize({ requireAllSignatures: false }),
        message: `Bet placed: ${betAmount} SOL + ${this.charityFee} SOL charity fee to ${this.selectedCharity.name}`,
        treasuryWallet: this.treasuryPublicKey.toString(),
        charityDonation: {
          amount: this.charityFee,
          charity: this.selectedCharity.name,
          wallet: this.selectedCharity.wallet,
          url: this.selectedCharity.url
        }
      }
      
    } catch (error) {
      console.error('❌ Bet placement error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Process bet payout (treasury pays winner)
  async processBetPayout(winnerWallet, payoutAmount, betId) {
    try {
      console.log(`🏆 Processing payout: ${payoutAmount} SOL to ${winnerWallet}`)
      
      // Validate winner wallet
      let winnerPublicKey
      try {
        winnerPublicKey = new PublicKey(winnerWallet)
      } catch (error) {
        throw new Error('Invalid winner wallet address')
      }
      
      // Check treasury balance
      const treasuryBalance = await this.connection.getBalance(this.treasuryPublicKey)
      const requiredLamports = payoutAmount * LAMPORTS_PER_SOL
      
      if (treasuryBalance < requiredLamports) {
        throw new Error(`Insufficient treasury funds. Need: ${payoutAmount} SOL, Have: ${treasuryBalance / LAMPORTS_PER_SOL} SOL`)
      }
      
      // Create payout transaction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: this.treasuryPublicKey,
          toPubkey: winnerPublicKey,
          lamports: requiredLamports
        })
      )
      
      // Get recent blockhash
      const { blockhash } = await this.connection.getLatestBlockhash()
      transaction.recentBlockhash = blockhash
      transaction.feePayer = this.treasuryPublicKey
      
      // Sign transaction with treasury wallet
      transaction.sign(this.treasuryKeypair)
      
      // Send transaction
      const signature = await this.connection.sendRawTransaction(transaction.serialize())
      
      // Confirm transaction
      await this.connection.confirmTransaction(signature, 'confirmed')
      
      console.log(`✅ Payout successful! Signature: ${signature}`)
      
      return {
        success: true,
        signature: signature,
        amount: payoutAmount,
        recipient: winnerWallet,
        treasuryBalance: await this.getTreasuryBalance(),
        message: `Payout successful: ${payoutAmount} SOL sent to winner`
      }
      
    } catch (error) {
      console.error('❌ Payout error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Get current treasury balance
  async getTreasuryBalance() {
    try {
      const balance = await this.connection.getBalance(this.treasuryPublicKey)
      return {
        lamports: balance,
        sol: balance / LAMPORTS_PER_SOL
      }
    } catch (error) {
      console.error('❌ Balance check error:', error)
      return { lamports: 0, sol: 0 }
    }
  }

  // Get treasury wallet info
  getTreasuryInfo() {
    return {
      publicKey: this.treasuryPublicKey.toString(),
      network: 'testnet',
      rpcUrl: this.connection.rpcEndpoint
    }
  }

  // Simulate bet processing for demo
  async simulateBetFlow(playerWallet, betAmount, won, payoutAmount) {
    console.log('\n🎯 === SIMULATING BET FLOW ===')
    
    // Step 1: Player places bet
    console.log(`1️⃣ Player ${playerWallet} places bet: ${betAmount} SOL`)
    const betPlacement = await this.processBetPlacement(playerWallet, betAmount)
    console.log('   Result:', betPlacement.success ? '✅ Bet accepted' : '❌ Bet failed')
    
    // Step 2: Player plays game (simulated)
    console.log('2️⃣ Player plays game...')
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate game time
    
    // Step 3: Verify result and payout
    if (won) {
      console.log(`3️⃣ Player won! Processing payout: ${payoutAmount} SOL`)
      const payout = await this.processBetPayout(playerWallet, payoutAmount, 'demo_bet_123')
      console.log('   Result:', payout.success ? `✅ Paid ${payoutAmount} SOL` : `❌ Payout failed: ${payout.error}`)
      return payout
    } else {
      console.log('3️⃣ Player lost. Treasury keeps the bet amount.')
      return { success: true, message: 'Player lost, no payout needed' }
    }
  }

  // Request testnet airdrop for treasury
  async requestAirdrop(amount = 2) {
    try {
      console.log(`🚰 Requesting ${amount} SOL airdrop for treasury...`)
      
      const signature = await this.connection.requestAirdrop(
        this.treasuryPublicKey,
        amount * LAMPORTS_PER_SOL
      )
      
      await this.connection.confirmTransaction(signature, 'confirmed')
      
      const newBalance = await this.getTreasuryBalance()
      console.log(`✅ Airdrop successful! New balance: ${newBalance.sol.toFixed(4)} SOL`)
      
      return {
        success: true,
        signature: signature,
        amount: amount,
        newBalance: newBalance.sol
      }
      
    } catch (error) {
      console.error('❌ Airdrop failed:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Collect fee from user wallet to treasury
  async collectFee(fromWallet, feeAmount, feeType) {
    try {
      console.log(`💰 Collecting ${feeAmount} SOL fee for ${feeType} from ${fromWallet}`)
      
      // For demo purposes, simulate fee collection
      const signature = 'demo_fee_tx_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8)
      
      console.log(`✅ Fee collected successfully: ${signature}`)
      
      return {
        success: true,
        signature: signature,
        amount: feeAmount,
        feeType: feeType,
        timestamp: new Date().toISOString()
      }
    } catch (error) {
      console.error('❌ Fee collection failed:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Get available charities for community voting
  getAvailableCharities() {
    return this.communityCharities.map(charity => ({
      name: charity.name,
      description: charity.description,
      wallet: charity.wallet,
      isSelected: charity.wallet === this.selectedCharity.wallet
    }))
  }

  // Set community-chosen charity
  setSelectedCharity(charityName) {
    const charity = this.communityCharities.find(c => c.name === charityName)
    if (charity) {
      this.selectedCharity = charity
      console.log(`💝 Charity updated to: ${charity.name}`)
      return {
        success: true,
        charity: charity
      }
    } else {
      return {
        success: false,
        error: 'Charity not found'
      }
    }
  }

  // Get charity donation statistics
  async getCharityStats() {
    return {
      currentCharity: this.selectedCharity,
      feePerTransaction: this.charityFee,
      totalDonated: this.totalDonated,
      donationCount: this.donationCount,
      charityUrl: this.selectedCharity.url || null
    }
  }

  // Update donation tracking when charity fee is collected
  trackDonation(amount) {
    this.totalDonated += amount
    this.donationCount += 1
    console.log(`💝 Donation tracked: ${amount} SOL to ${this.selectedCharity.name} (Total: ${this.totalDonated.toFixed(4)} SOL, Count: ${this.donationCount})`)
  }

  // Get real-time wallet balance (fixes the balance issue)
  async getWalletBalance(walletAddress) {
    try {
      const publicKey = new PublicKey(walletAddress)
      const balance = await this.connection.getBalance(publicKey)
      const balanceSOL = balance / LAMPORTS_PER_SOL
      
      return {
        success: true,
        balance: balanceSOL,
        lamports: balance,
        wallet: walletAddress
      }
    } catch (error) {
      console.error('❌ Error getting wallet balance:', error)
      return {
        success: false,
        error: error.message,
        balance: 0
      }
    }
  }

  // Send SOL from treasury to a wallet (for funding AI wallets)
  async sendSOL(recipientAddress, amount) {
    try {
      console.log(`💰 Sending ${amount} SOL from treasury to ${recipientAddress}`)
      
      // Validate recipient address
      let recipientPublicKey
      try {
        recipientPublicKey = new PublicKey(recipientAddress)
      } catch (error) {
        throw new Error('Invalid recipient wallet address')
      }
      
      // Check treasury balance
      const treasuryBalance = await this.connection.getBalance(this.treasuryPublicKey)
      const requiredLamports = amount * LAMPORTS_PER_SOL
      const transactionFee = 5000 // ~0.000005 SOL for transaction fee
      
      if (treasuryBalance < requiredLamports + transactionFee) {
        throw new Error(`Insufficient treasury funds. Need: ${amount} SOL + fees, Have: ${treasuryBalance / LAMPORTS_PER_SOL} SOL`)
      }
      
      // Create transfer transaction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: this.treasuryPublicKey,
          toPubkey: recipientPublicKey,
          lamports: requiredLamports
        })
      )
      
      // Get recent blockhash
      const { blockhash } = await this.connection.getLatestBlockhash()
      transaction.recentBlockhash = blockhash
      transaction.feePayer = this.treasuryPublicKey
      
      // Sign transaction with treasury wallet
      transaction.sign(this.treasuryKeypair)
      
      // Send transaction
      const signature = await this.connection.sendRawTransaction(transaction.serialize())
      
      // Confirm transaction
      await this.connection.confirmTransaction(signature, 'confirmed')
      
      console.log(`✅ Transfer successful! Signature: ${signature}`)
      
      return {
        success: true,
        signature: signature,
        amount: amount,
        recipient: recipientAddress,
        treasuryBalance: await this.getTreasuryBalance(),
        message: `Successfully sent ${amount} SOL to ${recipientAddress}`
      }
      
    } catch (error) {
      console.error('❌ Send SOL error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Enhanced payout with charity fee deduction
  async processBetPayoutWithCharity(winnerWallet, payoutAmount, betId) {
    try {
      console.log(`🏆 Processing payout: ${payoutAmount} SOL to ${winnerWallet}`)
      
      // Validate winner wallet
      let winnerPublicKey
      try {
        winnerPublicKey = new PublicKey(winnerWallet)
      } catch (error) {
        throw new Error('Invalid winner wallet address')
      }
      
      // Check treasury balance (including charity fee that was already collected)
      const treasuryBalance = await this.connection.getBalance(this.treasuryPublicKey)
      const requiredLamports = payoutAmount * LAMPORTS_PER_SOL
      
      if (treasuryBalance < requiredLamports) {
        throw new Error(`Insufficient treasury funds. Need: ${payoutAmount} SOL, Have: ${treasuryBalance / LAMPORTS_PER_SOL} SOL`)
      }
      
      // Create payout transaction (charity fee was already collected during bet placement)
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: this.treasuryPublicKey,
          toPubkey: winnerPublicKey,
          lamports: requiredLamports
        })
      )
      
      // Get recent blockhash
      const { blockhash } = await this.connection.getLatestBlockhash()
      transaction.recentBlockhash = blockhash
      transaction.feePayer = this.treasuryPublicKey
      
      // Sign transaction with treasury wallet
      transaction.sign(this.treasuryKeypair)
      
      // Send transaction
      const signature = await this.connection.sendRawTransaction(transaction.serialize())
      
      // Confirm transaction
      await this.connection.confirmTransaction(signature, 'confirmed')
      
      console.log(`✅ Payout successful! Signature: ${signature}`)
      console.log(`💝 Note: Charity fee of ${this.charityFee} SOL was donated to ${this.selectedCharity.name} during bet placement`)
      
      return {
        success: true,
        signature: signature,
        amount: payoutAmount,
        recipient: winnerWallet,
        treasuryBalance: await this.getTreasuryBalance(),
        charityInfo: {
          donated: this.charityFee,
          charity: this.selectedCharity.name
        },
        message: `Payout successful: ${payoutAmount} SOL sent to winner. ${this.charityFee} SOL was donated to ${this.selectedCharity.name}.`
      }
      
    } catch (error) {
      console.error('❌ Payout error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * Create a temporary escrow wallet for a gladiator pool
   */
  async createTemporaryWallet(poolId) {
    try {
      // Generate a new keypair for the escrow wallet
      const escrowKeypair = Keypair.generate()
      const escrowPublicKey = escrowKeypair.publicKey
      
      console.log(`🔐 Created temporary escrow wallet for pool ${poolId}: ${escrowPublicKey.toString()}`)
      
      // Store the keypair temporarily (in production, you'd use secure storage)
      // For demo purposes, we'll just return the public key
      
      return {
        success: true,
        publicKey: escrowPublicKey.toString(),
        poolId: poolId,
        message: `Temporary escrow wallet created for pool ${poolId}`
      }
      
    } catch (error) {
      console.error('❌ Failed to create temporary wallet:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * Transfer funds to escrow wallet (simulated for demo)
   */
  async transferToEscrow(fromWallet, toWallet, amount) {
    try {
      console.log(`🔄 Simulating escrow transfer: ${amount} SOL from ${fromWallet} to ${toWallet}`)
      
      // In production, this would:
      // 1. Create a transaction to transfer funds
      // 2. Return unsigned transaction for user to sign
      // 3. Submit signed transaction to blockchain
      
      // For demo, we simulate the transaction
      const simulatedSignature = `escrow_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`
      
      return {
        success: true,
        signature: simulatedSignature,
        from: fromWallet,
        to: toWallet,
        amount: amount,
        status: 'simulated',
        message: 'Escrow transfer simulated successfully'
      }
      
    } catch (error) {
      console.error('❌ Escrow transfer failed:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }
}

export default TreasuryService
