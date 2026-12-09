'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');
const { analyzeSoilAndRecommend, computeSoilHealthScore } = require('../src/agronomy');

async function startTestServer() {
  const { server, db } = createServer(':memory:');
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, db, baseUrl };
}

async function apiFetch(baseUrl, path, { method = 'GET', body, cookie } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, data, setCookie };
}

test('Agronomy engine classifies soil and generates lime/gypsum amendments', () => {
  const acidic = analyzeSoilAndRecommend({
    crop: 'sugarcane',
    area: 2,
    areaUnit: 'acre',
    ph: 5.3,
    ec: 0.4,
    oc: 0.35,
    nitrogen: 190,
    phosphorus: 9,
    potassium: 110,
    zinc: 0.4
  });

  assert.ok(acidic.healthScore < 70);
  assert.ok(acidic.fertilizers.ureaKg > 0);
  assert.ok(acidic.fertilizers.dapKg > 0);
  assert.ok(acidic.fertilizers.mopKg > 0);
  assert.ok(acidic.amendments.some((a) => a.type.includes('Lime')));
  assert.ok(acidic.amendments.some((a) => a.type.includes('Zinc')));

  const alkalineScore = computeSoilHealthScore({
    ph: 8.6, ec: 2.3, oc: 0.6, nitrogen: 320, phosphorus: 18, potassium: 200
  });
  assert.ok(alkalineScore > 0 && alkalineScore < 100);
});

test('Full API lifecycle: auth, password reset, booking, lab publishing, and community', async (t) => {
  const { server, db, baseUrl } = await startTestServer();
  t.after(() => {
    server.close();
    db.close();
  });

  // 1. Public labs & sample report
  const labsRes = await apiFetch(baseUrl, '/api/labs');
  assert.equal(labsRes.status, 200);
  assert.ok(labsRes.data.labs.length >= 38);
  assert.ok(labsRes.data.states.includes('Karnataka'));
  assert.ok(typeof labsRes.data.labs[0].lat === 'number');
  assert.ok(typeof labsRes.data.labs[0].lng === 'number');
  assert.ok(Array.isArray(labsRes.data.districtInsights));

  const kaLabs = await apiFetch(baseUrl, '/api/labs?state=Karnataka');
  assert.equal(kaLabs.status, 200);
  assert.ok(kaLabs.data.labs.length >= 28);
  assert.ok(kaLabs.data.labs.every((l) => l.state === 'Karnataka'));

  const sampleRep = await apiFetch(baseUrl, '/api/reports/sample');
  assert.equal(sampleRep.status, 200);
  assert.ok(sampleRep.data.report.analysis.healthScore > 0);

  // 2. Register new farmer & test password reset
  const regRes = await apiFetch(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: {
      username: 'kiran_test',
      firstName: 'Kiran',
      lastName: 'Patil',
      email: 'kiran@example.com',
      phone: '9988776655',
      village: 'Maddur',
      district: 'Mandya',
      password: 'password123'
    }
  });
  assert.equal(regRes.status, 201);
  let farmerCookie = regRes.setCookie.split(';')[0];

  const forgotRes = await apiFetch(baseUrl, '/api/auth/forgot-password', {
    method: 'POST',
    body: { identifier: 'kiran_test' }
  });
  assert.equal(forgotRes.status, 200);
  assert.ok(forgotRes.data.demoResetCode);

  const resetRes = await apiFetch(baseUrl, '/api/auth/reset-password', {
    method: 'POST',
    body: {
      identifier: 'kiran_test',
      code: forgotRes.data.demoResetCode,
      newPassword: 'newpassword123'
    }
  });
  assert.equal(resetRes.status, 200);

  const reloginRes = await apiFetch(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { username: 'kiran_test', password: 'newpassword123' }
  });
  assert.equal(reloginRes.status, 200);
  farmerCookie = reloginRes.setCookie.split(';')[0];

  // 3. Farmer books a slot at Lab 1 and tracks it publicly
  const bookRes = await apiFetch(baseUrl, '/api/bookings', {
    method: 'POST',
    cookie: farmerCookie,
    body: {
      labId: 1,
      packageName: 'Comprehensive Micronutrient',
      cropPlanned: 'rice',
      farmArea: 2,
      areaUnit: 'acre',
      sampleLocation: 'Canal Side Plot #7',
      slotDate: '2026-12-15',
      slotTime: '11:00 AM'
    }
  });
  assert.equal(bookRes.status, 201);
  const trackingCode = bookRes.data.booking.tracking_code;
  const bookingId = bookRes.data.booking.id;

  const trackRes = await apiFetch(baseUrl, `/api/bookings/track/${trackingCode}`);
  assert.equal(trackRes.status, 200);
  assert.equal(trackRes.data.tracking.status, 'Booked');

  // 4. Role-enforced logins & Lab Scientist Calculator access
  const wrongPortalFarmer = await apiFetch(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { username: 'kiran_test', password: 'newpassword123', portalRole: 'lab_staff' }
  });
  assert.equal(wrongPortalFarmer.status, 403);

  const wrongPortalSci = await apiFetch(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { username: 'dr_anitha_lab', password: 'labstaff123', portalRole: 'farmer' }
  });
  assert.equal(wrongPortalSci.status, 403);

  const farmerCalcDenied = await apiFetch(baseUrl, '/api/calculator', {
    method: 'POST',
    cookie: farmerCookie,
    body: { crop: 'rice', ph: 6.5 }
  });
  assert.equal(farmerCalcDenied.status, 403);

  const labLogin = await apiFetch(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { username: 'dr_anitha_lab', password: 'labstaff123', portalRole: 'lab_staff' }
  });
  assert.equal(labLogin.status, 200);
  const labCookie = labLogin.setCookie.split(';')[0];

  const labCalcAllowed = await apiFetch(baseUrl, '/api/calculator', {
    method: 'POST',
    cookie: labCookie,
    body: { crop: 'rice', area: 2, ph: 5.5, ec: 0.4, oc: 0.4, nitrogen: 200, phosphorus: 10, potassium: 120 }
  });
  assert.equal(labCalcAllowed.status, 200);
  assert.ok(labCalcAllowed.data.result.healthScore > 0);

  const statusRes = await apiFetch(baseUrl, `/api/lab-portal/bookings/${bookingId}/status`, {
    method: 'PATCH',
    cookie: labCookie,
    body: { status: 'Testing in Progress' }
  });
  assert.equal(statusRes.status, 200);

  const pubRes = await apiFetch(baseUrl, `/api/lab-portal/bookings/${bookingId}/report`, {
    method: 'POST',
    cookie: labCookie,
    body: {
      ph: 6.7,
      ec: 0.44,
      oc: 0.62,
      nitrogen: 310,
      phosphorus: 18,
      potassium: 195,
      zinc: 0.9,
      boron: 0.7,
      sulphur: 15,
      labRemarks: 'Balanced soil suitable for paddy.'
    }
  });
  assert.equal(pubRes.status, 201);
  assert.equal(pubRes.data.status, 'Report Ready');

  // Farmer sees published report
  const farmerReports = await apiFetch(baseUrl, '/api/reports', { cookie: farmerCookie });
  assert.equal(farmerReports.status, 200);
  assert.equal(farmerReports.data.reports.length, 1);
  assert.equal(farmerReports.data.reports[0].trackingCode, trackingCode);

  // 5. Community post, upvote, and verified lab expert reply
  const postRes = await apiFetch(baseUrl, '/api/community/posts', {
    method: 'POST',
    cookie: farmerCookie,
    body: {
      district: 'Mandya',
      crop: 'Rice',
      tag: 'NPK',
      title: 'Best split timing for Urea in transplanted paddy?',
      body: 'My soil report shows N at 310 kg/ha. Should I split Urea into 3 doses?'
    }
  });
  assert.equal(postRes.status, 201);
  const postId = postRes.data.id;

  const replyRes = await apiFetch(baseUrl, `/api/community/posts/${postId}/replies`, {
    method: 'POST',
    cookie: labCookie,
    body: { body: 'Yes, apply 50% basal, 25% at active tillering, and 25% at panicle initiation.' }
  });
  assert.equal(replyRes.status, 201);
  assert.equal(replyRes.data.isVerifiedExpert, true);

  const feedRes = await apiFetch(baseUrl, '/api/community/posts?district=Mandya');
  assert.equal(feedRes.status, 200);
  assert.ok(feedRes.data.districtInsights.some((d) => d.district === 'Mandya'));

  // 6. AI Chatbot grounded queries (soil readings, tracking ID, labs, and farmer's own report)
  const chatSoil = await apiFetch(baseUrl, '/api/chat', {
    method: 'POST',
    body: { message: 'pH 5.4, N 195, P 9, K 115 for sugarcane 2 acres' }
  });
  assert.equal(chatSoil.status, 200);
  assert.ok(chatSoil.data.reply.includes('Sugarcane'));
  assert.ok(chatSoil.data.reply.includes('Agricultural Lime'));

  const chatTrack = await apiFetch(baseUrl, '/api/chat', {
    method: 'POST',
    body: { message: `Track ${trackingCode}` }
  });
  assert.equal(chatTrack.status, 200);
  assert.ok(chatTrack.data.reply.includes(trackingCode));
  assert.ok(chatTrack.data.reply.includes('Report Ready'));

  const chatLab = await apiFetch(baseUrl, '/api/chat', {
    method: 'POST',
    body: { message: 'Which lab is in Mandya?' }
  });
  assert.equal(chatLab.status, 200);
  assert.ok(chatLab.data.reply.includes('Mandya Agri-Tech Soil Lab'));

  const chatMyReport = await apiFetch(baseUrl, '/api/chat', {
    method: 'POST',
    cookie: farmerCookie,
    body: { message: 'What is my latest report?' }
  });
  assert.equal(chatMyReport.status, 200);
  assert.ok(chatMyReport.data.reply.includes(trackingCode));

  const chatKn = await apiFetch(baseUrl, '/api/chat', {
    method: 'POST',
    body: { message: 'hello', language: 'kn' }
  });
  assert.equal(chatKn.status, 200);
  assert.ok(chatKn.data.reply.includes('ನಮಸ್ಕಾರ'));

  const chatHi = await apiFetch(baseUrl, '/api/chat', {
    method: 'POST',
    body: { message: 'hello', language: 'hi' }
  });
  assert.equal(chatHi.status, 200);
  assert.ok(chatHi.data.reply.includes('नमस्ते'));
});
