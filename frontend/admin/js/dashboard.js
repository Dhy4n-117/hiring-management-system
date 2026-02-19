// Dashboard JS
let allApplications = [];
let allJobs = [];

// Init
(async function () {
  const token = requireAuth();
  if (!token) return;

  // Set admin name
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  document.getElementById('adminName').textContent = admin.name || 'Admin';
  document.getElementById('adminAvatar').textContent = (admin.name || 'A')[0].toUpperCase();

  await loadJobs();
  await loadApplications();
})();

async function loadJobs() {
  try {
    const res = await fetch(`${API}/jobs`);
    const data = await res.json();
    if (data.success) {
      allJobs = data.data;
      const select = document.getElementById('filterJob');
      allJobs.forEach((j) => {
        const opt = document.createElement('option');
        opt.value = j._id;
        opt.textContent = j.title;
        select.appendChild(opt);
      });
    }
  } catch (err) {
    console.error('Failed to load jobs:', err);
  }
}

function getAuthHeadersForGET() {
  return {
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  };
}

async function loadApplications() {
  const tbody = document.getElementById('applicationsBody');
  try {
    const res = await fetch(`${API}/admin/applications`, {
      headers: getAuthHeadersForGET(),
    });
    const data = await res.json();

    if (data.success) {
      allApplications = data.data;
      updateStats(allApplications);
      renderApplications(allApplications);
    } else {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">Failed to load applications.</td></tr>`;
    }
  } catch (err) {
    console.error('Failed to load applications:', err);
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">Failed to load applications. Check console.</td></tr>`;
  }
}

function updateStats(apps) {
  const stats = document.getElementById('statsRow');
  const total = apps.length;
  const applied = apps.filter((a) => a.status === 'Applied').length;
  const shortlisted = apps.filter((a) => a.status === 'Shortlisted').length;
  const hired = apps.filter((a) => a.status === 'Hired').length;

  stats.innerHTML = `
    <div class="stat-card"><div class="stat-value">${total}</div><div class="stat-label">Total Applications</div></div>
    <div class="stat-card"><div class="stat-value">${applied}</div><div class="stat-label">New (Applied)</div></div>
    <div class="stat-card"><div class="stat-value">${shortlisted}</div><div class="stat-label">Shortlisted</div></div>
    <div class="stat-card"><div class="stat-value">${hired}</div><div class="stat-label">Hired</div></div>
  `;
}

function renderApplications(apps) {
  const tbody = document.getElementById('applicationsBody');

  if (apps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">No applications found.</td></tr>`;
    return;
  }

  const statusClasses = {
    Applied: 'status-applied',
    Shortlisted: 'status-shortlisted',
    'Interview Scheduled': 'status-interview-scheduled',
    Interviewed: 'status-interviewed',
    'Offer Sent': 'status-offer-sent',
    Hired: 'status-hired',
    Rejected: 'status-rejected',
  };

  const statuses = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Interviewed', 'Offer Sent', 'Hired', 'Rejected'];

  tbody.innerHTML = apps
    .map(
      (app) => `
    <tr>
      <td>
        <strong>${app.name}</strong><br />
        <small style="color: var(--text-muted);">${app.email}</small>
      </td>
      <td>${app.jobId?.title || 'N/A'}</td>
      <td>
        <select class="pipeline-select" onchange="updateStatus('${app._id}', this.value)">
          ${statuses.map((s) => `<option value="${s}" ${s === app.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </td>
      <td>${new Date(app.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
      <td>
        <div class="action-btns">
          <button onclick="viewApplication('${app._id}')">👁 View</button>
          <button onclick="window.open('${app.resumeUrl}', '_blank')">📄 Resume</button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');
}

async function updateStatus(applicationId, status) {
  try {
    const res = await fetch(`${API}/admin/application/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ applicationId, status }),
    });

    const data = await res.json();
    if (data.success) {
      // Update local data
      const app = allApplications.find((a) => a._id === applicationId);
      if (app) app.status = status;
      updateStats(allApplications);
    }
  } catch (err) {
    alert('Failed to update status');
  }
}

function viewApplication(id) {
  const app = allApplications.find((a) => a._id === id);
  if (!app) return;

  const statusClasses = {
    Applied: 'status-applied',
    Shortlisted: 'status-shortlisted',
    'Interview Scheduled': 'status-interview-scheduled',
    Interviewed: 'status-interviewed',
    'Offer Sent': 'status-offer-sent',
    Hired: 'status-hired',
    Rejected: 'status-rejected',
  };

  document.getElementById('appDetailContent').innerHTML = `
    <div style="margin-bottom: 1rem;">
      <span class="status-badge ${statusClasses[app.status]}">${app.status}</span>
    </div>
    <div class="form-group">
      <label>Name</label>
      <p style="color: var(--text-primary); font-size: 1rem;">${app.name}</p>
    </div>
    <div class="form-group">
      <label>Email</label>
      <p><a href="mailto:${app.email}">${app.email}</a></p>
    </div>
    <div class="form-group">
      <label>Phone</label>
      <p style="color: var(--text-primary);">${app.phone}</p>
    </div>
    <div class="form-group">
      <label>Job</label>
      <p style="color: var(--text-primary);">${app.jobId?.title || 'N/A'} · ${app.jobId?.department || ''}</p>
    </div>
    ${app.coverLetter ? `<div class="form-group"><label>Cover Letter</label><p style="color: var(--text-secondary); white-space: pre-line;">${app.coverLetter}</p></div>` : ''}
    ${app.portfolioLinks?.linkedin ? `<div class="form-group"><label>LinkedIn</label><p><a href="${app.portfolioLinks.linkedin}" target="_blank">${app.portfolioLinks.linkedin}</a></p></div>` : ''}
    ${app.portfolioLinks?.github ? `<div class="form-group"><label>GitHub</label><p><a href="${app.portfolioLinks.github}" target="_blank">${app.portfolioLinks.github}</a></p></div>` : ''}
    <div class="form-group">
      <label>Resume</label>
      <a href="${app.resumeUrl}" target="_blank" class="btn btn-secondary btn-sm">📄 Open Resume</a>
    </div>
    <div class="form-group">
      <label>Applied On</label>
      <p style="color: var(--text-muted);">${new Date(app.appliedAt).toLocaleString()}</p>
    </div>
  `;

  document.getElementById('appDetailModal').classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach((overlay) => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('active');
  });
});

// Filters
document.getElementById('filterJob').addEventListener('change', applyFilters);
document.getElementById('filterStatus').addEventListener('change', applyFilters);

function applyFilters() {
  const jobId = document.getElementById('filterJob').value;
  const status = document.getElementById('filterStatus').value;

  let filtered = allApplications;
  if (jobId) filtered = filtered.filter((a) => a.jobId?._id === jobId);
  if (status) filtered = filtered.filter((a) => a.status === status);

  renderApplications(filtered);
}
