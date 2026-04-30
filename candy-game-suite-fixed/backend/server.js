/**
 * CANDY GAME SUITE — Express Backend
 * Handles: scores, leaderboard, levels, sessions, maze configs
 */

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { v4: uuidv4 } = require('uuid');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the frontend folder as static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ─── In-Memory Data Store (no DB required) ───────────────────────
let leaderboard = [
  { id: uuidv4(), name: 'SugarMaster', score: 12800, game: 'candy', level: 8, date: '2025-04-20' },
  { id: uuidv4(), name: 'MazeRunner',  score: 9400,  game: 'maze',  level: 5, date: '2025-04-21' },
  { id: uuidv4(), name: 'CandyQueen',  score: 8750,  game: 'candy', level: 6, date: '2025-04-22' },
  { id: uuidv4(), name: 'PathFinder',  score: 7300,  game: 'maze',  level: 4, date: '2025-04-23' },
  { id: uuidv4(), name: 'JellyBomb',   score: 6100,  game: 'candy', level: 5, date: '2025-04-24' },
];

// Active game sessions (in-memory)
const sessions = {};

// ─── CANDY CRUSH LEVELS ──────────────────────────────────────────
const candyLevels = [
  {
    level: 1, name: 'Sweet Start',     gridSize: 6, numTypes: 5, maxMoves: 30,
    targetScore: 500,  description: 'Match your first 3 candies!', stars: [200, 350, 500]
  },
  {
    level: 2, name: 'Sugar Rush',      gridSize: 7, numTypes: 5, maxMoves: 28,
    targetScore: 900,  description: 'Get that chain going!',       stars: [400, 650, 900]
  },
  {
    level: 3, name: 'Candy Storm',     gridSize: 8, numTypes: 6, maxMoves: 26,
    targetScore: 1400, description: 'Combos are key!',             stars: [700, 1050, 1400]
  },
  {
    level: 4, name: 'Rainbow Riot',    gridSize: 8, numTypes: 6, maxMoves: 24,
    targetScore: 2000, description: '4-match is your friend.',     stars: [900, 1450, 2000]
  },
  {
    level: 5, name: 'Gummy Madness',   gridSize: 8, numTypes: 7, maxMoves: 22,
    targetScore: 2800, description: 'Chain reactions rule!',       stars: [1200, 2000, 2800]
  },
  {
    level: 6, name: 'Jelly Jungle',    gridSize: 8, numTypes: 7, maxMoves: 20,
    targetScore: 3800, description: 'Use the DP solver wisely.',   stars: [1800, 2800, 3800]
  },
  {
    level: 7, name: 'Lollipop Lair',   gridSize: 8, numTypes: 7, maxMoves: 18,
    targetScore: 5000, description: 'Expert territory!',           stars: [2500, 3750, 5000]
  },
  {
    level: 8, name: 'Caramel Chaos',   gridSize: 8, numTypes: 7, maxMoves: 15,
    targetScore: 7000, description: 'Every move counts.',          stars: [3500, 5250, 7000]
  },
  {
    level: 9, name: 'Sugar Apocalypse',gridSize: 8, numTypes: 7, maxMoves: 12,
    targetScore: 9500, description: 'The ultimate challenge!',     stars: [4500, 7000, 9500]
  },
  {
    level: 10, name: '💎 Diamond Rush', gridSize: 8, numTypes: 7, maxMoves: 10,
    targetScore: 13000,description: 'Grandmaster level. Good luck!',stars:[6000,9500,13000]
  }
];

// ─── MAZE LEVELS ─────────────────────────────────────────────────
const mazeLevels = [
  {
    level: 1, name: 'First Steps',    size: 10, timeLimit: 120, coins: 5,
    description: 'Find your way out!',    difficulty: 'Easy'
  },
  {
    level: 2, name: 'Winding Paths',  size: 12, timeLimit: 110, coins: 8,
    description: 'Dead ends ahead.',       difficulty: 'Easy'
  },
  {
    level: 3, name: 'Crossroads',     size: 14, timeLimit: 100, coins: 10,
    description: 'Which path is right?',  difficulty: 'Medium'
  },
  {
    level: 4, name: 'Labyrinth',      size: 16, timeLimit: 90,  coins: 12,
    description: 'Stay oriented.',        difficulty: 'Medium'
  },
  {
    level: 5, name: 'Hedge Maze',     size: 18, timeLimit: 80,  coins: 15,
    description: 'Dense and devious.',    difficulty: 'Hard'
  },
  {
    level: 6, name: 'Catacombs',      size: 20, timeLimit: 70,  coins: 18,
    description: 'Underground nightmare.',difficulty: 'Hard'
  },
  {
    level: 7, name: 'Minotaur\'s Den',size: 22, timeLimit: 60,  coins: 22,
    description: 'He\'s behind you...',   difficulty: 'Expert'
  },
  {
    level: 8, name: 'Infinite Maze',  size: 24, timeLimit: 50,  coins: 30,
    description: 'Is there an exit?',     difficulty: 'Expert'
  }
];

// ─── ROUTES: LEADERBOARD ─────────────────────────────────────────

// GET all leaderboard entries (optionally filter by game)
app.get('/api/leaderboard', (req, res) => {
  const { game, limit = 10 } = req.query;
  let data = [...leaderboard];
  if (game) data = data.filter(e => e.game === game);
  data.sort((a, b) => b.score - a.score);
  res.json({ success: true, data: data.slice(0, parseInt(limit)) });
});

// POST submit a new score
app.post('/api/leaderboard', (req, res) => {
  const { name, score, game, level } = req.body;
  if (!name || score == null || !game) {
    return res.status(400).json({ success: false, message: 'name, score, game are required' });
  }
  if (typeof score !== 'number' || score < 0) {
    return res.status(400).json({ success: false, message: 'Invalid score' });
  }
  const entry = {
    id: uuidv4(),
    name: name.trim().substring(0, 20),
    score: Math.floor(score),
    game,
    level: level || 1,
    date: new Date().toISOString().split('T')[0]
  };
  leaderboard.push(entry);
  // Keep only top 100
  leaderboard.sort((a, b) => b.score - a.score);
  if (leaderboard.length > 100) leaderboard = leaderboard.slice(0, 100);

  const rank = leaderboard.findIndex(e => e.id === entry.id) + 1;
  res.status(201).json({ success: true, data: entry, rank });
});

// ─── ROUTES: CANDY LEVELS ────────────────────────────────────────

app.get('/api/candy/levels', (req, res) => {
  res.json({ success: true, data: candyLevels });
});

app.get('/api/candy/levels/:id', (req, res) => {
  const level = candyLevels.find(l => l.level === parseInt(req.params.id));
  if (!level) return res.status(404).json({ success: false, message: 'Level not found' });
  res.json({ success: true, data: level });
});

// ─── ROUTES: MAZE LEVELS ─────────────────────────────────────────

app.get('/api/maze/levels', (req, res) => {
  res.json({ success: true, data: mazeLevels });
});

app.get('/api/maze/levels/:id', (req, res) => {
  const level = mazeLevels.find(l => l.level === parseInt(req.params.id));
  if (!level) return res.status(404).json({ success: false, message: 'Level not found' });
  res.json({ success: true, data: level });
});

// ─── ROUTES: SESSIONS ────────────────────────────────────────────

// Start a new game session
app.post('/api/session/start', (req, res) => {
  const { game, level, playerName } = req.body;
  const sessionId = uuidv4();
  sessions[sessionId] = {
    id: sessionId,
    game,
    level,
    playerName: playerName || 'Anonymous',
    startTime: Date.now(),
    score: 0,
    moves: 0,
    active: true
  };
  res.json({ success: true, sessionId });
});

// Update session progress
app.put('/api/session/:id', (req, res) => {
  const session = sessions[req.params.id];
  if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
  const { score, moves } = req.body;
  if (score != null) session.score = score;
  if (moves != null) session.moves = moves;
  res.json({ success: true, data: session });
});

// End session
app.post('/api/session/:id/end', (req, res) => {
  const session = sessions[req.params.id];
  if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
  session.active = false;
  session.endTime = Date.now();
  session.duration = Math.round((session.endTime - session.startTime) / 1000);
  res.json({ success: true, data: session });
});

// ─── ROUTES: STATS ───────────────────────────────────────────────

app.get('/api/stats', (req, res) => {
  const totalGames = Object.keys(sessions).length;
  const candyTop  = leaderboard.filter(e => e.game === 'candy')[0];
  const mazeTop   = leaderboard.filter(e => e.game === 'maze')[0];
  res.json({
    success: true,
    data: {
      totalGames,
      totalPlayers: new Set(leaderboard.map(e => e.name)).size,
      candyHighScore: candyTop ? candyTop.score : 0,
      mazeHighScore:  mazeTop  ? mazeTop.score  : 0,
      candyTopPlayer: candyTop ? candyTop.name  : '-',
      mazeTopPlayer:  mazeTop  ? mazeTop.name   : '-'
    }
  });
});

// ─── FALLBACK ────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ─── START ───────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🍬 Candy Game Suite Backend running on http://localhost:${PORT}`);
  console.log(`📡 API base: http://localhost:${PORT}/api`);
  console.log(`🌐 Frontend: http://localhost:${PORT}\n`);
});
