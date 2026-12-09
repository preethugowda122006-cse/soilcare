'use strict';

window.SoilViewsPortals = {
  renderLogin(app, ctx) {
    app.innerHTML = `
      <div class="container">
        <div class="card auth-wrap">
          <h2>Welcome Back 🌱</h2>
          <p class="muted mb-2">Login to your SoilCare Farmer or Lab Staff account.</p>

          <div class="demo-box">
            <p><strong>Instant Demo Access:</strong> Explore the full portal with one click.</p>
            <div class="demo-btns">
              <button type="button" class="btn btn-primary btn-sm" id="demoFarmerBtn">Demo Farmer (Ramesh)</button>
              <button type="button" class="btn btn-accent btn-sm" id="demoLabBtn">Demo Lab Staff (Dr. Anitha)</button>
            </div>
          </div>

          <form id="loginForm">
            <div class="form-group">
              <label for="loginUsername">Username or Email</label>
              <input id="loginUsername" name="username" class="input" required />
            </div>
            <div class="form-group">
              <label for="loginPassword">Password</label>
              <input id="loginPassword" name="password" type="password" class="input" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Login</button>
          </form>

          <div class="mt-2" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-size:0.86rem;">
            <a href="/forgot-password" data-link style="color:var(--primary); font-weight:600;">Forgot Password?</a>
            <span>New farmer? <a href="/register" data-link style="color:var(--primary); font-weight:600;">Register here</a></span>
          </div>
        </div>
      </div>
    `;

    const doLogin = async (username, password) => {
      try {
        const { user } = await SoilApi.post('/api/auth/login', { username, password });
        ctx.setUser(user);
        ctx.toast(`Welcome back, ${user.firstName}!`, 'success');
        ctx.navigate(user.role === 'lab_staff' ? '/lab-portal' : '/dashboard');
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    };

    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      doLogin(
        document.getElementById('loginUsername').value.trim(),
        document.getElementById('loginPassword').value
      );
    });

    document.getElementById('demoFarmerBtn').addEventListener('click', () => {
      doLogin('ramesh_farmer', 'farmer123');
    });

    document.getElementById('demoLabBtn').addEventListener('click', () => {
      doLogin('dr_anitha_lab', 'labstaff123');
    });
  },

  renderRegister(app, ctx) {
    app.innerHTML = `
      <div class="container">
        <div class="card auth-wrap" style="max-width:600px;">
          <h2>Join SoilCare 🌱</h2>
          <p class="muted mb-2">Create your farmer account to book lab slots, track samples, and join your district community.</p>

          <form id="registerForm">
            <div class="form-row-2">
              <div class="form-group">
                <label for="regFirst">First Name</label>
                <input id="regFirst" name="firstName" class="input" required />
              </div>
              <div class="form-group">
                <label for="regLast">Last Name</label>
                <input id="regLast" name="lastName" class="input" required />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="regUser">Username</label>
                <input id="regUser" name="username" class="input" required />
              </div>
              <div class="form-group">
                <label for="regPhone">Phone</label>
                <input id="regPhone" name="phone" class="input" required />
              </div>
            </div>
            <div class="form-group">
              <label for="regEmail">Email</label>
              <input id="regEmail" name="email" type="email" class="input" required />
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="regVillage">Village</label>
                <input id="regVillage" name="village" class="input" required />
              </div>
              <div class="form-group">
                <label for="regDistrict">District</label>
                <select id="regDistrict" name="district" class="input" required>
                  <option value="Mandya">Mandya</option>
                  <option value="Mysuru">Mysuru</option>
                  <option value="Hassan">Hassan</option>
                  <option value="Tumakuru">Tumakuru</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label for="regPass">Password (min 6 characters)</label>
              <input id="regPass" name="password" type="password" minlength="6" class="input" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Create Account</button>
          </form>

          <p class="mt-2" style="font-size:0.86rem; text-align:center;">
            Already registered? <a href="/login" data-link style="color:var(--primary); font-weight:600;">Login here</a>
          </p>
        </div>
      </div>
    `;

    SoilApi.get('/api/labs').then((res) => {
      const sel = document.getElementById('regDistrict');
      if (!sel || !res.districts || !res.districts.length) return;
      sel.innerHTML = res.districts.map((d) => `<option value="${ctx.esc(d)}">${ctx.esc(d)}</option>`).join('');
    }).catch(() => {});

    document.getElementById('registerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const { user } = await SoilApi.post('/api/auth/register', payload);
        ctx.setUser(user);
        ctx.toast('Farmer account created!', 'success');
        ctx.navigate('/dashboard');
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    });
  },

  renderForgotPassword(app, ctx) {
    app.innerHTML = `
      <div class="container">
        <div class="card auth-wrap">
          <h2>Reset Password</h2>
          <p class="muted mb-2">Recover your SoilCare account using a verification code.</p>

          <form id="forgotForm">
            <div class="form-group">
              <label for="forgotId">Username or Email</label>
              <input id="forgotId" name="identifier" class="input" placeholder="e.g. ramesh_farmer" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Generate Reset Code</button>
          </form>

          <div id="resetStep2" class="hidden mt-3" style="border-top:1px solid var(--border); padding-top:16px;">
            <div id="resetCodeBanner" class="demo-box" style="margin-bottom:12px;"></div>
            <form id="resetConfirmForm">
              <div class="form-group">
                <label for="resetCodeInput">Verification Code</label>
                <input id="resetCodeInput" name="code" class="input" required />
              </div>
              <div class="form-group">
                <label for="resetNewPass">New Password (6+ characters)</label>
                <input id="resetNewPass" name="newPassword" type="password" minlength="6" class="input" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    `;

    let activeIdentifier = '';
    document.getElementById('forgotForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      activeIdentifier = document.getElementById('forgotId').value.trim();
      try {
        const res = await SoilApi.post('/api/auth/forgot-password', { identifier: activeIdentifier });
        document.getElementById('resetStep2').classList.remove('hidden');
        document.getElementById('resetCodeBanner').innerHTML = `
          <p style="margin:0;">${ctx.esc(res.message)}<br>Demo Reset Code: <strong>${ctx.esc(res.demoResetCode)}</strong></p>
        `;
        document.getElementById('resetCodeInput').value = res.demoResetCode;
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    });

    document.getElementById('resetConfirmForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await SoilApi.post('/api/auth/reset-password', {
          identifier: activeIdentifier,
          code: document.getElementById('resetCodeInput').value.trim(),
          newPassword: document.getElementById('resetNewPass').value
        });
        ctx.toast(res.message, 'success');
        ctx.navigate('/login');
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    });
  },

  async renderDashboard(app, ctx) {
    if (!ctx.user) {
      ctx.navigate('/login');
      return;
    }
    if (ctx.user.role === 'lab_staff') {
      ctx.navigate('/lab-portal');
      return;
    }

    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>Farmer Dashboard — ${ctx.esc(ctx.user.firstName)} ${ctx.esc(ctx.user.lastName)}</h1>
          <p>📍 ${ctx.esc(ctx.user.village)}, ${ctx.esc(ctx.user.district)} • Book tests, track sample status, and open interactive Soil Health Cards.</p>
        </div>
      </section>

      <section class="container">
        <div class="tabs">
          <button class="tab-btn active" data-tab="bookings">My Bookings &amp; Tracker</button>
          <button class="tab-btn" data-tab="reports">Digital Soil Reports</button>
          <button class="tab-btn" data-tab="new-booking">+ Book Soil Test</button>
        </div>
        <div id="dashTabContent">Loading...</div>
      </section>
    `;

    let bookingsData = [];
    let reportsData = [];
    let labsData = [];
    let cropsData = [];

    const loadAll = async () => {
      const [bRes, rRes, lRes, mRes] = await Promise.all([
        SoilApi.get('/api/bookings'),
        SoilApi.get('/api/reports'),
        SoilApi.get('/api/labs'),
        SoilApi.get('/api/meta')
      ]);
      bookingsData = bRes.bookings;
      reportsData = rRes.reports;
      labsData = lRes.labs;
      cropsData = mRes.crops;
    };

    const showTab = (tabName) => {
      app.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
      });
      const container = document.getElementById('dashTabContent');

      if (tabName === 'bookings') {
        if (!bookingsData.length) {
          container.innerHTML = '<div class="card">No soil test bookings yet. Click <strong>+ Book Soil Test</strong> to reserve your first slot.</div>';
          return;
        }
        container.innerHTML = bookingsData.map((b) => `
          <div class="card mb-2">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; align-items:center;">
              <div>
                <strong>${ctx.esc(b.tracking_code)}</strong> • ${ctx.esc(b.lab_name)}
                <div class="muted" style="font-size:0.84rem;">
                  ${ctx.esc(b.package_name)} (₹${b.package_price}) • Plot: ${ctx.esc(b.sample_location)} • ${b.farm_area} ${ctx.esc(b.area_unit)}
                </div>
              </div>
              <div style="display:flex; gap:8px; align-items:center;">
                <span class="badge ${b.status === 'Report Ready' ? 'badge-optimal' : 'badge-moderate'}">${ctx.esc(b.status)}</span>
                ${b.report_id ? `<button class="btn btn-primary btn-sm open-report-btn" data-booking-id="${b.id}">View Soil Card</button>` : ''}
              </div>
            </div>
            ${window.SoilViewsPublic.renderTrackingSummary({
              tracking_code: b.tracking_code,
              lab_name: b.lab_name,
              package_name: b.package_name,
              slot_date: b.slot_date,
              slot_time: b.slot_time,
              status: b.status
            })}
          </div>
        `).join('');

        container.querySelectorAll('.open-report-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const bid = Number(btn.getAttribute('data-booking-id'));
            const rep = reportsData.find((r) => r.bookingId === bid);
            if (rep) {
              ctx.openModal(window.SoilViewsPortals.renderReportModalHtml(rep, ctx.esc));
            }
          });
        });
      } else if (tabName === 'reports') {
        if (!reportsData.length) {
          container.innerHTML = '<div class="card">No published reports yet. Once a lab publishes your results, your interactive Soil Health Card will appear here.</div>';
          return;
        }
        container.innerHTML = `<div class="grid-2">${reportsData.map((rep) => `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong>${ctx.esc(rep.trackingCode)}</strong>
                <div class="muted" style="font-size:0.84rem;">${ctx.esc(rep.labName)} • ${ctx.esc(rep.sampleLocation)}</div>
              </div>
              <span class="badge badge-optimal">Score ${rep.analysis.healthScore}/100</span>
            </div>
            <p class="mt-2" style="font-size:0.88rem;">${ctx.esc(rep.labRemarks)}</p>
            <div class="mt-2" style="display:flex; justify-content:space-between; align-items:center;">
              <span class="muted" style="font-size:0.8rem;">Crop: ${ctx.esc(rep.analysis.cropName)}</span>
              <button class="btn btn-primary btn-sm view-rep-btn" data-rep-id="${rep.id}">Open Interactive Report &amp; Print PDF</button>
            </div>
          </div>
        `).join('')}</div>`;

        container.querySelectorAll('.view-rep-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-rep-id'));
            const rep = reportsData.find((r) => r.id === id);
            if (rep) ctx.openModal(window.SoilViewsPortals.renderReportModalHtml(rep, ctx.esc));
          });
        });
      } else if (tabName === 'new-booking') {
        const preLab = sessionStorage.getItem('preselectLabId');
        const prePkg = sessionStorage.getItem('preselectPkg');
        const todayPlus2 = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);

        container.innerHTML = `
          <form class="card" id="bookSlotForm" style="max-width:700px;">
            <h3>Book a Soil Testing Appointment</h3>
            <div class="form-row-2 mt-2">
              <div class="form-group">
                <label for="bookLab">Select Laboratory</label>
                <select id="bookLab" name="labId" class="input" required>
                  ${labsData.map((l) => `<option value="${l.id}" ${String(l.id) === String(preLab) ? 'selected' : ''}>${ctx.esc(l.name)} (${ctx.esc(l.district)})</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="bookPkg">Test Package</label>
                <select id="bookPkg" name="packageName" class="input" required>
                  <option value="Basic NPK & pH" ${prePkg === 'Basic NPK & pH' ? 'selected' : ''}>Basic NPK &amp; pH (₹150)</option>
                  <option value="Comprehensive Micronutrient" ${prePkg === 'Comprehensive Micronutrient' ? 'selected' : ''}>Comprehensive Micronutrient (₹350)</option>
                  <option value="Organic & Salinity Check" ${prePkg === 'Organic & Salinity Check' ? 'selected' : ''}>Organic &amp; Salinity Check (₹250)</option>
                </select>
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label for="bookCrop">Planned Crop</label>
                <select id="bookCrop" name="cropPlanned" class="input">
                  ${cropsData.map((c) => `<option value="${ctx.esc(c.key)}">${ctx.esc(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="bookArea">Farm Area</label>
                <input id="bookArea" name="farmArea" type="number" step="0.1" min="0.1" value="1.5" class="input" required />
              </div>
              <div class="form-group">
                <label for="bookUnit">Unit</label>
                <select id="bookUnit" name="areaUnit" class="input">
                  <option value="acre">Acres</option>
                  <option value="hectare">Hectares</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="bookLoc">Field / Survey Location</label>
              <input id="bookLoc" name="sampleLocation" class="input" placeholder="e.g. South Plot - Survey #34" required />
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="bookDate">Preferred Date</label>
                <input id="bookDate" name="slotDate" type="date" value="${todayPlus2}" class="input" required />
              </div>
              <div class="form-group">
                <label for="bookTime">Time Slot</label>
                <select id="bookTime" name="slotTime" class="input">
                  <option>09:30 AM</option>
                  <option>11:00 AM</option>
                  <option>02:00 PM</option>
                  <option>04:00 PM</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="bookNotes">Field Observations (Optional)</label>
              <textarea id="bookNotes" name="notes" rows="2" class="input" placeholder="e.g. Yellowing leaves or drainage concern"></textarea>
            </div>

            <button type="submit" class="btn btn-primary">Confirm Appointment</button>
          </form>
        `;

        sessionStorage.removeItem('preselectLabId');
        sessionStorage.removeItem('preselectPkg');

        document.getElementById('bookSlotForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const payload = Object.fromEntries(new FormData(e.target).entries());
          try {
            const { booking } = await SoilApi.post('/api/bookings', payload);
            ctx.toast(`Booked! Tracking ID: ${booking.tracking_code}`, 'success');
            await loadAll();
            showTab('bookings');
          } catch (err) {
            ctx.toast(err.message, 'error');
          }
        });
      }
    };

    try {
      await loadAll();
      const hasPreselect = Boolean(sessionStorage.getItem('preselectLabId'));
      showTab(hasPreselect ? 'new-booking' : 'bookings');
      app.querySelectorAll('.tab-btn').forEach((b) => {
        b.addEventListener('click', () => showTab(b.getAttribute('data-tab')));
      });
    } catch (err) {
      document.getElementById('dashTabContent').innerHTML = `<div class="card">${ctx.esc(err.message)}</div>`;
    }
  },

  async renderLabPortal(app, ctx) {
    if (!ctx.user || ctx.user.role !== 'lab_staff') {
      ctx.toast('Please sign in as Lab Staff to access the Laboratory Portal.', 'error');
      ctx.navigate('/login');
      return;
    }

    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>Laboratory Operations Portal — ${ctx.esc(ctx.user.firstName)} ${ctx.esc(ctx.user.lastName)}</h1>
          <p>Update incoming soil sample statuses and publish interactive Soil Health Cards directly to farmer accounts.</p>
        </div>
      </section>
      <section class="container">
        <div id="labQueueContainer" class="card">Loading laboratory queue...</div>
      </section>
    `;

    const loadQueue = async () => {
      try {
        const { bookings } = await SoilApi.get('/api/lab-portal/bookings');
        const box = document.getElementById('labQueueContainer');
        if (!bookings.length) {
          box.innerHTML = '<p class="muted">No sample bookings assigned yet.</p>';
          return;
        }
        box.innerHTML = `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Farmer &amp; Village</th>
                  <th>Package / Crop</th>
                  <th>Slot</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${bookings.map((b) => `
                  <tr>
                    <td><strong>${ctx.esc(b.tracking_code)}</strong></td>
                    <td>${ctx.esc(b.farmer_name)}<div class="muted" style="font-size:0.78rem;">${ctx.esc(b.farmer_village)}, ${ctx.esc(b.farmer_district)}</div></td>
                    <td>${ctx.esc(b.package_name)}<div class="muted" style="font-size:0.78rem;">Crop: ${ctx.esc(b.crop_planned)} (${b.farm_area} ${ctx.esc(b.area_unit)})</div></td>
                    <td>${ctx.esc(b.slot_date)}<div class="muted" style="font-size:0.78rem;">${ctx.esc(b.slot_time)}</div></td>
                    <td>
                      <select class="input lab-status-select" data-booking-id="${b.id}" style="min-width:165px; padding:6px;">
                        ${['Booked', 'Sample Received', 'Testing in Progress', 'Report Ready'].map((st) => `
                          <option value="${st}" ${b.status === st ? 'selected' : ''}>${st}</option>
                        `).join('')}
                      </select>
                    </td>
                    <td>
                      <button class="btn btn-primary btn-sm publish-report-btn" data-booking-id="${b.id}" data-code="${ctx.esc(b.tracking_code)}">
                        ${b.report_id ? 'Update Report' : 'Enter &amp; Publish'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;

        box.querySelectorAll('.lab-status-select').forEach((sel) => {
          sel.addEventListener('change', async () => {
            const id = sel.getAttribute('data-booking-id');
            try {
              await SoilApi.patch(`/api/lab-portal/bookings/${id}/status`, { status: sel.value });
              ctx.toast(`Updated status to "${sel.value}"`, 'success');
            } catch (err) {
              ctx.toast(err.message, 'error');
              loadQueue();
            }
          });
        });

        box.querySelectorAll('.publish-report-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const bookingId = btn.getAttribute('data-booking-id');
            const code = btn.getAttribute('data-code');
            openPublishModal(bookingId, code);
          });
        });
      } catch (err) {
        document.getElementById('labQueueContainer').innerHTML = `<p>${ctx.esc(err.message)}</p>`;
      }
    };

    const openPublishModal = (bookingId, trackingCode) => {
      ctx.openModal(`
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>Publish Lab Results — ${ctx.esc(trackingCode)}</h3>
          <button class="btn btn-soft btn-sm" onclick="window.SoilApp.closeModal()">Close</button>
        </div>
        <form id="publishReportForm" class="mt-2">
          <div class="form-row-3">
            <div class="form-group"><label>pH</label><input name="ph" type="number" step="0.1" value="6.5" class="input" required /></div>
            <div class="form-group"><label>EC (dS/m)</label><input name="ec" type="number" step="0.01" value="0.48" class="input" required /></div>
            <div class="form-group"><label>Organic Carbon (%)</label><input name="oc" type="number" step="0.01" value="0.52" class="input" required /></div>
          </div>
          <div class="form-row-3">
            <div class="form-group"><label>Nitrogen N (kg/ha)</label><input name="nitrogen" type="number" step="1" value="250" class="input" required /></div>
            <div class="form-group"><label>Phosphorus P (kg/ha)</label><input name="phosphorus" type="number" step="0.5" value="15" class="input" required /></div>
            <div class="form-group"><label>Potassium K (kg/ha)</label><input name="potassium" type="number" step="1" value="180" class="input" required /></div>
          </div>
          <div class="form-row-3">
            <div class="form-group"><label>Zinc (ppm)</label><input name="zinc" type="number" step="0.01" value="0.7" class="input" /></div>
            <div class="form-group"><label>Boron (ppm)</label><input name="boron" type="number" step="0.01" value="0.6" class="input" /></div>
            <div class="form-group"><label>Sulphur (ppm)</label><input name="sulphur" type="number" step="0.1" value="14" class="input" /></div>
          </div>
          <div class="form-group">
            <label>Lab Agronomist Remarks</label>
            <textarea name="labRemarks" rows="3" class="input" required>Soil sample tested cleanly. Follow recommended basal fertilizer schedule and organic matter enrichment.</textarea>
          </div>
          <button type="submit" class="btn btn-primary">Publish Interactive Soil Card</button>
        </form>
      `);

      document.getElementById('publishReportForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = Object.fromEntries(new FormData(e.target).entries());
        try {
          const res = await SoilApi.post(`/api/lab-portal/bookings/${bookingId}/report`, payload);
          ctx.closeModal();
          ctx.toast(`Report published! Soil Score: ${res.healthScore}/100`, 'success');
          loadQueue();
        } catch (err) {
          ctx.toast(err.message, 'error');
        }
      });
    };

    loadQueue();
  },

  renderReportModalHtml(rep, esc) {
    return `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:14px;">
        <div>
          <span class="eyebrow" style="margin-bottom:6px;">SOILCARE DIGITAL SOIL HEALTH CARD</span>
          <h2>${esc(rep.trackingCode)} — ${esc(rep.labName)}</h2>
          <p class="muted" style="font-size:0.84rem;">
            Farmer: <strong>${esc(rep.farmerName)}</strong> (${esc(rep.village)}, ${esc(rep.district)}) • Plot: ${esc(rep.sampleLocation)}
          </p>
          <p class="muted" style="font-size:0.82rem;">Tested by: ${esc(rep.testedBy)}</p>
        </div>
        <div class="no-print" style="display:flex; gap:8px;">
          <button class="btn btn-primary btn-sm" onclick="window.print()">Print / Save PDF</button>
          <button class="btn btn-soft btn-sm" onclick="window.SoilApp.closeModal()">Close</button>
        </div>
      </div>

      <div class="card mb-2" style="background:var(--surface-soft); padding:12px 16px;">
        <strong>Lab Remarks:</strong> ${esc(rep.labRemarks)}
      </div>

      ${window.SoilViewsPublic.renderAnalysisHtml(rep.analysis, esc)}
    `;
  }
};
