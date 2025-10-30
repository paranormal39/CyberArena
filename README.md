# ⚔️ Cyber Arena - Gladiator Protocol with Cyber Caesar AI

The ultimate battle royale arena where gladiators face challenges while both AI and human spectators bet on their survival. Perfect for streamers - viewers can bet alongside AI spectators on every drop. Cyber Caesar AI manages the arena while real audiences and AI personalities create the ultimate betting experience. Built on Solana with Phantom wallet integration.

## ⚔️ Gladiator Protocol Features

### 🏟️ Battle Royale Arena
- **Gladiator Challenges**: Streamers create survival challenges with confidence levels
- **Dual Spectator System**: AI personalities + human viewers bet together on performance
- **Perfect for Streaming**: Viewers bet alongside AI on every Twitch/YouTube drop
- **Real-time Arena**: Live updates during battle royale matches for audience engagement
- **Victory Rewards**: Streamers and spectators claim winnings plus escrow on successful challenges

### 🤖 Cyber Caesar AI Arena Master
- **Challenge Management**: AI oversees all gladiator pool activities
- **Smart Analysis**: Evaluates gladiator skill and challenge difficulty
- **Automated Verification**: Results verified through game APIs
- **Risk Assessment**: Dynamic odds calculation based on performance data

### 💰 Phantom Wallet & Escrow System
- **Real SOL Integration**: Connect Phantom wallet with actual devnet balance
- **Automatic Escrow**: Funds transferred to temporary wallets during challenges
- **AI Wallet Validation**: Spectators verify balances before betting
- **Secure Transactions**: All operations on Solana blockchain

### 📺 Streaming Integration
- **Twitch/YouTube Ready**: Perfect companion for battle royale streams
- **Viewer Engagement**: Chat can bet on streamer performance in real-time
- **AI + Human Spectators**: Viewers compete with AI personalities for best predictions
- **Stream Overlay Ready**: Display live betting odds and pool totals on stream
- **Community Building**: Shared betting experience creates engaged viewer communities

### 🎮 Battle Royale Game Integration
- **Multi-Game Support**: Apex Legends, Fortnite, Warzone, CS2 challenges
- **Stats Verification**: Verify game ownership and player performance
- **Challenge Validation**: Ensure fair play and legitimate challenges
- **Privacy Protection**: Secure handling of gaming profile data

### 🏆 Tournament System (Secondary Feature)
- **Traditional Tournaments**: Organize larger competitive events when needed
- **Bracket Management**: Automated tournament bracket generation
- **Match Management**: Submit scores and resolve disputes
- **Player Challenges**: 1v1 challenges with token wagers
- **Admin Controls**: Comprehensive tournament administration

### 🌐 Cyber Arena Dashboard
- **Gladiator Interface**: Cyberpunk-themed arena dashboard
- **Live Arena Data**: Real-time gladiator pool and betting updates
- **Gladiator Profiles**: Comprehensive warrior statistics and challenge history
- **Arena Browser**: Browse active gladiator challenges and spectator bets

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** - JavaScript runtime
- **Phantom Wallet** - For Solana integration
- **Steam API Key** (optional) - For game verification
- **Tracker.gg API Key** (optional) - For automatic result verification

### Optional API Setup

#### 🎮 Steam Integration (Optional)
```bash
# Get Steam Web API Key: https://steamcommunity.com/dev/apikey
# Add to .env file:
STEAM_API_KEY=your_steam_api_key_here
STEAM_APP_ID=730  # CS2 App ID
```

#### 🎯 Tracker.gg Integration (Optional)
```bash
# Get Tracker.gg API Key: https://tracker.gg/developers
# Add to .env file:
TRACKER_GG_API_KEY=your_tracker_gg_api_key_here
```

**Note**: The system works with demo data if API keys are not provided.

### Installation

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd tournament-bot
   npm install
   cd frontend && npm install && cd ..
   ```

2. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Edit configuration (optional - works with defaults)
   # Add Steam/Tracker.gg API keys if desired, or use demo data
   nano .env
   ```

3. **Quick Demo Launch**
   ```bash
   # One-click demo launcher (recommended)
   ./demo.sh
   
   # Or manual start
   npm start
   ```

4. **Access the Platform**
   - 🎨 **Web Dashboard**: http://localhost:5173
   - 📊 **API Server**: http://localhost:3000
   - 🤖 **Discord Bot**: Invite to your server

## ⚙️ Configuration

### Environment Variables

```env
# Discord Configuration
DISCORD_APPLICATION_ID=your_discord_application_id
DISCORD_API_TOKEN=your_discord_bot_token
DISCORD_GUILD_ID=your_discord_server_id

# Solana Configuration  
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_PRIVATE_KEY=your_solana_wallet_private_key_base58
TOURNAMENT_TOKEN_MINT=your_tournament_token_mint_address

# Steam API (Optional)
STEAM_API_KEY=your_steam_api_key

# Security
ENCRYPTION_KEY=your_32_character_encryption_key_here
```

### Discord Bot Setup

1. Create a Discord Application at https://discord.com/developers/applications
2. Create a bot and copy the token
3. Enable the following bot permissions:
   - Send Messages
   - Use Slash Commands
   - Read Message History
   - Embed Links
4. Invite the bot to your server with these permissions

## 🎮 Usage

### Discord Commands

#### Tournament Management
- `/create-tournament` - Create a new tournament
- `/tournaments` - List active tournaments
- `/join-tournament <id>` - Join a tournament
- `/tournament-info <id>` - Get tournament details
- `/start-tournament <id>` - Start tournament (Admin)

#### Player Commands
- `/profile` - View your tournament profile
- `/link-wallet <address>` - Link your Solana wallet
- `/verify-steam <steam-id>` - Verify your Steam profile
- `/challenge <player> [wager]` - Challenge another player
- `/my-matches` - View your active matches
- `/submit-score <match-id> <your-score> <opponent-score>` - Submit match results

#### Admin Commands
- `/admin-stats` - View bot statistics
- `/resolve-dispute <match-id> <winner>` - Resolve match disputes
- `/ban-user <user> <reason>` - Ban user from tournaments

## 🏗️ Architecture

### Backend Stack
- **ElizaOS Framework** - AI agent orchestration
- **Express.js API** - RESTful backend services
- **SQLite Database** - Pool and betting data storage
- **Solana Web3.js** - Blockchain integration
- **Tracker.gg API** - Gaming statistics verification
### Backend Components

- **TournamentBot.js** - Main Discord bot logic
- **DatabaseManager.js** - SQLite database with demo data
- **SolanaService.js** - Blockchain integration for tokens
- **SteamService.js** - Steam API integration with fallbacks
- **APIServer.js** - REST API for web dashboard

### Frontend Components

- **React + Vite** - Modern frontend framework
- **TailwindCSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - API communication

### Database Schema

- **users** - Player profiles and verification status
- **tournaments** - Tournament information and settings
- **tournament_registrations** - Player tournament registrations
- **matches** - Match data and results
- **challenges** - 1v1 challenge system

## 🔧 Development

### Project Structure

```
tournament-bot/
├── src/
│   ├── bot/
│   │   ├── TournamentBot.js
│   │   └── commands/
│   ├── services/
│   │   ├── SolanaService.js
│   │   └── SteamService.js
│   ├── database/
│   │   └── DatabaseManager.js
│   └── api/
│       └── APIServer.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── pages/
│   └── dist/
├── data/
│   └── tournaments.db
└── README.md
```

### Development Scripts

```bash
# Start full demo
npm run demo

# Development mode
npm run dev

# Build frontend
cd frontend && npm run build

# Start API only
npm start
```

### Adding New Features

1. **Discord Commands**: Add to `/src/bot/commands/`
2. **API Endpoints**: Extend `/src/api/APIServer.js`
3. **Frontend Pages**: Add to `/frontend/src/pages/`
4. **Database Changes**: Update `/src/database/DatabaseManager.js`

## 🛡️ Security Features

- **Encrypted Wallet Storage** - All wallet addresses encrypted at rest
- **Steam Profile Verification** - Prevents duplicate accounts
- **Admin-only Commands** - Sensitive operations require permissions
- **Input Validation** - All user inputs validated and sanitized
- **Rate Limiting** - Command cooldowns prevent spam
- **Secure Token Handling** - Private keys never exposed

## 🎯 Demo Data

The system includes comprehensive demo data:

- **3 Demo Players** with verified profiles
- **2 Sample Tournaments** in different states
- **Mock Steam Profiles** with realistic statistics
- **Sample Matches** showing various states
- **Leaderboard Data** for testing rankings

## 🚀 Deployment

### Production Checklist

- [ ] Set strong encryption keys
- [ ] Configure production Solana RPC
- [ ] Set up proper Discord permissions
- [ ] Configure Steam API keys
- [ ] Set up database backups
- [ ] Configure logging and monitoring
- [ ] Set up SSL certificates
- [ ] Configure rate limiting

### Docker Deployment

```dockerfile
# Dockerfile example
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN cd frontend && npm install && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Join our Discord server
- Check the documentation

---

**Built with ❤️ for the gaming community**
