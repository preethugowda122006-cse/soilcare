'use strict';

window.SoilViewsPublic = {
  renderHome(app, ctx) {
    app.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow">SMART AGRICULTURE • HEALTHY SOIL</span>
            <h1>Know Your Soil. Grow Better.</h1>
            <p class="hero-sub">
              Book soil testing appointments online, track sample progress in real time, convert lab numbers into exact fertilizer plans, and learn from farmers and agronomists in your district.
            </p>
            <div class="hero-ctas">
              <a href="${ctx.user ? '/dashboard' : '/register'}" class="btn btn-primary" data-link>
                ${ctx.user ? 'Open My Dashboard →' : 'Get Started →'}
              </a>
              <a href="/labs" class="btn btn-outline" data-link>Explore Labs &amp; Packages</a>
              <a href="/calculator" class="btn btn-soft" data-link>Try Soil Calculator</a>
            </div>
            <div class="hero-badges">
              <div class="hero-badge"><strong>Easy</strong>Online Slot Booking</div>
              <div class="hero-badge"><strong>Actionable</strong>NPK &amp; Lime Plans</div>
              <div class="hero-badge"><strong>Connected</strong>District Community</div>
            </div>
          </div>

          <div class="hero-card">
            <div class="hero-card-header">
              <div>
                <h3>🌾 Healthy Soil Hub</h3>
                <p class="muted" style="font-size:0.86rem;">Preview tools before creating an account</p>
              </div>
              <span class="badge badge-optimal">Live Portal</span>
            </div>

            <div class="grid-2" style="gap:10px;">
              <a href="/labs" class="card card-hover" style="padding:14px;" data-link>
                <strong>🧪 4 District Labs</strong>
                <div class="muted" style="font-size:0.8rem;">Compare test prices &amp; turnaround</div>
              </a>
              <a href="/community" class="card card-hover" style="padding:14px;" data-link>
                <strong>💬 District Q&amp;A</strong>
                <div class="muted" style="font-size:0.8rem;">Verified lab staff advice</div>
              </a>
            </div>

            <div class="quick-track-box">
              <label for="heroTrackInput" style="font-size:0.84rem; font-weight:600;">Track Sample Status (try <code>SC-2026-1042</code>)</label>
              <form class="quick-track-form" id="heroTrackForm">
                <input id="heroTrackInput" class="input" type="text" placeholder="Enter Tracking ID (e.g. SC-2026-1042)" value="SC-2026-1042" />
                <button type="submit" class="btn btn-primary btn-sm">Track</button>
              </form>
              <div id="heroTrackResult" class="mt-1"></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-white" id="services">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">OUR SERVICES</span>
            <h2>Everything You Need in One Place</h2>
            <p>From soil sample collection to crop-specific fertilizer guidance and community support.</p>
          </div>
          <div class="grid-3">
            <div class="card card-hover">
              <div class="service-icon">📅</div>
              <h3>Online Lab Booking</h3>
              <p class="muted mt-1">Browse NABL &amp; state-approved district labs, compare packages transparently, and reserve your testing slot in under a minute.</p>
              <a href="/labs" class="btn btn-soft btn-sm mt-2" data-link>Browse Labs →</a>
            </div>
            <div class="card card-hover">
              <div class="service-icon">📊</div>
              <h3>Interactive Soil Reports</h3>
              <p class="muted mt-1">Inspect visual N-P-K, pH, EC, and micronutrient gauges with automatic Urea, DAP, MOP, and Lime/Gypsum calculations.</p>
              <a href="/calculator" class="btn btn-soft btn-sm mt-2" data-link>Open Analyzer →</a>
            </div>
            <div class="card card-hover">
              <div class="service-icon">🌱</div>
              <h3>District Soil Community</h3>
              <p class="muted mt-1">See anonymized soil health trends in your district and ask questions answered by peer farmers and lab agronomists.</p>
              <a href="/community" class="btn btn-soft btn-sm mt-2" data-link>Join Discussions →</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="process">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">SIMPLE PROCESS</span>
            <h2>How SoilCare Works</h2>
            <p>Four clear steps from your field to an actionable crop nutrition plan.</p>
          </div>
          <div class="grid-4">
            <div class="card">
              <div class="step-num">01</div>
              <h4>Register &amp; Select Lab</h4>
              <p class="muted" style="font-size:0.88rem;">Pick a nearby district lab and test package with transparent pricing.</p>
            </div>
            <div class="card">
              <div class="step-num">02</div>
              <h4>Collect Clean Sample</h4>
              <p class="muted" style="font-size:0.88rem;">Follow our crop-depth sampling guide so your lab numbers are accurate.</p>
            </div>
            <div class="card">
              <div class="step-num">03</div>
              <h4>Track Testing Live</h4>
              <p class="muted" style="font-size:0.88rem;">Monitor Booked → Received → Testing → Published status using your Tracking ID.</p>
            </div>
            <div class="card">
              <div class="step-num">04</div>
              <h4>Apply Smart Dosage</h4>
              <p class="muted" style="font-size:0.88rem;">Download your Soil Health Card and get exact fertilizer doses per acre.</p>
            </div>
          </div>

          <div class="card mt-3" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px; background:var(--primary-light); border-color:#b7dec3;">
            <div>
              <h3>Want to preview a real Soil Health Report?</h3>
              <p class="muted" style="font-size:0.9rem;">Inspect a complete sample report with nutrient gauges and crop dosage advice without signing in.</p>
            </div>
            <button class="btn btn-primary" id="previewSampleReportBtn">View Sample Digital Report</button>
          </div>
        </div>
      </section>
    `;

    document.getElementById('heroTrackForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('heroTrackInput').value.trim();
      const box = document.getElementById('heroTrackResult');
      if (!code) return;
      box.innerHTML = '<span class="muted" style="font-size:0.84rem;">Checking status...</span>';
      try {
        const { tracking } = await SoilApi.get(`/api/bookings/track/${encodeURIComponent(code)}`);
        box.innerHTML = window.SoilViewsPublic.renderTrackingSummary(tracking);
      } catch (err) {
        box.innerHTML = `<p style="color:var(--danger); font-size:0.84rem;">${ctx.esc(err.message)}</p>`;
      }
    });

    document.getElementById('previewSampleReportBtn').addEventListener('click', async () => {
      try {
        const { report } = await SoilApi.get('/api/reports/sample');
        ctx.openModal(window.SoilViewsPortals.renderReportModalHtml(report, ctx.esc));
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    });
  },

  renderTrackingSummary(tracking) {
    const steps = ['Booked', 'Sample Received', 'Testing in Progress', 'Report Ready'];
    const currentIdx = steps.indexOf(tracking.status);
    return `
      <div class="card mt-1" style="padding:14px; background:var(--surface-soft);">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <strong>${window.SoilApp.esc(tracking.tracking_code)} — ${window.SoilApp.esc(tracking.lab_name)}</strong>
          <span class="badge badge-optimal">${window.SoilApp.esc(tracking.status)}</span>
        </div>
        <div class="muted" style="font-size:0.82rem; margin-top:4px;">
          Package: ${window.SoilApp.esc(tracking.package_name)} • Slot: ${window.SoilApp.esc(tracking.slot_date)} (${window.SoilApp.esc(tracking.slot_time)})
        </div>
        <div class="timeline">
          ${steps.map((s, idx) => {
            const cls = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : '';
            return `<div class="timeline-step ${cls}">${idx + 1}. ${s}</div>`;
          }).join('')}
        </div>
      </div>
    `;
  },

  async renderLabs(app, ctx) {
    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>Participating Soil Testing Labs</h1>
          <p>Compare accredited laboratories across districts, check test packages &amp; fees, and book your testing slot directly.</p>
        </div>
      </section>
      <section class="container">
        <div class="toolbar">
          <div class="toolbar-filters">
            <select id="labDistrictFilter" class="input" aria-label="Filter labs by district">
              <option value="All">All Districts</option>
            </select>
          </div>
          <a href="/guide" class="btn btn-soft btn-sm" data-link>How to Collect Sample →</a>
        </div>
        <div id="labsGrid" class="grid-2">
          <div class="card">Loading laboratories...</div>
        </div>
      </section>
    `;

    try {
      const data = await SoilApi.get('/api/labs');
      const select = document.getElementById('labDistrictFilter');
      data.districts.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d;
        opt.textContent = d;
        select.appendChild(opt);
      });

      const renderCards = (labs) => {
        const grid = document.getElementById('labsGrid');
        if (!labs.length) {
          grid.innerHTML = '<div class="card">No laboratories found for the selected district.</div>';
          return;
        }
        grid.innerHTML = labs.map((lab) => `
          <div class="card">
            <div style="display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
              <div>
                <h3>${ctx.esc(lab.name)}</h3>
                <div class="muted" style="font-size:0.86rem;">📍 ${ctx.esc(lab.address)} (${ctx.esc(lab.district)})</div>
              </div>
              <span class="badge badge-optimal">${lab.turnaroundDays}d Turnaround</span>
            </div>
            <div class="mt-1" style="display:flex; flex-wrap:wrap; gap:8px; font-size:0.82rem;">
              <span class="badge badge-tag">🏅 ${ctx.esc(lab.accreditation)}</span>
              <span class="badge badge-tag">📞 ${ctx.esc(lab.phone)}</span>
              <span class="badge badge-tag">🗓️ ${lab.dailySlots} slots/day</span>
            </div>

            <div class="mt-2">
              <strong style="font-size:0.88rem;">Available Test Packages:</strong>
              <div style="display:grid; gap:8px; margin-top:8px;">
                ${lab.packages.map((pkg) => `
                  <div style="border:1px solid var(--border); border-radius:10px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px; background:var(--surface-soft);">
                    <div>
                      <div style="font-weight:600; font-size:0.88rem;">${ctx.esc(pkg.name)}</div>
                      <div class="muted" style="font-size:0.78rem;">Includes: ${ctx.esc(pkg.includes.join(', '))}</div>
                    </div>
                    <div style="text-align:right;">
                      <div style="font-weight:700; color:var(--primary);">₹${pkg.price}</div>
                      <button class="btn btn-primary btn-sm mt-1 book-lab-btn" data-lab-id="${lab.id}" data-pkg="${ctx.esc(pkg.name)}">Book</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `).join('');

        grid.querySelectorAll('.book-lab-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const labId = btn.getAttribute('data-lab-id');
            const pkg = btn.getAttribute('data-pkg');
            sessionStorage.setItem('preselectLabId', labId);
            sessionStorage.setItem('preselectPkg', pkg);
            if (!ctx.user) {
              ctx.toast('Please sign in (or click Demo Farmer) to complete your booking.');
              ctx.navigate('/login');
            } else {
              ctx.navigate('/dashboard');
            }
          });
        });
      };

      renderCards(data.labs);
      select.addEventListener('change', async () => {
        const res = await SoilApi.get(`/api/labs?district=${encodeURIComponent(select.value)}`);
        renderCards(res.labs);
      });
    } catch (err) {
      document.getElementById('labsGrid').innerHTML = `<div class="card">${ctx.esc(err.message)}</div>`;
    }
  },

  async renderCalculator(app, ctx) {
    let crops = [
      { key: 'rice', name: 'Rice (Paddy)' },
      { key: 'wheat', name: 'Wheat' },
      { key: 'maize', name: 'Maize (Corn)' },
      { key: 'sugarcane', name: 'Sugarcane' },
      { key: 'tomato', name: 'Tomato' }
    ];
    try {
      const meta = await SoilApi.get('/api/meta');
      crops = meta.crops;
    } catch {
      // fallback list already set
    }

    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>Soil Report Analyzer &amp; Fertilizer Calculator</h1>
          <p>Enter values from any soil test report to visualize nutrient health and calculate exact Urea, DAP, MOP, Compost, and Lime/Gypsum doses for your crop.</p>
        </div>
      </section>
      <section class="container">
        <div class="grid-2" style="align-items:start;">
          <form class="card" id="calcForm">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
              <h3>Enter Soil Test Readings</h3>
              <button type="button" class="btn btn-soft btn-sm" id="loadAcidicPresetBtn">Try Acidic Sample</button>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label for="calcCrop">Target Crop</label>
                <select id="calcCrop" name="crop">
                  ${crops.map((c) => `<option value="${ctx.esc(c.key)}">${ctx.esc(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="calcArea">Farm Area</label>
                <input id="calcArea" name="area" type="number" step="0.1" min="0.1" value="2" class="input" />
              </div>
              <div class="form-group">
                <label for="calcUnit">Unit</label>
                <select id="calcUnit" name="areaUnit">
                  <option value="acre">Acres</option>
                  <option value="hectare">Hectares</option>
                </select>
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label for="calcPh">Soil pH (6.5–7.5)</label>
                <input id="calcPh" name="ph" type="number" step="0.1" value="6.4" class="input" required />
              </div>
              <div class="form-group">
                <label for="calcEc">EC Salinity (dS/m)</label>
                <input id="calcEc" name="ec" type="number" step="0.01" value="0.45" class="input" required />
              </div>
              <div class="form-group">
                <label for="calcOc">Organic Carbon (%)</label>
                <input id="calcOc" name="oc" type="number" step="0.01" value="0.48" class="input" required />
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label for="calcN">Nitrogen N (kg/ha)</label>
                <input id="calcN" name="nitrogen" type="number" step="1" value="230" class="input" required />
              </div>
              <div class="form-group">
                <label for="calcP">Phosphorus P (kg/ha)</label>
                <input id="calcP" name="phosphorus" type="number" step="0.5" value="14" class="input" required />
              </div>
              <div class="form-group">
                <label for="calcK">Potassium K (kg/ha)</label>
                <input id="calcK" name="potassium" type="number" step="1" value="175" class="input" required />
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label for="calcZn">Zinc Zn (ppm)</label>
                <input id="calcZn" name="zinc" type="number" step="0.01" value="0.52" class="input" />
              </div>
              <div class="form-group">
                <label for="calcB">Boron B (ppm)</label>
                <input id="calcB" name="boron" type="number" step="0.01" value="0.65" class="input" />
              </div>
              <div class="form-group">
                <label for="calcS">Sulphur S (ppm)</label>
                <input id="calcS" name="sulphur" type="number" step="0.1" value="12" class="input" />
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width:100%;">Analyze Soil &amp; Calculate Dosage</button>
          </form>

          <div id="calcOutput" class="card">
            <p class="muted">Calculating recommendation...</p>
          </div>
        </div>
      </section>
    `;

    const runCalc = async () => {
      const form = document.getElementById('calcForm');
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const { result } = await SoilApi.post('/api/calculator', payload);
        document.getElementById('calcOutput').innerHTML = window.SoilViewsPublic.renderAnalysisHtml(result, ctx.esc);
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    };

    document.getElementById('calcForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runCalc();
    });

    document.getElementById('loadAcidicPresetBtn').addEventListener('click', () => {
      document.getElementById('calcCrop').value = 'sugarcane';
      document.getElementById('calcPh').value = '5.4';
      document.getElementById('calcOc').value = '0.36';
      document.getElementById('calcN').value = '195';
      document.getElementById('calcP').value = '9';
      document.getElementById('calcK').value = '115';
      document.getElementById('calcZn').value = '0.41';
      runCalc();
    });

    runCalc();
  },

  renderAnalysisHtml(result, esc) {
    return `
      <div class="score-banner">
        <div class="score-circle">
          <span>${result.healthScore}</span>
          <small>/ 100</small>
        </div>
        <div>
          <h3>Soil Health: ${esc(result.healthGrade)}</h3>
          <p class="muted" style="font-size:0.86rem;">
            Recommendation for <strong>${esc(result.cropName)}</strong> (${result.area} ${esc(result.areaUnit)})
          </p>
        </div>
      </div>

      <h4 class="mb-2">Recommended Fertilizer Plan</h4>
      <div class="grid-4" style="gap:10px; margin-bottom:18px;">
        <div class="card" style="padding:12px; background:var(--surface-soft); text-align:center;">
          <div class="muted" style="font-size:0.78rem;">Urea (46% N)</div>
          <strong style="font-size:1.15rem; color:var(--primary);">${result.fertilizers.ureaKg} kg</strong>
        </div>
        <div class="card" style="padding:12px; background:var(--surface-soft); text-align:center;">
          <div class="muted" style="font-size:0.78rem;">DAP (18-46-0)</div>
          <strong style="font-size:1.15rem; color:var(--primary);">${result.fertilizers.dapKg} kg</strong>
        </div>
        <div class="card" style="padding:12px; background:var(--surface-soft); text-align:center;">
          <div class="muted" style="font-size:0.78rem;">MOP (60% K)</div>
          <strong style="font-size:1.15rem; color:var(--primary);">${result.fertilizers.mopKg} kg</strong>
        </div>
        <div class="card" style="padding:12px; background:var(--surface-soft); text-align:center;">
          <div class="muted" style="font-size:0.78rem;">FYM / Compost</div>
          <strong style="font-size:1.15rem; color:var(--primary);">${result.fertilizers.compostTons} t</strong>
        </div>
      </div>

      ${result.amendments.length ? `
        <h4>Soil Corrections &amp; Micronutrients</h4>
        <div style="display:grid; gap:8px; margin:10px 0 18px;">
          ${result.amendments.map((a) => `
            <div style="border-left:4px solid var(--accent); background:var(--accent-soft); padding:10px 12px; border-radius:0 10px 10px 0;">
              <strong>${esc(a.type)}: ${esc(a.amount)}</strong>
              <div style="font-size:0.83rem; color:#6b4407;">${esc(a.reason)}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <h4>Parameter Breakdown</h4>
      <div class="mt-1">
        ${result.parameters.map((p) => `
          <div class="param-row">
            <div class="param-head">
              <strong>${esc(p.label)}</strong>
              <span><strong>${p.value} ${esc(p.unit)}</strong> <span class="badge badge-${p.badge}">${esc(p.status)}</span></span>
            </div>
            <div class="gauge-track">
              <div class="gauge-fill gauge-${p.badge}" style="width:${Math.max(8, p.percent)}%;"></div>
            </div>
            <div class="param-meta">
              <span>${esc(p.description)}</span>
              <span>Ideal: ${p.optimalMin}–${p.optimalMax} ${esc(p.unit)}</span>
            </div>
          </div>
        `).join('')}
      </div>

      <h4 class="mt-2">Application Notes</h4>
      <ul style="padding-left:18px; margin-top:6px; font-size:0.86rem; color:var(--muted);">
        ${result.tips.map((t) => `<li>${esc(t)}</li>`).join('')}
      </ul>
    `;
  },

  renderGuide(app, ctx) {
    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>Sample Collection Guide &amp; Live Tracker</h1>
          <p>Accurate lab results start in the field. Follow these 5 steps before dropping off your sample, and track any booking anytime.</p>
        </div>
      </section>
      <section class="container">
        <div class="card mb-2">
          <h3>Track a Soil Sample</h3>
          <form id="guideTrackForm" class="quick-track-form" style="max-width:480px;">
            <input id="guideTrackInput" class="input" type="text" placeholder="Enter Tracking ID (e.g. SC-2026-1041)" value="SC-2026-1042" />
            <button type="submit" class="btn btn-primary">Check Status</button>
          </form>
          <div id="guideTrackResult" class="mt-2"></div>
        </div>

        <h2 class="mt-3 mb-2">5-Step Composite Soil Sampling Guide</h2>
        <div class="grid-3">
          <div class="card">
            <div class="step-num">01</div>
            <h4>Pick 8–10 Zigzag Spots</h4>
            <p class="muted" style="font-size:0.88rem;">Avoid field bunds, manure heaps, water channels, and tree shade. Walk in a zigzag pattern across uniform soil.</p>
          </div>
          <div class="card">
            <div class="step-num">02</div>
            <h4>Dig at Crop Root Depth</h4>
            <p class="muted" style="font-size:0.88rem;">Use a clean spade/auger to cut a 15 cm V-shaped slice for field crops &amp; vegetables (30 cm for orchard trees).</p>
          </div>
          <div class="card">
            <div class="step-num">03</div>
            <h4>Mix &amp; Quarter Down to 500 g</h4>
            <p class="muted" style="font-size:0.88rem;">Combine sub-samples in a clean plastic bucket, remove stones/roots, and quarter down to ~500 g.</p>
          </div>
          <div class="card">
            <div class="step-num">04</div>
            <h4>Shade-Dry (Never Oven Dry)</h4>
            <p class="muted" style="font-size:0.88rem;">Spread wet soil on a clean sheet in shade for 24 hours. Direct heat or sunlight distorts nitrogen &amp; microbial values.</p>
          </div>
          <div class="card">
            <div class="step-num">05</div>
            <h4>Label with Your Tracking ID</h4>
            <p class="muted" style="font-size:0.88rem;">Pack in a clean cloth/zip bag with Farmer Name, Survey #, Crop, and your SoilCare Tracking ID (e.g. SC-2026-XXXX).</p>
          </div>
          <div class="card" style="background:var(--primary-light); border-color:#b7dec3;">
            <h4>Ready to Test?</h4>
            <p class="muted" style="font-size:0.88rem;">Reserve a slot at your nearest district lab and skip waiting lines.</p>
            <a href="/labs" class="btn btn-primary btn-sm mt-2" data-link>Choose a Lab →</a>
          </div>
        </div>
      </section>
    `;

    document.getElementById('guideTrackForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('guideTrackInput').value.trim();
      const out = document.getElementById('guideTrackResult');
      if (!code) return;
      try {
        const { tracking } = await SoilApi.get(`/api/bookings/track/${encodeURIComponent(code)}`);
        out.innerHTML = window.SoilViewsPublic.renderTrackingSummary(tracking);
      } catch (err) {
        out.innerHTML = `<p style="color:var(--danger);">${ctx.esc(err.message)}</p>`;
      }
    });
  }
};
