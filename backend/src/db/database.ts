import initSqlJs, { type Database } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { dbGet, dbRun } from './helpers';

let db: Database;

export { dbGet, dbAll, dbRun } from './helpers';

export function getDatabase(): Database {
  if (!db) throw new Error('Database not initialized. Call initializeDatabaseAsync() first.');
  return db;
}

export async function initializeDatabaseAsync(): Promise<void> {
  const SQL = await initSqlJs();
  const isTest = env.NODE_ENV === 'test';

  if (isTest) {
    db = new SQL.Database();
  } else {
    const dbPath = path.resolve(env.DATABASE_PATH);
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(dbPath)) {
      db = new SQL.Database(fs.readFileSync(dbPath));
    } else {
      db = new SQL.Database();
    }
    // Persist after each write — use a simple post-migration save approach
    // We'll save after migrations complete instead of wrapping run
  }

  runMigrations();
  seedData();
  if (!isTest) { try { fs.writeFileSync(path.resolve(env.DATABASE_PATH), Buffer.from(db.export())); } catch { /**/ } }
}

export function closeDatabase(): void {
  if (db) db.close();
}

function runMigrations(): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      avatar_color TEXT NOT NULL DEFAULT '#16A34A',
      points INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      last_log_date TEXT,
      sustainability_score REAL NOT NULL DEFAULT 0,
      goal_monthly_kg REAL NOT NULL DEFAULT 200,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS emission_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      activity TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      co2_kg REAL NOT NULL,
      notes TEXT,
      logged_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      points_required INTEGER NOT NULL DEFAULT 0,
      condition_type TEXT NOT NULL,
      condition_value REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_badges (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
      earned_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, badge_id)
    );
    CREATE TABLE IF NOT EXISTS recommendations (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      potential_co2_savings_kg REAL NOT NULL,
      cost_impact TEXT NOT NULL,
      cost_amount REAL,
      difficulty TEXT NOT NULL,
      environmental_score INTEGER NOT NULL,
      icon TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS user_recommendations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recommendation_id TEXT NOT NULL REFERENCES recommendations(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, recommendation_id)
    );
    CREATE TABLE IF NOT EXISTS education_articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      read_time_minutes INTEGER NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      published_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_elog_user ON emission_logs(user_id);
    CREATE INDEX IF NOT EXISTS idx_elog_date ON emission_logs(logged_at);
    CREATE INDEX IF NOT EXISTS idx_ubadge_user ON user_badges(user_id);
    CREATE INDEX IF NOT EXISTS idx_urec_user ON user_recommendations(user_id);
  `);
}

function seedData(): void {
  const bc = dbGet<{ count: number }>(db, 'SELECT COUNT(*) as count FROM badges');
  if (!bc || bc.count === 0) {
    const badges = [
      ['badge-1','green-beginner','Green Beginner','Logged your first carbon emission','🌱','#16A34A',10,'first_log',1],
      ['badge-2','eco-explorer','Eco Explorer','Maintained a 7-day logging streak','🌍','#0EA5E9',70,'streak_days',7],
      ['badge-3','carbon-saver','Carbon Saver','Reduced monthly emissions by 10%','💚','#10B981',150,'reduction_percent',10],
      ['badge-4','eco-warrior','Eco Warrior','Maintained a 30-day logging streak','⚡','#F59E0B',300,'streak_days',30],
      ['badge-5','planet-protector','Planet Protector','Reduced monthly emissions by 25%','🌟','#8B5CF6',500,'reduction_percent',25],
    ];
    for (const b of badges)
      dbRun(db,'INSERT INTO badges(id,slug,name,description,icon,color,points_required,condition_type,condition_value) VALUES(?,?,?,?,?,?,?,?,?)',...b);
  }

  const rc = dbGet<{ count: number }>(db, 'SELECT COUNT(*) as count FROM recommendations');
  if (!rc || rc.count === 0) {
    const recs = [
      ['rec-1','Switch to Public Transport','Replace car trips with bus or train at least 3 days a week','transportation',120,'saves',150,'medium',8,'🚌','["transport","commute"]'],
      ['rec-2','Reduce Air Travel','Choose train or video calls instead of short-haul flights','transportation',500,'saves',200,'hard',10,'✈️','["flight","travel"]'],
      ['rec-3','Go Vegan for a Month','Try a plant-based diet for 30 days','food',180,'saves',20,'medium',9,'🥗','["food","diet"]'],
      ['rec-4','Switch to LED Lights','Replace all incandescent bulbs with LED alternatives','energy',40,'saves',30,'easy',6,'💡','["energy","home"]'],
      ['rec-5','Install Solar Panels','Generate your own clean electricity with solar','energy',1200,'costs',5000,'hard',10,'☀️','["energy","renewable"]'],
      ['rec-6','Buy Second-hand Clothing','Shop at thrift stores instead of buying new','shopping',60,'saves',100,'easy',7,'👕','["shopping","fashion"]'],
      ['rec-7','Reduce Beef Consumption','Replace beef with plant proteins 3 days a week','food',90,'saves',40,'easy',8,'🥩','["food","meat"]'],
      ['rec-8','Improve Home Insulation','Add insulation to reduce heating needs','energy',350,'costs',2000,'hard',9,'🏠','["energy","heating"]'],
      ['rec-9','Cycle to Work','Replace short car journeys with cycling','transportation',80,'saves',200,'medium',8,'🚴','["transport","cycling"]'],
      ['rec-10','Reduce Fast Fashion','Buy fewer higher-quality items that last longer','shopping',45,'saves',80,'easy',7,'🛍️','["shopping","fashion"]'],
    ];
    for (const r of recs)
      dbRun(db,'INSERT INTO recommendations(id,title,description,category,potential_co2_savings_kg,cost_impact,cost_amount,difficulty,environmental_score,icon,tags) VALUES(?,?,?,?,?,?,?,?,?,?,?)',...r);
  }

  const ac = dbGet<{ count: number }>(db, 'SELECT COUNT(*) as count FROM education_articles');
  if (!ac || ac.count === 0) {
    const arts = [
      ['art-1','Understanding Your Carbon Footprint','understanding-carbon-footprint',
       'Learn what a carbon footprint is and why it matters for our planet.',
       'A carbon footprint is the total amount of greenhouse gases generated by our actions.\n\n## Why it matters\n\nClimate change is one of the most pressing challenges of our time. Individual action matters.\n\n## What to do\n\n- Track your emissions regularly\n- Set a monthly reduction goal\n- Share progress with others',
       'climate',5,'["climate","basics","footprint"]'],
      ['art-2','The Power of Plant-Based Eating','plant-based-eating-impact',
       'Discover how food choices can dramatically reduce your environmental impact.',
       'Food production accounts for about 26% of global greenhouse gas emissions.\n\n## Food and emissions\n\nBeef production is particularly carbon-intensive. Switching even a few meals per week to plant-based options can have a significant impact.\n\n## Getting started\n\n- Try Meatless Mondays\n- Replace beef with chicken or legumes\n- Explore plant-based proteins',
       'food',4,'["food","vegan","diet"]'],
      ['art-3','Green Transport Guide','green-transport-guide',
       'A practical guide to reducing emissions from how you get around.',
       'Transport accounts for about 20-25% of individual carbon footprints.\n\n## Comparing transport modes\n\nFlying is the most carbon-intensive. A return flight from London to New York emits about 1.8 tonnes CO2.\n\n## Practical tips\n\n- Walk or cycle for journeys under 2 miles\n- Use public transport for commuting\n- Consider carpooling\n- Choose trains over flights for holidays',
       'transport',6,'["transport","cycling","flights"]'],
    ];
    for (const a of arts)
      dbRun(db,'INSERT INTO education_articles(id,title,slug,excerpt,content,category,read_time_minutes,tags) VALUES(?,?,?,?,?,?,?,?)',...a);
  }
}
