'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('./auth');
const { computeSoilHealthScore } = require('./agronomy');

function initDatabase(dbPath) {
  const resolvedPath = dbPath || path.join(__dirname, '..', 'data', 'soilcare.db');
  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const db = new DatabaseSync(resolvedPath);
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS labs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      district TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      accreditation TEXT NOT NULL,
      turnaround_days INTEGER NOT NULL DEFAULT 3,
      daily_slots INTEGER NOT NULL DEFAULT 15,
      lat REAL,
      lng REAL,
      packages_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      village TEXT NOT NULL,
      district TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'farmer',
      lab_id INTEGER REFERENCES labs(id),
      reset_token TEXT,
      reset_expires_at INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_code TEXT NOT NULL UNIQUE,
      farmer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lab_id INTEGER NOT NULL REFERENCES labs(id),
      package_name TEXT NOT NULL,
      package_price INTEGER NOT NULL,
      crop_planned TEXT NOT NULL,
      farm_area REAL NOT NULL DEFAULT 1.0,
      area_unit TEXT NOT NULL DEFAULT 'acre',
      sample_location TEXT NOT NULL,
      slot_date TEXT NOT NULL,
      slot_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Booked',
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
      farmer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lab_id INTEGER NOT NULL REFERENCES labs(id),
      district TEXT NOT NULL,
      crop_planned TEXT NOT NULL,
      ph REAL NOT NULL,
      ec REAL NOT NULL,
      oc REAL NOT NULL,
      nitrogen REAL NOT NULL,
      phosphorus REAL NOT NULL,
      potassium REAL NOT NULL,
      zinc REAL,
      boron REAL,
      sulphur REAL,
      health_score INTEGER NOT NULL,
      lab_remarks TEXT NOT NULL,
      tested_by TEXT NOT NULL,
      published_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      district TEXT NOT NULL,
      crop TEXT NOT NULL,
      tag TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      upvotes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS community_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      is_verified_expert INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS post_upvotes (
      post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (post_id, user_id)
    );
  `);

  ensureLabCoordinates(db);
  seedIfEmpty(db);
  return db;
}

function ensureLabCoordinates(db) {
  const cols = db.prepare('PRAGMA table_info(labs)').all().map((c) => c.name);
  if (!cols.includes('lat')) db.exec('ALTER TABLE labs ADD COLUMN lat REAL;');
  if (!cols.includes('lng')) db.exec('ALTER TABLE labs ADD COLUMN lng REAL;');

  const defaults = {
    Mandya: [12.5218, 76.8951],
    Mysuru: [12.3052, 76.6552],
    Hassan: [13.0068, 76.1004],
    Tumakuru: [13.3379, 77.1173]
  };
  const upd = db.prepare('UPDATE labs SET lat = ?, lng = ? WHERE district = ? AND (lat IS NULL OR lng IS NULL)');
  for (const [dist, [lat, lng]] of Object.entries(defaults)) {
    upd.run(lat, lng, dist);
  }
}

function seedIfEmpty(db) {
  const count = db.prepare('SELECT COUNT(*) AS cnt FROM labs').get().cnt;
  if (count > 0) return;

  const standardPackages = [
    { name: 'Basic NPK & pH', price: 150, includes: ['pH', 'EC', 'Organic Carbon', 'N, P, K'] },
    { name: 'Comprehensive Micronutrient', price: 350, includes: ['Basic NPK & pH', 'Zinc', 'Boron', 'Sulphur', 'Fertilizer Plan'] },
    { name: 'Organic & Salinity Check', price: 250, includes: ['pH', 'EC Salinity', 'Organic Carbon', 'Gypsum/Lime Advice'] }
  ];

  const insertLab = db.prepare(`
    INSERT INTO labs (name, district, address, phone, accreditation, turnaround_days, daily_slots, lat, lng, packages_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const lab1 = insertLab.run(
    'Mandya Agri-Tech Soil Lab',
    'Mandya',
    'Krishi Bhavan Road, Mandya',
    '+91 8232-241100',
    'NABL & State Agri Certified',
    2,
    20,
    12.5218,
    76.8951,
    JSON.stringify(standardPackages)
  ).lastInsertRowid;

  const lab2 = insertLab.run(
    'Mysuru Regional Soil Health Centre',
    'Mysuru',
    'Hunsur Main Road, Mysuru',
    '+91 821-2548820',
    'ICAR Partner Lab',
    3,
    18,
    12.3052,
    76.6552,
    JSON.stringify(standardPackages)
  ).lastInsertRowid;

  const lab3 = insertLab.run(
    'Hassan GreenEarth Testing Facility',
    'Hassan',
    'BM Road, Near APMC Yard, Hassan',
    '+91 8172-267310',
    'State Dept. of Agriculture Approved',
    2,
    14,
    13.0068,
    76.1004,
    JSON.stringify(standardPackages)
  ).lastInsertRowid;

  const lab4 = insertLab.run(
    'Tumakuru Krishi Vigyan Soil Lab',
    'Tumakuru',
    'B.H. Road, KVK Campus, Tumakuru',
    '+91 816-2279450',
    'KVK Certified Lab',
    3,
    16,
    13.3379,
    77.1173,
    JSON.stringify(standardPackages)
  ).lastInsertRowid;

  const now = new Date().toISOString();
  const insertUser = db.prepare(`
    INSERT INTO users (username, first_name, last_name, email, phone, village, district, password_hash, role, lab_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const farmer1 = insertUser.run(
    'ramesh_farmer',
    'Ramesh',
    'Gowda',
    'ramesh@soilcare.demo',
    '9845011223',
    'Keregodu',
    'Mandya',
    hashPassword('farmer123'),
    'farmer',
    null,
    now
  ).lastInsertRowid;

  const farmer2 = insertUser.run(
    'lakshmi_agri',
    'Lakshmi',
    'Devi',
    'lakshmi@soilcare.demo',
    '9845099887',
    'Nanjangud',
    'Mysuru',
    hashPassword('farmer123'),
    'farmer',
    null,
    now
  ).lastInsertRowid;

  const labTech1 = insertUser.run(
    'dr_anitha_lab',
    'Anitha',
    'Sharma',
    'anitha.lab@soilcare.demo',
    '9900112233',
    'Mandya Town',
    'Mandya',
    hashPassword('labstaff123'),
    'lab_staff',
    lab1,
    now
  ).lastInsertRowid;

  const insertBooking = db.prepare(`
    INSERT INTO bookings (tracking_code, farmer_id, lab_id, package_name, package_price, crop_planned, farm_area, area_unit, sample_location, slot_date, slot_time, status, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const b1 = insertBooking.run(
    'SC-2026-1041',
    farmer1,
    lab1,
    'Comprehensive Micronutrient',
    350,
    'sugarcane',
    2.5,
    'acre',
    'North Canal Plot - Survey #48',
    '2026-12-02',
    '10:00 AM',
    'Report Ready',
    'Yellowing noticed in young tillers.',
    '2026-12-01T08:30:00Z',
    '2026-12-04T14:20:00Z'
  ).lastInsertRowid;

  const b2 = insertBooking.run(
    'SC-2026-1042',
    farmer1,
    lab1,
    'Basic NPK & pH',
    150,
    'rice',
    1.5,
    'acre',
    'East Paddy Field - Survey #19',
    '2026-12-10',
    '11:30 AM',
    'Testing in Progress',
    'Pre-sowing Kharif/Rabi check.',
    '2026-12-07T09:15:00Z',
    '2026-12-08T16:40:00Z'
  ).lastInsertRowid;

  const b3 = insertBooking.run(
    'SC-2026-1043',
    farmer2,
    lab2,
    'Comprehensive Micronutrient',
    350,
    'tomato',
    1.0,
    'acre',
    'Greenhouse Block B',
    '2026-12-03',
    '09:30 AM',
    'Report Ready',
    'Checking boron and pH before transplanting.',
    '2026-12-02T10:00:00Z',
    '2026-12-05T11:10:00Z'
  ).lastInsertRowid;

  insertBooking.run(
    'SC-2026-1044',
    farmer2,
    lab1,
    'Organic & Salinity Check',
    250,
    'banana',
    3.0,
    'acre',
    'Riverbank Plot #3',
    '2026-12-12',
    '02:00 PM',
    'Sample Received',
    'Borewell water seems slightly hard.',
    '2026-12-08T11:00:00Z',
    '2026-12-09T09:00:00Z'
  );

  // Additional sample reports across districts for District Soil Health Snapshot
  const insertReport = db.prepare(`
    INSERT INTO reports (booking_id, farmer_id, lab_id, district, crop_planned, ph, ec, oc, nitrogen, phosphorus, potassium, zinc, boron, sulphur, health_score, lab_remarks, tested_by, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const r1Metrics = { ph: 5.6, ec: 0.42, oc: 0.41, nitrogen: 215, phosphorus: 16, potassium: 190, zinc: 0.48, boron: 0.65, sulphur: 14 };
  insertReport.run(
    b1,
    farmer1,
    lab1,
    'Mandya',
    'sugarcane',
    r1Metrics.ph, r1Metrics.ec, r1Metrics.oc, r1Metrics.nitrogen, r1Metrics.phosphorus, r1Metrics.potassium,
    r1Metrics.zinc, r1Metrics.boron, r1Metrics.sulphur,
    computeSoilHealthScore(r1Metrics),
    'Soil is moderately acidic with low Nitrogen, Organic Carbon, and Zinc. Apply agricultural lime 2 weeks prior to basal fertilizer and supplement Zinc Sulphate.',
    'Dr. Anitha Sharma',
    '2026-12-04T14:20:00Z'
  );

  const r2Metrics = { ph: 6.8, ec: 0.55, oc: 0.68, nitrogen: 320, phosphorus: 21, potassium: 210, zinc: 1.1, boron: 0.4, sulphur: 18 };
  insertReport.run(
    b3,
    farmer2,
    lab2,
    'Mysuru',
    'tomato',
    r2Metrics.ph, r2Metrics.ec, r2Metrics.oc, r2Metrics.nitrogen, r2Metrics.phosphorus, r2Metrics.potassium,
    r2Metrics.zinc, r2Metrics.boron, r2Metrics.sulphur,
    computeSoilHealthScore(r2Metrics),
    'Good overall macronutrient balance and ideal pH for tomato. Boron is slightly low—spray 0.2% Solubor at pre-flowering to prevent blossom drop.',
    'Dr. Raghavendra Rao',
    '2026-12-05T11:10:00Z'
  );

  // Add a third historical booking+report for Hassan so district snapshot has multi-district data
  const bHist = insertBooking.run(
    'SC-2026-1039',
    farmer1,
    lab3,
    'Basic NPK & pH',
    150,
    'ragi',
    2.0,
    'acre',
    'Upland Terrace #2',
    '2026-11-20',
    '10:30 AM',
    'Report Ready',
    'Rainfed ragi field.',
    '2026-11-18T08:00:00Z',
    '2026-11-23T15:00:00Z'
  ).lastInsertRowid;

  const r3Metrics = { ph: 6.2, ec: 0.31, oc: 0.54, nitrogen: 245, phosphorus: 11, potassium: 155, zinc: 0.72, boron: 0.55, sulphur: 11 };
  insertReport.run(
    bHist,
    farmer1,
    lab3,
    'Hassan',
    'ragi',
    r3Metrics.ph, r3Metrics.ec, r3Metrics.oc, r3Metrics.nitrogen, r3Metrics.phosphorus, r3Metrics.potassium,
    r3Metrics.zinc, r3Metrics.boron, r3Metrics.sulphur,
    computeSoilHealthScore(r3Metrics),
    'Borderline low Nitrogen and Phosphorus. Apply compost-enriched DAP at sowing.',
    'K. Naveen Kumar',
    '2026-11-23T15:00:00Z'
  );

  // Community posts & replies
  const insertPost = db.prepare(`
    INSERT INTO community_posts (user_id, district, crop, tag, title, body, upvotes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const p1 = insertPost.run(
    farmer1,
    'Mandya',
    'Sugarcane',
    'pH-Balance',
    'Sugarcane leaves turning pale yellow despite Urea — soil report showed pH 5.6 and low Zinc',
    'I used to apply extra Urea every season without improvement. After booking a test at Mandya Agri-Tech Lab, my report showed pH 5.6 and Zinc at 0.48 ppm. Has anyone tried mixing lime + Zinc Sulphate with FYM before planting?',
    14,
    '2026-12-05T07:45:00Z'
  ).lastInsertRowid;

  const p2 = insertPost.run(
    farmer2,
    'Mysuru',
    'Tomato',
    'Micronutrients',
    'Boron deficiency causing flower drop in Nanjangud tomato plots',
    'My SoilCare report came back with pH 6.8 (healthy) but Boron at 0.4 ppm. The lab recommended a foliar spray before flowering. Sharing so nearby tomato growers also include micronutrients in their test package.',
    9,
    '2026-12-06T12:30:00Z'
  ).lastInsertRowid;

  const p3 = insertPost.run(
    farmer1,
    'Hassan',
    'Finger Millet (Ragi)',
    'Organic',
    'Boosted Organic Carbon from 0.38% to 0.54% in two seasons using Dhaincha green manure',
    'Wanted to share a real result from our upland plot: incorporating Sunhemp/Dhaincha at 45 days before Ragi sowing raised our moisture retention noticeably and improved our Soil Health Score by 16 points.',
    18,
    '2026-12-07T18:10:00Z'
  ).lastInsertRowid;

  const insertReply = db.prepare(`
    INSERT INTO community_replies (post_id, user_id, body, is_verified_expert, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertReply.run(
    p1,
    labTech1,
    'Great observation, Ramesh! When soil pH drops below 5.8, phosphorus and zinc get locked up even if you add fertilizer. Apply agricultural lime 2–3 weeks BEFORE planting, and mix Zinc Sulphate (10 kg/acre) with well-rotted compost separately from DAP.',
    1,
    '2026-12-05T09:15:00Z'
  );

  insertReply.run(
    p1,
    farmer2,
    'We had the exact same issue in our canal-irrigated plot last year. Applying lime + compost cut our Urea use by 20% and tillering recovered within 3 weeks.',
    0,
    '2026-12-05T14:00:00Z'
  );

  insertReply.run(
    p2,
    labTech1,
    'Make sure to spray 0.2% Solubor (2g per liter of water) in the early morning or late evening for best leaf absorption, and avoid mixing directly with calcium nitrate.',
    1,
    '2026-12-06T15:20:00Z'
  );
}

module.exports = { initDatabase };
