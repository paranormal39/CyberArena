import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Trophy, Plus, User, UserPlus, Bot, Shield, Target, Users, Gamepad2, Swords, FileText, Wallet } from 'lucide-react'

const Navbar = () => {
  const location = useLocation()
  const [userProfile, setUserProfile] = useState(null)

  useEffect(() => {
    // Check if user is signed in
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    }
  }, [location])

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Shield },
    { path: '/betting', label: 'The Arena', icon: Target },
    { path: '/spectator-pools', label: 'Gladiator Pools', icon: Swords },
    { path: '/tournaments', label: 'Tournaments', icon: Trophy },
    { path: '/ai-friend', label: 'Caesar AI', icon: Bot },
  ]

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-cyan-500/20 backdrop-blur-sm relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 relative">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="relative">
                <Shield className="h-8 w-8 text-cyan-400" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <span className="text-white text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Cyber Arena
                </span>
                <div className="text-xs text-gray-400">Powered by Caesar AI</div>
              </div>
            </Link>
          </div>

          {/* Center Navigation */}
          <div className="flex items-center space-x-1 relative z-10">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30 shadow-lg shadow-cyan-500/20'
                      : 'text-gray-300 hover:text-cyan-400 hover:bg-slate-700/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          {/* Right Side - User Actions */}
          <div className="flex items-center space-x-3 relative z-10">
            {/* Create Tournament Button */}
            <Link
              to="/tournaments/create"
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:from-orange-400 hover:to-red-400 transition-all duration-200 shadow-lg shadow-orange-500/20 border border-orange-500/30"
            >
              <Plus className="w-4 h-4" />
              <span>Create Tournament</span>
            </Link>

            {/* User Profile / Sign Up */}
            {userProfile ? (
              <Link
                to="/profile"
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-white rounded-lg transition-all duration-200 border border-slate-500/30"
              >
                <User className="w-4 h-4" />
                <span>{userProfile.username || 'Profile'}</span>
              </Link>
            ) : (
              <Link
                to="/create-account"
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg transition-all duration-200 shadow-lg shadow-cyan-500/20 border border-cyan-500/30"
              >
                <UserPlus className="w-4 h-4" />
                <span>Sign Up</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
