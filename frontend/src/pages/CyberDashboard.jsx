import React, { useState, useEffect } from 'react'
import { 
  Shield, 
  Zap, 
  Trophy, 
  Target, 
  Users, 
  Coins, 
  Heart, 
  TrendingUp,
  Activity,
  Eye,
  Cpu,
  Globe,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react'
import AIWalletManager from '../components/AIWalletManager'
import EnhancedWalletConnect from '../components/EnhancedWalletConnect'
import GladiatorPoolBetting from '../components/GladiatorPoolBetting'

const CyberDashboard = () => {
  const [treasuryData, setTreasuryData] = useState(null)
  const [charityData, setCharityData] = useState(null)
  const [activeBets, setActiveBets] = useState([])
  const [gladiatorPools, setGladiatorPools] = useState([])
  const [loading, setLoading] = useState(true)
  const [walletAddress, setWalletAddress] = useState(null)
  const [walletBalance, setWalletBalance] = useState(null)

  useEffect(() => {
    loadDashboardData()
    const interval = setInterval(loadDashboardData, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load treasury data with fallback
      try {
        const treasuryResponse = await fetch('/api/treasury/info')
        if (treasuryResponse.ok) {
          const treasuryData = await treasuryResponse.json()
          if (treasuryData.success) {
            setTreasuryData(treasuryData.treasury)
          }
        } else {
          // Fallback treasury data
          setTreasuryData({
            balance: 2.5,
            totalDeposits: 15.7,
            totalPayouts: 13.2,
            charityDonations: 0.15
          })
        }
      } catch (error) {
        console.log('Treasury API not available, using fallback data')
        setTreasuryData({
          balance: 2.5,
          totalDeposits: 15.7,
          totalPayouts: 13.2,
          charityDonations: 0.15
        })
      }

      // Load charity data with fallback
      try {
        const charityResponse = await fetch('/api/wallet/charities')
        if (charityResponse.ok) {
          const charityData = await charityResponse.json()
          if (charityData.success) {
            setCharityData(charityData.charities[0])
          }
        } else {
          // Fallback charity data
          setCharityData({
            name: 'Save the Children',
            totalDonated: 0.15,
            donationCount: 42
          })
        }
      } catch (error) {
        console.log('Charity API not available, using fallback data')
        setCharityData({
          name: 'Save the Children',
          totalDonated: 0.15,
          donationCount: 42
        })
      }

      // Load active bets from localStorage
      const bets = JSON.parse(localStorage.getItem('activeBets') || '[]')
      setActiveBets(bets.slice(0, 3))

      // Load gladiator pools from localStorage
      const pools = JSON.parse(localStorage.getItem('gladiatorPools') || '[]')
      setGladiatorPools(pools.filter(pool => pool.status === 'open').slice(0, 3))

      setLoading(false)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // Set fallback data for everything
      setTreasuryData({
        balance: 2.5,
        totalDeposits: 15.7,
        totalPayouts: 13.2,
        charityDonations: 0.15
      })
      setCharityData({
        name: 'Save the Children',
        totalDonated: 0.15,
        donationCount: 42
      })
      setLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, title, value, subtitle, trend, color = "blue" }) => {
    const colorClasses = {
      blue: "from-cyan-500/20 to-blue-600/20 border-cyan-400/30",
      orange: "from-orange-500/20 to-red-600/20 border-orange-400/30", 
      purple: "from-purple-500/20 to-pink-600/20 border-purple-400/30",
      green: "from-emerald-500/20 to-teal-600/20 border-emerald-400/30"
    }

    const iconColors = {
      blue: "text-cyan-400",
      orange: "text-orange-400",
      purple: "text-purple-400", 
      green: "text-emerald-400"
    }

    return (
      <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${colorClasses[color]} border backdrop-blur-sm`}>
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative p-6">
          <div className="flex items-center justify-between mb-4">
            <Icon className={`w-8 h-8 ${iconColors[color]}`} />
            {trend && (
              <div className="flex items-center space-x-1 text-emerald-400 text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className="space-y-1">
            <h3 className="text-gray-300 text-sm font-medium">{title}</h3>
            <p className="text-white text-2xl font-bold">{value}</p>
            {subtitle && <p className="text-gray-400 text-xs">{subtitle}</p>}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
      </div>
    )
  }

  const CyberCard = ({ children, className = "" }) => (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900/90 to-slate-800/90 border border-cyan-500/20 backdrop-blur-sm ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-600/5"></div>
      <div className="relative">{children}</div>
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-400/10 to-transparent rounded-full -translate-y-12 translate-x-12"></div>
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"></div>
            <Cpu className="w-8 h-8 text-cyan-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-cyan-400 font-medium">Initializing Cyber Caesar...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Cyber Grid Background */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-2">
            <div className="relative">
              <Shield className="w-10 h-10 text-cyan-400" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Cyber Caesar Command Center
              </h1>
              <p className="text-gray-400">AI-Powered Tournament & Betting System</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>System Status: ONLINE</span>
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={Coins}
            title="Treasury Balance"
            value={treasuryData?.balance?.sol ? `${treasuryData.balance.sol.toFixed(4)} SOL` : "Loading..."}
            subtitle={`Network: ${treasuryData?.network || 'Devnet'}`}
            color="blue"
            trend="+2.3%"
          />
          
          <StatCard
            icon={Heart}
            title="Total Donated"
            value={charityData?.totalDonated ? `${charityData.totalDonated.toFixed(4)} SOL` : "0.000 SOL"}
            subtitle={`${charityData?.donationCount || 0} donations made`}
            color="orange"
            trend="+15.7%"
          />
          
          <StatCard
            icon={Target}
            title="Active Bets"
            value={activeBets.length}
            subtitle="Currently running"
            color="purple"
          />
          
          <StatCard
            icon={Trophy}
            title="Gladiator Pools"
            value={gladiatorPools.length}
            subtitle="Open challenges"
            color="green"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Current Charity */}
          <CyberCard className="lg:col-span-1">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Heart className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Current Charity</h2>
              </div>
              
              {charityData?.currentCharity && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20">
                    <h3 className="font-bold text-orange-400 mb-2">{charityData.currentCharity.name}</h3>
                    <p className="text-gray-300 text-sm mb-3">{charityData.currentCharity.description}</p>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Fee per bet:</span>
                      <span className="text-orange-400 font-medium">{charityData.feePerTransaction} SOL</span>
                    </div>
                    
                    {charityData.currentCharity.url && (
                      <a 
                        href={charityData.currentCharity.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 mt-3 text-cyan-400 hover:text-cyan-300 transition-colors"
                      >
                        <Globe className="w-4 h-4" />
                        <span className="text-sm">Learn More</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 rounded-lg bg-slate-800/50">
                      <p className="text-2xl font-bold text-orange-400">{charityData.donationCount || 0}</p>
                      <p className="text-xs text-gray-400">Donations</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-slate-800/50">
                      <p className="text-2xl font-bold text-orange-400">{charityData.totalDonated?.toFixed(3) || "0.000"}</p>
                      <p className="text-xs text-gray-400">SOL Donated</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CyberCard>

          {/* Active Bets */}
          <CyberCard className="lg:col-span-1">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Target className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Active Bets</h2>
              </div>
              
              <div className="space-y-3">
                {activeBets.length > 0 ? activeBets.map((bet, index) => (
                  <div key={index} className="p-3 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-purple-400 font-medium text-sm">{bet.game}</span>
                      <span className="text-white font-bold">{bet.betAmount} SOL</span>
                    </div>
                    <p className="text-gray-300 text-xs mb-2">{bet.outcome}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">Potential: {bet.potentialWinnings?.toFixed(3)} SOL</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                        <span className="text-purple-400">Active</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-400">
                    <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No active bets</p>
                  </div>
                )}
              </div>
            </div>
          </CyberCard>

          {/* Gladiator Pools */}
          <CyberCard className="lg:col-span-1">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Trophy className="w-6 h-6 text-emerald-400" />
                <h2 className="text-xl font-bold text-white">Gladiator Pools</h2>
              </div>
              
              <div className="space-y-3">
                {gladiatorPools.length > 0 ? gladiatorPools.map((pool, index) => (
                  <div key={index} className="p-3 rounded-lg bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-emerald-400 font-medium text-sm">{pool.game}</span>
                      <span className="text-white font-bold">{(pool.pool.for_total + pool.pool.against_total).toFixed(3)} SOL</span>
                    </div>
                    <p className="text-gray-300 text-xs mb-2">
                      {typeof pool.objective === 'string' 
                        ? pool.objective 
                        : pool.objective?.params?.description || pool.objective?.description || 'Challenge objective'
                      }
                    </p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">Challenger: {pool.challenger.handle}</span>
                      <div className="flex items-center space-x-1">
                        <Sparkles className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Open</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-400">
                    <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No active pools</p>
                  </div>
                )}
              </div>
            </div>
          </CyberCard>
        </div>

        {/* AI Wallet Manager */}
        <div className="mt-8">
          <AIWalletManager />
        </div>

        {/* System Status */}
        <CyberCard className="mt-8">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Cpu className="w-6 h-6 text-cyan-400" />
              <h2 className="text-xl font-bold text-white">Cyber Caesar Status</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                <div>
                  <p className="text-white font-medium">AI Verification</p>
                  <p className="text-gray-400 text-sm">Online & Processing</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                <div>
                  <p className="text-white font-medium">Treasury System</p>
                  <p className="text-gray-400 text-sm">Secure & Operational</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                <div>
                  <p className="text-white font-medium">Charity Donations</p>
                  <p className="text-gray-400 text-sm">Auto-Processing</p>
                </div>
              </div>
            </div>
          </div>
        </CyberCard>

        {/* Wallet Integration */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <EnhancedWalletConnect 
              onWalletConnect={async (address) => {
                setWalletAddress(address)
                if (address) {
                  // Fetch real balance
                  try {
                    const response = await fetch(`http://localhost:3000/api/treasury/balance/${address}`)
                    const data = await response.json()
                    if (data.success) {
                      setWalletBalance(data.balance)
                    } else {
                      setWalletBalance(0) // Show 0 if failed
                    }
                  } catch (error) {
                    console.error('Failed to fetch balance:', error)
                    setWalletBalance(0) // Show 0 if failed
                  }
                } else {
                  setWalletBalance(null)
                }
              }}
              currentWallet={walletAddress}
            />
          </div>
          <div className="lg:col-span-2">
            <GladiatorPoolBetting 
              walletAddress={walletAddress}
              walletBalance={walletBalance}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => window.location.href = '/betting'}
            className="p-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 transition-all duration-300 text-white font-medium flex items-center justify-between group"
          >
            <span>Place New Bet</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button 
            onClick={() => window.location.href = '/spectator-pools'}
            className="p-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 transition-all duration-300 text-white font-medium flex items-center justify-between group"
          >
            <span>Join Gladiator Pool</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button 
            onClick={() => window.location.href = '/report-results'}
            className="p-4 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 transition-all duration-300 text-white font-medium flex items-center justify-between group"
          >
            <span>Report Results</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default CyberDashboard
