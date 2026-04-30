# 🎮 Candy Game Suite

A full-stack game suite featuring **Smart Candy Crush** (10 levels, AI solvers) and **Maze Runner** (8 levels, BFS pathfinder), connected to an **Express.js backend** with a leaderboard, sessions, and level APIs.

---

## 📁 Project Structure

```
candy-game-suite/
├── backend/
│   ├── server.js          # Express API server
│   └── package.json
├── frontend/
│   ├── index.html         # Game hub / home screen
│   └── games/
│       ├── candy.html     # 🍬 Smart Candy Crush (10 levels)
│       └── maze.html      # 🌀 Maze Runner (8 levels)
└── README.md
```

---

## 🚀 Quick Start (VS Code)

### Step 1 — Install dependencies

Open the **integrated terminal** in VS Code (`Ctrl+` ` ` or `Terminal → New Terminal`):

```bash
cd backend
npm install
```

### Step 2 — Start the backend server

```bash
npm run dev
```

You should see:
```
🍬 Candy Game Suite Backend running on http://localhost:3000
📡 API base: http://localhost:3000/api
🌐 Frontend: http://localhost:3000
```

### Step 3 — Open the game

Open your browser and go to:
```
http://localhost:3000
```

That's it! The backend serves the frontend automatically.

---

## 🎮 Games

### 🍬 Smart Candy Crush (10 Levels)
- Match 3+ candies horizontally or vertically
- **Greedy AI** highlights the best immediate move
- **DP 2-deep AI** plays automatically with lookahead
- Levels increase grid size, candy types, and target scores
- Submit scores to the global leaderboard

| Level | Name | Grid | Target |
|-------|------|------|--------|
| 1 | Sweet Start | 6×6 | 500 |
| 2 | Sugar Rush | 7×7 | 900 |
| 3 | Candy Storm | 8×8 | 1,400 |
| ... | ... | ... | ... |
| 10 | 💎 Diamond Rush | 8×8 | 13,000 |

### 🌀 Maze Runner (8 Levels)
- **Arrow keys** or **WASD** to move
- Swipe on mobile
- Collect 🪙 coins for bonus points
- Reach 🏁 the exit before time runs out
- **BFS Solver** highlights the shortest path
- Procedurally generated mazes using recursive backtracking

| Level | Name | Size | Time | Difficulty |
|-------|------|------|------|------------|
| 1 | First Steps | 10×10 | 120s | Easy |
| 4 | Labyrinth | 16×16 | 90s | Medium |
| 7 | Minotaur's Den | 22×22 | 60s | Expert |
| 8 | Infinite Maze | 24×24 | 50s | Expert |

---

## 📡 API Reference

All endpoints are at `http://localhost:3000/api`

### Leaderboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leaderboard` | Get all scores (optional `?game=candy\|maze&limit=10`) |
| POST | `/api/leaderboard` | Submit score `{name, score, game, level}` |

### Candy Levels
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/candy/levels` | All 10 candy levels |
| GET | `/api/candy/levels/:id` | Single candy level |

### Maze Levels
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/maze/levels` | All 8 maze levels |
| GET | `/api/maze/levels/:id` | Single maze level |

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/session/start` | Start session `{game, level, playerName}` |
| PUT | `/api/session/:id` | Update `{score, moves}` |
| POST | `/api/session/:id/end` | End session |

### Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Global game statistics |

---

## 🔧 VS Code Extensions (Recommended)

- **REST Client** — test API endpoints from `.http` files
- **Live Server** — if you want to run frontend separately
- **Prettier** — code formatting
- **nodemon** — already included via `npm run dev`

---

## 🧪 Test the API manually

With the server running, open a new terminal:

```bash
# Get leaderboard
curl http://localhost:3000/api/leaderboard

# Submit a score
curl -X POST http://localhost:3000/api/leaderboard \
  -H "Content-Type: application/json" \
  -d '{"name":"TestPlayer","score":5000,"game":"candy","level":3}'

# Get candy levels
curl http://localhost:3000/api/candy/levels

# Get stats
curl http://localhost:3000/api/stats
```

---

## 🛠 Development Tips

- **Hot reload**: `npm run dev` uses nodemon and restarts on file save
- **Scores are in-memory**: restart server resets the default leaderboard
- **Best scores per level** are saved in `localStorage` in the browser
- To add a database, swap the in-memory arrays in `server.js` with SQLite or MongoDB

---

## 🎨 Algorithms Used

| Algorithm | Game | Usage |
|-----------|------|-------|
| Greedy Search | Candy | Best immediate match (hint system) |
| DP 2-deep Lookahead | Candy | Auto-play: maximize 2-move total score |
| Recursive Backtracker DFS | Maze | Procedural maze generation |
| Breadth-First Search (BFS) | Maze | Shortest path solver |
