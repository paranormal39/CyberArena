import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import EnhancedDashboard from './pages/EnhancedDashboard'
import CyberDashboard from './pages/CyberDashboard'
import Tournaments from './pages/Tournaments'
import TournamentDetail from './pages/TournamentDetail'
import Matches from './pages/Matches'
import Players from './pages/Players'
import Games from './pages/Games'
import CreateTournament from './pages/CreateTournamentNew'
import Create1v1Tournament from './pages/Create1v1Tournament'
import CreateAccountFixed from './pages/CreateAccountFixed'
import ProfileFixed from './pages/ProfileFixed'
import BattleRoyaleBetting from './pages/BattleRoyaleBetting'
import SpectatorPools from './pages/SpectatorPools'
import ReportResults from './pages/ReportResults'
import TournamentDashboard from './pages/TournamentDashboard'
import TestAPI from './pages/TestAPI'
import AIFriend from './pages/AIFriend'
import AIWalletDashboard from './pages/AIWalletDashboard'

function App() {
  return (
    <div className="min-h-screen bg-gray-900">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<CyberDashboard />} />
          <Route path="/dashboard" element={<EnhancedDashboard />} />
          <Route path="/tournaments" element={<Tournaments />} />
          <Route path="/tournaments/:id" element={<TournamentDetail />} />
          <Route path="/tournaments/create" element={<CreateTournament />} />
          <Route path="/tournaments/create-1v1" element={<Create1v1Tournament />} />
          <Route path="/games" element={<Games />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/players" element={<Players />} />
          <Route path="/create-account" element={<CreateAccountFixed />} />
          <Route path="/auth/steam/callback" element={<CreateAccountFixed />} />
          <Route path="/profile" element={<ProfileFixed />} />
          <Route path="/battle-royale-betting" element={<BattleRoyaleBetting />} />
          <Route path="/betting" element={<BattleRoyaleBetting />} />
          <Route path="/spectator-pools" element={<SpectatorPools />} />
          <Route path="/report-results" element={<ReportResults />} />
          <Route path="/dashboard" element={<TournamentDashboard />} />
          <Route path="/ai-friend" element={<AIFriend />} />
          <Route path="/ai-wallets" element={<AIWalletDashboard />} />
          <Route path="/test-api" element={<TestAPI />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
