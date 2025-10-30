import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Zap, 
  Shield, 
  AlertTriangle,
  RefreshCw,
  Eye,
  Trophy,
  Target
} from 'lucide-react'

const ReportResults = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const betId = searchParams.get('betId')
  const betType = searchParams.get('type') || 'confidence'
  
  const [bet, setBet] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [verifying, setVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState(null)
  const [manualResult, setManualResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadBetDetails()
    loadUserProfile()
  }, [betId])

  const loadUserProfile = () => {
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }

  const loadBetDetails = () => {
    if (betType === 'gladiator_pool') {
      // Load from Gladiator Pools
      const allPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
      const pool = allPools.find(p => p.market_id === betId)
      if (pool) {
        setBet({
          id: pool.market_id,
          type: 'gladiator_pool',
          game: pool.game,
          outcome: typeof pool.objective === 'string' 
            ? pool.objective 
            : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective',
          betAmount: pool.stakes.find(s => s.user_id === pool.challenger.user_id)?.amount || 0,
          potentialWinnings: pool.pool.for_total + pool.pool.against_total,
          confidence: pool.confidence.self_confidence,
          createdAt: pool.created_at,
          poolData: pool
        })
      }
    } else {
      // Load from confidence bets
      const allBets = JSON.parse(localStorage.getItem('activeBets') || '[]')
      const foundBet = allBets.find(b => b.id === betId)
      if (foundBet) {
        setBet(foundBet)
      }
    }
  }

  const verifyWithAPI = async () => {
    if (!userProfile?.trackerUsername) {
      alert('Please set up your Tracker.gg profile first!')
      navigate('/create-account')
      return
    }

    setVerifying(true)
    setVerificationResult(null)

    try {
      // Call the verification API
      const response = await fetch('/api/verify/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          game: bet.game.toLowerCase().replace(/[^a-z0-9]/g, ''),
          platform: userProfile.platform || 'origin',
          username: userProfile.trackerUsername,
          objective: bet.outcome,
          betId: bet.id,
          steamId: userProfile.steamId
        })
      })

      const result = await response.json()
      setVerificationResult(result)

      if (result.success && result.verification.verified) {
        // Auto-submit the verified result
        await submitResult(true, 'api_verified')
      }

    } catch (error) {
      console.error('API verification error:', error)
      setVerificationResult({
        success: false,
        error: 'Failed to connect to verification API. You can still report manually.',
        verification: { verified: false }
      })
    } finally {
      setVerifying(false)
    }
  }

  const submitResult = async (success, method = 'manual') => {
    setLoading(true)
    
    try {
      if (bet.type === 'gladiator_pool') {
        // Handle Gladiator Pool result
        const allPools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
        const poolIndex = allPools.findIndex(p => p.market_id === bet.id)
        
        if (poolIndex !== -1) {
          const pool = allPools[poolIndex]
          
          // Update pool status
          pool.status = 'settling'
          pool.settlement = {
            result: success ? 'success' : 'fail',
            reported_at: new Date().toISOString(),
            reported_by: userProfile?.id || 'demo_user',
            verification_method: method,
            verification_data: verificationResult
          }

          // Calculate payouts (same logic as before)
          const fee = 0.02
          const winnerSide = success ? 'for' : 'against'
          const loserSide = success ? 'against' : 'for'
          const winnerPool = success ? pool.pool.for_total : pool.pool.against_total
          const loserPool = success ? pool.pool.against_total : pool.pool.for_total
          
          const feeAmount = loserPool * fee
          const distributableAmount = loserPool - feeAmount

          const payouts = []
          pool.stakes.forEach(stake => {
            if (stake.side === winnerSide) {
              const payout = stake.amount + (distributableAmount * (stake.amount / winnerPool))
              payouts.push({
                user_id: stake.user_id,
                handle: stake.handle,
                wallet: stake.wallet,
                side: stake.side,
                principal: stake.amount,
                winnings: payout - stake.amount,
                total_payout: payout,
                tx_id: `payout_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
              })
            } else {
              payouts.push({
                user_id: stake.user_id,
                handle: stake.handle,
                wallet: stake.wallet,
                side: stake.side,
                principal: stake.amount,
                winnings: 0,
                total_payout: 0,
                tx_id: null
              })
            }
          })

          pool.settlement.payouts = payouts
          pool.settlement.fee_collected = feeAmount
          pool.settlement.total_distributed = distributableAmount
          pool.status = 'settled'

          allPools[poolIndex] = pool
          localStorage.setItem('gladiatorPools', JSON.stringify(allPools))

          const challengerPayout = payouts.find(p => p.user_id === pool.challenger.user_id)
          if (success) {
            alert(`🏆 VICTORY! Pool settled successfully!\n\nYou won ${challengerPayout.total_payout.toFixed(3)} SOL (${challengerPayout.winnings.toFixed(3)} profit)\n\nVerification: ${method === 'api_verified' ? 'API Verified ✅' : 'Manual Report'}`)
          } else {
            alert(`😔 Pool settled. You lost ${challengerPayout.principal} SOL.\n\nSpectators who bet AGAINST you have been paid out.\n\nVerification: ${method === 'api_verified' ? 'API Verified ✅' : 'Manual Report'}`)
          }
        }
      } else {
        // Handle confidence bet result
        const allBets = JSON.parse(localStorage.getItem('activeBets') || '[]')
        const betIndex = allBets.findIndex(b => b.id === bet.id)
        
        if (betIndex !== -1) {
          const updatedBet = {
            ...allBets[betIndex],
            status: success ? 'won' : 'lost',
            finalAmount: success ? bet.potentialWinnings : 0,
            completedAt: new Date().toISOString(),
            verificationMethod: method,
            verificationData: verificationResult
          }
          
          allBets[betIndex] = updatedBet
          localStorage.setItem('activeBets', JSON.stringify(allBets))
          
          if (success) {
            alert(`🏆 Confidence bet won! You earned ${bet.potentialWinnings.toFixed(3)} SOL\n\nVerification: ${method === 'api_verified' ? 'API Verified ✅' : 'Manual Report'}`)
          } else {
            alert(`😔 Confidence bet lost. You lost ${bet.betAmount} SOL.\n\nVerification: ${method === 'api_verified' ? 'API Verified ✅' : 'Manual Report'}`)
          }
        }
      }

      // Navigate back to dashboard
      navigate('/')
      
    } catch (error) {
      console.error('Result submission error:', error)
      alert('❌ Failed to submit result: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!bet) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center py-12">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Bet Not Found</h2>
          <p className="text-gray-400 mb-6">The bet you're trying to report could not be found.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <button
          onClick={() => navigate('/')}
          className="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">📊 Report Results</h1>
          <p className="text-gray-400">
            Report the outcome of your {bet.type === 'gladiator_pool' ? 'Gladiator Pool' : 'confidence bet'}
          </p>
        </div>
      </div>

      {/* Bet Details */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">
          {bet.type === 'gladiator_pool' ? '🏛️ Gladiator Pool' : '🎯 Confidence Bet'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Game & Objective</h3>
            <p className="text-white font-medium">{bet.game}</p>
            <p className="text-gray-300">{bet.outcome}</p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Stake & Potential</h3>
            <p className="text-white">{bet.betAmount} SOL staked</p>
            <p className="text-green-400">{bet.potentialWinnings?.toFixed(3)} SOL potential</p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-400 mb-2">Details</h3>
            {bet.confidence && (
              <p className="text-purple-400">{Math.round(bet.confidence * 100)}% confidence</p>
            )}
            <p className="text-gray-400 text-sm">
              Created: {new Date(bet.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* API Verification Section */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">🤖 Automatic Verification</h2>
        <p className="text-gray-400 mb-6">
          Let Cyber Caesar check your recent matches automatically using Tracker.gg API
        </p>

        {!verificationResult && (
          <button
            onClick={verifyWithAPI}
            disabled={verifying || !userProfile?.trackerUsername}
            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            {verifying ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Checking your recent matches...</span>
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                <span>Verify with API</span>
              </>
            )}
          </button>
        )}

        {verificationResult && (
          <div className={`p-4 rounded-lg ${
            verificationResult.success && verificationResult.verification.verified
              ? 'bg-green-500/10 border border-green-500/20'
              : 'bg-red-500/10 border border-red-500/20'
          }`}>
            {verificationResult.success && verificationResult.verification.verified ? (
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-6 h-6 text-green-400 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-green-400 mb-2">✅ Verification Successful!</h3>
                  <p className="text-green-300 mb-3">{verificationResult.verification.reason}</p>
                  <div className="bg-green-500/10 rounded p-3 text-sm">
                    <p className="text-green-200">
                      <strong>Match Found:</strong> {verificationResult.verification.matchData?.mode || 'Recent Match'}
                    </p>
                    <p className="text-green-200">
                      <strong>Performance:</strong> {verificationResult.verification.matchData?.summary || 'Objective achieved'}
                    </p>
                  </div>
                  <p className="text-green-400 text-sm mt-2">
                    Result has been automatically submitted and payouts processed!
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start space-x-3">
                <XCircle className="w-6 h-6 text-red-400 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-400 mb-2">❌ Verification Failed</h3>
                  <p className="text-red-300 mb-3">
                    {verificationResult.verification?.reason || verificationResult.error || 'Could not verify your recent matches'}
                  </p>
                  <p className="text-gray-400 text-sm">
                    You can still report your result manually below.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {!userProfile?.trackerUsername && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-400 mb-2">Profile Setup Required</h3>
                <p className="text-yellow-300 mb-3">
                  You need to set up your Tracker.gg username for automatic verification.
                </p>
                <button
                  onClick={() => navigate('/create-account')}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded-lg transition-colors"
                >
                  Set Up Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Manual Reporting Section */}
      {(!verificationResult || (verificationResult && !verificationResult.verification?.verified)) && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">📝 Manual Reporting</h2>
          <p className="text-gray-400 mb-6">
            If automatic verification failed, you can manually report your result
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => submitResult(true, 'manual')}
              disabled={loading}
              className="p-6 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg transition-colors flex flex-col items-center space-y-2"
            >
              <Trophy className="w-8 h-8" />
              <span className="font-semibold">✅ I Achieved My Goal</span>
              <span className="text-sm text-green-100">Report successful completion</span>
            </button>

            <button
              onClick={() => submitResult(false, 'manual')}
              disabled={loading}
              className="p-6 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors flex flex-col items-center space-y-2"
            >
              <XCircle className="w-8 h-8" />
              <span className="font-semibold">❌ I Didn't Achieve My Goal</span>
              <span className="text-sm text-red-100">Report unsuccessful attempt</span>
            </button>
          </div>

          <div className="mt-6 bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Eye className="w-5 h-5 text-blue-400 mt-0.5" />
              <div className="text-sm">
                <p className="text-blue-400 font-medium mb-1">Fair Play Notice</p>
                <p className="text-gray-300">
                  Manual reports are subject to verification. Dishonest reporting may affect your reputation score.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReportResults
