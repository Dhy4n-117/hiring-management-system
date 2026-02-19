// Jobs Management JS
let jobs = [];

(async function () {
    const token = requireAuth();
    if (!token) return;

    const admin = JSON.parse(localStorage.getItem('admin') || '{}');
    document.getElementById('adminName').textContent = admin.name || 'Admin';
    document.getElementById('adminAvatar').textContent = (admin.name || 'A')[0].toUpperCase();

    await loadJobs();
})();

async function loadJobs() {
    const tbody = document.getElementById('jobsBody');
    try {
        const res = await fetch(`${API}/jobs`);
        const data = await res.json();
        if (data.success) {
            jobs = data.data;
            renderJobs(jobs);
        } else {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">Failed to load jobs.</td></tr>`;
        }
    } catch (err) {
        console.error('Failed to load jobs:', err);
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">Failed to load jobs. Check console.</td></tr>`;
    }
}

function renderJobs(jobsList) {
    const tbody = document.getElementById('jobsBody');

    if (jobsList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">No jobs yet. Create your first job posting!</td></tr>`;
        return;
    }

    tbody.innerHTML = jobsList
        .map(
            (job) => `
    <tr>
      <td>${job.title}</td>
      <td>${job.department}</td>
      <td>${job.location}</td>
      <td>${job.employmentType}</td>
      <td>
        <span class="status-badge ${job.isActive ? 'status-hired' : 'status-rejected'}">
          ${job.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>
        <div class="action-btns">
          <button onclick="editJob('${job._id}')">✏️ Edit</button>
          <button class="delete-btn" onclick="deleteJob('${job._id}')">🗑 Delete</button>
        </div>
      </td>
    </tr>
  `
        )
        .join('');
}

function openCreateModal() {
    document.getElementById('jobModalTitle').textContent = 'Create Job';
    document.getElementById('jobSubmitBtn').textContent = 'Create Job';
    document.getElementById('editJobId').value = '';
    document.getElementById('jobForm').reset();
    document.getElementById('jobModal').classList.add('active');
}

function editJob(id) {
    const job = jobs.find((j) => j._id === id);
    if (!job) return;

    document.getElementById('jobModalTitle').textContent = 'Edit Job';
    document.getElementById('jobSubmitBtn').textContent = 'Update Job';
    document.getElementById('editJobId').value = id;
    document.getElementById('jobTitle').value = job.title;
    document.getElementById('jobDepartment').value = job.department;
    document.getElementById('jobLocation').value = job.location;
    document.getElementById('jobType').value = job.employmentType;
    document.getElementById('jobDescription').value = job.description;
    document.getElementById('jobRequirements').value = job.requirements;
    document.getElementById('jobModal').classList.add('active');
}

document.getElementById('jobForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('jobSubmitBtn');
    btn.disabled = true;

    const editId = document.getElementById('editJobId').value;
    const jobData = {
        title: document.getElementById('jobTitle').value,
        department: document.getElementById('jobDepartment').value,
        location: document.getElementById('jobLocation').value,
        employmentType: document.getElementById('jobType').value,
        description: document.getElementById('jobDescription').value,
        requirements: document.getElementById('jobRequirements').value,
    };

    try {
        let res;
        if (editId) {
            // Update
            res = await fetch(`${API}/admin/job/update`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ jobId: editId, ...jobData }),
            });
        } else {
            // Create
            res = await fetch(`${API}/admin/job/create`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(jobData),
            });
        }

        const data = await res.json();
        if (data.success) {
            closeModal('jobModal');
            await loadJobs();
        } else {
            alert(data.message);
        }
    } catch (err) {
        alert('Failed to save job');
    } finally {
        btn.disabled = false;
    }
});

async function deleteJob(id) {
    if (!confirm('Are you sure you want to delete this job?')) return;

    try {
        const res = await fetch(`${API}/admin/job/delete`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
            body: JSON.stringify({ jobId: id }),
        });

        const data = await res.json();
        if (data.success) {
            await loadJobs();
        } else {
            alert(data.message);
        }
    } catch (err) {
        alert('Failed to delete job');
    }
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('active');
    });
});
