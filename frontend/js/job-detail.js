const API = '';

async function loadJobDetail() {
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get('id');

    if (!jobId) {
        document.getElementById('jobDetailContainer').innerHTML = `
      <div class="empty-state">
        <div class="icon">🔍</div>
        <h3>No job selected</h3>
        <p><a href="/">Browse all positions →</a></p>
      </div>
    `;
        return;
    }

    try {
        const res = await fetch(`${API}/jobs/${jobId}`);
        const data = await res.json();

        if (!data.success) {
            throw new Error('Job not found');
        }

        const job = data.data;
        document.title = `${job.title} – HireFlow`;

        document.getElementById('jobDetailContainer').innerHTML = `
      <div class="job-detail-card animate-in">
        <h1>${job.title}</h1>
        <div class="job-detail-meta">
          <span class="meta-item">🏢 ${job.department}</span>
          <span class="meta-item">📍 ${job.location}</span>
          <span class="meta-item">💼 ${job.employmentType}</span>
          <span class="meta-item">📅 Posted ${new Date(job.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>

        <h2>📋 Description</h2>
        <div class="job-detail-content">${job.description}</div>

        <h2>✅ Requirements</h2>
        <div class="job-detail-content">${job.requirements}</div>

        <div class="apply-cta">
          <a href="/apply.html?id=${job._id}" class="btn btn-primary" style="font-size: 1.1rem; padding: 1rem 3rem;">
            🚀 Apply Now
          </a>
        </div>
      </div>
    `;
    } catch (err) {
        document.getElementById('jobDetailContainer').innerHTML = `
      <div class="empty-state">
        <div class="icon">⚠️</div>
        <h3>Job not found</h3>
        <p><a href="/">Browse all positions →</a></p>
      </div>
    `;
    }
}

loadJobDetail();
