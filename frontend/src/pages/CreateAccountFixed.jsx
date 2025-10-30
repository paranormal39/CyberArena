import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { 
  User, 
  Wallet, 
  Camera, 
  Upload, 
  Gamepad2, 
  Check, 
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff
} from 'lucide-react'

const CreateAccountFixed = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const fileInputRef = useRef(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [profileImage, setProfileImage] = useState(null)
  const [profileImagePreview, setProfileImagePreview] = useState(null)
  const [steamConnected, setSteamConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState(null)
  const [showSteamId, setShowSteamId] = useState(false)
  const [steamProfile, setSteamProfile] = useState(null)

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    bio: '',
    steamId: '',
    steamUsername: '',
    country: '',
    favoriteGames: [],
    isPrivate: false,
    notifications: {
      tournaments: true,
      matches: true,
      prizes: true,
      marketing: false
    }
  })

  const [errors, setErrors] = useState({})

  // Handle Steam callback
  useEffect(() => {
    // Check for direct Steam callback parameters
    const steamId = searchParams.get('steam_id')
    const steamConnectedParam = searchParams.get('steam_connected')
    
    // Check for Steam OpenID callback parameters
    const openIdClaimedId = searchParams.get('openid.claimed_id')
    const openIdMode = searchParams.get('openid.mode')
    
    if (steamId && steamConnectedParam === 'true') {
      handleSteamCallback(steamId)
    } else if (openIdClaimedId && openIdMode === 'id_res') {
      // Extract Steam ID from OpenID claimed_id
      const steamIdMatch = openIdClaimedId.match(/\/id\/(\d+)$/)
      if (steamIdMatch) {
        const extractedSteamId = steamIdMatch[1]
        console.log('Steam ID extracted from OpenID:', extractedSteamId)
        handleSteamCallback(extractedSteamId)
      }
    }
  }, [searchParams])

  const handleSteamCallback = async (steamId) => {
    try {
      setLoading(true)
      
      // Get Steam profile data
      const response = await fetch(`/api/steam/player/${steamId}`)
      const profileData = await response.json()
      
      if (profileData.success) {
        setSteamProfile(profileData.data)
        setFormData(prev => ({
          ...prev,
          steamId: profileData.data.steamId,
          steamUsername: profileData.data.username
        }))
        setSteamConnected(true)
        setCurrentStep(2) // Move to Steam step to show connection
        
        // Clear URL params
        navigate('/create-account', { replace: true })
      }
    } catch (error) {
      console.error('Steam callback error:', error)
      setErrors(prev => ({ ...prev, steam: 'Failed to connect Steam account' }))
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { id: 1, name: 'Basic Info', icon: User },
    { id: 2, name: 'Steam Account', icon: Gamepad2 },
    { id: 3, name: 'Wallet Setup', icon: Wallet },
    { id: 4, name: 'Profile Setup', icon: Camera }
  ]

  const games = [
    { id: 'cs2', name: 'Counter-Strike 2', icon: '🔫' },
    { id: 'valorant', name: 'Valorant', icon: '🎯' },
    { id: 'lol', name: 'League of Legends', icon: '⚔️' },
    { id: 'dota2', name: 'Dota 2', icon: '🛡️' },
    { id: 'rocket_league', name: 'Rocket League', icon: '🚗' },
    { id: 'apex', name: 'Apex Legends', icon: '🏃' },
    { id: 'fortnite', name: 'Fortnite', icon: '🏗️' },
    { id: 'overwatch2', name: 'Overwatch 2', icon: '🦸' }
  ]

  const countries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 
    'Spain', 'Italy', 'Netherlands', 'Sweden', 'Norway', 'Denmark',
    'Australia', 'Japan', 'South Korea', 'China', 'Brazil', 'Mexico',
    'Russia', 'Poland', 'Czech Republic', 'Other'
  ]

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }))
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrors(prev => ({ ...prev, image: 'Image must be less than 5MB' }))
        return
      }
      
      setProfileImage(file)
      const reader = new FileReader()
      reader.onload = (e) => setProfileImagePreview(e.target.result)
      reader.readAsDataURL(file)
      setErrors(prev => ({ ...prev, image: null }))
    }
  }

  const handleGameToggle = (gameId) => {
    setFormData(prev => ({
      ...prev,
      favoriteGames: prev.favoriteGames.includes(gameId)
        ? prev.favoriteGames.filter(id => id !== gameId)
        : [...prev.favoriteGames, gameId]
    }))
  }

  const connectSteam = () => {
    // Real Steam OpenID login
    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': `${window.location.origin}/create-account`,
      'openid.realm': window.location.origin,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select'
    })

    // Redirect to Steam login
    window.location.href = `https://steamcommunity.com/openid/login?${params.toString()}`
  }

  const handleWalletConnect = (address) => {
    setWalletAddress(address)
    setErrors(prev => ({ ...prev, wallet: null }))
  }

  const validateStep = (step) => {
    const newErrors = {}
    
    switch (step) {
      case 1:
        if (!formData.username.trim()) newErrors.username = 'Username is required'
        if (!formData.email.trim()) newErrors.email = 'Email is required'
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
          newErrors.email = 'Please enter a valid email'
        }
        break
      case 2:
        if (!steamConnected) newErrors.steam = 'Please connect your Steam account'
        break
      case 3:
        // Wallet is optional for free tournaments
        break
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    if (!validateStep(4)) return
    
    setLoading(true)
    try {
      // Simulate account creation
      const accountData = {
        ...formData,
        walletAddress,
        profileImage: profileImage ? 'uploaded_image.jpg' : null,
        createdAt: new Date().toISOString()
      }
      
      console.log('Creating account:', accountData)
      
      // Save profile data to localStorage
      localStorage.setItem('userProfile', JSON.stringify(accountData))
      
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Redirect to profile to show the completed account
      navigate('/profile')
    } catch (error) {
      setErrors(prev => ({ ...prev, submit: 'Failed to create account. Please try again.' }))
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Basic Information</h2>
              <p className="text-gray-400">Let's start with your basic details</p>
            </div>
            
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md mx-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Username *
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.username ? 'border-red-500' : 'border-gray-600'}`}
                    placeholder="Enter your username"
                  />
                  {errors.username && (
                    <p className="text-red-400 text-sm mt-1">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-500' : 'border-gray-600'}`}
                    placeholder="Enter your email"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-sm mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Country
                  </label>
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select your country</option>
                    {countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Connect Steam Account</h2>
              <p className="text-gray-400">Link your Steam account for game verification</p>
            </div>
            
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md mx-auto">
              {!steamConnected ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <Gamepad2 className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                    <p className="text-gray-300 mb-6">
                      Connect your Steam account to verify game ownership and display your gaming stats
                    </p>
                  </div>
                  
                  <button
                    onClick={connectSteam}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Gamepad2 className="w-5 h-5" />
                        <span>Connect Steam Account</span>
                      </>
                    )}
                  </button>
                  
                  {errors.steam && (
                    <p className="text-red-400 text-sm text-center">{errors.steam}</p>
                  )}
                  
                  <div className="text-center">
                    <p className="text-xs text-gray-500">
                      We only access public profile information
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Steam Connected!</h3>
                  </div>
                  
                  <div className="bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400">Username:</span>
                      <span className="text-white font-medium">{formData.steamUsername}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Steam ID:</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-white font-mono text-sm">
                          {showSteamId ? formData.steamId : '••••••••••••••••'}
                        </span>
                        <button
                          onClick={() => setShowSteamId(!showSteamId)}
                          className="text-gray-400 hover:text-white"
                        >
                          {showSteamId ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setSteamConnected(false)}
                    className="w-full text-sm text-gray-400 hover:text-white"
                  >
                    Disconnect Steam Account
                  </button>
                </div>
              )}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Wallet Setup (Optional)</h2>
              <p className="text-gray-400">Connect a wallet for paid tournaments or skip for free tournaments</p>
            </div>
            
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md mx-auto">
              <div className="space-y-4">
                <div className="text-center">
                  <Wallet className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                  <p className="text-gray-300 mb-6">
                    You can participate in free tournaments without a wallet, or connect one for paid tournaments with crypto prizes.
                  </p>
                </div>
                
                {!walletAddress ? (
                  <div className="space-y-4">
                    <button
                      onClick={() => setWalletAddress('DsVmA5hWGAnPs2btLnuAaLF2jjFP1jo3xWgvsQxH7xJv')}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
                    >
                      <Wallet className="w-5 h-5" />
                      <span>Connect Phantom Wallet</span>
                    </button>
                    
                    <div className="text-center">
                      <p className="text-sm text-gray-400">or</p>
                      <button
                        onClick={nextStep}
                        className="text-blue-400 hover:text-blue-300 text-sm underline"
                      >
                        Skip for now (Free tournaments only)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">Wallet Connected!</h3>
                    </div>
                    
                    <div className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Address:</span>
                        <span className="text-white font-mono text-sm">
                          {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setWalletAddress(null)}
                      className="w-full text-sm text-gray-400 hover:text-white"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Complete Your Profile</h2>
              <p className="text-gray-400">Add a photo, bio, and select your favorite games</p>
            </div>
            
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-2xl mx-auto">
              <div className="space-y-6">
                {/* Profile Picture */}
                <div className="text-center">
                  <div className="relative inline-block">
                    <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center overflow-hidden">
                      {profileImagePreview ? (
                        <img 
                          src={profileImagePreview} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-8 h-8 text-gray-400" />
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
                    >
                      <Camera className="w-4 h-4 text-white" />
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  {errors.image && (
                    <p className="text-red-400 text-sm mt-2">{errors.image}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Upload a profile picture (max 5MB)
                  </p>
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    placeholder="Tell us about yourself, your gaming experience, favorite strategies..."
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.bio.length}/500 characters
                  </p>
                </div>

                {/* Favorite Games */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Favorite Games
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {games.map(game => (
                      <button
                        key={game.id}
                        onClick={() => handleGameToggle(game.id)}
                        className={`p-3 rounded-lg border transition-colors ${
                          formData.favoriteGames.includes(game.id)
                            ? 'border-blue-500 bg-blue-500/20 text-white'
                            : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-2xl mb-1">{game.icon}</div>
                        <div className="text-xs">{game.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Create Your Account</h1>
        <p className="text-gray-400 text-lg">
          Join the tournament platform and start competing for crypto prizes
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = currentStep === step.id
          const isCompleted = currentStep > step.id
          
          return (
            <div key={step.id} className="flex items-center">
              <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 ${
                isActive ? 'bg-blue-600 text-white' :
                isCompleted ? 'bg-green-600 text-white' :
                'bg-gray-700 text-gray-400'
              }`}>
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium hidden md:block">{step.name}</span>
                <span className="text-sm font-medium md:hidden">{step.id}</span>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-gray-600 mx-2" />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Content */}
      <div className="min-h-96">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center max-w-2xl mx-auto">
        <button
          onClick={prevStep}
          disabled={currentStep === 1}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {currentStep < 4 ? (
          <button
            onClick={nextStep}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating Account...</span>
              </div>
            ) : (
              'Create Account'
            )}
          </button>
        )}
      </div>

      {errors.submit && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{errors.submit}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateAccountFixed
