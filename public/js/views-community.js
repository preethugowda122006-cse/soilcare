'use strict';

window.SoilViewsCommunity = {
  async renderCommunity(app, ctx) {
    const t = (k) => (window.SoilI18n ? window.SoilI18n.t(k) : k);
    app.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <h1>${ctx.esc(t('comm_title'))}</h1>
          <p>${ctx.esc(t('comm_sub'))}</p>
        </div>
      </section>

      <section class="container">
        <h3 class="mb-2">Anonymized District Soil Health Snapshot</h3>
        <div id="districtInsights" class="grid-3 mb-2">
          <div class="card">Loading district trends...</div>
        </div>

        <div class="toolbar mt-3">
          <div class="toolbar-filters">
            <input id="commSearch" class="input" type="search" placeholder="Search crops, pH, zinc, lime..." />
            <select id="commDistrict" class="input">
              <option value="All">All Districts</option>
              <option value="Mandya">Mandya</option>
              <option value="Mysuru">Mysuru</option>
              <option value="Hassan">Hassan</option>
              <option value="Tumakuru">Tumakuru</option>
            </select>
            <select id="commTag" class="input">
              <option value="All">All Topics</option>
              <option value="pH-Balance">#pH-Balance</option>
              <option value="Micronutrients">#Micronutrients</option>
              <option value="Organic">#Organic</option>
              <option value="NPK">#NPK</option>
              <option value="Salinity">#Salinity</option>
              <option value="General">#General</option>
            </select>
          </div>
          <button class="btn btn-primary" id="newPostBtn">+ Ask Question / Share Result</button>
        </div>

        <div id="communityFeed">
          <div class="card">Loading discussions...</div>
        </div>
      </section>
    `;

    let allDistricts = ['Mandya', 'Mysuru', 'Hassan', 'Tumakuru'];
    try {
      const labsMeta = await SoilApi.get('/api/labs');
      if (labsMeta.districts && labsMeta.districts.length) {
        allDistricts = labsMeta.districts;
      }
    } catch {
      // use fallback list
    }
    const distSelect = document.getElementById('commDistrict');
    distSelect.innerHTML = '<option value="All">All Districts</option>' +
      allDistricts.map((d) => `<option value="${ctx.esc(d)}">${ctx.esc(d)}</option>`).join('');

    const loadPosts = async () => {
      const q = document.getElementById('commSearch').value.trim();
      const district = document.getElementById('commDistrict').value;
      const tag = document.getElementById('commTag').value;

      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (district) params.set('district', district);
      if (tag) params.set('tag', tag);

      try {
        const data = await SoilApi.get(`/api/community/posts?${params.toString()}`);

        // Render district insights
        const insightsEl = document.getElementById('districtInsights');
        if (data.districtInsights.length) {
          insightsEl.innerHTML = data.districtInsights.map((d) => `
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <h4>📍 ${ctx.esc(d.district)}</h4>
                <span class="badge badge-optimal">Score ${d.avgScore}/100</span>
              </div>
              <div class="muted mt-1" style="font-size:0.82rem;">
                Avg pH: <strong>${d.avgPh}</strong> • OC: <strong>${d.avgOc}%</strong> • N: <strong>${d.avgN}</strong> kg/ha (${d.sampleCount} samples)
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:10px;">
                ${d.alerts.map((a) => `<span class="badge badge-tag">${ctx.esc(a)}</span>`).join('')}
              </div>
            </div>
          `).join('');
        } else {
          insightsEl.innerHTML = '<div class="card">No published district reports yet.</div>';
        }

        // Render feed
        const feedEl = document.getElementById('communityFeed');
        if (!data.posts.length) {
          feedEl.innerHTML = '<div class="card">No matching discussions yet. Be the first to start one!</div>';
          return;
        }

        feedEl.innerHTML = data.posts.map((p) => `
          <article class="card post-card">
            <button class="upvote-btn ${p.hasUpvoted ? 'upvoted' : ''}" data-upvote="${p.id}" title="Mark helpful">
              <span>▲</span>
              <span class="upvote-count">${p.upvotes}</span>
            </button>
            <div style="flex:1;">
              <div class="post-meta">
                <span class="badge badge-tag">📍 ${ctx.esc(p.district)}</span>
                <span class="badge badge-tag">🌾 ${ctx.esc(p.crop)}</span>
                <span class="badge badge-tag">#${ctx.esc(p.tag)}</span>
                <span>by <strong>${ctx.esc(p.authorName)}</strong> (${ctx.esc(p.authorVillage)})</span>
                ${p.authorRole === 'lab_staff' ? '<span class="badge badge-expert">Lab Agronomist</span>' : ''}
              </div>
              <h3 style="font-size:1.08rem; margin-bottom:6px;">${ctx.esc(p.title)}</h3>
              <p class="muted" style="font-size:0.9rem;">${ctx.esc(p.body)}</p>
              <div class="mt-2" style="display:flex; gap:10px; align-items:center;">
                <button class="btn btn-soft btn-sm view-thread-btn" data-post-id="${p.id}">
                  💬 ${p.replyCount} ${p.replyCount === 1 ? 'Reply' : 'Replies'} — Open Thread
                </button>
              </div>
            </div>
          </article>
        `).join('');

        feedEl.querySelectorAll('[data-upvote]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!ctx.user) {
              ctx.toast('Please log in to mark posts helpful.', 'error');
              ctx.navigate('/login');
              return;
            }
            const id = btn.getAttribute('data-upvote');
            try {
              const res = await SoilApi.post(`/api/community/posts/${id}/upvote`);
              btn.classList.toggle('upvoted', res.hasUpvoted);
              btn.querySelector('.upvote-count').textContent = res.upvotes;
            } catch (err) {
              ctx.toast(err.message, 'error');
            }
          });
        });

        feedEl.querySelectorAll('.view-thread-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-post-id');
            openThreadModal(id);
          });
        });
      } catch (err) {
        document.getElementById('communityFeed').innerHTML = `<div class="card">${ctx.esc(err.message)}</div>`;
      }
    };

    const openThreadModal = async (postId) => {
      try {
        const { post, replies } = await SoilApi.get(`/api/community/posts/${postId}`);
        ctx.openModal(`
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <div class="post-meta">
                <span class="badge badge-tag">📍 ${ctx.esc(post.district)}</span>
                <span class="badge badge-tag">🌾 ${ctx.esc(post.crop)}</span>
                <span class="badge badge-tag">#${ctx.esc(post.tag)}</span>
              </div>
              <h2>${ctx.esc(post.title)}</h2>
              <p class="muted" style="font-size:0.84rem;">Posted by ${ctx.esc(post.authorName)} (${ctx.esc(post.authorVillage)})</p>
            </div>
            <button class="btn btn-soft btn-sm" onclick="window.SoilApp.closeModal()">Close</button>
          </div>

          <p class="mt-2">${ctx.esc(post.body)}</p>

          <h4 class="mt-3">Discussion Replies (${replies.length})</h4>
          <div id="threadRepliesList">
            ${replies.length ? replies.map((r) => `
              <div class="reply-item ${r.isVerifiedExpert ? 'expert' : ''}">
                <div style="display:flex; align-items:center; gap:8px; font-size:0.84rem; margin-bottom:4px;">
                  <strong>${ctx.esc(r.authorName)}</strong>
                  <span class="muted">(${ctx.esc(r.authorDistrict)})</span>
                  ${r.isVerifiedExpert ? '<span class="badge badge-expert">✓ Verified Lab Agronomist</span>' : ''}
                </div>
                <p style="font-size:0.9rem;">${ctx.esc(r.body)}</p>
              </div>
            `).join('') : '<p class="muted mt-1" style="font-size:0.88rem;">No replies yet. Share your experience below!</p>'}
          </div>

          <form id="replyForm" class="mt-3">
            <div class="form-group">
              <label for="replyBody">${ctx.user ? 'Add Your Reply' : 'Log in to join the discussion'}</label>
              <textarea id="replyBody" rows="3" class="input" placeholder="Share soil tips, crop response, or dosage advice..." ${ctx.user ? '' : 'disabled'}></textarea>
            </div>
            ${ctx.user
              ? '<button type="submit" class="btn btn-primary">Post Reply</button>'
              : '<button type="button" class="btn btn-primary" id="loginToReplyBtn">Login to Reply</button>'}
          </form>
        `);

        const loginBtn = document.getElementById('loginToReplyBtn');
        if (loginBtn) {
          loginBtn.addEventListener('click', () => {
            ctx.closeModal();
            ctx.navigate('/login');
          });
        }

        const replyForm = document.getElementById('replyForm');
        if (replyForm && ctx.user) {
          replyForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const body = document.getElementById('replyBody').value.trim();
            if (!body) return;
            try {
              await SoilApi.post(`/api/community/posts/${postId}/replies`, { body });
              ctx.toast('Reply posted!', 'success');
              await openThreadModal(postId);
              loadPosts();
            } catch (err) {
              ctx.toast(err.message, 'error');
            }
          });
        }
      } catch (err) {
        ctx.toast(err.message, 'error');
      }
    };

    document.getElementById('newPostBtn').addEventListener('click', () => {
      if (!ctx.user) {
        ctx.toast('Please sign in first to post in the Soil Community.', 'error');
        ctx.navigate('/login');
        return;
      }
      ctx.openModal(`
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>Ask a Question or Share Field Results</h3>
          <button class="btn btn-soft btn-sm" onclick="window.SoilApp.closeModal()">Close</button>
        </div>
        <form id="createPostForm" class="mt-2">
          <div class="form-row-3">
            <div class="form-group">
              <label for="postDistrict">District</label>
              <select id="postDistrict" name="district" class="input">
                ${allDistricts.map((d) => `<option value="${ctx.esc(d)}" ${ctx.user.district === d ? 'selected' : ''}>${ctx.esc(d)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="postCrop">Crop</label>
              <input id="postCrop" name="crop" class="input" placeholder="e.g. Sugarcane, Tomato" required />
            </div>
            <div class="form-group">
              <label for="postTag">Topic</label>
              <select id="postTag" name="tag" class="input">
                <option value="pH-Balance">#pH-Balance</option>
                <option value="NPK">#NPK</option>
                <option value="Micronutrients">#Micronutrients</option>
                <option value="Organic">#Organic</option>
                <option value="Salinity">#Salinity</option>
                <option value="General">#General</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="postTitle">Title</label>
            <input id="postTitle" name="title" class="input" placeholder="Summarize your soil issue or crop result" required />
          </div>
          <div class="form-group">
            <label for="postBody">Details</label>
            <textarea id="postBody" name="body" rows="4" class="input" placeholder="Include pH/NPK values or symptoms you noticed..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Publish Post</button>
        </form>
      `);

      document.getElementById('createPostForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = Object.fromEntries(new FormData(e.target).entries());
        try {
          await SoilApi.post('/api/community/posts', payload);
          ctx.closeModal();
          ctx.toast('Published to Soil Community!', 'success');
          loadPosts();
        } catch (err) {
          ctx.toast(err.message, 'error');
        }
      });
    });

    document.getElementById('commSearch').addEventListener('input', loadPosts);
    document.getElementById('commDistrict').addEventListener('change', loadPosts);
    document.getElementById('commTag').addEventListener('change', loadPosts);

    loadPosts();
  }
};
