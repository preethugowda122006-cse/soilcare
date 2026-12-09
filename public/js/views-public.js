'use strict';

window.SoilViewsPublic = {
  renderHome(app, ctx) {
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="eyebrow">${ctx.esc(t('hero_eyebrow'))}</span>
            <h1>${ctx.esc(t('hero_title'))}</h1>
            <p class="hero-sub">${ctx.esc(t('hero_sub'))}</p>
            <div class="hero-ctas">
              <a href="${ctx.user ? '/dashboard' : '/register'}" class="btn btn-primary" data-link>
                ${ctx.esc(ctx.user ? t('hero_cta_dash') : t('hero_cta_start'))}
              </a>
              <a href="/labs" class="btn btn-outline" data-link>${ctx.esc(t('hero_cta_labs'))}</a>
              <a href="/calculator" class="btn btn-soft" data-link>${ctx.esc(t('hero_cta_calc'))}</a>
            </div>
            <div class="hero-badges">
              <div class="hero-badge"><strong>${ctx.esc(t('badge_easy'))}</strong>${ctx.esc(t('badge_easy_sub'))}</div>
              <div class="hero-badge"><strong>${ctx.esc(t('badge_action'))}</strong>${ctx.esc(t('badge_action_sub'))}</div>
              <div class="hero-badge"><strong>${ctx.esc(t('badge_conn'))}</strong>${ctx.esc(t('badge_conn_sub'))}</div>
            </div>
          </div>

          <div class="hero-card">
            <div class="hero-card-header">
              <div>
                <h3>${ctx.esc(t('hub_title'))}</h3>
                <p class="muted" style="font-size:0.86rem;">${ctx.esc(t('hub_sub'))}</p>
              </div>
              <span class="badge badge-optimal">${ctx.esc(t('hub_live'))}</span>
            </div>

            <div class="grid-2" style="gap:10px;">
              <a href="/labs" class="card card-hover" style="padding:14px;" data-link>
                <strong>${ctx.esc(t('hub_labs'))}</strong>
                <div class="muted" style="font-size:0.8rem;">${ctx.esc(t('hub_labs_sub'))}</div>
              </a>
              <a href="/community" class="card card-hover" style="padding:14px;" data-link>
                <strong>${ctx.esc(t('hub_qa'))}</strong>
                <div class="muted" style="font-size:0.8rem;">${ctx.esc(t('hub_qa_sub'))}</div>
              </a>
            </div>

            <div class="quick-track-box">
              <label for="heroTrackInput" style="font-size:0.84rem; font-weight:600;">${ctx.esc(t('track_label'))}</label>
              <form class="quick-track-form" id="heroTrackForm">
                <input id="heroTrackInput" class="input" type="text" placeholder="${ctx.esc(t('track_placeholder'))}" value="SC-2026-1042" />
                <button type="submit" class="btn btn-primary btn-sm">${ctx.esc(t('track_btn'))}</button>
              </form>
              <div id="heroTrackResult" class="mt-1"></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-white" id="services">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">${ctx.esc(t('svc_eyebrow'))}</span>
            <h2>${ctx.esc(t('svc_title'))}</h2>
            <p>${ctx.esc(t('svc_sub'))}</p>
          </div>
          <div class="grid-3">
            <div class="card card-hover">
              <div class="service-icon">📅</div>
              <h3>${ctx.esc(t('svc_1_title'))}</h3>
              <p class="muted mt-1">${ctx.esc(t('svc_1_desc'))}</p>
              <a href="/labs" class="btn btn-soft btn-sm mt-2" data-link>${ctx.esc(t('svc_1_cta'))}</a>
            </div>
            <div class="card card-hover">
              <div class="service-icon">📊</div>
              <h3>${ctx.esc(t('svc_2_title'))}</h3>
              <p class="muted mt-1">${ctx.esc(t('svc_2_desc'))}</p>
              <a href="/calculator" class="btn btn-soft btn-sm mt-2" data-link>${ctx.esc(t('svc_2_cta'))}</a>
            </div>
            <div class="card card-hover">
              <div class="service-icon">🌱</div>
              <h3>${ctx.esc(t('svc_3_title'))}</h3>
              <p class="muted mt-1">${ctx.esc(t('svc_3_desc'))}</p>
              <a href="/community" class="btn btn-soft btn-sm mt-2" data-link>${ctx.esc(t('svc_3_cta'))}</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="process">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">${ctx.esc(t('proc_eyebrow'))}</span>
            <h2>${ctx.esc(t('proc_title'))}</h2>
            <p>${ctx.esc(t('proc_sub'))}</p>
          </div>
          <div class="grid-4">
            <div class="card">
              <div class="step-num">01</div>
              <h4>${ctx.esc(t('proc_1_t'))}</h4>
              <p class="muted" style="font-size:0.88rem;">${ctx.esc(t('proc_1_d'))}</p>
            </div>
            <div class="card">
              <div class="step-num">02</div>
              <h4>${ctx.esc(t('proc_2_t'))}</h4>
              <p class="muted" style="font-size:0.88rem;">${ctx.esc(t('proc_2_d'))}</p>
            </div>
            <div class="card">
              <div class="step-num">03</div>
              <h4>${ctx.esc(t('proc_3_t'))}</h4>
              <p class="muted" style="font-size:0.88rem;">${ctx.esc(t('proc_3_d'))}</p>
            </div>
            <div class="card">
              <div class="step-num">04</div>
              <h4>${ctx.esc(t('proc_4_t'))}</h4>
              <p class="muted" style="font-size:0.88rem;">${ctx.esc(t('proc_4_d'))}</p>
            </div>
          </div>

          <div class="card mt-3" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px; background:var(--primary-light); border-color:#b7dec3;">
            <div>
              <h3>${ctx.esc(t('sample_banner_t'))}</h3>
              <p class="muted" style="font-size:0.9rem;">${ctx.esc(t('sample_banner_d'))}</p>
            </div>
            <button class="btn btn-primary" id="previewSampleReportBtn">${ctx.esc(t('sample_banner_btn'))}</button>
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
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>${ctx.esc(t('labs_title'))}</h1>
          <p>${ctx.esc(t('labs_sub'))}</p>
        </div>
      </section>
      <section class="container">
        <div class="toolbar">
          <div class="toolbar-filters">
            <input id="labSearchInput" class="input" type="search" placeholder="Search lab, district, or city..." />
            <select id="labStateFilter" class="input" aria-label="Filter labs by state">
              <option value="All">All States (India)</option>
            </select>
            <select id="labDistrictFilter" class="input" aria-label="Filter labs by district">
              <option value="All">All Districts</option>
            </select>
            <button type="button" id="findNearestLabBtn" class="btn btn-outline btn-sm">${ctx.esc(t('map_find_nearest'))}</button>
          </div>
          <a href="/guide" class="btn btn-soft btn-sm" data-link>How to Collect Sample →</a>
        </div>

        <div class="card map-card">
          <div class="map-header">
            <h3 style="font-size:1.05rem;">🗺️ ${ctx.esc(t('map_title'))}</h3>
            <span id="nearestStatusBadge" class="badge badge-tag">Loading labs...</span>
          </div>
          <div id="labsMap" aria-label="Interactive soil laboratories map"></div>
          <div class="map-legend">
            <span>🟢 Healthy District Avg (80+)</span>
            <span>🟡 Moderate District Avg (60–79)</span>
            <span>📍 Click any pin for directions &amp; booking</span>
          </div>
        </div>

        <div id="labsGrid" class="grid-2">
          <div class="card">Loading laboratories...</div>
        </div>
      </section>
    `;

    try {
      const data = await SoilApi.get('/api/labs');
      const stateSelect = document.getElementById('labStateFilter');
      const select = document.getElementById('labDistrictFilter');
      const searchInput = document.getElementById('labSearchInput');

      (data.states || []).forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        stateSelect.appendChild(opt);
      });

      const populateDistricts = (districts) => {
        const prev = select.value;
        select.innerHTML = '<option value="All">All Districts</option>';
        districts.forEach((d) => {
          const opt = document.createElement('option');
          opt.value = d;
          opt.textContent = d;
          select.appendChild(opt);
        });
        if (districts.includes(prev)) select.value = prev;
      };
      populateDistricts(data.districts);

      const insightByDistrict = Object.fromEntries((data.districtInsights || []).map((d) => [d.district, d]));
      let userCoords = null;
      let mapInstance = null;
      let markersLayer = null;

      const haversineKm = (lat1, lon1, lat2, lon2) => {
        const toRad = (deg) => (deg * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return Number((2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
      };

      const initMap = () => {
        const mapEl = document.getElementById('labsMap');
        if (!mapEl) return;
        if (typeof window.L === 'undefined') {
          mapEl.innerHTML = '<div style="padding:24px; text-align:center;" class="muted">Map tiles unavailable offline — use the lab cards &amp; Directions links below.</div>';
          return;
        }
        mapInstance = window.L.map(mapEl).setView([12.78, 76.68], 8);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 18
        }).addTo(mapInstance);
        markersLayer = window.L.layerGroup().addTo(mapInstance);
      };

      const updateMap = (labs) => {
        if (!mapInstance || !markersLayer) return;
        markersLayer.clearLayers();
        const bounds = [];

        if (userCoords) {
          const userMarker = window.L.circleMarker([userCoords.lat, userCoords.lng], {
            radius: 8,
            color: '#1d4ed8',
            fillColor: '#3b82f6',
            fillOpacity: 0.9
          }).bindPopup('<strong>Your Location</strong>');
          userMarker.addTo(markersLayer);
          bounds.push([userCoords.lat, userCoords.lng]);
        }

        labs.forEach((lab) => {
          if (typeof lab.lat !== 'number' || typeof lab.lng !== 'number') return;
          const insight = insightByDistrict[lab.district];
          const color = !insight ? '#1b6b3a' : insight.avgScore >= 80 ? '#15803d' : '#d97706';
          const marker = window.L.circleMarker([lab.lat, lab.lng], {
            radius: 10,
            color: '#ffffff',
            weight: 2,
            fillColor: color,
            fillOpacity: 0.95
          });

          const distLine = typeof lab.distanceKm === 'number' ? `<br><strong>${lab.distanceKm} ${ctx.esc(t('map_away'))}</strong>` : '';
          const insightLine = insight
            ? `<br>District Avg: <strong>${insight.avgScore}/100</strong> (pH ${insight.avgPh})`
            : '';

          marker.bindPopup(`
            <div style="min-width:190px; font-family:Poppins,sans-serif; font-size:12.5px;">
              <strong>${ctx.esc(lab.name)}</strong><br>
              <span>${ctx.esc(lab.address)}</span>${distLine}${insightLine}
              <div style="margin-top:8px; display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm popup-book-btn" data-lab-id="${lab.id}">Book</button>
                <a class="btn btn-soft btn-sm" target="_blank" rel="noopener noreferrer"
                   href="https://www.google.com/maps/dir/?api=1&destination=${lab.lat},${lab.lng}">${ctx.esc(t('map_directions'))}</a>
              </div>
            </div>
          `);

          marker.on('popupopen', () => {
            const btn = document.querySelector(`.popup-book-btn[data-lab-id="${lab.id}"]`);
            if (btn) {
              btn.addEventListener('click', () => {
                sessionStorage.setItem('preselectLabId', String(lab.id));
                ctx.navigate(ctx.user ? '/dashboard' : '/login');
              });
            }
          });

          marker.addTo(markersLayer);
          bounds.push([lab.lat, lab.lng]);
        });

        if (bounds.length === 1) {
          mapInstance.setView(bounds[0], 11);
        } else if (bounds.length > 1) {
          mapInstance.fitBounds(bounds, { padding: [36, 36] });
        }
      };

      const renderCards = (labs) => {
        const list = labs.map((lab) => {
          if (userCoords && typeof lab.lat === 'number' && typeof lab.lng === 'number') {
            return { ...lab, distanceKm: haversineKm(userCoords.lat, userCoords.lng, lab.lat, lab.lng) };
          }
          return lab;
        });
        if (userCoords) {
          list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
        }

        updateMap(list);

        const badge = document.getElementById('nearestStatusBadge');
        if (badge) {
          badge.textContent = userCoords
            ? `${list.length} Labs (Sorted Nearest)`
            : `${list.length} Labs Mapped`;
        }

        const grid = document.getElementById('labsGrid');
        if (!list.length) {
          grid.innerHTML = '<div class="card">No laboratories found for the selected filter.</div>';
          return;
        }
        grid.innerHTML = list.map((lab) => {
          const insight = insightByDistrict[lab.district];
          return `
          <div class="card">
            <div style="display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
              <div>
                <h3>${ctx.esc(lab.name)}</h3>
                <div class="muted" style="font-size:0.86rem;">📍 ${ctx.esc(lab.address)} (${ctx.esc(lab.district)}, ${ctx.esc(lab.state)})</div>
              </div>
              <span class="badge badge-optimal">${lab.turnaroundDays}d Turnaround</span>
            </div>
            <div class="mt-1" style="display:flex; flex-wrap:wrap; gap:8px; font-size:0.82rem;">
              <span class="badge badge-tag">🏅 ${ctx.esc(lab.accreditation)}</span>
              <span class="badge badge-tag">📞 ${ctx.esc(lab.phone)}</span>
              <span class="badge badge-tag">🗓️ ${lab.dailySlots} slots/day</span>
              ${typeof lab.distanceKm === 'number' ? `<span class="badge badge-optimal">📏 ${lab.distanceKm} ${ctx.esc(t('map_away'))}</span>` : ''}
              ${insight ? `<span class="badge badge-tag">🌱 Soil Score ${insight.avgScore}/100</span>` : ''}
            </div>

            ${typeof lab.lat === 'number' ? `
              <div class="mt-1">
                <a class="btn btn-soft btn-sm" target="_blank" rel="noopener noreferrer"
                   href="https://www.google.com/maps/dir/?api=1&destination=${lab.lat},${lab.lng}">
                  🧭 ${ctx.esc(t('map_directions'))}
                </a>
              </div>
            ` : ''}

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
        `;
        }).join('');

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

      initMap();
      let activeLabs = data.labs;
      renderCards(activeLabs);

      const applyFilters = async () => {
        const params = new URLSearchParams();
        if (stateSelect.value && stateSelect.value !== 'All') params.set('state', stateSelect.value);
        if (select.value && select.value !== 'All') params.set('district', select.value);
        if (searchInput.value.trim()) params.set('q', searchInput.value.trim());
        const res = await SoilApi.get(`/api/labs?${params.toString()}`);
        populateDistricts(res.districts);
        activeLabs = res.labs;
        renderCards(activeLabs);
      };

      stateSelect.addEventListener('change', () => {
        select.value = 'All';
        applyFilters();
      });
      select.addEventListener('change', applyFilters);
      searchInput.addEventListener('input', applyFilters);

      document.getElementById('findNearestLabBtn').addEventListener('click', () => {
        if (!navigator.geolocation) {
          ctx.toast('Geolocation is not supported by your browser.', 'error');
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            document.getElementById('nearestStatusBadge').textContent = 'Sorted by Nearest Lab';
            renderCards(activeLabs);
            ctx.toast('Sorted labs by closest distance to your location!', 'success');
          },
          () => {
            ctx.toast('Location permission denied. You can still filter labs by district or click map pins.', 'error');
          }
        );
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

    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>${ctx.esc(t('calc_title'))}</h1>
          <p>${ctx.esc(t('calc_sub'))}</p>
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
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>${ctx.esc(t('guide_title'))}</h1>
          <p>${ctx.esc(t('guide_sub'))}</p>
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
