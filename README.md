# Discord CTF Bot

A fully-featured Jeopardy-style Capture The Flag (CTF) bot for Discord with dynamic scoring, team management, and live leaderboards.

## Features

- 🚩 **Challenge Management**: Import and manage 20 pre-built challenges across multiple categories
- 👥 **Team System**: Register teams, join with codes, and track progress
- 📊 **Live Leaderboard**: Real-time score updates and solve tracking
- ⏱️ **Dynamic Scoring**: Points decay over time to reward early solvers
- 🌐 **Bilingual**: English and Bahasa Indonesia support
- 🎯 **Interactive Submissions**: Button-based flag submission with modals
- 🛡️ **Admin Controls**: Start/stop CTF, manage challenges, reset scores

## Quick Start

### 1. Install Dependencies
```bash
npm install discord.js dotenv
```

### 2. Configure Bot
1. Create a `.env` file in the root directory
2. Add your Discord bot token:
```
DISCORD_TOKEN=your_bot_token_here
```

### 3. Run the Bot
```bash
node index.js
```

### 4. Setup Server
Run `!setup` in your Discord server to auto-create all necessary channels.

## Commands

### Admin Commands
- `!setup` - Auto-create server channels and post rules
- `!importchallenges` - Import all 20 challenges from manifest
- `!startctf` - Start the competition and post challenges
- `!stopctf` - End the competition and clear challenge channel
- `!addchallenge` - Manually add a challenge
- `!clearchallenges` - Remove all challenges
- `!clearteams` - Remove all teams
- `!resetleaderboard` - Reset all scores

### Player Commands
- `!register <team_name>` - Create a new team
- `!join <team_code>` - Join an existing team
- `!leave` - Leave your current team
- `!leaderboard` - View current standings
- `!help` - Show available commands

## Challenge Categories

The bot includes 20 challenges across 6 categories:
- **Web** (4 challenges): HTML, cookies, robots.txt, inspect element
- **Crypto** (4 challenges): Base64, ROT13, Hex, XOR
- **Reverse Engineering** (4 challenges): Python, Java, Assembly, JavaScript
- **Forensics** (4 challenges): EXIF, strings, file headers, network traffic
- **Steganography** (1 challenge): Hidden messages in images
- **Logic** (1 challenge): Boolean logic puzzles
- **Misc** (2 challenges): Sanity checks and encoding

## Flag Format
All flags follow the format: `DIROI_CTF{flag_content_here}`

## Configuration

Edit `data/config.json` to customize:
- Command prefix (default: `!`)
- Admin role name (default: `Admin`)
- Point decay rate (default: 10 points/hour)
- Minimum points (default: 100)

## License

MIT License - Feel free to use and modify for your CTF events!
