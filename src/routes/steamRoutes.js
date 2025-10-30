import express from 'express'
import SteamWebAPI from '../services/SteamWebAPI.js'

const router = express.Router()
const steamAPI = new SteamWebAPI()

// Steam OpenID callback handler
router.get('/auth/callback', async (req, res) => {
  try {
    const steamId = steamAPI.verifySteamLogin(req.query)
    
    if (!steamId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Steam login'
      })
    }

    // Get player data
    const playerData = await steamAPI.getPlayerSummary(steamId)
    
    if (playerData.success) {
      // In a real app, you'd create/update user session here
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/create-account?steam_id=${steamId}&steam_connected=true`)
    } else {
      res.status(400).json(playerData)
    }
  } catch (error) {
    console.error('Steam auth callback error:', error)
    res.status(500).json({
      success: false,
      message: 'Steam authentication failed'
    })
  }
})

// Get player summary
router.get('/player/:steamId', async (req, res) => {
  try {
    const { steamId } = req.params
    const playerData = await steamAPI.getPlayerSummary(steamId)
    res.json(playerData)
  } catch (error) {
    console.error('Get player error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get player data'
    })
  }
})

// Get CS2 stats
router.get('/cs2-stats/:steamId', async (req, res) => {
  try {
    const { steamId } = req.params
    const statsData = await steamAPI.getCS2Stats(steamId)
    res.json(statsData)
  } catch (error) {
    console.error('Get CS2 stats error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get CS2 stats'
    })
  }
})

// Check game ownership
router.get('/owns-game/:steamId/:appId?', async (req, res) => {
  try {
    const { steamId, appId = '730' } = req.params
    const ownershipData = await steamAPI.checkGameOwnership(steamId, appId)
    res.json(ownershipData)
  } catch (error) {
    console.error('Check ownership error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to check game ownership'
    })
  }
})

// Get CS2 achievements
router.get('/achievements/:steamId', async (req, res) => {
  try {
    const { steamId } = req.params
    const achievementData = await steamAPI.getCS2Achievements(steamId)
    res.json(achievementData)
  } catch (error) {
    console.error('Get achievements error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get achievements'
    })
  }
})

// Validate player for tournament
router.post('/validate/:steamId', async (req, res) => {
  try {
    const { steamId } = req.params
    const requirements = req.body || {}
    
    const validation = await steamAPI.validatePlayerForTournament(steamId, requirements)
    res.json(validation)
  } catch (error) {
    console.error('Validate player error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to validate player'
    })
  }
})

export default router
