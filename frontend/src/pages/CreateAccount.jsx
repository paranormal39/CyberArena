import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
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
import WalletConnect from '../components/WalletConnect'
import ElizaAgentChat from '../components/ElizaAgentChat'

const CreateAccount = () => {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [profileImage, setProfileImage] = useState(null)
  const [profileImagePreview, setProfileImagePreview] = useState(null)
  const [steamConnected, setSteamConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState(null)
  const [showSteamId, setShowSteamId] = useState(false)

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    bio: '',
    steamId: '',
    steamUsername: '',
    country: '',
    favoriteGames: [],
    isPrivate: false,
    aiWalletManagement: false,
    notifications: {
      tournaments: true,
      matches: true,
      prizes: true,
      marketing: false
    }
  })

  const [errors, setErrors] = useState({})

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

  const connectSteam = async () => {
    setLoading(true)
    try {
      // Simulate Steam API connection
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock Steam data
      setFormData(prev => ({
        ...prev,
        steamId: '76561198123456789',
        steamUsername: 'ProGamer2024'
      }))
      setSteamConnected(true)
    } catch (error) {
      setErrors(prev => ({ ...prev, steam: 'Failed to connect Steam account' }))
    } finally {
      setLoading(false)
    }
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
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Redirect to dashboard
      navigate('/')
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
            
            <div className="card p-8 max-w-md mx-auto">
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
                    className={`input-field w-full ${errors.username ? 'border-red-500' : ''}`}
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
                    className={`input-field w-full ${errors.email ? 'border-red-500' : ''}`}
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
                    className="input-field w-full"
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
            
            <div className="card p-8 max-w-md mx-auto">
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
                    className="w-full btn-primary flex items-center justify-center space-x-2"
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
                  
                  <div className="bg-gray-700/30 rounded-lg p-4">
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
              <h2 className="text-2xl font-bold text-white mb-2">Wallet Setup</h2>
              <p className="text-gray-400">Connect your wallet or let our AI agent create one for you</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Manual Wallet Connection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Connect Existing Wallet</h3>
                <WalletConnect 
                  onWalletConnect={handleWalletConnect}
                  currentWallet={walletAddress}
                />
                
                {errors.wallet && (
                  <p className="text-red-400 text-sm text-center mt-4">{errors.wallet}</p>
                )}
                
                {walletAddress && (
                  <div className="mt-6 space-y-4">
                    <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                      <div className="flex items-center space-x-2 text-green-400">
                        <Check className="w-4 h-4" />
                        <span className="text-sm font-medium">Wallet Connected Successfully!</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        You can now participate in tournaments with SOL prizes
                      </p>
                    </div>
                    
                    {/* AI Wallet Management Option */}
                    <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-purple-400 mb-1">🤖 AI Wallet Management</h4>
                          <p className="text-xs text-gray-400">
                            Allow our AI agent to manage betting and escrow for you
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            // Enable AI management
                            setFormData(prev => ({
                              ...prev,
                              aiWalletManagement: true
                            }))
                            alert('🤖 AI Wallet Management Enabled!\n\nOur ElizaOS agent can now:\n• Place bets on your behalf\n• Handle escrow transactions\n• Manage tournament entries\n• Optimize your betting strategy\n\nYou can disable this anytime in settings.')
                          }}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors"
                        >
                          Enable AI Management
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* AI Agent Wallet Creation */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">AI Assistant</h3>
                <ElizaAgentChat
                  playerProfile={formData}
                  onWalletCreated={(wallet) => {
                    setWalletAddress(wallet.address)
                    setErrors(prev => ({ ...prev, wallet: null }))
                  }}
                />
              </div>
            </div>

            {/* Skip Option for Free Tournaments */}
            <div className="text-center">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <p className="text-blue-400 text-sm mb-2">
                  💡 <strong>Pro Tip:</strong> You can skip wallet setup and still join free tournaments!
                </p>
                <p className="text-gray-400 text-xs">
                  Free tournaments only require your profile. You can always add a wallet later for paid tournaments.
                </p>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Complete Your Profile</h2>
              <p className="text-gray-400">Add a photo, bio, and customize your gaming profile</p>
            </div>
            
            <div className="card p-8 max-w-2xl mx-auto">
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
                      className="absolute -bottom-1 -right-1 w-8 h-8 bg-gaming-600 rounded-full flex items-center justify-center hover:bg-gaming-700 transition-colors"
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
                    className="input-field w-full h-24 resize-none"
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
                            ? 'border-gaming-500 bg-gaming-500/20 text-white'
                            : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-2xl mb-1">{game.icon}</div>
                        <div className="text-xs">{game.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Privacy Settings */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Privacy & Notifications</h3>
                  
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="isPrivate"
                        checked={formData.isPrivate}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-gaming-600 bg-gray-700 border-gray-600 rounded focus:ring-gaming-500"
                      />
                      <span className="text-gray-300">Make my profile private</span>
                    </label>
                    
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="notifications.tournaments"
                        checked={formData.notifications.tournaments}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-gaming-600 bg-gray-700 border-gray-600 rounded focus:ring-gaming-500"
                      />
                      <span className="text-gray-300">Tournament notifications</span>
                    </label>
                    
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="notifications.matches"
                        checked={formData.notifications.matches}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-gaming-600 bg-gray-700 border-gray-600 rounded focus:ring-gaming-500"
                      />
                      <span className="text-gray-300">Match updates</span>
                    </label>
                    
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="notifications.prizes"
                        checked={formData.notifications.prizes}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-gaming-600 bg-gray-700 border-gray-600 rounded focus:ring-gaming-500"
                      />
                      <span className="text-gray-300">Prize notifications</span>
                    </label>
                    
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="notifications.marketing"
                        checked={formData.notifications.marketing}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-gaming-600 bg-gray-700 border-gray-600 rounded focus:ring-gaming-500"
                      />
                      <span className="text-gray-300">Marketing emails</span>
                    </label>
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
    <div className="max-w-4xl mx-auto space-y-8 fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text mb-4">Create Your Account</h1>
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
                isActive ? 'bg-gaming-600 text-white' :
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
          className="flex items-center space-x-2 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {currentStep < 4 ? (
          <button
            onClick={nextStep}
            className="flex items-center space-x-2 btn-primary"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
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

export default CreateAccount
