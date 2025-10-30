import express from 'express'
import TreasuryService from '../services/TreasuryService.js'

const router = express.Router()
const treasuryService = new TreasuryService()

// Get real-time wallet balance
router.get('/balance/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params
    
    if (!walletAddress) {
      return res.status(400).json({
        success: false,
        error: 'Wallet address is required'
      })
    }

    const balanceResult = await treasuryService.getWalletBalance(walletAddress)
    
    res.json({
      success: balanceResult.success,
      balance: balanceResult.balance,
      lamports: balanceResult.lamports,
      wallet: walletAddress,
      network: 'devnet',
      error: balanceResult.error
    })
  } catch (error) {
    console.error('Balance check error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

// Validate player balance before bet
router.post('/validate-balance', async (req, res) => {
  try {
    const { walletAddress, betAmount } = req.body
    
    if (!walletAddress || !betAmount) {
      return res.status(400).json({
        success: false,
        error: 'Wallet address and bet amount are required'
      })
    }

    const validation = await treasuryService.validatePlayerBalance(walletAddress, betAmount)
    
    res.json({
      success: true,
      hasBalance: validation.hasBalance,
      currentBalance: validation.currentBalance,
      requiredAmount: validation.requiredAmount,
      shortfall: validation.shortfall,
      charityFee: treasuryService.charityFee,
      selectedCharity: treasuryService.selectedCharity.name
    })
  } catch (error) {
    console.error('Balance validation error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

// Get available charities
router.get('/charities', async (req, res) => {
  try {
    const charities = treasuryService.getAvailableCharities()
    const stats = await treasuryService.getCharityStats()
    
    res.json({
      success: true,
      charities: charities,
      currentCharity: stats.currentCharity,
      feePerTransaction: stats.feePerTransaction,
      totalDonated: stats.totalDonated,
      transactionCount: stats.transactionCount
    })
  } catch (error) {
    console.error('Charities fetch error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

// Set community-chosen charity
router.post('/set-charity', async (req, res) => {
  try {
    const { charityName } = req.body
    
    if (!charityName) {
      return res.status(400).json({
        success: false,
        error: 'Charity name is required'
      })
    }

    const result = treasuryService.setSelectedCharity(charityName)
    
    res.json(result)
  } catch (error) {
    console.error('Set charity error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

// Process bet with charity fee
router.post('/place-bet', async (req, res) => {
  try {
    const { playerWallet, betAmount } = req.body
    
    if (!playerWallet || !betAmount) {
      return res.status(400).json({
        success: false,
        error: 'Player wallet and bet amount are required'
      })
    }

    const result = await treasuryService.processBetPlacement(playerWallet, betAmount)
    
    res.json(result)
  } catch (error) {
    console.error('Bet placement error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

// Process payout with charity tracking
router.post('/payout', async (req, res) => {
  try {
    const { winnerWallet, payoutAmount, betId } = req.body
    
    if (!winnerWallet || !payoutAmount) {
      return res.status(400).json({
        success: false,
        error: 'Winner wallet and payout amount are required'
      })
    }

    const result = await treasuryService.processBetPayoutWithCharity(winnerWallet, payoutAmount, betId)
    
    res.json(result)
  } catch (error) {
    console.error('Payout error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

// Get treasury info
router.get('/treasury', async (req, res) => {
  try {
    const info = treasuryService.getTreasuryInfo()
    const balance = await treasuryService.getTreasuryBalance()
    
    res.json({
      success: true,
      treasury: {
        ...info,
        balance: balance
      }
    })
  } catch (error) {
    console.error('Treasury info error:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})

export default router
