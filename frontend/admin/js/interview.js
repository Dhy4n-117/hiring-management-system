// Interview Scheduling JS

(async function () {
    const token = requireAuth();
    if (!token) return;

    const admin = JSON.parse(localStorage.getItem('admin') || '{}');
    document.getElementById('adminName').textContent = admin.name || 'Admin';
    document.getElementById('adminAvatar').textContent = (admin.name || 'A')[0].toUpperCase();

    await loadInterviews();
    await loadApplicationsForSelect();
})();

function getAuthHeadersForGET() {
    return {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
    };
}

async function loadInterviews() {
    const tbody = document.getElementById('interviewsBody');
    try {
        const res = await fetch(`${API}/admin/interviews`, {
            headers: getAuthHeadersForGET(),
        });
        const data = await res.json();

        if (data.success) {
            renderInterviews(data.data);
        } else {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">Failed to load interviews.</td></tr>`;
        }
    } catch (err) {
        console.error('Failed to load interviews:', err);
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">Failed to load interviews. Check console.</td></tr>`;
    }
}

function renderInterviews(interviews) {
    const tbody = document.getElementById('interviewsBody');

    if (interviews.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">No interviews scheduled yet.</td></tr>`;
        return;
    }

    const statusClasses = {
        Scheduled: 'status-interview-scheduled',
        Completed: 'status-hired',
        Cancelled: 'status-rejected',
    };

    tbody.innerHTML = interviews
        .map((iv) => {
            const app = iv.applicationId || {};
            const job = app.jobId || {};
            return `
      <tr>
        <td>
          <strong>${app.name || 'N/A'}</strong><br />
          <small style="color: var(--text-muted);">${app.email || ''}</small>
        </td>
        <td>${job.title || 'N/A'}</td>
        <td>${new Date(iv.scheduledDate).toLocaleString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            })}</td>
        <td><a href="${iv.meetingLink}" target="_blank" class="btn btn-secondary btn-sm">🔗 Join</a></td>
        <td><span class="status-badge ${statusClasses[iv.status] || ''}">${iv.status}</span></td>
      </tr>
    `;
        })
        .join('');
}

async function loadApplicationsForSelect() {
    try {
        const res = await fetch(`${API}/admin/applications`, {
            headers: getAuthHeadersForGET(),
        });
        const data = await res.json();

        if (data.success) {
            const select = document.getElementById('scheduleAppId');
            data.data
                .filter((a) => a.status !== 'Rejected' && a.status !== 'Hired')
                .forEach((app) => {
                    const opt = document.createElement('option');
                    opt.value = app._id;
                    opt.textContent = `${app.name} — ${app.jobId?.title || 'Unknown Job'}`;
                    select.appendChild(opt);
                });
        }
    } catch (err) {
        console.error('Failed to load applications:', err);
    }
}

function openScheduleModal() {
    document.getElementById('scheduleForm').reset();
    document.getElementById('scheduleModal').classList.add('active');
}

document.getElementById('scheduleForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('scheduleSubmitBtn');
    btn.disabled = true;
    btn.textContent = '⏳ Scheduling...';

    try {
        const res = await fetch(`${API}/admin/interview/schedule`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({
                applicationId: document.getElementById('scheduleAppId').value,
                scheduledDate: document.getElementById('scheduleDate').value,
                meetingLink: document.getElementById('scheduleMeetingLink').value,
                notes: document.getElementById('scheduleNotes').value,
            }),
        });

        const data = await res.json();
        if (data.success) {
            closeModal('scheduleModal');
            await loadInterviews();
        } else {
            alert(data.message);
        }
    } catch (err) {
        alert('Failed to schedule interview');
    } finally {
        btn.disabled = false;
        btn.textContent = '📅 Schedule Interview';
    }
});

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('active');
    });
});
