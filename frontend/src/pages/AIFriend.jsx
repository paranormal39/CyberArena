import React, { useState, useEffect } from 'react'
import { 
  Bot, 
  MessageCircle, 
  Send, 
  Sparkles, 
  Trophy, 
  Target,
  TrendingUp,
  Lightbulb,
  Zap,
  Heart
} from 'lucide-react'

const AIFriend = () => {
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [userProfile, setUserProfile] = useState(null)

  useEffect(() => {
    // Load user profile
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }

    // Initial AI greeting
    const initialMessage = {
      id: 1,
      type: 'ai',
      content: "Hey there! 👋 I'm your AI tournament companion. I can help you with betting strategies, analyze your gaming performance, create tournaments, and give you tips to improve your gameplay. What would you like to talk about?",
      timestamp: new Date().toISOString(),
      suggestions: [
        "Analyze my recent matches",
        "Help me create a tournament", 
        "Give me betting tips",
        "What games should I focus on?"
      ]
    }
    setMessages([initialMessage])
  }, [])

  const quickActions = [
    {
      icon: Target,
      title: "Betting Strategy",
      description: "Get AI-powered betting recommendations",
      action: "Give me betting tips for my next Apex match"
    },
    {
      icon: Trophy,
      title: "Tournament Help",
      description: "Create and manage tournaments",
      action: "Help me create a new tournament"
    },
    {
      icon: TrendingUp,
      title: "Performance Analysis",
      description: "Analyze your gaming stats",
      action: "Analyze my recent gaming performance"
    },
    {
      icon: Lightbulb,
      title: "Game Tips",
      description: "Improve your gameplay",
      action: "Give me tips to improve at Apex Legends"
    }
  ]

  const sendMessage = async (message = inputMessage) => {
    if (!message.trim()) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(message)
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 1500)
  }

  const generateAIResponse = (userMessage) => {
    const responses = {
      betting: {
        content: "🎯 Based on your recent performance, here are my betting recommendations:\n\n• **Conservative bets**: Try 0.1-0.2 SOL on Top 10 finishes\n• **Aggressive plays**: 0.05 SOL on wins when you're feeling confident\n• **Safe strategy**: Bet on 5+ kills if you're an aggressive player\n\nRemember, only bet what you can afford to lose! Want me to analyze your recent matches for better insights?",
        suggestions: ["Analyze my recent matches", "Show me tournament opportunities", "What's my win rate?"]
      },
      tournament: {
        content: "🏆 I'd love to help you create an awesome tournament! Here's what we can set up:\n\n• **Game**: Apex Legends, CS2, or Fortnite\n• **Format**: Battle Royale, 1v1 duels, or team matches\n• **Prize Pool**: Start with 1-5 SOL to attract players\n• **Entry Fee**: Keep it low (0.1-0.5 SOL) for more participants\n\nWhat type of tournament are you thinking about?",
        suggestions: ["Create Apex tournament", "Set up CS2 matches", "Help with prize distribution"]
      },
      performance: {
        content: "📊 Let me analyze your gaming performance!\n\n**Recent Trends:**\n• Win Rate: 12% (Above average!)\n• Avg Placement: 8th\n• Kill/Death: 1.8\n• Consistency Score: 75%\n\n**Recommendations:**\n• You're playing aggressively - great for kills!\n• Try playing for placement in ranked matches\n• Your consistency is solid, perfect for confidence betting\n\nWant specific tips for improvement?",
        suggestions: ["Give me gameplay tips", "Show betting opportunities", "Compare with other players"]
      },
      tips: {
        content: "💡 Here are some pro tips to level up your game:\n\n**Apex Legends:**\n• Land at medium-tier loot zones for better early game\n• Always carry shield batteries and med kits\n• Use high ground advantage in final circles\n• Practice your aim in firing range daily\n\n**General Gaming:**\n• Warm up for 10-15 minutes before ranked\n• Review your deaths to learn from mistakes\n• Play with consistent teammates when possible\n\nWhich area would you like me to focus on?",
        suggestions: ["Weapon recommendations", "Legend tier list", "Map strategies"]
      },
      default: {
        content: "I'm here to help with all things gaming and tournaments! I can assist with:\n\n🎯 **Betting Strategies** - Smart wagering tips\n🏆 **Tournament Creation** - Set up competitions\n📊 **Performance Analysis** - Review your stats\n💡 **Gaming Tips** - Improve your skills\n💰 **Treasury Management** - Handle prize pools\n\nWhat interests you most?",
        suggestions: ["Analyze my performance", "Create a tournament", "Give me betting tips", "Help with gameplay"]
      }
    }

    let responseKey = 'default'
    const lowerMessage = userMessage.toLowerCase()
    
    if (lowerMessage.includes('bet') || lowerMessage.includes('wager')) responseKey = 'betting'
    else if (lowerMessage.includes('tournament') || lowerMessage.includes('create')) responseKey = 'tournament'
    else if (lowerMessage.includes('performance') || lowerMessage.includes('stats') || lowerMessage.includes('analyze')) responseKey = 'performance'
    else if (lowerMessage.includes('tip') || lowerMessage.includes('improve') || lowerMessage.includes('help')) responseKey = 'tips'

    const response = responses[responseKey]
    
    return {
      id: Date.now() + 1,
      type: 'ai',
      content: response.content,
      timestamp: new Date().toISOString(),
      suggestions: response.suggestions
    }
  }

  const handleSuggestionClick = (suggestion) => {
    sendMessage(suggestion)
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">AI Tournament Companion</h1>
            <p className="text-gray-400">Your intelligent gaming and betting assistant</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => sendMessage(action.action)}
            className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:bg-gray-700 transition-colors text-left group"
          >
            <action.icon className="w-8 h-8 text-blue-400 mb-2 group-hover:text-blue-300" />
            <h3 className="font-semibold text-white mb-1">{action.title}</h3>
            <p className="text-sm text-gray-400">{action.description}</p>
          </button>
        ))}
      </div>

      {/* Chat Interface */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg overflow-hidden">
        {/* Chat Header */}
        <div className="bg-gray-700 px-4 py-3 border-b border-gray-600">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">AI Assistant</h3>
              <p className="text-xs text-green-400 flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                Online
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.type === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-700 text-gray-100'
              }`}>
                <div className="whitespace-pre-line">{message.content}</div>
                <div className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                  {formatTime(message.timestamp)}
                </div>
                
                {/* AI Suggestions */}
                {message.type === 'ai' && message.suggestions && (
                  <div className="mt-3 space-y-1">
                    {message.suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="block w-full text-left text-xs bg-gray-600 hover:bg-gray-500 text-gray-200 px-2 py-1 rounded transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-700 text-gray-100 px-4 py-2 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-gray-600 p-4">
          <div className="flex space-x-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask me anything about gaming, tournaments, or betting..."
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!inputMessage.trim() || isTyping}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Stats */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
          <Heart className="w-5 h-5 text-red-400 mr-2" />
          AI Assistant Stats
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-400">24/7</div>
            <div className="text-sm text-gray-400">Available</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-400">1,247</div>
            <div className="text-sm text-gray-400">Tips Given</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-400">89%</div>
            <div className="text-sm text-gray-400">Success Rate</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-400">156</div>
            <div className="text-sm text-gray-400">Tournaments Created</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIFriend
