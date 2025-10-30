import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trophy, Users, DollarSign, Clock, ArrowLeft, Wallet } from 'lucide-react'
import axios from 'axios'
import GameSelector from '../components/GameSelector'
import WalletConnect from '../components/WalletConnect'

const CreateTournament = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedGame, setSelectedGame] = useState(null)
  const [walletAddress, setWalletAddress] = useState(null)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const tournamentData = {
        ...formData,
        created_by: 'demo_user_1', // In a real app, this would be the current user
        wallet_address: walletAddress,
        game_name: selectedGame?.name || 'Counter-Strike 2'
      }

      const response = await axios.post('/api/tournaments', tournamentData)
      navigate(`/tournaments/${response.data.id}`)
    } catch (error) {
      console.error('Error creating tournament:', error)
      alert('Failed to create tournament. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { id: 1, name: 'Game Selection', icon: Gamepad2 },
    { id: 2, name: 'Wallet Connection', icon: Wallet },
    { id: 3, name: 'Tournament Details', icon: Trophy },
    { id: 4, name: 'Review & Create', icon: Clock }
  ]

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
              <p className="text-gray-400">Connect your Phantom wallet to manage tournament funds</p>
            </div>
            <WalletConnect 
              onWalletConnect={handleWalletConnect}
              currentWallet={walletAddress}
            />
            {walletAddress && (
              <div className="text-center">
                <p className="text-green-400 text-sm">✅ Wallet connected successfully!</p>
              </div>
            )}
          </div>
        )
      case 3:
        return renderTournamentDetailsForm()
      case 4:
        return renderReviewStep()
      default:
        return null
    }
  }

  const renderTournamentDetailsForm = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Tournament Details</h2>
        <p className="text-gray-400">Configure your {selectedGame?.name || 'game'} tournament</p>
      </div>
      
      <div className="card p-8">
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
                placeholder="e.g., CS2 Weekly Championship"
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
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Settings</span>
            </h2>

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
                  <option value="single_elimination">Single Elimination</option>
                  <option value="double_elimination">Double Elimination</option>
                  <option value="round_robin">Round Robin</option>
                  <option value="1v1_ladder">1v1 Ladder</option>
                </select>
              </div>
            </div>
          </div>

          {/* Financial Settings */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <DollarSign className="w-5 h-5" />
              <span>Prize & Entry</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Entry Fee (tokens)
                </label>
                <input
                  type="number"
                  name="entry_fee"
                  value={formData.entry_fee}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  min="0"
                  step="0.1"
                  placeholder="0"
                />
                <p className="text-xs text-gray-500 mt-1">Set to 0 for free tournaments</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Prize Pool (tokens)
                </label>
                <input
                  type="number"
                  name="prize_pool"
                  value={formData.prize_pool}
                  onChange={handleInputChange}
                  className="input-field w-full"
                  min="0"
                  step="0.1"
                  placeholder="0"
                />
                <p className="text-xs text-gray-500 mt-1">Additional prize pool beyond entry fees</p>
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Schedule</span>
            </h2>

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

          {/* Preview */}
          <div className="bg-gray-700/30 rounded-lg p-4">
            <h3 className="font-medium text-white mb-3">Tournament Preview</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Players:</span>
                <span className="text-white ml-2">0/{formData.max_players}</span>
              </div>
              <div>
                <span className="text-gray-400">Format:</span>
                <span className="text-white ml-2 capitalize">
                  {formData.format.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Entry Fee:</span>
                <span className="text-white ml-2">{formData.entry_fee} tokens</span>
              </div>
              <div>
                <span className="text-gray-400">Total Prize:</span>
                <span className="text-white ml-2">
                  {formData.prize_pool + (formData.entry_fee * formData.max_players)} tokens
                </span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => navigate('/tournaments')}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1"
              disabled={loading || !formData.name || !formData.description}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </div>
              ) : (
                'Create Tournament'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateTournament
