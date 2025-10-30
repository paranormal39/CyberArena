import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  Trophy, 
  Clock, 
  DollarSign, 
  Settings, 
  Gamepad2,
  Target,
  Zap,
  Shield,
  AlertCircle,
  Check
} from 'lucide-react'
import RealSteamService from '../services/RealSteamService'

const Create1v1Tournament = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [errors, setErrors] = useState({})

  const [tournamentData, setTournamentData] = useState({
    name: '',
    description: '',
    game: 'cs2',
    format: 'bo3', // Best of 3
    entryFee: 0,
    prizePool: 0,
    maxPlayers: 2, // Fixed for 1v1
    startTime: '',
    duration: 60, // minutes
    requirements: {
      mustOwnCS2: true,
      minPlaytime: 10, // hours
      minLevel: 5,
      publicProfile: true,
      minWins: 0
    },
    rules: {
      map: 'de_dust2',
      overtime: true,
      pausesAllowed: 2,
      timeoutDuration: 30,
      weaponRestrictions: false,
      anticheat: true
    },
    steamValidation: true
  })

  const maps = [
    { id: 'de_dust2', name: 'Dust 2', image: '🏜️' },
    { id: 'de_mirage', name: 'Mirage', image: '🌆' },
    { id: 'de_inferno', name: 'Inferno', image: '🔥' },
    { id: 'de_cache', name: 'Cache', image: '🏭' },
    { id: 'de_overpass', name: 'Overpass', image: '🌉' },
    { id: 'de_train', name: 'Train', image: '🚂' },
    { id: 'de_nuke', name: 'Nuke', image: '☢️' },
    { id: 'de_vertigo', name: 'Vertigo', image: '🏢' }
  ]

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setTournamentData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
        }
      }))
    } else {
      setTournamentData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
      }))
    }

    // Clear errors
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const validateStep = (step) => {
    const newErrors = {}

    switch (step) {
      case 1:
        if (!tournamentData.name.trim()) newErrors.name = 'Tournament name is required'
        if (!tournamentData.startTime) newErrors.startTime = 'Start time is required'
        if (new Date(tournamentData.startTime) <= new Date()) {
          newErrors.startTime = 'Start time must be in the future'
        }
        break
      case 2:
        // Validation for rules is optional
        break
      case 3:
        if (tournamentData.entryFee < 0) newErrors.entryFee = 'Entry fee cannot be negative'
        if (tournamentData.prizePool < 0) newErrors.prizePool = 'Prize pool cannot be negative'
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const createTournament = async () => {
    if (!validateStep(3)) return

    setLoading(true)
    try {
      // Create tournament
      const response = await fetch('/api/tournaments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...tournamentData,
          type: '1v1',
          createdAt: new Date().toISOString()
        })
      })

      const result = await response.json()

      if (result.success) {
        navigate(`/tournaments/${result.tournamentId}`)
      } else {
        setErrors({ submit: result.message || 'Failed to create tournament' })
      }
    } catch (error) {
      setErrors({ submit: 'Failed to create tournament. Please try again.' })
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
              <h2 className="text-2xl font-bold text-white mb-2">Tournament Details</h2>
              <p className="text-gray-400">Set up your 1v1 CS2 tournament</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tournament Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={tournamentData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-600'}`}
                    placeholder="e.g., Friday Night 1v1 Showdown"
                  />
                  {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={tournamentData.description}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                    placeholder="Describe your tournament..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Format
                  </label>
                  <select
                    name="format"
                    value={tournamentData.format}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="bo1">Best of 1</option>
                    <option value="bo3">Best of 3</option>
                    <option value="bo5">Best of 5</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Start Time *
                  </label>
                  <input
                    type="datetime-local"
                    name="startTime"
                    value={tournamentData.startTime}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.startTime ? 'border-red-500' : 'border-gray-600'}`}
                  />
                  {errors.startTime && <p className="text-red-400 text-sm mt-1">{errors.startTime}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    value={tournamentData.duration}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="30"
                    max="180"
                  />
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-blue-400 mb-2">
                    <Users className="w-4 h-4" />
                    <span className="text-sm font-medium">1v1 Tournament</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    This tournament is limited to 2 players for direct head-to-head competition.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Game Rules & Settings</h2>
              <p className="text-gray-400">Configure the match rules for your tournament</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Map Selection
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {maps.map(map => (
                      <button
                        key={map.id}
                        onClick={() => setTournamentData(prev => ({ ...prev, rules: { ...prev.rules, map: map.id } }))}
                        className={`p-3 rounded-lg border transition-colors ${
                          tournamentData.rules.map === map.id
                            ? 'border-blue-500 bg-blue-500/20 text-white'
                            : 'border-gray-600 bg-gray-700/30 text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <div className="text-lg mb-1">{map.image}</div>
                        <div className="text-xs">{map.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-300">
                    Match Settings
                  </label>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Overtime Enabled</span>
                    <input
                      type="checkbox"
                      name="rules.overtime"
                      checked={tournamentData.rules.overtime}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Anti-Cheat Required</span>
                    <input
                      type="checkbox"
                      name="rules.anticheat"
                      checked={tournamentData.rules.anticheat}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Weapon Restrictions</span>
                    <input
                      type="checkbox"
                      name="rules.weaponRestrictions"
                      checked={tournamentData.rules.weaponRestrictions}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pauses Allowed
                  </label>
                  <input
                    type="number"
                    name="rules.pausesAllowed"
                    value={tournamentData.rules.pausesAllowed}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                    max="5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Timeout Duration (seconds)
                  </label>
                  <input
                    type="number"
                    name="rules.timeoutDuration"
                    value={tournamentData.rules.timeoutDuration}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="15"
                    max="60"
                  />
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-yellow-400 mb-2">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-medium">Steam Requirements</span>
                  </div>
                  <div className="space-y-2 text-xs text-gray-400">
                    <div>• Must own Counter-Strike 2</div>
                    <div>• Minimum 10 hours playtime</div>
                    <div>• Steam level 5 or higher</div>
                    <div>• Public profile for verification</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Prize & Entry</h2>
              <p className="text-gray-400">Set entry fees and prize distribution</p>
            </div>

            <div className="max-w-md mx-auto space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Entry Fee (SOL)
                </label>
                <input
                  type="number"
                  name="entryFee"
                  value={tournamentData.entryFee}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.entryFee ? 'border-red-500' : 'border-gray-600'}`}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
                {errors.entryFee && <p className="text-red-400 text-sm mt-1">{errors.entryFee}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Additional Prize Pool (SOL)
                </label>
                <input
                  type="number"
                  name="prizePool"
                  value={tournamentData.prizePool}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.prizePool ? 'border-red-500' : 'border-gray-600'}`}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
                {errors.prizePool && <p className="text-red-400 text-sm mt-1">{errors.prizePool}</p>}
              </div>

              <div className="bg-gray-700 rounded-lg p-4">
                <h3 className="text-white font-medium mb-3">Prize Breakdown</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Entry Fees (2 players):</span>
                    <span className="text-white">{(tournamentData.entryFee * 2).toFixed(2)} SOL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Additional Prize Pool:</span>
                    <span className="text-white">{tournamentData.prizePool.toFixed(2)} SOL</span>
                  </div>
                  <div className="border-t border-gray-600 pt-2 mt-2">
                    <div className="flex justify-between font-medium">
                      <span className="text-gray-300">Winner Takes:</span>
                      <span className="text-green-400">{(tournamentData.entryFee * 2 + tournamentData.prizePool).toFixed(2)} SOL</span>
                    </div>
                  </div>
                </div>
              </div>

              {tournamentData.entryFee === 0 && tournamentData.prizePool === 0 && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-blue-400 mb-2">
                    <Trophy className="w-4 h-4" />
                    <span className="text-sm font-medium">Free Tournament</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    This will be a free tournament with no entry fee or crypto prizes. Great for practice and community building!
                  </p>
                </div>
              )}
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Create 1v1 Tournament</h1>
        <p className="text-gray-400 text-lg">
          Set up a head-to-head CS2 tournament with Steam verification
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3].map(step => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === step ? 'bg-blue-600 text-white' :
              currentStep > step ? 'bg-green-600 text-white' :
              'bg-gray-700 text-gray-400'
            }`}>
              {currentStep > step ? <Check className="w-4 h-4" /> : step}
            </div>
            {step < 3 && <div className="w-8 h-px bg-gray-600 mx-2" />}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={prevStep}
          disabled={currentStep === 1}
          className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {currentStep < 3 ? (
          <button
            onClick={nextStep}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Next
          </button>
        ) : (
          <button
            onClick={createTournament}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Tournament'}
          </button>
        )}
      </div>

      {errors.submit && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <div className="flex items-center space-x-2 text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{errors.submit}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default Create1v1Tournament
