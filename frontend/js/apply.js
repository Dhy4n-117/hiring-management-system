const API = '';

// Load job title
async function loadJobInfo() {
    const params = new URLSearchParams(window.location.search);
    const jobId = params.get('id');

    if (!jobId) {
        window.location.href = '/';
        return;
    }

    document.getElementById('jobId').value = jobId;

    try {
        const res = await fetch(`${API}/jobs/${jobId}`);
        const data = await res.json();

        if (data.success) {
            document.getElementById('jobTitle').textContent = data.data.title;
            document.getElementById('jobSubtitle').textContent = `${data.data.department} · ${data.data.location}`;
        }
    } catch (err) {
        // Silently fail – form still works
    }
}

// Handle form submission
document.getElementById('applyForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const alertBox = document.getElementById('alertBox');
    alertBox.innerHTML = '';

    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Submitting...';

    const formData = new FormData();
    formData.append('jobId', document.getElementById('jobId').value);
    formData.append('name', document.getElementById('name').value);
    formData.append('email', document.getElementById('email').value);
    formData.append('phone', document.getElementById('phone').value);
    formData.append('resume', document.getElementById('resume').files[0]);
    formData.append('coverLetter', document.getElementById('coverLetter').value);
    formData.append('linkedin', document.getElementById('linkedin').value);
    formData.append('github', document.getElementById('github').value);

    try {
        const res = await fetch(`${API}/applications/apply`, {
            method: 'POST',
            body: formData,
        });

        const data = await res.json();

        if (data.success) {
            alertBox.innerHTML = `
        <div class="alert alert-success">
          ✅ ${data.message}! We'll be in touch soon.
        </div>
      `;
            document.getElementById('applyForm').reset();
            submitBtn.textContent = '✅ Submitted';
        } else {
            throw new Error(data.message);
        }
    } catch (err) {
        alertBox.innerHTML = `
      <div class="alert alert-error">
        ❌ ${err.message || 'Something went wrong. Please try again.'}
      </div>
    `;
        submitBtn.disabled = false;
        submitBtn.textContent = '🚀 Submit Application';
    }
});

loadJobInfo();
