const API = '';

// Check if already logged in
if (localStorage.getItem('token') && window.location.pathname.includes('login')) {
    window.location.href = '/admin/dashboard.html';
}

document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('loginBtn');
    const alertBox = document.getElementById('alertBox');
    alertBox.innerHTML = '';

    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
        const res = await fetch(`${API}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
            }),
        });

        const data = await res.json();

        if (data.success) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('admin', JSON.stringify(data.admin));
            window.location.href = '/admin/dashboard.html';
        } else {
            throw new Error(data.message);
        }
    } catch (err) {
        alertBox.innerHTML = `<div class="alert alert-error">❌ ${err.message || 'Login failed'}</div>`;
        btn.disabled = false;
        btn.textContent = 'Sign In';
    }
});

// Auth guard for protected pages
function requireAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/admin/login.html';
        return null;
    }
    return token;
}

function getAuthHeaders() {
    return {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
    };
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    window.location.href = '/admin/login.html';
}
