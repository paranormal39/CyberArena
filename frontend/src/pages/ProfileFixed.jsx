import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  User, 
  Wallet, 
  Trophy, 
  Target,
  Calendar,
  MapPin,
  Edit,
  ExternalLink,
  Copy,
  CheckCircle,
  Star,
  Gamepad2,
  TrendingUp,
  Shield,
  Clock,
  Award,
  RefreshCw,
  Bot,
  Zap,
  LogOut,
  Plus,
  Download,
  Sparkles
} from 'lucide-react'

const ProfileFixed = () => {
  const [userData, setUserData] = useState(null)
  const [steamData, setSteamData] = useState(null)
  const [walletData, setWalletData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState('')
  const [refreshingWallet, setRefreshingWallet] = useState(false)
  const [showWalletOptions, setShowWalletOptions] = useState(false)
  const [connectingWallet, setConnectingWallet] = useState(false)

  useEffect(() => {
    loadProfileData()
  }, [])

  const loadProfileData = async () => {
    try {
      // Load user data from localStorage (from account creation)
      const savedUserData = localStorage.getItem('userProfile')
      if (savedUserData) {
        const parsedData = JSON.parse(savedUserData)
        setUserData(parsedData)

        // Load Steam data if available
        if (parsedData.steamId) {
          await loadSteamData(parsedData.steamId)
        }

        // Load wallet data if available
        if (parsedData.walletAddress) {
          await loadWalletData(parsedData.walletAddress)
        }
      } else {
        // Mock data for demo if no saved data
        setUserData({
          username: 'Paranormal09',
          email: 'player@example.com',
          steamId: '76561198052699931',
          steamUsername: 'Paranormal09',
          walletAddress: 'DsVmA5hWGAnPs2btLnuAaLF2jjFP1jo3xWgvsQxH7xJv',
          favoriteGames: ['cs2', 'valorant'],
          bio: 'Competitive CS2 player looking for tournaments',
          country: 'United States'
        })
        await loadSteamData('76561198052699931')
        await loadWalletData('DsVmA5hWGAnPs2btLnuAaLF2jjFP1jo3xWgvsQxH7xJv')
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSteamData = async (steamId) => {
    try {
      const [profileResponse, statsResponse, ownershipResponse] = await Promise.all([
        fetch(`/api/steam/player/${steamId}`),
        fetch(`/api/steam/cs2-stats/${steamId}`),
        fetch(`/api/steam/owns-game/${steamId}/730`)
      ])

      const [profileData, statsData, ownershipData] = await Promise.all([
        profileResponse.json(),
        statsResponse.json(),
        ownershipResponse.json()
      ])

      setSteamData({
        profile: profileData.success ? profileData.data : null,
        stats: statsData.success ? statsData.data : null,
        ownership: ownershipData
      })
    } catch (error) {
      console.error('Error loading Steam data:', error)
    }
  }

  const loadWalletData = async (walletAddress) => {
    try {
      // Fetch real wallet data from treasury API
      const response = await fetch(`http://localhost:3000/api/treasury/wallet-stats/${walletAddress}`)
      
      if (response.ok) {
        const walletStats = await response.json()
        if (walletStats.success) {
          setWalletData({
            address: walletAddress,
            balance: walletStats.balance || 0,
            transactions: walletStats.transactionCount || 0,
            lastActivity: walletStats.lastActivity ? new Date(walletStats.lastActivity) : new Date(),
            nfts: walletStats.nftCount || 0,
            network: walletStats.network || 'devnet'
          })
        } else {
          throw new Error('Failed to fetch wallet stats')
        }
      } else {
        throw new Error('Wallet API unavailable')
      }
    } catch (error) {
      console.error('Error loading wallet data:', error)
      // Fallback to mock data if API fails
      setWalletData({
        address: walletAddress,
        balance: 0.0, // SOL
        transactions: 0,
        lastActivity: new Date(),
        nfts: 0,
        network: 'devnet',
        error: 'Unable to fetch real-time data'
      })
    }
  }

  const refreshWalletData = async () => {
    if (!userData?.walletAddress) return
    
    setRefreshingWallet(true)
    try {
      await loadWalletData(userData.walletAddress)
    } catch (error) {
      console.error('Error refreshing wallet:', error)
    } finally {
      setRefreshingWallet(false)
    }
  }

  const disconnectWallet = async () => {
    try {
      // Disconnect from Phantom if connected
      if (window.solana && userData?.walletType !== 'ai_managed') {
        await window.solana.disconnect()
      }
      
      // Clear wallet data from user profile
      const updatedUserData = { ...userData }
      delete updatedUserData.walletAddress
      delete updatedUserData.walletType
      delete updatedUserData.aiWalletPrivateKey
      
      setUserData(updatedUserData)
      setWalletData(null)
      localStorage.setItem('userProfile', JSON.stringify(updatedUserData))
      
      alert('✅ Wallet disconnected successfully!')
    } catch (error) {
      console.error('Error disconnecting wallet:', error)
      alert('Failed to disconnect wallet')
    }
  }

  const connectPhantomWallet = async () => {
    if (!window.solana || !window.solana.isPhantom) {
      window.open('https://phantom.app/', '_blank')
      return
    }

    setConnectingWallet(true)
    try {
      const response = await window.solana.connect()
      const address = response.publicKey.toString()
      
      const updatedUserData = {
        ...userData,
        walletAddress: address,
        walletType: 'phantom'
      }
      
      setUserData(updatedUserData)
      localStorage.setItem('userProfile', JSON.stringify(updatedUserData))
      await loadWalletData(address)
      setShowWalletOptions(false)
      
      alert(`🦄 Phantom wallet connected!\nAddress: ${address.slice(0, 8)}...${address.slice(-8)}`)
    } catch (error) {
      console.error('Failed to connect Phantom wallet:', error)
      alert('Failed to connect Phantom wallet')
    } finally {
      setConnectingWallet(false)
    }
  }

  const createAIWallet = async () => {
    setConnectingWallet(true)
    try {
      console.log('🤖 Creating AI-managed wallet...')
      
      const response = await fetch('http://localhost:3000/api/treasury/create-wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletType: 'ai_managed',
          userProfile: userData
        })
      })

      const walletData = await response.json()
      
      if (walletData.success) {
        const address = walletData.walletAddress
        
        const updatedUserData = {
          ...userData,
          walletAddress: address,
          walletType: 'ai_managed',
          aiWalletPrivateKey: walletData.privateKey
        }
        
        setUserData(updatedUserData)
        localStorage.setItem('userProfile', JSON.stringify(updatedUserData))
        await loadWalletData(address)
        setShowWalletOptions(false)
        
        alert(`🤖 AI Wallet Created Successfully!\n\nAddress: ${address.slice(0, 8)}...${address.slice(-8)}\n\nYour AI agent will manage this wallet automatically!`)
      } else {
        throw new Error(walletData.message || 'Failed to create AI wallet')
      }
    } catch (error) {
      console.error('Error creating AI wallet:', error)
      alert(`Failed to create AI wallet: ${error.message}`)
    } finally {
      setConnectingWallet(false)
    }
  }

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(''), 2000)
  }

  const formatAddress = (address) => {
    if (!address) return ''
    return `${address.slice(0, 8)}...${address.slice(-8)}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gaming-500"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <div className="flex items-start space-x-6">
          {/* Profile Picture */}
          <div className="relative">
            <div className="w-24 h-24 bg-gray-700 rounded-full overflow-hidden">
              {steamData?.profile?.avatar ? (
                <img 
                  src={steamData.profile.avatar} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-gray-400 m-6" />
              )}
            </div>
            {steamData?.profile && (
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <Gamepad2 className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-3xl font-bold text-white">
                {steamData?.profile?.username || userData?.username || 'Player'}
              </h1>
              {steamData?.profile?.visibility === 'public' && (
                <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Verified</span>
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-400 mb-4">
              {steamData?.profile?.level && (
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4" />
                  <span>Level {steamData.profile.level}</span>
                </div>
              )}
              {userData?.country && (
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{userData.country}</span>
                </div>
              )}
              {steamData?.profile?.created && (
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>Steam since {new Date(steamData.profile.created).getFullYear()}</span>
                </div>
              )}
            </div>

            <p className="text-gray-300 mb-4">
              {userData?.bio || 'Competitive gamer looking for tournaments and challenges.'}
            </p>

            <div className="flex items-center space-x-3">
              <Link
                to="/profile/edit"
                className="btn-secondary text-sm flex items-center space-x-2"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Profile</span>
              </Link>
              {steamData?.profile?.profileUrl && (
                <a
                  href={steamData.profile.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm flex items-center space-x-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Steam Profile</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">0</p>
              <p className="text-sm text-gray-400">Tournaments Won</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {steamData?.stats?.totalWins || 0}
              </p>
              <p className="text-sm text-gray-400">CS2 Wins</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {steamData?.stats?.kdr?.toFixed(2) || '0.00'}
              </p>
              <p className="text-sm text-gray-400">K/D Ratio</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">
                {steamData?.ownership?.playtime || 0}h
              </p>
              <p className="text-sm text-gray-400">CS2 Playtime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Connected Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Steam Account */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              <Gamepad2 className="w-5 h-5 text-blue-400" />
              <span>Steam Account</span>
            </h3>
            {steamData?.profile && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                Connected
              </span>
            )}
          </div>
          
          {steamData?.profile ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Username:</span>
                <span className="text-white font-medium">{steamData.profile.username}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Level:</span>
                <span className="text-white">{steamData.profile.level}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Steam ID:</span>
                <div className="flex items-center space-x-2">
                  <span className="text-white font-mono text-sm">
                    {formatAddress(steamData.profile.steamId)}
                  </span>
                  <button
                    onClick={() => copyToClipboard(steamData.profile.steamId, 'steam')}
                    className="text-gray-400 hover:text-white"
                  >
                    {copied === 'steam' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">CS2 Owned:</span>
                <span className={`text-sm ${steamData.ownership?.owns ? 'text-green-400' : 'text-red-400'}`}>
                  {steamData.ownership?.owns ? '✅ Yes' : '❌ No'}
                </span>
              </div>
              {steamData.ownership?.owns && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Playtime:</span>
                  <span className="text-white">{steamData.ownership.playtime} hours</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <Gamepad2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 mb-4">Steam account not connected</p>
              <Link to="/create-account" className="btn-primary text-sm">
                Connect Steam
              </Link>
            </div>
          )}
        </div>

        {/* Wallet */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
              {userData?.walletType === 'ai_managed' ? (
                <Bot className="w-5 h-5 text-blue-400" />
              ) : (
                <Wallet className="w-5 h-5 text-purple-400" />
              )}
              <span>
                {userData?.walletType === 'ai_managed' ? 'AI Managed Wallet' : 'Solana Wallet'}
              </span>
            </h3>
            <div className="flex items-center space-x-2">
              {walletData ? (
                <>
                  <button
                    onClick={refreshWalletData}
                    disabled={refreshingWallet}
                    className="p-1 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
                    title="Refresh wallet data"
                  >
                    <RefreshCw className={`w-4 h-4 ${refreshingWallet ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={disconnectWallet}
                    className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                    title="Disconnect wallet"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full flex items-center space-x-1">
                    {userData?.walletType === 'ai_managed' && <Bot className="w-3 h-3" />}
                    <span>Connected</span>
                  </span>
                </>
              ) : (
                <button
                  onClick={() => setShowWalletOptions(true)}
                  className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-full transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Connect</span>
                </button>
              )}
            </div>
          </div>
          
          {walletData ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Balance:</span>
                <span className="text-white font-medium">{walletData.balance} SOL</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Address:</span>
                <div className="flex items-center space-x-2">
                  <span className="text-white font-mono text-sm">
                    {formatAddress(walletData.address)}
                  </span>
                  <button
                    onClick={() => copyToClipboard(walletData.address, 'wallet')}
                    className="text-gray-400 hover:text-white"
                  >
                    {copied === 'wallet' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Transactions:</span>
                <span className="text-white">{walletData.transactions}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">NFTs:</span>
                <span className="text-white">{walletData.nfts}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Network:</span>
                <span className="text-white capitalize">{walletData.network || 'devnet'}</span>
              </div>
              {walletData.error && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-2">
                  <p className="text-yellow-400 text-xs">{walletData.error}</p>
                </div>
              )}
              {userData?.walletType === 'ai_managed' && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                  <div className="flex items-start space-x-2">
                    <Bot className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-300">
                      <p className="font-medium mb-1">AI Managed Features:</p>
                      <ul className="space-y-1">
                        <li>• Automatic transaction handling</li>
                        <li>• Smart fee optimization</li>
                        <li>• Tournament prize distribution</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : showWalletOptions ? (
            <div className="space-y-4">
              <div className="text-center">
                <h4 className="text-lg font-semibold text-white mb-2">Choose Wallet Option</h4>
                <p className="text-gray-400 text-sm">Select how you'd like to connect your wallet</p>
              </div>

              {/* Phantom Wallet Option */}
              <div className="bg-gray-700/50 border border-gray-600 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Wallet className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <h5 className="font-semibold text-white mb-1">Phantom Wallet</h5>
                    <p className="text-sm text-gray-400 mb-3">
                      Use your own Phantom wallet for full control
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={connectPhantomWallet}
                        disabled={connectingWallet}
                        className="flex items-center space-x-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg transition-colors text-sm"
                      >
                        {connectingWallet ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <Wallet className="w-3 h-3" />
                            <span>Connect Phantom</span>
                          </>
                        )}
                      </button>
                      {(!window.solana || !window.solana.isPhantom) && (
                        <a
                          href="https://phantom.app/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-1 px-3 py-2 text-purple-400 hover:text-purple-300 border border-purple-400/30 rounded-lg transition-colors text-sm"
                        >
                          <Download className="w-3 h-3" />
                          <span>Install</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Managed Wallet Option */}
              <div className="bg-gray-700/50 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h5 className="font-semibold text-white">AI Agent Wallet</h5>
                      <Sparkles className="w-4 h-4 text-blue-400" />
                    </div>
                    <p className="text-sm text-gray-400 mb-3">
                      Let our AI create and manage a wallet for you
                    </p>
                    <button
                      onClick={createAIWallet}
                      disabled={connectingWallet}
                      className="flex items-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors text-sm"
                    >
                      {connectingWallet ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          <span>Creating...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3 h-3" />
                          <span>Create AI Wallet</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => setShowWalletOptions(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white border border-gray-600 rounded-lg transition-colors text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <Wallet className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 mb-4">No wallet connected</p>
              <button
                onClick={() => setShowWalletOptions(true)}
                className="btn-primary text-sm"
              >
                Connect Wallet
              </button>
            </div>
          )}
        </div>
      </div>

      {/* CS2 Stats */}
      {steamData?.stats && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
            <Award className="w-5 h-5 text-orange-400" />
            <span>Counter-Strike 2 Statistics</span>
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{steamData.stats.totalKills?.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-400">Total Kills</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{steamData.stats.totalDeaths?.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-400">Total Deaths</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{steamData.stats.headshotPercentage?.toFixed(1) || 0}%</p>
              <p className="text-sm text-gray-400">Headshot %</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{steamData.stats.winRate?.toFixed(1) || 0}%</p>
              <p className="text-sm text-gray-400">Win Rate</p>
            </div>
          </div>
        </div>
      )}

      {/* Tournament History */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <span>Tournament History</span>
        </h3>
        
        <div className="text-center py-8">
          <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">No tournaments played yet</p>
          <Link to="/tournaments" className="btn-primary">
            Browse Tournaments
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ProfileFixed
