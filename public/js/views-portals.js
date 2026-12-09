'use strict';

window.SoilViewsPortals = {
  renderLogin(app, ctx, defaultRole = 'farmer') {
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    let activeRole = defaultRole === 'lab_staff' ? 'lab_staff' : 'farmer';

    app.innerHTML = `
      <div class="container">
        <div class="card auth-wrap">
          <h2>${ctx.esc(t('auth_login_title'))}</h2>
          <p class="muted mb-2">${ctx.esc(t('auth_login_sub'))}</p>

          <div class="tabs" style="margin-bottom:14px;">
            <button type="button" class="tab-btn ${activeRole === 'farmer' ? 'active' : ''}" data-role="farmer" id="tabFarmerLogin">${ctx.esc(t('auth_tab_farmer'))}</button>
            <button type="button" class="tab-btn ${activeRole === 'lab_staff' ? 'active' : ''}" data-role="lab_staff" id="tabScientistLogin">${ctx.esc(t('auth_tab_scientist'))}</button>
          </div>

          <p id="roleNote" class="muted mb-2" style="font-size:0.84rem;"></p>

          <div class="demo-box">
            <p><strong>${ctx.esc(t('auth_demo_title'))}</strong> ${ctx.esc(t('auth_demo_sub'))}</p>
            <div class="demo-btns">
              <button type="button" class="btn btn-primary btn-sm" id="demoRoleBtn"></button>
            </div>
          </div>

          <form id="loginForm">
            <div class="form-group">
              <label for="loginUsername">${ctx.esc(t('auth_username_email'))}</label>
              <input id="loginUsername" name="username" class="input" required />
            </div>
            <div class="form-group">
              <label for="loginPassword">${ctx.esc(t('auth_password'))}</label>
              <input id="loginPassword" name="password" type="password" class="input" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;" id="loginSubmitBtn">${ctx.esc(t('btn_login'))}</button>
          </form>

          <div class="mt-2" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-size:0.86rem;">
            <a href="/forgot-password" data-link style="color:var(--primary); font-weight:600;">${ctx.esc(t('auth_forgot'))}</a>
            <span>${ctx.esc(t('auth_new_farmer'))} <a href="/register" data-link style="color:var(--primary); font-weight:600;">${ctx.esc(t('auth_reg_here'))}</a></span>
          </div>
        </div>
      </div>
    `;

    const syncRoleUi = () => {
      document.getElementById('tabFarmerLogin').classList.toggle('active', activeRole === 'farmer');
      document.getElementById('tabScientistLogin').classList.toggle('active', activeRole === 'lab_staff');
      document.getElementById('roleNote').textContent = activeRole === 'lab_staff'
        ? t('auth_scientist_note')
        : t('auth_farmer_note');
      const demoBtn = document.getElementById('demoRoleBtn');
      demoBtn.textContent = activeRole === 'lab_staff' ? t('auth_demo_lab') : t('auth_demo_farmer');
      demoBtn.className = activeRole === 'lab_staff' ? 'btn btn-accent btn-sm' : 'btn btn-primary btn-sm';
      document.getElementById('loginSubmitBtn').textContent = activeRole === 'lab_staff'
        ? t('auth_tab_scientist')
        : t('auth_tab_farmer');
    };

    const doLogin = async (username, password, portalRole) => {
      try {
        const { user } = await SoilApi.post('/api/auth/login', { username, password, portalRole });
        ctx.setUser(user);
        ctx.toast(`Welcome back, ${user.firstName}!`, 'success');
        ctx.navigate(user.role === 'lab_staff' ? '/lab-portal' : '/dashboard');
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    };

    syncRoleUi();

    document.getElementById('tabFarmerLogin').addEventListener('click', () => {
      activeRole = 'farmer';
      syncRoleUi();
    });
    document.getElementById('tabScientistLogin').addEventListener('click', () => {
      activeRole = 'lab_staff';
      syncRoleUi();
    });

    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      doLogin(
        document.getElementById('loginUsername').value.trim(),
        document.getElementById('loginPassword').value,
        activeRole
      );
    });

    document.getElementById('demoRoleBtn').addEventListener('click', () => {
      if (activeRole === 'lab_staff') {
        doLogin('dr_anitha_lab', 'labstaff123', 'lab_staff');
      } else {
        doLogin('ramesh_farmer', 'farmer123', 'farmer');
      }
    });
  },

  renderRegister(app, ctx) {
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <div class="container">
        <div class="card auth-wrap" style="max-width:600px;">
          <h2>${ctx.esc(t('auth_reg_title'))}</h2>
          <p class="muted mb-2">${ctx.esc(t('auth_reg_sub'))}</p>

          <form id="registerForm">
            <div class="form-row-2">
              <div class="form-group">
                <label for="regRole">${ctx.esc(t('auth_reg_role'))}</label>
                <select id="regRole" name="role" class="input">
                  <option value="farmer">${ctx.esc(t('auth_role_farmer'))}</option>
                  <option value="lab_staff">${ctx.esc(t('auth_role_scientist'))}</option>
                </select>
              </div>
              <div class="form-group hidden" id="regLabWrap">
                <label for="regLabId">${ctx.esc(t('auth_select_lab'))}</label>
                <select id="regLabId" name="labId" class="input"></select>
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="regFirst">${ctx.esc(t('auth_first_name'))}</label>
                <input id="regFirst" name="firstName" class="input" required />
              </div>
              <div class="form-group">
                <label for="regLast">${ctx.esc(t('auth_last_name'))}</label>
                <input id="regLast" name="lastName" class="input" required />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="regUser">${ctx.esc(t('auth_username'))}</label>
                <input id="regUser" name="username" class="input" required />
              </div>
              <div class="form-group">
                <label for="regPhone">${ctx.esc(t('auth_phone'))}</label>
                <input id="regPhone" name="phone" class="input" required />
              </div>
            </div>
            <div class="form-group">
              <label for="regEmail">${ctx.esc(t('auth_email'))}</label>
              <input id="regEmail" name="email" type="email" class="input" required />
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label for="regVillage">${ctx.esc(t('auth_village'))}</label>
                <input id="regVillage" name="village" class="input" required />
              </div>
              <div class="form-group">
                <label for="regDistrict">${ctx.esc(t('auth_district'))}</label>
                <select id="regDistrict" name="district" class="input" required>
                  <option value="Mandya">Mandya</option>
                  <option value="Mysuru">Mysuru</option>
                  <option value="Hassan">Hassan</option>
                  <option value="Tumakuru">Tumakuru</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label for="regPass">${ctx.esc(t('auth_pass_min'))}</label>
              <input id="regPass" name="password" type="password" minlength="6" class="input" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">${ctx.esc(t('auth_create_acct'))}</button>
          </form>

          <p class="mt-2" style="font-size:0.86rem; text-align:center;">
            ${ctx.esc(t('auth_already_reg'))} <a href="/login" data-link style="color:var(--primary); font-weight:600;">${ctx.esc(t('auth_login_here'))}</a>
          </p>
        </div>
      </div>
    `;

    SoilApi.get('/api/labs').then((res) => {
      const sel = document.getElementById('regDistrict');
      if (sel && res.districts && res.districts.length) {
        sel.innerHTML = res.districts.map((d) => `<option value="${ctx.esc(d)}">${ctx.esc(d)}</option>`).join('');
      }
      const labSel = document.getElementById('regLabId');
      if (labSel && res.labs && res.labs.length) {
        labSel.innerHTML = res.labs.map((l) => `<option value="${l.id}">${ctx.esc(l.name)} (${ctx.esc(l.district)})</option>`).join('');
      }
    }).catch(() => {});

    document.getElementById('regRole').addEventListener('change', (e) => {
      document.getElementById('regLabWrap').classList.toggle('hidden', e.target.value !== 'lab_staff');
    });

    document.getElementById('registerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const { user } = await SoilApi.post('/api/auth/register', payload);
        ctx.setUser(user);
        ctx.toast('Account created!', 'success');
        ctx.navigate(user.role === 'lab_staff' ? '/lab-portal' : '/dashboard');
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    });
  },

  renderForgotPassword(app, ctx) {
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <div class="container">
        <div class="card auth-wrap">
          <h2>${ctx.esc(t('auth_reset_title'))}</h2>
          <p class="muted mb-2">${ctx.esc(t('auth_reset_sub'))}</p>

          <form id="forgotForm">
            <div class="form-group">
              <label for="forgotId">${ctx.esc(t('auth_username_email'))}</label>
              <input id="forgotId" name="identifier" class="input" placeholder="e.g. ramesh_farmer" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">${ctx.esc(t('auth_gen_code'))}</button>
          </form>

          <div id="resetStep2" class="hidden mt-3" style="border-top:1px solid var(--border); padding-top:16px;">
            <div id="resetCodeBanner" class="demo-box" style="margin-bottom:12px;"></div>
            <form id="resetConfirmForm">
              <div class="form-group">
                <label for="resetCodeInput">${ctx.esc(t('auth_verif_code'))}</label>
                <input id="resetCodeInput" name="code" class="input" required />
              </div>
              <div class="form-group">
                <label for="resetNewPass">${ctx.esc(t('auth_new_pass'))}</label>
                <input id="resetNewPass" name="newPassword" type="password" minlength="6" class="input" required />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;">${ctx.esc(t('auth_update_pass'))}</button>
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

    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    const sl = (s) => (window.SoilI18n ? window.SoilI18n.statusLabel(s) : s);

    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>${ctx.esc(t('dash_title'))} — ${ctx.esc(ctx.user.firstName)} ${ctx.esc(ctx.user.lastName)}</h1>
          <p>📍 ${ctx.esc(ctx.user.village)}, ${ctx.esc(ctx.user.district)} • ${ctx.esc(t('dash_sub'))}</p>
        </div>
      </section>

      <section class="container">
        <div class="tabs">
          <button class="tab-btn active" data-tab="bookings">${ctx.esc(t('dash_tab_bookings'))}</button>
          <button class="tab-btn" data-tab="reports">${ctx.esc(t('dash_tab_reports'))}</button>
          <button class="tab-btn" data-tab="new-booking">${ctx.esc(t('dash_tab_new'))}</button>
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
                <span class="badge ${b.status === 'Report Ready' ? 'badge-optimal' : 'badge-moderate'}">${ctx.esc(sl(b.status))}</span>
                ${b.report_id ? `<button class="btn btn-primary btn-sm open-report-btn" data-booking-id="${b.id}">${ctx.esc(t('dash_view_card'))}</button>` : ''}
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
              <span class="muted" style="font-size:0.8rem;">${ctx.esc(t('comm_crop'))}: ${ctx.esc(rep.analysis.cropName)}</span>
              <button class="btn btn-primary btn-sm view-rep-btn" data-rep-id="${rep.id}">${ctx.esc(t('dash_open_pdf'))}</button>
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
            <h3>${ctx.esc(t('dash_book_title'))}</h3>
            <div class="form-row-2 mt-2">
              <div class="form-group">
                <label for="bookLab">${ctx.esc(t('dash_select_lab'))}</label>
                <select id="bookLab" name="labId" class="input" required>
                  ${labsData.map((l) => `<option value="${l.id}" ${String(l.id) === String(preLab) ? 'selected' : ''}>${ctx.esc(l.name)} (${ctx.esc(l.district)})</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="bookPkg">${ctx.esc(t('dash_package'))}</label>
                <select id="bookPkg" name="packageName" class="input" required>
                  <option value="Basic NPK & pH" ${prePkg === 'Basic NPK & pH' ? 'selected' : ''}>Basic NPK &amp; pH (₹150)</option>
                  <option value="Comprehensive Micronutrient" ${prePkg === 'Comprehensive Micronutrient' ? 'selected' : ''}>Comprehensive Micronutrient (₹350)</option>
                  <option value="Organic & Salinity Check" ${prePkg === 'Organic & Salinity Check' ? 'selected' : ''}>Organic &amp; Salinity Check (₹250)</option>
                </select>
              </div>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label for="bookCrop">${ctx.esc(t('dash_planned_crop'))}</label>
                <select id="bookCrop" name="cropPlanned" class="input">
                  ${cropsData.map((c) => `<option value="${ctx.esc(c.key)}">${ctx.esc(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="bookArea">${ctx.esc(t('calc_area'))}</label>
                <input id="bookArea" name="farmArea" type="number" step="0.1" min="0.1" value="1.5" class="input" required />
              </div>
              <div class="form-group">
                <label for="bookUnit">${ctx.esc(t('calc_unit'))}</label>
                <select id="bookUnit" name="areaUnit" class="input">
                  <option value="acre">${ctx.esc(t('calc_acre'))}</option>
                  <option value="hectare">${ctx.esc(t('calc_hectare'))}</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="bookLoc">${ctx.esc(t('dash_field_loc'))}</label>
              <input id="bookLoc" name="sampleLocation" class="input" placeholder="e.g. South Plot - Survey #34" required />
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="bookDate">${ctx.esc(t('dash_pref_date'))}</label>
                <input id="bookDate" name="slotDate" type="date" value="${todayPlus2}" class="input" required />
              </div>
              <div class="form-group">
                <label for="bookTime">${ctx.esc(t('dash_time_slot'))}</label>
                <select id="bookTime" name="slotTime" class="input">
                  <option>09:30 AM</option>
                  <option>11:00 AM</option>
                  <option>02:00 PM</option>
                  <option>04:00 PM</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="bookNotes">${ctx.esc(t('dash_notes'))}</label>
              <textarea id="bookNotes" name="notes" rows="2" class="input"></textarea>
            </div>

            <button type="submit" class="btn btn-primary">${ctx.esc(t('dash_confirm'))}</button>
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

  async renderLabPortal(app, ctx, defaultTab = 'queue') {
    if (!ctx.user || ctx.user.role !== 'lab_staff') {
      ctx.toast('Please sign in as a Lab Scientist to access the Lab Scientist Portal.', 'error');
      ctx.navigate('/lab-login');
      return;
    }

    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    const sl = (s) => (window.SoilI18n ? window.SoilI18n.statusLabel(s) : s);

    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>${ctx.esc(t('lab_portal_title'))} — ${ctx.esc(ctx.user.firstName)} ${ctx.esc(ctx.user.lastName)}</h1>
          <p>${ctx.esc(t('lab_portal_sub'))}</p>
        </div>
      </section>
      <section class="container">
        <div class="tabs">
          <button type="button" class="tab-btn ${defaultTab === 'queue' ? 'active' : ''}" data-lab-tab="queue">${ctx.esc(t('lab_tab_queue'))}</button>
          <button type="button" class="tab-btn ${defaultTab === 'calculator' ? 'active' : ''}" data-lab-tab="calculator">${ctx.esc(t('lab_tab_calc'))}</button>
        </div>
        <div id="labQueueContainer" class="card ${defaultTab === 'queue' ? '' : 'hidden'}">Loading...</div>
        <div id="labCalcContainer" class="${defaultTab === 'calculator' ? '' : 'hidden'}"></div>
      </section>
    `;

    let calcInitialized = false;
    const switchLabTab = async (tabName, prefill = {}) => {
      app.querySelectorAll('[data-lab-tab]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-lab-tab') === tabName);
      });
      document.getElementById('labQueueContainer').classList.toggle('hidden', tabName !== 'queue');
      const calcEl = document.getElementById('labCalcContainer');
      calcEl.classList.toggle('hidden', tabName !== 'calculator');
      if (tabName === 'calculator' && (!calcInitialized || Object.keys(prefill).length)) {
        calcInitialized = true;
        await window.SoilViewsPublic.renderCalculatorContent(calcEl, ctx, prefill);
      }
    };

    app.querySelectorAll('[data-lab-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchLabTab(btn.getAttribute('data-lab-tab')));
    });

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
                  <th>${ctx.esc(t('lab_col_tracking'))}</th>
                  <th>${ctx.esc(t('lab_col_farmer'))}</th>
                  <th>${ctx.esc(t('lab_col_pkg'))}</th>
                  <th>${ctx.esc(t('lab_col_slot'))}</th>
                  <th>${ctx.esc(t('lab_col_status'))}</th>
                  <th>${ctx.esc(t('lab_col_actions'))}</th>
                </tr>
              </thead>
              <tbody>
                ${bookings.map((b) => `
                  <tr>
                    <td><strong>${ctx.esc(b.tracking_code)}</strong></td>
                    <td>${ctx.esc(b.farmer_name)}<div class="muted" style="font-size:0.78rem;">${ctx.esc(b.farmer_village)}, ${ctx.esc(b.farmer_district)}</div></td>
                    <td>${ctx.esc(b.package_name)}<div class="muted" style="font-size:0.78rem;">${ctx.esc(t('comm_crop'))}: ${ctx.esc(b.crop_planned)} (${b.farm_area} ${ctx.esc(b.area_unit)})</div></td>
                    <td>${ctx.esc(b.slot_date)}<div class="muted" style="font-size:0.78rem;">${ctx.esc(b.slot_time)}</div></td>
                    <td>
                      <select class="input lab-status-select" data-booking-id="${b.id}" style="min-width:165px; padding:6px;">
                        ${['Booked', 'Sample Received', 'Testing in Progress', 'Report Ready'].map((st) => `
                          <option value="${st}" ${b.status === st ? 'selected' : ''}>${ctx.esc(sl(st))}</option>
                        `).join('')}
                      </select>
                    </td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button class="btn btn-soft btn-sm analyze-calc-btn" data-crop="${ctx.esc(b.crop_planned)}" data-area="${b.farm_area}" data-unit="${ctx.esc(b.area_unit)}">
                          ${ctx.esc(t('lab_btn_analyze'))}
                        </button>
                        <button class="btn btn-primary btn-sm publish-report-btn" data-booking-id="${b.id}" data-code="${ctx.esc(b.tracking_code)}">
                          ${ctx.esc(b.report_id ? t('lab_btn_update') : t('lab_btn_enter'))}
                        </button>
                      </div>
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

        box.querySelectorAll('.analyze-calc-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            switchLabTab('calculator', {
              crop: btn.getAttribute('data-crop'),
              area: btn.getAttribute('data-area'),
              areaUnit: btn.getAttribute('data-unit')
            });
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

    await loadQueue();
    if (defaultTab === 'calculator') {
      switchLabTab('calculator');
    }
  },

  renderReportModalHtml(rep, esc) {
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    return `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:14px;">
        <div>
          <span class="eyebrow" style="margin-bottom:6px;">SOILCARE DIGITAL SOIL HEALTH CARD</span>
          <h2>${esc(rep.trackingCode)} — ${esc(rep.labName)}</h2>
          <p class="muted" style="font-size:0.84rem;">
            <strong>${esc(rep.farmerName)}</strong> (${esc(rep.village)}, ${esc(rep.district)}) • ${esc(rep.sampleLocation)}
          </p>
          <p class="muted" style="font-size:0.82rem;">${esc(t('modal_tested_by'))} ${esc(rep.testedBy)}</p>
        </div>
        <div class="no-print" style="display:flex; gap:8px;">
          <button class="btn btn-primary btn-sm" onclick="window.print()">${esc(t('modal_print_pdf'))}</button>
          <button class="btn btn-soft btn-sm" onclick="window.SoilApp.closeModal()">${esc(t('modal_close'))}</button>
        </div>
      </div>

      <div class="card mb-2" style="background:var(--surface-soft); padding:12px 16px;">
        <strong>${esc(t('modal_remarks'))}</strong> ${esc(rep.labRemarks)}
      </div>

      ${window.SoilViewsPublic.renderAnalysisHtml(rep.analysis, esc)}
    `;
  }
};
