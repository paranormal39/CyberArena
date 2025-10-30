import express from 'express';

const router = express.Router();

/**
 * ElizaOS Tournament Agent API Routes
 */

// Chat with ElizaOS agent
router.post('/chat', async (req, res) => {
  try {
    const { message, userId, context } = req.body;
    
    if (!message || !userId) {
      return res.status(400).json({
        success: false,
        error: 'Message and userId are required'
      });
    }

    // Get ElizaOS agent from app context
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available',
        fallback: true,
        response: '🤖 AI agent is currently unavailable. Please try the basic tournament commands or contact support.'
      });
    }

    // Process message through ElizaOS
    const result = await elizaAgent.processMessage(userId, message, context);
    
    res.json({
      success: result.success,
      response: result.response,
      action: result.action,
      data: result.data,
      error: result.error,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('ElizaOS chat error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      fallback: true,
      response: '🤖 I encountered an error. Please try again or use the basic tournament features.'
    });
  }
});

// Create tournament via ElizaOS
router.post('/tournament/create', async (req, res) => {
  try {
    const { tournamentData, userId } = req.body;
    
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = await elizaAgent.handleTournamentOperation('create_tournament', {
      ...tournamentData,
      userId
    });
    
    res.json(result);

  } catch (error) {
    console.error('Tournament creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create tournament'
    });
  }
});

// Join tournament via ElizaOS
router.post('/tournament/join', async (req, res) => {
  try {
    const { tournamentId, userId } = req.body;
    
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = await elizaAgent.handleTournamentOperation('join_tournament', {
      tournamentId,
      userId
    });
    
    res.json(result);

  } catch (error) {
    console.error('Tournament join error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to join tournament'
    });
  }
});

// Check tournament status via ElizaOS
router.get('/tournament/status', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = await elizaAgent.handleTournamentOperation('check_status');
    
    res.json(result);

  } catch (error) {
    console.error('Tournament status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check tournament status'
    });
  }
});

// Distribute prizes via ElizaOS
router.post('/tournament/distribute-prizes', async (req, res) => {
  try {
    const { tournamentId, winners } = req.body;
    
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = await elizaAgent.handleTournamentOperation('distribute_prizes', {
      tournamentId,
      winners
    });
    
    res.json(result);

  } catch (error) {
    console.error('Prize distribution error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to distribute prizes'
    });
  }
});

// Get ElizaOS agent status and stats
router.get('/status', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent) {
      return res.json({
        success: false,
        status: 'not_initialized',
        message: 'ElizaOS agent not initialized'
      });
    }

    res.json({
      success: true,
      status: elizaAgent.isRunning ? 'running' : 'stopped',
      agent: {
        initialized: !!elizaAgent.runtime,
        running: elizaAgent.isRunning
      }
    });
    
  } catch (error) {
    console.error('ElizaOS status error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// AI wallet management endpoints
router.get('/wallets', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const walletInfo = elizaAgent.getAIWalletInfo();
    
    res.json(walletInfo);
    
  } catch (error) {
    console.error('AI wallets error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start/stop betting simulation
router.post('/betting/start', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = elizaAgent.startBettingSimulation();
    
    res.json(result);
    
  } catch (error) {
    console.error('Start betting simulation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

router.post('/betting/stop', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = elizaAgent.stopBettingSimulation();
    
    res.json(result);
    
  } catch (error) {
    console.error('Stop betting simulation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Manual AI bet trigger
router.post('/betting/trigger', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    await elizaAgent.simulateAIBetting();
    
    res.json({
      success: true,
      message: 'AI betting simulation triggered manually'
    });
    
  } catch (error) {
    console.error('Manual betting trigger error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Fund AI wallets from treasury
router.post('/fund-wallets', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    console.log('💰 Funding AI wallets from treasury...');
    const result = await elizaAgent.fundAllAIWallets();
    
    res.json(result);
    
  } catch (error) {
    console.error('Fund AI wallets error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create player wallet managed by AI
router.post('/wallets/create-player', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const { playerName } = req.body;
    
    if (!playerName) {
      return res.status(400).json({
        success: false,
        error: 'Player name is required'
      });
    }

    const newWallet = await elizaAgent.createPlayerWallet(playerName);
    
    res.json({
      success: true,
      wallet: newWallet,
      message: `Player wallet created for ${playerName}`
    });
    
  } catch (error) {
    console.error('Create player wallet error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Check treasury status via ElizaOS
router.get('/treasury/status', async (req, res) => {
  try {
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = await elizaAgent.checkTreasuryStatus();
    
    res.json({
      success: true,
      treasury: result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Treasury status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check treasury status'
    });
  }
});

// Settle gladiator pool via ElizaOS agent
router.post('/pool/:poolId/settle', async (req, res) => {
  try {
    const { poolId } = req.params;
    const { result, evidence, winners } = req.body;
    
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    console.log(`🏆 ElizaOS settling pool ${poolId} with result: ${result}`);
    
    // Let ElizaOS agent handle the complete settlement process
    const settlementResult = await elizaAgent.settleGladiatorPool({
      poolId,
      result,
      evidence,
      winners
    });
    
    res.json({
      success: settlementResult.success,
      settlement: settlementResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Pool settlement error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to settle pool'
    });
  }
});

// Handle escrow operations via ElizaOS agent
router.post('/escrow/:operation', async (req, res) => {
  try {
    const { operation } = req.params;
    const params = req.body;
    
    const elizaAgent = req.app.locals.elizaAgent;
    
    if (!elizaAgent || !elizaAgent.isRunning) {
      return res.status(503).json({
        success: false,
        error: 'ElizaOS agent is not available'
      });
    }

    const result = await elizaAgent.handleEscrowOperation(operation, params);
    
    res.json({
      success: result.success,
      result: result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Escrow operation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute escrow operation'
    });
  }
});

export default router;
