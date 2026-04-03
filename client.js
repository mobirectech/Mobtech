// Check client authentication
document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const user = await response.json();
        if (user.role === 'admin') {
            window.location.href = 'admin.html';
            return;
        }
        
        document.getElementById('userName').textContent = user.name;
        document.getElementById('userEmail').textContent = user.email;
        
        loadClientOrders();
        loadClientNotices();
        loadClientGovLinks();
        loadMyComplaints();
        loadMyFeedback();
        loadDashboardStats();
    } catch (error) {
        console.error('Auth error:', error);
        window.location.href = 'index.html';
    }
});

// Tab switching
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.dataset.tab;
        
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tab}Tab`).classList.add('active');
    });
});

// Load dashboard stats
async function loadDashboardStats() {
    try {
        const ordersRes = await fetch(`${API_URL}/orders/my`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const orders = await ordersRes.json();
        document.getElementById('orderCount').textContent = orders.length;
        
        const feedbackRes = await fetch(`${API_URL}/feedback/my`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const feedbacks = await feedbackRes.json();
        document.getElementById('feedbackCount').textContent = feedbacks.length;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load client orders
async function loadClientOrders() {
    try {
        const response = await fetch(`${API_URL}/orders/my`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const orders = await response.json();
        const container = document.getElementById('myOrdersList');
        
        if (orders.length === 0) {
            container.innerHTML = '<p>No orders yet.</p>';
            return;
        }
        
        container.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-id">Order #${order._id.slice(-6)}</span>
                    <span class="order-status ${order.status}">${order.status}</span>
                </div>
                <div class="order-items">
                    ${order.products.map(p => `
                        <div class="order-item">
                            <span>${p.name}</span>
                            <span>x${p.quantity}</span>
                            <span>₹${p.price * p.quantity}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-footer">
                    <strong>Total: ₹${order.totalAmount}</strong>
                    <span class="order-date">${new Date(order.createdAt).toLocaleString()}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Load client notices
async function loadClientNotices() {
    try {
        const response = await fetch(`${API_URL}/notices`);
        const notices = await response.json();
        const container = document.getElementById('clientNotices');
        
        if (notices.length === 0) {
            container.innerHTML = '<p>No notices available.</p>';
            return;
        }
        
        container.innerHTML = notices.map(notice => `
            <div class="notice-card">
                <h3>${notice.title}</h3>
                <p class="notice-date">${new Date(notice.date).toLocaleDateString()}</p>
                <p>${notice.description}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading notices:', error);
    }
}

// Load client government links
async function loadClientGovLinks() {
    try {
        const response = await fetch(`${API_URL}/government`);
        const links = await response.json();
        const container = document.getElementById('clientGovLinks');
        
        if (links.length === 0) {
            container.innerHTML = '<p>No government links available.</p>';
            return;
        }
        
        container.innerHTML = links.map(link => `
            <div class="link-card">
                <a href="${link.url}" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-link"></i>
                    <p>${link.name}</p>
                </a>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading links:', error);
    }
}

// Load my complaints
async function loadMyComplaints() {
    try {
        const response = await fetch(`${API_URL}/complaints/my`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const complaints = await response.json();
        const container = document.getElementById('myComplaints');
        
        if (complaints.length === 0) {
            container.innerHTML = '<p>No complaints filed.</p>';
            return;
        }
        
        container.innerHTML = complaints.map(complaint => `
            <div class="complaint-card">
                <div class="complaint-header">
                    <strong>${complaint.subject}</strong>
                    <span class="status ${complaint.status}">${complaint.status}</span>
                </div>
                <p>${complaint.message}</p>
                <p class="date">${new Date(complaint.createdAt).toLocaleString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading complaints:', error);
    }
}

// Submit complaint
document.getElementById('complaintForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const subject = document.getElementById('complaintSubject').value;
    const message = document.getElementById('complaintMessage').value;
    
    try {
        const response = await fetch(`${API_URL}/complaints`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ subject, message })
        });
        
        if (response.ok) {
            showNotification('Complaint submitted successfully', 'success');
            document.getElementById('complaintForm').reset();
            loadMyComplaints();
        } else {
            showNotification('Failed to submit complaint', 'error');
        }
    } catch (error) {
        console.error('Error submitting complaint:', error);
        showNotification('Error submitting complaint', 'error');
    }
});

// Load my feedback
async function loadMyFeedback() {
    try {
        const response = await fetch(`${API_URL}/feedback/my`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const feedbacks = await response.json();
        const container = document.getElementById('myFeedback');
        
        if (feedbacks.length === 0) {
            container.innerHTML = '<p>No feedback given.</p>';
            return;
        }
        
        container.innerHTML = feedbacks.map(feedback => `
            <div class="feedback-card">
                <div class="feedback-header">
                    <div class="rating">${'★'.repeat(feedback.rating)}${'☆'.repeat(5-feedback.rating)}</div>
                </div>
                <p>${feedback.message}</p>
                <p class="date">${new Date(feedback.createdAt).toLocaleString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading feedback:', error);
    }
}

// Star rating functionality
const stars = document.querySelectorAll('.stars i');
let selectedRating = 0;

stars.forEach(star => {
    star.addEventListener('click', () => {
        const rating = parseInt(star.dataset.rating);
        selectedRating = rating;
        document.getElementById('feedbackRating').value = rating;
        
        stars.forEach(s => {
            const starRating = parseInt(s.dataset.rating);
            if (starRating <= rating) {
                s.classList.remove('far');
                s.classList.add('fas');
            } else {
                s.classList.remove('fas');
                s.classList.add('far');
            }
        });
    });
});

// Submit feedback
document.getElementById('feedbackForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const rating = document.getElementById('feedbackRating').value;
    const message = document.getElementById('feedbackMessage').value;
    
    if (!rating) {
        showNotification('Please select a rating', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ rating: parseInt(rating), message })
        });
        
        if (response.ok) {
            showNotification('Feedback submitted successfully', 'success');
            document.getElementById('feedbackForm').reset();
            selectedRating = 0;
            stars.forEach(star => {
                star.classList.remove('fas');
                star.classList.add('far');
            });
            loadMyFeedback();
            loadDashboardStats();
        } else {
            showNotification('Failed to submit feedback', 'error');
        }
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showNotification('Error submitting feedback', 'error');
    }
});

// Add CSS for client dashboard
const clientStyles = document.createElement('style');
clientStyles.textContent = `
    .form-card {
        background: white;
        padding: 30px;
        border-radius: 20px;
        margin-bottom: 30px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.05);
    }
    
    .form-card input, .form-card textarea {
        width: 100%;
        padding: 12px;
        margin-bottom: 15px;
        border: 2px solid #e0e0e0;
        border-radius: 10px;
        font-size: 16px;
    }
    
    .form-card input:focus, .form-card textarea:focus {
        outline: none;
        border-color: #667eea;
    }
    
    .rating-input {
        margin-bottom: 20px;
    }
    
    .stars {
        display: flex;
        gap: 10px;
        margin-top: 10px;
    }
    
    .stars i {
        font-size: 24px;
        cursor: pointer;
        color: #ffc107;
        transition: transform 0.2s ease;
    }
    
    .stars i:hover {
        transform: scale(1.1);
    }
    
    .order-card {
        background: white;
        border-radius: 15px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .order-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 15px;
        padding-bottom: 10px;
        border-bottom: 1px solid #eee;
    }
    
    .order-id {
        font-weight: 600;
        color: #667eea;
    }
    
    .order-items {
        margin-bottom: 15px;
    }
    
    .order-item {
        display: flex;
        justify-content: space-between;
        padding: 5px 0;
    }
    
    .order-footer {
        display: flex;
        justify-content: space-between;
        padding-top: 10px;
        border-top: 1px solid #eee;
    }
    
    .order-status {
        padding: 3px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;
    }
    
    .order-status.pending {
        background: #ff9800;
        color: white;
    }
    
    .order-status.confirmed {
        background: #2196f3;
        color: white;
    }
    
    .order-status.delivered {
        background: #4caf50;
        color: white;
    }
`;
document.head.appendChild(clientStyles);