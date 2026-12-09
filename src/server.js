'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');

// Lightweight .env loader for local development (zero dependencies)
(() => {
  const envFile = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envFile)) return;
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
})();

const { initDatabase } = require('./db');
const {
  hashPassword,
  verifyPassword,
  createSessionCookie,
  clearSessionCookie,
  getAuthenticatedUser
} = require('./auth');
const {
  CROP_PROFILES,
  PARAMETER_STANDARDS,
  computeSoilHealthScore,
  analyzeSoilAndRecommend
} = require('./agronomy');
const { handleChatMessage } = require('./chatbot');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const VALID_BOOKING_STATUSES = [
  'Booked',
  'Sample Received',
  'Testing in Progress',
  'Report Ready'
];

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    phone: user.phone,
    village: user.village,
    district: user.district,
    role: user.role,
    labId: user.lab_id
  };
}

function formatLabRow(row) {
  return {
    id: row.id,
    name: row.name,
    district: row.district,
    state: row.state || 'Karnataka',
    address: row.address,
    phone: row.phone,
    accreditation: row.accreditation,
    turnaroundDays: row.turnaround_days,
    dailySlots: row.daily_slots,
    lat: row.lat,
    lng: row.lng,
    packages: JSON.parse(row.packages_json)
  };
}

function enrichReportRow(row) {
  const analysis = analyzeSoilAndRecommend({
    crop: row.crop_planned,
    area: row.farm_area || 1,
    areaUnit: row.area_unit || 'acre',
    ph: row.ph,
    ec: row.ec,
    oc: row.oc,
    nitrogen: row.nitrogen,
    phosphorus: row.phosphorus,
    potassium: row.potassium,
    zinc: row.zinc,
    boron: row.boron,
    sulphur: row.sulphur
  });

  return {
    id: row.id,
    bookingId: row.booking_id,
    trackingCode: row.tracking_code,
    labName: row.lab_name,
    district: row.district,
    cropPlanned: row.crop_planned,
    farmArea: row.farm_area || 1,
    areaUnit: row.area_unit || 'acre',
    sampleLocation: row.sample_location,
    labRemarks: row.lab_remarks,
    testedBy: row.tested_by,
    publishedAt: row.published_at,
    farmerName: row.farmer_name,
    village: row.village,
    analysis
  };
}

function computeDistrictInsights(db) {
  const rows = db.prepare(`
    SELECT district,
           COUNT(*) AS sample_count,
           ROUND(AVG(ph), 2) AS avg_ph,
           ROUND(AVG(oc), 2) AS avg_oc,
           ROUND(AVG(nitrogen), 0) AS avg_n,
           ROUND(AVG(phosphorus), 1) AS avg_p,
           ROUND(AVG(potassium), 0) AS avg_k,
           ROUND(AVG(health_score), 0) AS avg_score
    FROM reports
    GROUP BY district
    ORDER BY sample_count DESC, district ASC
  `).all();

  return rows.map((r) => {
    const alerts = [];
    if (r.avg_ph < 6.0) alerts.push('Acidic trend (consider Lime)');
    else if (r.avg_ph > 8.0) alerts.push('Alkaline trend (consider Gypsum)');
    if (r.avg_n < 280) alerts.push('Low Nitrogen');
    if (r.avg_p < 12) alerts.push('Low Phosphorus');
    if (r.avg_k < 120) alerts.push('Low Potassium');
    if (r.avg_oc < 0.5) alerts.push('Low Organic Carbon');
    if (alerts.length === 0) alerts.push('Balanced major nutrients');

    return {
      district: r.district,
      sampleCount: r.sample_count,
      avgPh: r.avg_ph,
      avgOc: r.avg_oc,
      avgN: r.avg_n,
      avgP: r.avg_p,
      avgK: r.avg_k,
      avgScore: r.avg_score,
      alerts
    };
  });
}

function createRequestHandler(db) {
  return async function handleRequest(req, res) {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method;

    try {
      // --- API Routes ---
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          service: 'soilcare-portal',
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
          geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
          timestamp: new Date().toISOString()
        });
      }

      if (pathname === '/api/meta' && method === 'GET') {
        return sendJson(res, 200, {
          crops: Object.entries(CROP_PROFILES).map(([key, v]) => ({ key, name: v.name })),
          standards: PARAMETER_STANDARDS
        });
      }

      if (pathname === '/api/auth/me' && method === 'GET') {
        const user = getAuthenticatedUser(req, db);
        return sendJson(res, 200, { user: sanitizeUser(user) });
      }

      if (pathname === '/api/auth/register' && method === 'POST') {
        const body = await readJsonBody(req);
        const required = ['username', 'firstName', 'lastName', 'email', 'phone', 'village', 'district', 'password'];
        for (const field of required) {
          if (!body[field] || String(body[field]).trim() === '') {
            return sendJson(res, 400, { error: `Field "${field}" is required.` });
          }
        }
        if (String(body.password).length < 6) {
          return sendJson(res, 400, { error: 'Password must be at least 6 characters long.' });
        }

        const username = String(body.username).trim();
        const email = String(body.email).trim().toLowerCase();
        const role = body.role === 'lab_staff' ? 'lab_staff' : 'farmer';
        let labId = null;
        if (role === 'lab_staff') {
          labId = Number(body.labId);
          const labExists = db.prepare('SELECT id FROM labs WHERE id = ?').get(labId);
          if (!labExists) {
            return sendJson(res, 400, { error: 'Please select a valid laboratory for your Lab Scientist account.' });
          }
        }

        const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
        if (existing) {
          return sendJson(res, 409, { error: 'An account with this username or email already exists.' });
        }

        const now = new Date().toISOString();
        const result = db.prepare(`
          INSERT INTO users (username, first_name, last_name, email, phone, village, district, password_hash, role, lab_id, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          username,
          String(body.firstName).trim(),
          String(body.lastName).trim(),
          email,
          String(body.phone).trim(),
          String(body.village).trim(),
          String(body.district).trim(),
          hashPassword(String(body.password)),
          role,
          labId,
          now
        );

        const created = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
        return sendJson(res, 201, { user: sanitizeUser(created) }, { 'Set-Cookie': createSessionCookie(created) });
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const body = await readJsonBody(req);
        const identifier = String(body.username || '').trim();
        const password = String(body.password || '');
        if (!identifier || !password) {
          return sendJson(res, 400, { error: 'Username and password are required.' });
        }

        const user = db.prepare('SELECT * FROM users WHERE username = ? OR LOWER(email) = LOWER(?)').get(identifier, identifier);
        if (!user || !verifyPassword(password, user.password_hash)) {
          return sendJson(res, 401, { error: 'Invalid username or password.' });
        }

        const portalRole = body.portalRole;
        if (portalRole === 'farmer' && user.role !== 'farmer') {
          return sendJson(res, 403, { error: 'This is a Lab Scientist account. Please use Lab Scientist Login.' });
        }
        if (portalRole === 'lab_staff' && user.role !== 'lab_staff') {
          return sendJson(res, 403, { error: 'This is a Farmer account. Please use Farmer Login.' });
        }

        return sendJson(res, 200, { user: sanitizeUser(user) }, { 'Set-Cookie': createSessionCookie(user) });
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
      }

      if (pathname === '/api/auth/forgot-password' && method === 'POST') {
        const body = await readJsonBody(req);
        const identifier = String(body.identifier || '').trim();
        if (!identifier) {
          return sendJson(res, 400, { error: 'Please enter your username or email.' });
        }

        const user = db.prepare('SELECT id, username, email FROM users WHERE username = ? OR LOWER(email) = LOWER(?)').get(identifier, identifier);
        if (!user) {
          return sendJson(res, 404, { error: 'No matching account found for that username or email.' });
        }

        const code = crypto.randomBytes(3).toString('hex').toUpperCase();
        const expiresAt = Date.now() + 1000 * 60 * 15; // 15 min
        db.prepare('UPDATE users SET reset_token = ?, reset_expires_at = ? WHERE id = ?').run(code, expiresAt, user.id);

        return sendJson(res, 200, {
          message: 'Password reset code generated. Enter this verification code to set a new password.',
          demoResetCode: code,
          username: user.username
        });
      }

      if (pathname === '/api/auth/reset-password' && method === 'POST') {
        const body = await readJsonBody(req);
        const identifier = String(body.identifier || '').trim();
        const code = String(body.code || '').trim().toUpperCase();
        const newPassword = String(body.newPassword || '');

        if (!identifier || !code || newPassword.length < 6) {
          return sendJson(res, 400, { error: 'Username/email, verification code, and a 6+ character password are required.' });
        }

        const user = db.prepare('SELECT * FROM users WHERE username = ? OR LOWER(email) = LOWER(?)').get(identifier, identifier);
        if (!user || !user.reset_token || user.reset_token !== code || !user.reset_expires_at || Date.now() > user.reset_expires_at) {
          return sendJson(res, 400, { error: 'Invalid or expired reset verification code.' });
        }

        db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires_at = NULL WHERE id = ?')
          .run(hashPassword(newPassword), user.id);

        return sendJson(res, 200, { message: 'Password updated successfully. You can now log in.' });
      }

      if (pathname === '/api/labs' && method === 'GET') {
        const state = url.searchParams.get('state');
        const district = url.searchParams.get('district');
        const q = (url.searchParams.get('q') || '').trim().toLowerCase();

        const allRows = db.prepare(`
          SELECT * FROM labs
          ORDER BY CASE WHEN state = 'Karnataka' THEN 0 ELSE 1 END, state ASC, district ASC, name ASC
        `).all();

        const filtered = allRows.filter((r) => {
          if (state && state !== 'All' && r.state !== state) return false;
          if (district && district !== 'All' && r.district !== district) return false;
          if (q) {
            const hay = `${r.name} ${r.district} ${r.state} ${r.address} ${r.accreditation}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        const states = Array.from(new Set(allRows.map((r) => r.state)));
        const districts = Array.from(new Set(
          (state && state !== 'All' ? allRows.filter((r) => r.state === state) : allRows).map((r) => r.district)
        ));

        return sendJson(res, 200, {
          labs: filtered.map(formatLabRow),
          states,
          districts,
          districtInsights: computeDistrictInsights(db)
        });
      }

      if (pathname === '/api/calculator' && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        if (!user || user.role !== 'lab_staff') {
          return sendJson(res, 403, { error: 'Lab Scientist login required to access the Soil Calculator.' });
        }
        const body = await readJsonBody(req);
        const result = analyzeSoilAndRecommend(body);
        return sendJson(res, 200, { result });
      }

      if (pathname === '/api/reports/sample' && method === 'GET') {
        const sample = db.prepare(`
          SELECT r.*, b.tracking_code, b.farm_area, b.area_unit, b.sample_location,
                 l.name AS lab_name,
                 (u.first_name || ' ' || u.last_name) AS farmer_name,
                 u.village
          FROM reports r
          JOIN bookings b ON b.id = r.booking_id
          JOIN labs l ON l.id = r.lab_id
          JOIN users u ON u.id = r.farmer_id
          ORDER BY r.id ASC
          LIMIT 1
        `).get();

        if (!sample) {
          return sendJson(res, 404, { error: 'No sample report available.' });
        }
        return sendJson(res, 200, { report: enrichReportRow(sample) });
      }

      if (pathname.startsWith('/api/bookings/track/') && method === 'GET') {
        const code = decodeURIComponent(pathname.slice('/api/bookings/track/'.length)).trim().toUpperCase();
        const row = db.prepare(`
          SELECT b.tracking_code, b.package_name, b.crop_planned, b.slot_date, b.slot_time, b.status, b.updated_at,
                 l.name AS lab_name, l.district AS lab_district
          FROM bookings b
          JOIN labs l ON l.id = b.lab_id
          WHERE UPPER(b.tracking_code) = ?
        `).get(code);

        if (!row) {
          return sendJson(res, 404, { error: `No sample found with tracking ID "${code}".` });
        }
        return sendJson(res, 200, { tracking: row });
      }

      if (pathname === '/api/bookings' && method === 'GET') {
        const user = getAuthenticatedUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Please log in to view your bookings.' });

        const rows = db.prepare(`
          SELECT b.*, l.name AS lab_name, l.district AS lab_district, l.phone AS lab_phone,
                 r.id AS report_id, r.health_score
          FROM bookings b
          JOIN labs l ON l.id = b.lab_id
          LEFT JOIN reports r ON r.booking_id = b.id
          WHERE b.farmer_id = ?
          ORDER BY b.created_at DESC
        `).all(user.id);

        return sendJson(res, 200, { bookings: rows });
      }

      if (pathname === '/api/bookings' && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Please log in to book a soil testing slot.' });

        const body = await readJsonBody(req);
        const labId = Number(body.labId);
        const lab = db.prepare('SELECT * FROM labs WHERE id = ?').get(labId);
        if (!lab) return sendJson(res, 404, { error: 'Selected laboratory not found.' });

        const packages = JSON.parse(lab.packages_json);
        const pkg = packages.find((p) => p.name === body.packageName) || packages[0];
        const cropPlanned = CROP_PROFILES[body.cropPlanned] ? body.cropPlanned : 'rice';
        const farmArea = Math.max(0.1, Number(body.farmArea) || 1);
        const areaUnit = body.areaUnit === 'hectare' ? 'hectare' : 'acre';
        const sampleLocation = String(body.sampleLocation || '').trim();
        const slotDate = String(body.slotDate || '').trim();
        const slotTime = String(body.slotTime || '').trim();

        if (!sampleLocation || !slotDate || !slotTime) {
          return sendJson(res, 400, { error: 'Sample location, preferred date, and time slot are required.' });
        }

        const randNum = Math.floor(1000 + Math.random() * 9000);
        const trackingCode = `SC-${new Date().getFullYear()}-${randNum}`;
        const now = new Date().toISOString();

        const result = db.prepare(`
          INSERT INTO bookings (tracking_code, farmer_id, lab_id, package_name, package_price, crop_planned, farm_area, area_unit, sample_location, slot_date, slot_time, status, notes, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Booked', ?, ?, ?)
        `).run(
          trackingCode,
          user.id,
          lab.id,
          pkg.name,
          pkg.price,
          cropPlanned,
          farmArea,
          areaUnit,
          sampleLocation,
          slotDate,
          slotTime,
          String(body.notes || '').trim(),
          now,
          now
        );

        const created = db.prepare(`
          SELECT b.*, l.name AS lab_name, l.district AS lab_district
          FROM bookings b JOIN labs l ON l.id = b.lab_id
          WHERE b.id = ?
        `).get(result.lastInsertRowid);

        return sendJson(res, 201, { booking: created });
      }

      if (pathname === '/api/reports' && method === 'GET') {
        const user = getAuthenticatedUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Please log in to view your reports.' });

        const rows = db.prepare(`
          SELECT r.*, b.tracking_code, b.farm_area, b.area_unit, b.sample_location,
                 l.name AS lab_name,
                 (u.first_name || ' ' || u.last_name) AS farmer_name,
                 u.village
          FROM reports r
          JOIN bookings b ON b.id = r.booking_id
          JOIN labs l ON l.id = r.lab_id
          JOIN users u ON u.id = r.farmer_id
          WHERE r.farmer_id = ?
          ORDER BY r.published_at DESC
        `).all(user.id);

        return sendJson(res, 200, { reports: rows.map(enrichReportRow) });
      }

      if (pathname === '/api/chat' && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        const body = await readJsonBody(req);
        try {
          const result = await handleChatMessage({
            message: body.message,
            history: body.history,
            language: body.language,
            user,
            db
          });
          return sendJson(res, 200, result);
        } catch (chatErr) {
          return sendJson(res, 400, { error: chatErr.message });
        }
      }

      // --- Community Hub ---
      if (pathname === '/api/community/posts' && method === 'GET') {
        const user = getAuthenticatedUser(req, db);
        const district = url.searchParams.get('district');
        const tag = url.searchParams.get('tag');
        const q = (url.searchParams.get('q') || '').trim().toLowerCase();

        const posts = db.prepare(`
          SELECT p.*,
                 u.first_name, u.last_name, u.village, u.role AS author_role,
                 (SELECT COUNT(*) FROM community_replies r WHERE r.post_id = p.id) AS reply_count
          FROM community_posts p
          JOIN users u ON u.id = p.user_id
          ORDER BY p.upvotes DESC, p.created_at DESC
        `).all();

        let userUpvotedSet = new Set();
        if (user) {
          const upvoted = db.prepare('SELECT post_id FROM post_upvotes WHERE user_id = ?').all(user.id);
          userUpvotedSet = new Set(upvoted.map((u) => u.post_id));
        }

        const filtered = posts.filter((p) => {
          if (district && district !== 'All' && p.district !== district) return false;
          if (tag && tag !== 'All' && p.tag !== tag) return false;
          if (q) {
            const hay = `${p.title} ${p.body} ${p.crop} ${p.district} ${p.tag}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        }).map((p) => ({
          id: p.id,
          district: p.district,
          crop: p.crop,
          tag: p.tag,
          title: p.title,
          body: p.body,
          upvotes: p.upvotes,
          replyCount: p.reply_count,
          hasUpvoted: userUpvotedSet.has(p.id),
          authorName: `${p.first_name} ${p.last_name}`,
          authorVillage: p.village,
          authorRole: p.author_role,
          createdAt: p.created_at
        }));

        return sendJson(res, 200, {
          posts: filtered,
          districtInsights: computeDistrictInsights(db)
        });
      }

      if (pathname.match(/^\/api\/community\/posts\/\d+$/) && method === 'GET') {
        const postId = Number(pathname.split('/').pop());
        const post = db.prepare(`
          SELECT p.*, u.first_name, u.last_name, u.village, u.role AS author_role
          FROM community_posts p JOIN users u ON u.id = p.user_id
          WHERE p.id = ?
        `).get(postId);

        if (!post) return sendJson(res, 404, { error: 'Discussion post not found.' });

        const replies = db.prepare(`
          SELECT r.*, u.first_name, u.last_name, u.village, u.district, u.role AS author_role
          FROM community_replies r JOIN users u ON u.id = r.user_id
          WHERE r.post_id = ?
          ORDER BY r.is_verified_expert DESC, r.created_at ASC
        `).all(postId).map((r) => ({
          id: r.id,
          body: r.body,
          isVerifiedExpert: Boolean(r.is_verified_expert),
          authorName: `${r.first_name} ${r.last_name}`,
          authorVillage: r.village,
          authorDistrict: r.district,
          authorRole: r.author_role,
          createdAt: r.created_at
        }));

        return sendJson(res, 200, {
          post: {
            id: post.id,
            district: post.district,
            crop: post.crop,
            tag: post.tag,
            title: post.title,
            body: post.body,
            upvotes: post.upvotes,
            authorName: `${post.first_name} ${post.last_name}`,
            authorVillage: post.village,
            authorRole: post.author_role,
            createdAt: post.created_at
          },
          replies
        });
      }

      if (pathname === '/api/community/posts' && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Please log in to share a question or field update.' });

        const body = await readJsonBody(req);
        const title = String(body.title || '').trim();
        const postBody = String(body.body || '').trim();
        const district = String(body.district || user.district || 'Mandya').trim();
        const crop = String(body.crop || 'General').trim();
        const tag = String(body.tag || 'General').trim();

        if (title.length < 5 || postBody.length < 10) {
          return sendJson(res, 400, { error: 'Please enter a descriptive title (5+ chars) and details (10+ chars).' });
        }

        const now = new Date().toISOString();
        const resInsert = db.prepare(`
          INSERT INTO community_posts (user_id, district, crop, tag, title, body, upvotes, created_at)
          VALUES (?, ?, ?, ?, ?, ?, 1, ?)
        `).run(user.id, district, crop, tag, title, postBody, now);

        db.prepare('INSERT OR IGNORE INTO post_upvotes (post_id, user_id) VALUES (?, ?)').run(resInsert.lastInsertRowid, user.id);

        return sendJson(res, 201, { id: resInsert.lastInsertRowid });
      }

      if (pathname.match(/^\/api\/community\/posts\/\d+\/replies$/) && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Please log in to reply.' });

        const parts = pathname.split('/');
        const postId = Number(parts[4]);
        const post = db.prepare('SELECT id FROM community_posts WHERE id = ?').get(postId);
        if (!post) return sendJson(res, 404, { error: 'Post not found.' });

        const body = await readJsonBody(req);
        const replyText = String(body.body || '').trim();
        if (replyText.length < 3) {
          return sendJson(res, 400, { error: 'Reply cannot be empty.' });
        }

        const isExpert = user.role === 'lab_staff' ? 1 : 0;
        const now = new Date().toISOString();
        const result = db.prepare(`
          INSERT INTO community_replies (post_id, user_id, body, is_verified_expert, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(postId, user.id, replyText, isExpert, now);

        return sendJson(res, 201, { id: result.lastInsertRowid, isVerifiedExpert: Boolean(isExpert) });
      }

      if (pathname.match(/^\/api\/community\/posts\/\d+\/upvote$/) && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        if (!user) return sendJson(res, 401, { error: 'Please log in to mark posts helpful.' });

        const parts = pathname.split('/');
        const postId = Number(parts[4]);
        const post = db.prepare('SELECT id, upvotes FROM community_posts WHERE id = ?').get(postId);
        if (!post) return sendJson(res, 404, { error: 'Post not found.' });

        const existing = db.prepare('SELECT 1 FROM post_upvotes WHERE post_id = ? AND user_id = ?').get(postId, user.id);
        let hasUpvoted;
        if (existing) {
          db.prepare('DELETE FROM post_upvotes WHERE post_id = ? AND user_id = ?').run(postId, user.id);
          db.prepare('UPDATE community_posts SET upvotes = MAX(0, upvotes - 1) WHERE id = ?').run(postId);
          hasUpvoted = false;
        } else {
          db.prepare('INSERT INTO post_upvotes (post_id, user_id) VALUES (?, ?)').run(postId, user.id);
          db.prepare('UPDATE community_posts SET upvotes = upvotes + 1 WHERE id = ?').run(postId);
          hasUpvoted = true;
        }

        const updated = db.prepare('SELECT upvotes FROM community_posts WHERE id = ?').get(postId);
        return sendJson(res, 200, { upvotes: updated.upvotes, hasUpvoted });
      }

      // --- Lab Technician Portal ---
      if (pathname === '/api/lab-portal/bookings' && method === 'GET') {
        const user = getAuthenticatedUser(req, db);
        if (!user || user.role !== 'lab_staff') {
          return sendJson(res, 403, { error: 'Lab staff authorization required.' });
        }

        const rows = db.prepare(`
          SELECT b.*,
                 (u.first_name || ' ' || u.last_name) AS farmer_name,
                 u.phone AS farmer_phone, u.village AS farmer_village, u.district AS farmer_district,
                 l.name AS lab_name,
                 r.id AS report_id, r.health_score
          FROM bookings b
          JOIN users u ON u.id = b.farmer_id
          JOIN labs l ON l.id = b.lab_id
          LEFT JOIN reports r ON r.booking_id = b.id
          WHERE (? IS NULL OR b.lab_id = ?)
          ORDER BY
            CASE b.status
              WHEN 'Booked' THEN 1
              WHEN 'Sample Received' THEN 2
              WHEN 'Testing in Progress' THEN 3
              ELSE 4
            END,
            b.slot_date ASC
        `).all(user.lab_id, user.lab_id);

        return sendJson(res, 200, { bookings: rows });
      }

      if (pathname.match(/^\/api\/lab-portal\/bookings\/\d+\/status$/) && method === 'PATCH') {
        const user = getAuthenticatedUser(req, db);
        if (!user || user.role !== 'lab_staff') {
          return sendJson(res, 403, { error: 'Lab staff authorization required.' });
        }

        const bookingId = Number(pathname.split('/')[4]);
        const body = await readJsonBody(req);
        if (!VALID_BOOKING_STATUSES.includes(body.status)) {
          return sendJson(res, 400, { error: 'Invalid booking status.' });
        }

        const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
        if (!booking) return sendJson(res, 404, { error: 'Booking not found.' });
        if (user.lab_id && booking.lab_id !== user.lab_id) {
          return sendJson(res, 403, { error: 'You can only manage bookings assigned to your lab.' });
        }

        db.prepare('UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?')
          .run(body.status, new Date().toISOString(), bookingId);

        return sendJson(res, 200, { id: bookingId, status: body.status });
      }

      if (pathname.match(/^\/api\/lab-portal\/bookings\/\d+\/report$/) && method === 'POST') {
        const user = getAuthenticatedUser(req, db);
        if (!user || user.role !== 'lab_staff') {
          return sendJson(res, 403, { error: 'Lab staff authorization required.' });
        }

        const bookingId = Number(pathname.split('/')[4]);
        const booking = db.prepare(`
          SELECT b.*, u.district AS farmer_district
          FROM bookings b JOIN users u ON u.id = b.farmer_id
          WHERE b.id = ?
        `).get(bookingId);
        if (!booking) return sendJson(res, 404, { error: 'Booking not found.' });
        if (user.lab_id && booking.lab_id !== user.lab_id) {
          return sendJson(res, 403, { error: 'You can only publish reports for your own lab.' });
        }

        const body = await readJsonBody(req);
        const metrics = {
          ph: Number(body.ph),
          ec: Number(body.ec),
          oc: Number(body.oc),
          nitrogen: Number(body.nitrogen),
          phosphorus: Number(body.phosphorus),
          potassium: Number(body.potassium),
          zinc: body.zinc !== '' && body.zinc !== undefined ? Number(body.zinc) : null,
          boron: body.boron !== '' && body.boron !== undefined ? Number(body.boron) : null,
          sulphur: body.sulphur !== '' && body.sulphur !== undefined ? Number(body.sulphur) : null
        };

        for (const reqKey of ['ph', 'ec', 'oc', 'nitrogen', 'phosphorus', 'potassium']) {
          if (Number.isNaN(metrics[reqKey])) {
            return sendJson(res, 400, { error: `Valid numeric value for "${reqKey}" is required.` });
          }
        }

        const remarks = String(body.labRemarks || '').trim() || 'Reviewed and published by SoilCare Lab.';
        const healthScore = computeSoilHealthScore(metrics);
        const now = new Date().toISOString();
        const testedBy = `${user.first_name} ${user.last_name}`;

        const existingReport = db.prepare('SELECT id FROM reports WHERE booking_id = ?').get(bookingId);
        if (existingReport) {
          db.prepare(`
            UPDATE reports
            SET ph = ?, ec = ?, oc = ?, nitrogen = ?, phosphorus = ?, potassium = ?,
                zinc = ?, boron = ?, sulphur = ?, health_score = ?, lab_remarks = ?, tested_by = ?, published_at = ?
            WHERE booking_id = ?
          `).run(
            metrics.ph, metrics.ec, metrics.oc, metrics.nitrogen, metrics.phosphorus, metrics.potassium,
            metrics.zinc, metrics.boron, metrics.sulphur, healthScore, remarks, testedBy, now, bookingId
          );
        } else {
          db.prepare(`
            INSERT INTO reports (booking_id, farmer_id, lab_id, district, crop_planned, ph, ec, oc, nitrogen, phosphorus, potassium, zinc, boron, sulphur, health_score, lab_remarks, tested_by, published_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            bookingId, booking.farmer_id, booking.lab_id, booking.farmer_district, booking.crop_planned,
            metrics.ph, metrics.ec, metrics.oc, metrics.nitrogen, metrics.phosphorus, metrics.potassium,
            metrics.zinc, metrics.boron, metrics.sulphur, healthScore, remarks, testedBy, now
          );
        }

        db.prepare("UPDATE bookings SET status = 'Report Ready', updated_at = ? WHERE id = ?").run(now, bookingId);

        return sendJson(res, 201, {
          bookingId,
          healthScore,
          status: 'Report Ready'
        });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'API endpoint not found.' });
      }

      // --- Static File Serving & SPA Fallback ---
      const safePath = pathname === '/' ? '/index.html' : pathname;
      const candidate = path.normalize(path.join(PUBLIC_DIR, safePath));
      if (!candidate.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }

      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const ext = path.extname(candidate).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        return fs.createReadStream(candidate).pipe(res);
      }

      // SPA route fallback to index.html
      const indexFile = path.join(PUBLIC_DIR, 'index.html');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(indexFile).pipe(res);
    } catch (err) {
      if (err.message === 'Invalid JSON body') {
        return sendJson(res, 400, { error: 'Invalid JSON request body.' });
      }
      if (err.message === 'Payload too large') {
        return sendJson(res, 413, { error: 'Request payload too large.' });
      }
      console.error('Server error:', err);
      return sendJson(res, 500, { error: 'Internal server error.' });
    }
  };
}

function createServer(dbPath) {
  const db = initDatabase(dbPath);
  const server = http.createServer(createRequestHandler(db));
  return { server, db };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const { server } = createServer();
  server.listen(port, () => {
    console.log(`SoilCare Community Portal listening on http://localhost:${port}`);
  });
}

module.exports = { createServer, createRequestHandler };
