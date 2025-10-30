import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Wallet, Trophy, Gamepad2, Sparkles } from 'lucide-react'
import ElizaAgentService from '../services/ElizaAgentService'

const ElizaAgentChat = ({ playerProfile, onWalletCreated, onTournamentRecommendation }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'agent',
      content: `🎮 Hey ${playerProfile?.username || 'Player'}! I'm your tournament assistant. I can help you join tournaments, create wallets, or answer any gaming questions!`,
      timestamp: new Date(),
      suggestions: [
        'Show me free tournaments',
        'Create a wallet for me',
        'What games are supported?',
        'How do tournaments work?'
      ]
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isCreatingWallet, setIsCreatingWallet] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const addMessage = (type, content, suggestions = []) => {
    const newMessage = {
      id: Date.now(),
      type,
      content,
      timestamp: new Date(),
      suggestions
    }
    setMessages(prev => [...prev, newMessage])
  }

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim()) return

    // Add user message
    addMessage('user', message)
    setInputMessage('')
    setIsTyping(true)

    try {
      // Handle special commands
      if (message.toLowerCase().includes('create wallet') || message.toLowerCase().includes('create a wallet')) {
        await handleCreateWallet()
        return
      }

      if (message.toLowerCase().includes('free tournaments') || message.toLowerCase().includes('show tournaments')) {
        await handleShowFreeTournaments()
        return
      }

      if (message.toLowerCase().includes('recommendations') || message.toLowerCase().includes('recommend')) {
        await handleGetRecommendations()
        return
      }

      // Regular chat with Eliza agent
      const response = await ElizaAgentService.chatWithAgent(message, playerProfile)
      
      if (response.success) {
        addMessage('agent', response.reply, response.suggestions)
      } else {
        addMessage('agent', response.reply || 'Sorry, I encountered an error. Please try again.')
      }
    } catch (error) {
      console.error('Chat error:', error)
      addMessage('agent', '🤖 Oops! I encountered an issue. Please try again in a moment.')
    } finally {
      setIsTyping(false)
    }
  }

  const handleCreateWallet = async () => {
    setIsCreatingWallet(true)
    addMessage('agent', '🔐 Creating a secure wallet for you... This will take a moment.')

    try {
      const result = await ElizaAgentService.createPlayerWallet(playerProfile)
      
      if (result.success) {
        addMessage('agent', result.message)
        addMessage('agent', `💰 Your new wallet address: ${result.wallet.address.slice(0, 8)}...${result.wallet.address.slice(-8)}`)
        addMessage('agent', '🎯 You can now join paid tournaments! Your wallet starts with 0 SOL - you can add funds or participate in free tournaments to earn your first tokens.', [
          'Show me paid tournaments',
          'How do I add funds?',
          'Find free tournaments'
        ])
        
        // Notify parent component
        onWalletCreated?.(result.wallet)
      } else {
        addMessage('agent', result.message || 'Failed to create wallet. Please try again.')
      }
    } catch (error) {
      addMessage('agent', '❌ Sorry, I couldn\'t create your wallet right now. Please try again later.')
    } finally {
      setIsCreatingWallet(false)
      setIsTyping(false)
    }
  }

  const handleShowFreeTournaments = async () => {
    addMessage('agent', '🆓 Here are the current free tournaments you can join with just your profile!')
    
    // Mock free tournaments
    const freeTournaments = [
      {
        name: 'CS2 Community Cup',
        game: 'Counter-Strike 2',
        players: '12/16',
        startTime: 'Tomorrow 7 PM',
        prize: 'Community Recognition'
      },
      {
        name: 'Friday Night Casual',
        game: 'Counter-Strike 2', 
        players: '6/8',
        startTime: 'Friday 8 PM',
        prize: 'Winner Badge'
      }
    ]

    let tournamentList = freeTournaments.map(t => 
      `🎮 **${t.name}**\n   ${t.game} • ${t.players} • ${t.startTime}\n   Prize: ${t.prize}`
    ).join('\n\n')

    addMessage('agent', tournamentList, [
      'Register for CS2 Community Cup',
      'Register for Friday Night Casual',
      'Show paid tournaments',
      'Create a wallet'
    ])
  }

  const handleGetRecommendations = async () => {
    addMessage('agent', '🎯 Let me find tournaments perfect for you...')
    
    try {
      const result = await ElizaAgentService.getTournamentRecommendations(playerProfile)
      
      if (result.success && result.recommendations.length > 0) {
        addMessage('agent', result.message)
        
        const recList = result.recommendations.map(rec => 
          `🏆 **${rec.name}**\n   ${rec.game} • Entry: ${rec.entryFee} SOL • Prize: ${rec.prizePool} SOL\n   ${rec.reason}`
        ).join('\n\n')
        
        addMessage('agent', recList, [
          'Register for recommended tournament',
          'Show more tournaments',
          'Explain tournament rules'
        ])
      } else {
        addMessage('agent', 'No tournaments match your preferences right now. Check back soon!', [
          'Show all tournaments',
          'Update my game preferences'
        ])
      }
    } catch (error) {
      addMessage('agent', '🤔 I\'m having trouble finding recommendations. Please try again.')
    } finally {
      setIsTyping(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion)
  }

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <div className="card h-96 flex flex-col">
      {/* Header */}
      <div className="flex items-center space-x-3 p-4 border-b border-gray-700">
        <div className="w-8 h-8 bg-gaming-600 rounded-full flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-white">Eliza Tournament Assistant</h3>
          <p className="text-xs text-gray-400">AI-powered tournament coordinator</p>
        </div>
        <div className="ml-auto">
          <Sparkles className="w-4 h-4 text-gaming-400" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              message.type === 'user' 
                ? 'bg-gaming-600 text-white' 
                : 'bg-gray-700 text-gray-100'
            }`}>
              <div className="flex items-start space-x-2">
                {message.type === 'agent' && (
                  <Bot className="w-4 h-4 text-gaming-400 mt-0.5 flex-shrink-0" />
                )}
                {message.type === 'user' && (
                  <User className="w-4 h-4 text-white mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <p className="text-sm whitespace-pre-line">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">{formatTime(message.timestamp)}</p>
                </div>
              </div>
              
              {/* Suggestions */}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-3 space-y-1">
                  {message.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="block w-full text-left text-xs bg-gray-600/50 hover:bg-gray-600 text-gray-300 hover:text-white px-2 py-1 rounded transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-700 text-gray-100 px-4 py-2 rounded-lg max-w-xs">
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-gaming-400" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gaming-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gaming-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gaming-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Wallet creation indicator */}
        {isCreatingWallet && (
          <div className="flex justify-start">
            <div className="bg-purple-600/20 border border-purple-500/30 text-purple-300 px-4 py-2 rounded-lg max-w-xs">
              <div className="flex items-center space-x-2">
                <Wallet className="w-4 h-4 animate-pulse" />
                <span className="text-sm">Creating secure wallet...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask me about tournaments, wallets, or gaming..."
            className="flex-1 input-field text-sm"
            disabled={isTyping || isCreatingWallet}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isTyping || isCreatingWallet}
            className="btn-primary p-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        
        {/* Quick actions */}
        <div className="flex flex-wrap gap-2 mt-2">
          <button
            onClick={() => handleSendMessage('Show me free tournaments')}
            className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
            disabled={isTyping}
          >
            <Trophy className="w-3 h-3 inline mr-1" />
            Free Tournaments
          </button>
          <button
            onClick={() => handleSendMessage('Create a wallet for me')}
            className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
            disabled={isTyping}
          >
            <Wallet className="w-3 h-3 inline mr-1" />
            Create Wallet
          </button>
          <button
            onClick={() => handleSendMessage('What games are supported?')}
            className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors"
            disabled={isTyping}
          >
            <Gamepad2 className="w-3 h-3 inline mr-1" />
            Games
          </button>
        </div>
      </div>
    </div>
  )
}

export default ElizaAgentChat
