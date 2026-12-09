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
      state TEXT NOT NULL DEFAULT 'Karnataka',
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

  ensureLabSchemaAndMasterLabs(db);
  seedIfEmpty(db);
  return db;
}

const STANDARD_PACKAGES = [
  { name: 'Basic NPK & pH', price: 150, includes: ['pH', 'EC', 'Organic Carbon', 'N, P, K'] },
  { name: 'Comprehensive Micronutrient', price: 350, includes: ['Basic NPK & pH', 'Zinc', 'Boron', 'Sulphur', 'Fertilizer Plan'] },
  { name: 'Organic & Salinity Check', price: 250, includes: ['pH', 'EC Salinity', 'Organic Carbon', 'Gypsum/Lime Advice'] }
];

const MASTER_LABS = [
  // Karnataka (28 labs covering major agricultural districts)
  { name: 'Mandya Agri-Tech Soil Lab', district: 'Mandya', state: 'Karnataka', address: 'Krishi Bhavan Road, Mandya', phone: '+91 8232-241100', accreditation: 'NABL & State Agri Certified', turnaround: 2, slots: 20, lat: 12.5218, lng: 76.8951 },
  { name: 'Mysuru Regional Soil Health Centre', district: 'Mysuru', state: 'Karnataka', address: 'Hunsur Main Road, Mysuru', phone: '+91 821-2548820', accreditation: 'ICAR Partner Lab', turnaround: 3, slots: 18, lat: 12.3052, lng: 76.6552 },
  { name: 'Hassan GreenEarth Testing Facility', district: 'Hassan', state: 'Karnataka', address: 'BM Road, Near APMC Yard, Hassan', phone: '+91 8172-267310', accreditation: 'State Dept. of Agriculture Approved', turnaround: 2, slots: 14, lat: 13.0068, lng: 76.1004 },
  { name: 'Tumakuru Krishi Vigyan Soil Lab', district: 'Tumakuru', state: 'Karnataka', address: 'B.H. Road, KVK Campus, Tumakuru', phone: '+91 816-2279450', accreditation: 'KVK Certified Lab', turnaround: 3, slots: 16, lat: 13.3379, lng: 77.1173 },
  { name: 'UAS GKVK Central Soil Lab', district: 'Bengaluru Urban', state: 'Karnataka', address: 'GKVK Campus, Bellary Road, Bengaluru', phone: '+91 80-23330153', accreditation: 'ICAR & NABL Accredited', turnaround: 2, slots: 25, lat: 13.0802, lng: 77.5786 },
  { name: 'Doddaballapura Krishi Soil Centre', district: 'Bengaluru Rural', state: 'Karnataka', address: 'APMC Campus, Doddaballapura', phone: '+91 80-27622410', accreditation: 'State Dept. of Agriculture Approved', turnaround: 2, slots: 15, lat: 13.2927, lng: 77.5432 },
  { name: 'Ramanagara Silk & Soil Testing Lab', district: 'Ramanagara', state: 'Karnataka', address: 'BM Road, Ijoor, Ramanagara', phone: '+91 80-27271190', accreditation: 'State Agri Certified', turnaround: 3, slots: 14, lat: 12.7209, lng: 77.2799 },
  { name: 'Chikkaballapura Horticulture Soil Lab', district: 'Chikkaballapura', state: 'Karnataka', address: 'MG Road, Chikkaballapura', phone: '+91 8156-272340', accreditation: 'KVK Certified Lab', turnaround: 2, slots: 15, lat: 13.4355, lng: 77.7315 },
  { name: 'Kolar Goldfield Agri Soil Centre', district: 'Kolar', state: 'Karnataka', address: 'Tamaka Industrial Area, Kolar', phone: '+91 8152-243510', accreditation: 'State Agri & Horticulture Lab', turnaround: 2, slots: 16, lat: 13.1367, lng: 78.1292 },
  { name: 'Chamarajanagar KVK Soil Testing Lab', district: 'Chamarajanagar', state: 'Karnataka', address: 'Haradanahalli Farm, Chamarajanagar', phone: '+91 8226-222180', accreditation: 'ICAR-KVK Partner Lab', turnaround: 3, slots: 12, lat: 11.9261, lng: 76.9437 },
  { name: 'Kodagu Coffee & Spice Soil Lab', district: 'Kodagu', state: 'Karnataka', address: 'Chettalli Road, Madikeri, Kodagu', phone: '+91 8272-228410', accreditation: 'ICAR-IIHR & Coffee Board Partner', turnaround: 3, slots: 12, lat: 12.4244, lng: 75.7382 },
  { name: 'Chikkamagaluru Malnad Soil Health Lab', district: 'Chikkamagaluru', state: 'Karnataka', address: 'KM Road, Mudigere Cross, Chikkamagaluru', phone: '+91 8262-235190', accreditation: 'State Agri & Plantation Certified', turnaround: 2, slots: 14, lat: 13.3161, lng: 75.7720 },
  { name: 'Shivamogga UAHS Soil & Water Lab', district: 'Shivamogga', state: 'Karnataka', address: 'Navule Campus, Savalanga Road, Shivamogga', phone: '+91 8182-267012', accreditation: 'Keladi Shivappa Nayaka UAHS Lab', turnaround: 2, slots: 20, lat: 13.9299, lng: 75.5681 },
  { name: 'Davanagere Krishi Bhavan Soil Lab', district: 'Davanagere', state: 'Karnataka', address: 'PB Road, APMC Yard, Davanagere', phone: '+91 8192-230840', accreditation: 'State Dept. of Agriculture Approved', turnaround: 2, slots: 18, lat: 14.4644, lng: 75.9218 },
  { name: 'Chitradurga Dryland Soil Testing Centre', district: 'Chitradurga', state: 'Karnataka', address: 'Hiriyur Road, Babbur Farm, Chitradurga', phone: '+91 8194-222430', accreditation: 'UAHS Regional Research Lab', turnaround: 3, slots: 14, lat: 14.2251, lng: 76.3980 },
  { name: 'Mangaluru Coastal Soil & Laterite Lab', district: 'Dakshina Kannada', state: 'Karnataka', address: 'Kankanady Bypass, Mangaluru', phone: '+91 824-2435120', accreditation: 'State Agri & CPCRI Partner', turnaround: 2, slots: 16, lat: 12.9141, lng: 74.8560 },
  { name: 'Udupi Brahmavar Krishi Soil Lab', district: 'Udupi', state: 'Karnataka', address: 'ZAHRS Campus, Brahmavar, Udupi', phone: '+91 820-2561015', accreditation: 'KVK Certified Lab', turnaround: 2, slots: 14, lat: 13.3409, lng: 74.7421 },
  { name: 'Sirsi Spice & Areca Soil Testing Lab', district: 'Uttara Kannada', state: 'Karnataka', address: 'Banavasi Road, Sirsi', phone: '+91 8384-226710', accreditation: 'KVK & State Agri Certified', turnaround: 3, slots: 12, lat: 14.6195, lng: 74.8354 },
  { name: 'UAS Dharwad Central Soil Health Lab', district: 'Dharwad', state: 'Karnataka', address: 'Krishi Nagar, PB Road, Dharwad', phone: '+91 836-2214200', accreditation: 'ICAR & NABL Accredited', turnaround: 2, slots: 24, lat: 15.4589, lng: 75.0078 },
  { name: 'Belagavi Sugarcane & Black Soil Lab', district: 'Belagavi', state: 'Karnataka', address: 'Club Road, Sadashiv Nagar, Belagavi', phone: '+91 831-2472210', accreditation: 'State Dept. of Agriculture Approved', turnaround: 2, slots: 22, lat: 15.8497, lng: 74.4977 },
  { name: 'Haveri Krishi Vigyan Soil Lab', district: 'Haveri', state: 'Karnataka', address: 'Hanumanamatti Campus, Haveri', phone: '+91 8375-232490', accreditation: 'KVK Certified Lab', turnaround: 3, slots: 14, lat: 14.7951, lng: 75.3991 },
  { name: 'Bagalkote UHS Horticulture Soil Lab', district: 'Bagalkote', state: 'Karnataka', address: 'Udyanagiri, Navanagar, Bagalkote', phone: '+91 8354-230276', accreditation: 'UHS Bagalkote Certified', turnaround: 2, slots: 18, lat: 16.1691, lng: 75.6615 },
  { name: 'Vijayapura Dryland & Grape Soil Lab', district: 'Vijayapura', state: 'Karnataka', address: 'Hitnalli Farm, Solapur Road, Vijayapura', phone: '+91 8352-230510', accreditation: 'UAS Regional Research Lab', turnaround: 3, slots: 16, lat: 16.8302, lng: 75.7100 },
  { name: 'Kalaburagi Pulse & Tur Soil Lab', district: 'Kalaburagi', state: 'Karnataka', address: 'Aland Road, Agricultural Research Station, Kalaburagi', phone: '+91 8472-221450', accreditation: 'ICAR-IIPR Partner Lab', turnaround: 2, slots: 20, lat: 17.3297, lng: 76.8343 },
  { name: 'Raichur UAS Soil & Salinity Lab', district: 'Raichur', state: 'Karnataka', address: 'Lingasugur Road, UAS Campus, Raichur', phone: '+91 8532-220157', accreditation: 'UAS Raichur & NABL Certified', turnaround: 2, slots: 22, lat: 16.2120, lng: 77.3439 },
  { name: 'Ballari Tungabhadra Soil Testing Centre', district: 'Ballari', state: 'Karnataka', address: 'Siruguppa Road, Hagari, Ballari', phone: '+91 8392-272340', accreditation: 'State Agri Certified', turnaround: 3, slots: 16, lat: 15.1394, lng: 76.9214 },
  { name: 'Bidar Krishi Vigyan Soil Lab', district: 'Bidar', state: 'Karnataka', address: 'Janawada Road, Bidar', phone: '+91 8482-226180', accreditation: 'KVK & KVAFSU Partner', turnaround: 3, slots: 14, lat: 17.9104, lng: 77.5199 },
  { name: 'Koppal Gangavati Paddy Soil Lab', district: 'Koppal', state: 'Karnataka', address: 'Raichur Road, Gangavati, Koppal', phone: '+91 8533-270120', accreditation: 'UAS Regional Research Lab', turnaround: 2, slots: 15, lat: 15.3505, lng: 76.1548 },

  // Other Major Indian Agricultural States (10 pan-India hubs)
  { name: 'Pune MPKV Regional Soil Lab', district: 'Pune', state: 'Maharashtra', address: 'Shivajinagar Agri College Campus, Pune', phone: '+91 20-25537033', accreditation: 'ICAR & NABL Accredited', turnaround: 2, slots: 25, lat: 18.5204, lng: 73.8567 },
  { name: 'Nashik Sahyadri Grape & Onion Soil Lab', district: 'Nashik', state: 'Maharashtra', address: 'Dindori Road, Panchavati, Nashik', phone: '+91 253-2512480', accreditation: 'NABL Certified Soil Lab', turnaround: 2, slots: 20, lat: 19.9975, lng: 73.7898 },
  { name: 'Coimbatore TNAU Soil & Water Lab', district: 'Coimbatore', state: 'Tamil Nadu', address: 'Lawley Road, TNAU Campus, Coimbatore', phone: '+91 422-6611200', accreditation: 'TNAU & ICAR Accredited', turnaround: 2, slots: 25, lat: 11.0168, lng: 76.9558 },
  { name: 'Thanjavur Cauvery Delta Soil Centre', district: 'Thanjavur', state: 'Tamil Nadu', address: 'Aduthurai Research Station, Thanjavur', phone: '+91 435-2472098', accreditation: 'TN Rice Research Lab', turnaround: 2, slots: 18, lat: 10.7870, lng: 79.1378 },
  { name: 'Guntur ANGRAU Regional Soil Lab', district: 'Guntur', state: 'Andhra Pradesh', address: 'Lam Farm, Amaravati Road, Guntur', phone: '+91 863-2524011', accreditation: 'ANGRAU Certified Lab', turnaround: 2, slots: 20, lat: 16.3067, lng: 80.4365 },
  { name: 'Hyderabad ICAR-CRIDA Soil Health Hub', district: 'Hyderabad', state: 'Telangana', address: 'Santoshnagar, Saidabad, Hyderabad', phone: '+91 40-24530161', accreditation: 'ICAR National Lab', turnaround: 2, slots: 24, lat: 17.3850, lng: 78.4867 },
  { name: 'Ludhiana PAU Soil Testing Laboratory', district: 'Ludhiana', state: 'Punjab', address: 'Ferozepur Road, PAU Campus, Ludhiana', phone: '+91 161-2401960', accreditation: 'PAU & ICAR Accredited', turnaround: 2, slots: 28, lat: 30.9010, lng: 75.8573 },
  { name: 'Karnal ICAR-CSSRI Salinity & Soil Lab', district: 'Karnal', state: 'Haryana', address: 'Zarifa Farm, Kachhwa Road, Karnal', phone: '+91 184-2290501', accreditation: 'ICAR Soil Salinity Institute', turnaround: 2, slots: 22, lat: 29.6857, lng: 76.9905 },
  { name: 'Indore Malwa Soil & Soybean Lab', district: 'Indore', state: 'Madhya Pradesh', address: 'Khandwa Road, Krishi Nagar, Indore', phone: '+91 731-2464100', accreditation: 'ICAR-IISR Partner Lab', turnaround: 3, slots: 18, lat: 22.7196, lng: 75.8577 },
  { name: 'Anand AAU Micronutrient Soil Lab', district: 'Anand', state: 'Gujarat', address: 'AAU Campus, Hadgood Road, Anand', phone: '+91 2692-261310', accreditation: 'Anand Agricultural University Lab', turnaround: 2, slots: 20, lat: 22.5645, lng: 72.9289 }
];

function ensureLabSchemaAndMasterLabs(db) {
  const cols = db.prepare('PRAGMA table_info(labs)').all().map((c) => c.name);
  if (!cols.includes('lat')) db.exec('ALTER TABLE labs ADD COLUMN lat REAL;');
  if (!cols.includes('lng')) db.exec('ALTER TABLE labs ADD COLUMN lng REAL;');
  if (!cols.includes('state')) db.exec("ALTER TABLE labs ADD COLUMN state TEXT NOT NULL DEFAULT 'Karnataka';");

  const existingNames = new Set(db.prepare('SELECT name FROM labs').all().map((r) => r.name));
  const insertLab = db.prepare(`
    INSERT INTO labs (name, district, state, address, phone, accreditation, turnaround_days, daily_slots, lat, lng, packages_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateGeo = db.prepare(`
    UPDATE labs SET lat = ?, lng = ?, state = ? WHERE name = ?
  `);

  for (const lab of MASTER_LABS) {
    if (!existingNames.has(lab.name)) {
      insertLab.run(
        lab.name,
        lab.district,
        lab.state,
        lab.address,
        lab.phone,
        lab.accreditation,
        lab.turnaround,
        lab.slots,
        lab.lat,
        lab.lng,
        JSON.stringify(STANDARD_PACKAGES)
      );
    } else {
      updateGeo.run(lab.lat, lab.lng, lab.state, lab.name);
    }
  }
}

function seedIfEmpty(db) {
  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
  if (userCount > 0) return;

  const lab1 = db.prepare("SELECT id FROM labs WHERE district = 'Mandya' LIMIT 1").get().id;
  const lab2 = db.prepare("SELECT id FROM labs WHERE district = 'Mysuru' LIMIT 1").get().id;
  const lab3 = db.prepare("SELECT id FROM labs WHERE district = 'Hassan' LIMIT 1").get().id;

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
