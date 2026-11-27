import express from 'express';
import path from 'path';
import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import { createServer as createViteServer } from 'vite';
import { getDailyChallengeForDate, getUtcDateString } from './src/data/dailyQuestions.ts';

const app = express();
const PORT = 3000;

app.use(express.json());

// SQLite Database Setup with self-healing recovery
const dbDir = path.join(process.cwd(), 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const dbPath = path.join(dbDir, 'quiz.db');

function createDatabaseInstance(): DatabaseSync {
  try {
    const instance = new DatabaseSync(dbPath);
    instance.exec('PRAGMA integrity_check;');
    return instance;
  } catch (err) {
    console.error('Warning: SQLite database was corrupted or failed integrity check. Recreating cleanly...', err);
    try {
      if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath);
      }
    } catch (e) {
      console.error('Error removing corrupted database file:', e);
    }
    return new DatabaseSync(dbPath);
  }
}

const db = createDatabaseInstance();

// Initialize & migrate scores table safely without losing existing data
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_name TEXT NOT NULL,
      score INTEGER NOT NULL,
      mode TEXT NOT NULL DEFAULT 'classic',
      challenge_date TEXT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ensure new columns exist on pre-existing databases
  const columns = db.prepare('PRAGMA table_info(scores)').all() as Array<{ name: string }>;
  const columnNames = new Set(columns.map((c) => c.name));

  if (!columnNames.has('mode')) {
    db.exec("ALTER TABLE scores ADD COLUMN mode TEXT NOT NULL DEFAULT 'classic';");
  }
  if (!columnNames.has('challenge_date')) {
    db.exec('ALTER TABLE scores ADD COLUMN challenge_date TEXT DEFAULT NULL;');
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_scores_mode_date
    ON scores (mode, challenge_date, score DESC, created_at ASC);
  `);
} catch (tableErr) {
  console.error('Error creating/migrating table:', tableErr);
}

// Seed default classic high scores if classic leaderboard is empty
try {
  const countStmt = db.prepare("SELECT COUNT(*) as count FROM scores WHERE mode = 'classic'");
  const result = countStmt.get() as { count: number } | undefined;
  if (!result || result.count === 0) {
    const insertSeed = db.prepare('INSERT INTO scores (player_name, score, mode, challenge_date) VALUES (?, ?, ?, ?)');
    const defaultScores: Array<[string, number]> = [
      ['Chandana', 100],
      ['Rahul', 90],
      ['Priya', 80],
      ['Peely The Banana', 70],
      ['Monkey King', 60],
      ['Smarty Pants', 50]
    ];
    for (const [name, score] of defaultScores) {
      insertSeed.run(name, score, 'classic', null);
    }
    console.log('Seeded initial BrainVsBanana classic leaderboard in SQLite database.');
  }
} catch (seedErr) {
  console.error('Error checking/seeding classic scores:', seedErr);
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates a YYYY-MM-DD date string and ensures it is within ±1 calendar day
 * of server UTC so browser timezones work accurately without allowing arbitrary date spoofing.
 */
function resolveValidatedChallengeDate(rawDate: unknown): string {
  const utcToday = getUtcDateString();
  if (typeof rawDate !== 'string' || !DATE_REGEX.test(rawDate)) {
    return utcToday;
  }

  const parsed = Date.parse(`${rawDate}T00:00:00Z`);
  const todayMs = Date.parse(`${utcToday}T00:00:00Z`);
  if (Number.isNaN(parsed)) {
    return utcToday;
  }

  const diffDays = Math.abs(parsed - todayMs) / 86400000;
  if (diffDays > 1.5) {
    return utcToday;
  }

  return rawDate;
}

/**
 * Seeds two starter rivals for a Daily Challenge date if none exist yet,
 * so the Daily Challenge leaderboard feels alive and players scoring 80+ can
 * immediately win the Daily Champion badge.
 */
function ensureDailySeedForDate(dateStr: string): void {
  try {
    const countStmt = db.prepare(
      "SELECT COUNT(*) as count FROM scores WHERE mode = 'daily' AND challenge_date = ?"
    );
    const row = countStmt.get(dateStr) as { count: number } | undefined;
    if (!row || row.count === 0) {
      const insertStmt = db.prepare(
        "INSERT INTO scores (player_name, score, mode, challenge_date) VALUES (?, ?, 'daily', ?)"
      );
      insertStmt.run('Peely The Banana', 60, dateStr);
      insertStmt.run('Monkey King', 40, dateStr);
    }
  } catch (err) {
    console.error('Error seeding daily challenge date:', err);
  }
}

/**
 * Returns the lowercase set of player names who are crowned Daily Champions
 * (the top scorer(s) of any Daily Challenge day with score > 0).
 */
function getAllDailyChampionNames(): Set<string> {
  const champions = new Set<string>();
  try {
    const stmt = db.prepare(`
      SELECT DISTINCT LOWER(s.player_name) AS norm_name
      FROM scores s
      INNER JOIN (
        SELECT challenge_date, MAX(score) AS max_score
        FROM scores
        WHERE mode = 'daily' AND challenge_date IS NOT NULL AND score > 0
        GROUP BY challenge_date
      ) d
      ON s.challenge_date = d.challenge_date AND s.score = d.max_score
      WHERE s.mode = 'daily'
    `);
    const rows = stmt.all() as Array<{ norm_name: string }>;
    for (const r of rows) {
      if (r.norm_name) {
        champions.add(r.norm_name);
      }
    }
  } catch (err) {
    console.error('Error computing daily champion names:', err);
  }
  return champions;
}

/**
 * Gets the top score for a specific Daily Challenge date.
 */
function getDailyTopScore(dateStr: string): number {
  const stmt = db.prepare(`
    SELECT MAX(score) AS max_score
    FROM scores
    WHERE mode = 'daily' AND challenge_date = ?
  `);
  const row = stmt.get(dateStr) as { max_score: number | null } | undefined;
  return row?.max_score ?? 0;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// GET /api/daily-challenge (5 unique curated questions for the day + current Daily Champion)
app.get('/api/daily-challenge', (req, res) => {
  try {
    const dateStr = resolveValidatedChallengeDate(req.query.date);
    ensureDailySeedForDate(dateStr);

    const daily = getDailyChallengeForDate(dateStr);

    const champStmt = db.prepare(`
      SELECT player_name, score
      FROM scores
      WHERE mode = 'daily' AND challenge_date = ? AND score > 0
      ORDER BY score DESC, created_at ASC
      LIMIT 1
    `);
    const champion = (champStmt.get(dateStr) as { player_name: string; score: number } | undefined) || null;

    return res.status(200).json({
      ...daily,
      champion
    });
  } catch (error) {
    console.error('Error fetching daily challenge:', error);
    return res.status(500).json({ error: 'Internal server error fetching daily challenge' });
  }
});

// POST /api/scores
app.post('/api/scores', (req, res) => {
  try {
    const { player_name, score, mode, challenge_date } = req.body ?? {};

    if (!player_name || typeof player_name !== 'string' || !player_name.trim()) {
      return res.status(400).json({ error: 'Player name is required' });
    }

    const cleanName = player_name.trim().slice(0, 25);

    if (
      score === undefined ||
      typeof score !== 'number' ||
      !Number.isFinite(score) ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > 100
    ) {
      return res.status(400).json({ error: 'Valid score between 0 and 100 is required' });
    }

    const cleanMode = mode === 'daily' ? 'daily' : 'classic';
    const cleanDate = cleanMode === 'daily' ? resolveValidatedChallengeDate(challenge_date) : null;

    if (cleanMode === 'daily' && cleanDate) {
      ensureDailySeedForDate(cleanDate);
    }

    const insertStmt = db.prepare(
      'INSERT INTO scores (player_name, score, mode, challenge_date) VALUES (?, ?, ?, ?)'
    );
    insertStmt.run(cleanName, score, cleanMode, cleanDate);

    let isDailyChampion = false;
    let rank: number | null = null;

    if (cleanMode === 'daily' && cleanDate) {
      const topScore = getDailyTopScore(cleanDate);
      isDailyChampion = score > 0 && score >= topScore;

      const rankStmt = db.prepare(`
        SELECT COUNT(*) + 1 AS rank
        FROM scores
        WHERE mode = 'daily' AND challenge_date = ? AND score > ?
      `);
      const rankRow = rankStmt.get(cleanDate, score) as { rank: number } | undefined;
      rank = rankRow?.rank ?? 1;
    }

    return res.status(201).json({
      message: 'Score saved successfully',
      mode: cleanMode,
      challenge_date: cleanDate,
      isDailyChampion,
      rank
    });
  } catch (error) {
    console.error('Error saving score:', error);
    return res.status(500).json({ error: 'Internal server error saving score' });
  }
});

// GET /api/scores (Supports ?mode=classic|daily&date=YYYY-MM-DD, includes is_daily_champion flag)
app.get('/api/scores', (req, res) => {
  try {
    const requestedMode = req.query.mode === 'daily' ? 'daily' : 'classic';

    if (requestedMode === 'daily') {
      const dateStr = resolveValidatedChallengeDate(req.query.date);
      ensureDailySeedForDate(dateStr);

      const topScore = getDailyTopScore(dateStr);
      const selectDaily = db.prepare(`
        SELECT id, player_name, score, mode, challenge_date, created_at
        FROM scores
        WHERE mode = 'daily' AND challenge_date = ?
        ORDER BY score DESC, created_at ASC
        LIMIT 10
      `);
      const rows = selectDaily.all(dateStr) as Array<{
        id: number;
        player_name: string;
        score: number;
        mode: string;
        challenge_date: string | null;
        created_at: string;
      }>;

      const enriched = rows.map((row) => ({
        ...row,
        is_daily_champion: row.score > 0 && row.score === topScore
      }));

      return res.status(200).json(enriched);
    }

    // Classic All-Time Top 10, enriched with Daily Champion badge for any player who won a Daily Challenge
    const todayStr = resolveValidatedChallengeDate(req.query.date);
    ensureDailySeedForDate(todayStr);
    const dailyChampionNames = getAllDailyChampionNames();

    const selectClassic = db.prepare(`
      SELECT id, player_name, score, mode, challenge_date, created_at
      FROM scores
      WHERE mode = 'classic'
      ORDER BY score DESC, created_at ASC
      LIMIT 10
    `);
    const rows = selectClassic.all() as Array<{
      id: number;
      player_name: string;
      score: number;
      mode: string;
      challenge_date: string | null;
      created_at: string;
    }>;

    const enriched = rows.map((row) => ({
      ...row,
      is_daily_champion: dailyChampionNames.has(row.player_name.trim().toLowerCase())
    }));

    return res.status(200).json(enriched);
  } catch (error) {
    console.error('Error fetching scores:', error);
    return res.status(500).json({ error: 'Internal server error fetching scores' });
  }
});

// Serve frontend static directory directly if requested at /frontend/* or /quiz.html etc.
const frontendDir = path.join(process.cwd(), 'frontend');
app.use('/frontend', express.static(frontendDir));

app.get('/quiz.html', (req, res) => {
  res.sendFile(path.join(frontendDir, 'quiz.html'));
});
app.get('/result.html', (req, res) => {
  res.sendFile(path.join(frontendDir, 'result.html'));
});
app.get('/leaderboard.html', (req, res) => {
  res.sendFile(path.join(frontendDir, 'leaderboard.html'));
});

// ----------------------------------------------------
// VITE / STATIC PRODUCTION HANDLER
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🍌 Brain vs Banana server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
