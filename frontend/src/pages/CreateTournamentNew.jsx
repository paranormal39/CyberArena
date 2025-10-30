import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trophy, Users, DollarSign, Clock, ArrowLeft, Wallet, Gamepad2, ChevronRight, ChevronLeft } from 'lucide-react'
import axios from 'axios'
import GameSelector from '../components/GameSelector'
import EnhancedWalletConnect from '../components/EnhancedWalletConnect'

const CreateTournament = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedGame, setSelectedGame] = useState(null)
  const [walletAddress, setWalletAddress] = useState(null)
  const TREASURY_FEE = 0.005 // SOL
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    max_players: 8,
    entry_fee: 0,
    prize_pool: 0,
    format: 'single_elimination',
    start_time: '',
    game_id: 'cs2'
  })

  const steps = [
    { id: 1, name: 'Game Selection', icon: Gamepad2 },
    { id: 2, name: 'Wallet Connection', icon: Wallet },
    { id: 3, name: 'Tournament Details', icon: Trophy },
    { id: 4, name: 'Review & Create', icon: Clock }
  ]

  const handleInputChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }))
  }

  const handleGameSelect = (game) => {
    setSelectedGame(game)
    setFormData(prev => ({ ...prev, game_id: game.id }))
  }

  const handleWalletConnect = (address) => {
    setWalletAddress(address)
  }

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedGame !== null
      case 2:
        return walletAddress !== null
      case 3:
        return formData.name && formData.description
      default:
        return true
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Step 1: Collect treasury fee
      console.log('💰 Processing treasury fee for tournament creation...')
      
      const feeResponse = await fetch('/api/treasury/collect-fee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorWallet: walletAddress,
          feeAmount: TREASURY_FEE,
          feeType: 'tournament_creation',
          tournamentName: formData.name
        })
      })

      const feeData = await feeResponse.json()
      
      if (!feeData.success) {
        throw new Error(feeData.message || 'Failed to process treasury fee')
      }

      // Step 2: Create tournament
      const tournamentData = {
        ...formData,
        created_by: 'demo_user_1',
        wallet_address: walletAddress,
        game_name: selectedGame?.name || 'Counter-Strike 2',
        treasury_fee_paid: TREASURY_FEE,
        treasury_tx_signature: feeData.signature
      }

      const response = await axios.post('/api/tournaments', tournamentData)
      
      alert(`🏆 Tournament created successfully! Treasury fee of ${TREASURY_FEE} SOL collected. TX: ${feeData.signature?.slice(0, 8)}...`)
      navigate(`/tournaments/${response.data.id}`)
    } catch (error) {
      console.error('Error creating tournament:', error)
      alert(`Failed to create tournament: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <GameSelector 
            selectedGame={selectedGame} 
            onGameSelect={handleGameSelect}
          />
        )
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Connect Your Wallet</h2>
              <p className="text-gray-400">Connect your Phantom wallet or let our AI create one for you</p>
            </div>
            <div className="max-w-md mx-auto">
              <EnhancedWalletConnect 
                onWalletConnect={handleWalletConnect}
                currentWallet={walletAddress}
              />
            </div>
            {walletAddress && (
              <div className="text-center">
                <p className="text-green-400 text-sm">✅ Wallet connected successfully!</p>
              </div>
            )}
          </div>
        )
      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Tournament Details</h2>
              <p className="text-gray-400">Configure your {selectedGame?.name || 'game'} tournament</p>
            </div>
            
            <div className="card p-8 max-w-2xl mx-auto">
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                    <Trophy className="w-5 h-5" />
                    <span>Basic Information</span>
                  </h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Tournament Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="input-field w-full"
                      placeholder={`e.g., ${selectedGame?.name || 'CS2'} Weekly Championship`}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="input-field w-full h-24 resize-none"
                      placeholder="Describe your tournament..."
                      required
                    />
                  </div>
                </div>

                {/* Tournament Settings */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>Settings</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Max Players *
                      </label>
                      <select
                        name="max_players"
                        value={formData.max_players}
                        onChange={handleInputChange}
                        className="input-field w-full"
                        required
                      >
                        <option value={4}>4 Players</option>
                        <option value={8}>8 Players</option>
                        <option value={16}>16 Players</option>
                        <option value={32}>32 Players</option>
                        <option value={64}>64 Players</option>
                        <option value={128}>128 Players</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Tournament Format *
                      </label>
                      <select
                        name="format"
                        value={formData.format}
                        onChange={handleInputChange}
                        className="input-field w-full"
                        required
                      >
                        {selectedGame?.tournamentFormats?.map(format => (
                          <option key={format} value={format.toLowerCase().replace(' ', '_')}>
                            {format}
                          </option>
                        )) || (
                          <>
                            <option value="single_elimination">Single Elimination</option>
                            <option value="double_elimination">Double Elimination</option>
                            <option value="round_robin">Round Robin</option>
                            <option value="1v1_ladder">1v1 Ladder</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Financial Settings */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                    <DollarSign className="w-5 h-5" />
                    <span>Prize & Entry</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Entry Fee (SOL)
                      </label>
                      <input
                        type="number"
                        name="entry_fee"
                        value={formData.entry_fee}
                        onChange={handleInputChange}
                        className="input-field w-full"
                        min="0"
                        step="0.01"
                        placeholder="0"
                      />
                      <p className="text-xs text-gray-500 mt-1">Set to 0 for free tournaments</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Prize Pool (SOL)
                      </label>
                      <input
                        type="number"
                        name="prize_pool"
                        value={formData.prize_pool}
                        onChange={handleInputChange}
                        className="input-field w-full"
                        min="0"
                        step="0.01"
                        placeholder="0"
                      />
                      <p className="text-xs text-gray-500 mt-1">Additional prize pool beyond entry fees</p>
                    </div>
                  </div>
                </div>

                {/* Schedule */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                    <Clock className="w-5 h-5" />
                    <span>Schedule</span>
                  </h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Start Time (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      name="start_time"
                      value={formData.start_time}
                      onChange={handleInputChange}
                      className="input-field w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave empty to start manually</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Review & Create</h2>
              <p className="text-gray-400">Review your tournament settings before creating</p>
            </div>
            
            <div className="card p-8 max-w-2xl mx-auto">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-white mb-3">Game & Format</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Game:</span>
                        <span className="text-white">{selectedGame?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Format:</span>
                        <span className="text-white capitalize">{formData.format.replace('_', ' ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Max Players:</span>
                        <span className="text-white">{formData.max_players}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-white mb-3">Financial</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Entry Fee:</span>
                        <span className="text-white">{formData.entry_fee} SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Prize Pool:</span>
                        <span className="text-white">{formData.prize_pool} SOL</span>
                      </div>
                      <div className="flex justify-between border-t border-gray-700 pt-2">
                        <span className="text-yellow-400">Treasury Fee:</span>
                        <span className="text-yellow-400">{TREASURY_FEE.toFixed(3)} SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Cost:</span>
                        <span className="text-red-400 font-semibold">{TREASURY_FEE.toFixed(3)} SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Potential:</span>
                        <span className="text-green-400 font-semibold">
                          {(formData.prize_pool + (formData.entry_fee * formData.max_players)).toFixed(2)} SOL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-3">Tournament Details</h3>
                  <div className="bg-gray-700/30 rounded-lg p-4">
                    <h4 className="font-medium text-white mb-2">{formData.name}</h4>
                    <p className="text-gray-400 text-sm">{formData.description}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-white mb-3">Wallet</h3>
                  <div className="bg-gray-700/30 rounded-lg p-4">
                    <p className="text-sm text-gray-400">Connected Wallet:</p>
                    <p className="text-white font-mono text-sm">{walletAddress}</p>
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
    <div className="max-w-6xl mx-auto space-y-6 fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate('/tournaments')}
        className="flex items-center space-x-2 text-gaming-400 hover:text-gaming-300 transition-colors duration-200"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Tournaments</span>
      </button>

      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Create Tournament</h1>
        <p className="text-gray-400">Set up a new gaming tournament with crypto prizes</p>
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

      {/* Navigation Buttons */}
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
            disabled={!canProceed()}
            className="flex items-center space-x-2 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading || !canProceed()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating...</span>
              </div>
            ) : (
              `Create Tournament (${TREASURY_FEE.toFixed(3)} SOL)`
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export default CreateTournament
