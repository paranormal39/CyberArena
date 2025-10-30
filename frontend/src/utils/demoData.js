// Demo Gladiator Pools for testing Spectator Pools functionality
export const createDemoGladiatorPools = () => {
  const demoPools = [
    {
      market_id: `arena-demo-${Date.now()}-1`,
      status: 'open',
      created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
      game: 'Apex Legends',
      challenger: {
        user_id: 'demo_challenger_1',
        handle: 'ProGamer_Alex',
        wallet: 'demo_wallet_alex'
      },
      objective: {
        type: 'TOP_5',
        params: { description: 'Finish Top 5' }
      },
      confidence: {
        self_confidence: 0.75,
        method: 'user_input'
      },
      pool: {
        for_total: 0.5,
        against_total: 0.3
      },
      stakes: [
        {
          side: 'for',
          user_id: 'demo_challenger_1',
          handle: 'ProGamer_Alex',
          wallet: 'demo_wallet_alex',
          amount: 0.5,
          time: new Date(Date.now() - 15 * 60 * 1000).toISOString()
        },
        {
          side: 'against',
          user_id: 'demo_spectator_1',
          handle: 'SkepticalSam',
          wallet: 'demo_wallet_sam',
          amount: 0.2,
          time: new Date(Date.now() - 10 * 60 * 1000).toISOString()
        },
        {
          side: 'against',
          user_id: 'demo_spectator_2',
          handle: 'CautiousCarl',
          wallet: 'demo_wallet_carl',
          amount: 0.1,
          time: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        }
      ],
      fee_bps: 200,
      odds: {
        probability: 0.625,
        oddsFor: 1.6,
        oddsAgainst: 2.67,
        multiplierFor: 1.57,
        multiplierAgainst: 2.61
      }
    },
    {
      market_id: `arena-demo-${Date.now()}-2`,
      status: 'open',
      created_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(), // 8 minutes ago
      game: 'Fortnite',
      challenger: {
        user_id: 'demo_challenger_2',
        handle: 'BuildMaster_99',
        wallet: 'demo_wallet_build'
      },
      objective: {
        type: 'WIN',
        params: { description: 'Victory Royale (#1)' }
      },
      confidence: {
        self_confidence: 0.9,
        method: 'user_input'
      },
      pool: {
        for_total: 1.0,
        against_total: 0.0
      },
      stakes: [
        {
          side: 'for',
          user_id: 'demo_challenger_2',
          handle: 'BuildMaster_99',
          wallet: 'demo_wallet_build',
          amount: 1.0,
          time: new Date(Date.now() - 8 * 60 * 1000).toISOString()
        }
      ],
      fee_bps: 200,
      odds: {
        probability: 0.855,
        oddsFor: 1.17,
        oddsAgainst: 6.9,
        multiplierFor: 1.15,
        multiplierAgainst: 6.76
      }
    },
    {
      market_id: `arena-demo-${Date.now()}-3`,
      status: 'open',
      created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(), // 25 minutes ago
      game: 'Call of Duty: Warzone',
      challenger: {
        user_id: 'demo_challenger_3',
        handle: 'SniperElite_X',
        wallet: 'demo_wallet_sniper'
      },
      objective: {
        type: 'KILLS_AT_LEAST',
        params: { description: '10+ Eliminations' }
      },
      confidence: {
        self_confidence: 0.6,
        method: 'user_input'
      },
      pool: {
        for_total: 0.25,
        against_total: 0.75
      },
      stakes: [
        {
          side: 'for',
          user_id: 'demo_challenger_3',
          handle: 'SniperElite_X',
          wallet: 'demo_wallet_sniper',
          amount: 0.25,
          time: new Date(Date.now() - 25 * 60 * 1000).toISOString()
        },
        {
          side: 'against',
          user_id: 'demo_spectator_3',
          handle: 'RealistRick',
          wallet: 'demo_wallet_rick',
          amount: 0.5,
          time: new Date(Date.now() - 20 * 60 * 1000).toISOString()
        },
        {
          side: 'against',
          user_id: 'demo_spectator_4',
          handle: 'DoubterDave',
          wallet: 'demo_wallet_dave',
          amount: 0.25,
          time: new Date(Date.now() - 12 * 60 * 1000).toISOString()
        }
      ],
      fee_bps: 200,
      odds: {
        probability: 0.375,
        oddsFor: 2.67,
        oddsAgainst: 1.6,
        multiplierFor: 2.61,
        multiplierAgainst: 1.57
      }
    }
  ]

  return demoPools
}

// Function to initialize demo pools if none exist
export const initializeDemoPools = () => {
  const existingPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
  
  // Only add demo pools if there are no existing pools
  if (existingPools.length === 0) {
    const demoPools = createDemoGladiatorPools()
    localStorage.setItem('gladiatorPools', JSON.stringify(demoPools))
    console.log('🏛️ Demo Gladiator Pools initialized!')
    return demoPools
  }
  
  return existingPools
}

// Demo Active Bets for testing Your Bets functionality
export const createDemoActiveBets = () => {
  const demoBets = [
    {
      id: `bet-demo-${Date.now()}-1`,
      game: 'Apex Legends',
      outcome: 'Top 5',
      betAmount: 0.25,
      potentialWinnings: 0.375,
      multiplier: 1.5,
      status: 'completed',
      player: 'YourUsername',
      playerWallet: 'demo_wallet_user',
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(), // 20 minutes ago
      expiresAt: new Date(Date.now() + 40 * 60 * 1000).toISOString(), // 40 minutes from now
      mustSubmitBy: new Date(Date.now() + 70 * 60 * 1000).toISOString(), // 70 minutes from now
      verificationRequired: false
    },
    {
      id: `bet-demo-${Date.now()}-2`,
      game: 'Fortnite',
      outcome: '5+ Eliminations',
      betAmount: 0.1,
      potentialWinnings: 0.18,
      multiplier: 1.8,
      status: 'active',
      player: 'YourUsername',
      playerWallet: 'demo_wallet_user',
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
      expiresAt: new Date(Date.now() + 55 * 60 * 1000).toISOString(), // 55 minutes from now
      mustSubmitBy: new Date(Date.now() + 145 * 60 * 1000).toISOString(), // 145 minutes from now
      verificationRequired: false
    },
    {
      id: `bet-demo-${Date.now()}-3`,
      game: 'Call of Duty: Warzone',
      outcome: 'Victory (#1)',
      betAmount: 0.5,
      potentialWinnings: 1.5,
      multiplier: 3.0,
      status: 'pending_verification',
      player: 'YourUsername',
      playerWallet: 'demo_wallet_user',
      createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 minutes ago
      expiresAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago (expired)
      mustSubmitBy: new Date(Date.now() + 75 * 60 * 1000).toISOString(), // 75 minutes from now
      verificationRequired: true,
      proofUrl: 'https://example.com/screenshot.png'
    }
  ]

  return demoBets
}

// Function to initialize demo bets if none exist
export const initializeDemoBets = () => {
  const existingBets = JSON.parse(localStorage.getItem('activeBets') || '[]')
  
  // Only add demo bets if there are no existing bets
  if (existingBets.length === 0) {
    const demoBets = createDemoActiveBets()
    localStorage.setItem('activeBets', JSON.stringify(demoBets))
    console.log('🎯 Demo Active Bets initialized!')
    return demoBets
  }
  
  return existingBets
}
