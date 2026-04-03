// Check admin authentication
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
        if (user.role !== 'admin') {
            window.location.href = 'client-dashboard.html';
            return;
        }
        
        document.getElementById('adminName').textContent = user.name;
        loadDashboardStats();
        loadProductsAdmin();
        loadNoticesAdmin();
        loadGovernmentLinksAdmin();
        loadComplaints();
        loadFeedback();
        loadOrders();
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
        
        // Update active class
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Show corresponding tab
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tab}Tab`).classList.add('active');
    });
});

// Load dashboard stats
async function loadDashboardStats() {
    try {
        const productsRes = await fetch(`${API_URL}/products`);
        const products = await productsRes.json();
        document.getElementById('totalProducts').textContent = products.length;
        
        const ordersRes = await fetch(`${API_URL}/orders/all`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const orders = await ordersRes.json();
        document.getElementById('totalOrders').textContent = orders.length;
        
        const feedbackRes = await fetch(`${API_URL}/feedback/all`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const feedbacks = await feedbackRes.json();
        const avgRating = feedbacks.reduce((sum, f) => sum + f.rating, 0) / (feedbacks.length || 1);
        document.getElementById('avgRating').textContent = avgRating.toFixed(1);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Product management
async function loadProductsAdmin() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        const tbody = document.getElementById('productsTableBody');
        
        tbody.innerHTML = products.map(product => `
            <tr>
                <td><img src="${product.image || 'https://via.placeholder.com/50'}" width="50" height="50" style="object-fit: cover;"></td>
                <td>${product.name}</td>
                <td>₹${product.price}</td>
                <td>
                    <button class="btn-edit" onclick="editProduct('${product._id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteProduct('${product._id}')">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function openProductModal() {
    document.getElementById('productId').value = '';
    document.getElementById('productForm').reset();
    document.getElementById('productModal').style.display = 'flex';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

async function editProduct(id) {
    try {
        const response = await fetch(`${API_URL}/products/${id}`);
        const product = await response.json();
        
        document.getElementById('productId').value = product._id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productDescription').value = product.description || '';
        
        openProductModal();
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
        const response = await fetch(`${API_URL}/products/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showNotification('Product deleted successfully', 'success');
            loadProductsAdmin();
            loadDashboardStats();
        } else {
            showNotification('Failed to delete product', 'error');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification('Error deleting product', 'error');
    }
}

document.getElementById('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('productId').value;
    const formData = new FormData();
    formData.append('name', document.getElementById('productName').value);
    formData.append('price', document.getElementById('productPrice').value);
    formData.append('category', document.getElementById('productCategory').value);
    formData.append('description', document.getElementById('productDescription').value);
    
    const imageFile = document.getElementById('productImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }
    
    try {
        const url = id ? `${API_URL}/products/${id}` : `${API_URL}/products`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });
        
        if (response.ok) {
            showNotification(`Product ${id ? 'updated' : 'added'} successfully`, 'success');
            closeProductModal();
            loadProductsAdmin();
            loadDashboardStats();
        } else {
            showNotification('Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving product:', error);
        showNotification('Error saving product', 'error');
    }
});

// Notice management
async function loadNoticesAdmin() {
    try {
        const response = await fetch(`${API_URL}/notices`);
        const notices = await response.json();
        const container = document.getElementById('adminNotices');
        
        container.innerHTML = notices.map(notice => `
            <div class="notice-card">
                <h3>${notice.title}</h3>
                <p class="notice-date">${new Date(notice.date).toLocaleDateString()}</p>
                <p>${notice.description}</p>
                <div class="notice-actions">
                    <button class="btn-edit" onclick="editNotice('${notice._id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteNotice('${notice._id}')">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading notices:', error);
    }
}

function openNoticeModal() {
    document.getElementById('noticeId').value = '';
    document.getElementById('noticeForm').reset();
    document.getElementById('noticeModal').style.display = 'flex';
}

function closeNoticeModal() {
    document.getElementById('noticeModal').style.display = 'none';
}

async function editNotice(id) {
    try {
        const response = await fetch(`${API_URL}/notices/${id}`);
        const notice = await response.json();
        
        document.getElementById('noticeId').value = notice._id;
        document.getElementById('noticeTitle').value = notice.title;
        document.getElementById('noticeDescription').value = notice.description;
        
        openNoticeModal();
    } catch (error) {
        console.error('Error loading notice:', error);
    }
}

async function deleteNotice(id) {
    if (!confirm('Are you sure you want to delete this notice?')) return;
    
    try {
        const response = await fetch(`${API_URL}/notices/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showNotification('Notice deleted successfully', 'success');
            loadNoticesAdmin();
        } else {
            showNotification('Failed to delete notice', 'error');
        }
    } catch (error) {
        console.error('Error deleting notice:', error);
        showNotification('Error deleting notice', 'error');
    }
}

document.getElementById('noticeForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('noticeId').value;
    const data = {
        title: document.getElementById('noticeTitle').value,
        description: document.getElementById('noticeDescription').value
    };
    
    try {
        const url = id ? `${API_URL}/notices/${id}` : `${API_URL}/notices`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification(`Notice ${id ? 'updated' : 'added'} successfully`, 'success');
            closeNoticeModal();
            loadNoticesAdmin();
        } else {
            showNotification('Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving notice:', error);
        showNotification('Error saving notice', 'error');
    }
});

// Government links management
async function loadGovernmentLinksAdmin() {
    try {
        const response = await fetch(`${API_URL}/government`);
        const links = await response.json();
        const container = document.getElementById('adminLinks');
        
        container.innerHTML = links.map(link => `
            <div class="link-card">
                <a href="${link.url}" target="_blank">${link.name}</a>
                <div class="link-actions">
                    <button class="btn-edit" onclick="editLink('${link._id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteLink('${link._id}')">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading links:', error);
    }
}

function openLinkModal() {
    document.getElementById('linkId').value = '';
    document.getElementById('linkForm').reset();
    document.getElementById('linkModal').style.display = 'flex';
}

function closeLinkModal() {
    document.getElementById('linkModal').style.display = 'none';
}

async function editLink(id) {
    try {
        const response = await fetch(`${API_URL}/government/${id}`);
        const link = await response.json();
        
        document.getElementById('linkId').value = link._id;
        document.getElementById('linkName').value = link.name;
        document.getElementById('linkUrl').value = link.url;
        document.getElementById('linkCategory').value = link.category || '';
        
        openLinkModal();
    } catch (error) {
        console.error('Error loading link:', error);
    }
}

async function deleteLink(id) {
    if (!confirm('Are you sure you want to delete this link?')) return;
    
    try {
        const response = await fetch(`${API_URL}/government/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (response.ok) {
            showNotification('Link deleted successfully', 'success');
            loadGovernmentLinksAdmin();
        } else {
            showNotification('Failed to delete link', 'error');
        }
    } catch (error) {
        console.error('Error deleting link:', error);
        showNotification('Error deleting link', 'error');
    }
}

document.getElementById('linkForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('linkId').value;
    const data = {
        name: document.getElementById('linkName').value,
        url: document.getElementById('linkUrl').value,
        category: document.getElementById('linkCategory').value
    };
    
    try {
        const url = id ? `${API_URL}/government/${id}` : `${API_URL}/government`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            showNotification(`Link ${id ? 'updated' : 'added'} successfully`, 'success');
            closeLinkModal();
            loadGovernmentLinksAdmin();
        } else {
            showNotification('Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving link:', error);
        showNotification('Error saving link', 'error');
    }
});

// Complaints management
async function loadComplaints() {
    try {
        const response = await fetch(`${API_URL}/complaints/all`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const complaints = await response.json();
        const container = document.getElementById('complaintsList');
        
        container.innerHTML = complaints.map(complaint => `
            <div class="complaint-card">
                <div class="complaint-header">
                    <strong>${complaint.userId?.name || 'User'}</strong>
                    <span class="status ${complaint.status}">${complaint.status}</span>
                </div>
                <h4>${complaint.subject}</h4>
                <p>${complaint.message}</p>
                <p class="date">${new Date(complaint.createdAt).toLocaleString()}</p>
                ${complaint.status === 'pending' ? `
                    <button class="btn-primary" onclick="resolveComplaint('${complaint._id}')">Mark as Resolved</button>
                ` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading complaints:', error);
    }
}

async function resolveComplaint(id) {
    try {
        const response = await fetch(`${API_URL}/complaints/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status: 'resolved' })
        });
        
        if (response.ok) {
            showNotification('Complaint marked as resolved', 'success');
            loadComplaints();
        } else {
            showNotification('Failed to resolve complaint', 'error');
        }
    } catch (error) {
        console.error('Error resolving complaint:', error);
        showNotification('Error resolving complaint', 'error');
    }
}

// Feedback management
async function loadFeedback() {
    try {
        const response = await fetch(`${API_URL}/feedback/all`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const feedbacks = await response.json();
        const container = document.getElementById('feedbackList');
        
        container.innerHTML = feedbacks.map(feedback => `
            <div class="feedback-card">
                <div class="feedback-header">
                    <strong>${feedback.userId?.name || 'User'}</strong>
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

// Orders management
async function loadOrders() {
    try {
        const response = await fetch(`${API_URL}/orders/all`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        const orders = await response.json();
        const tbody = document.getElementById('ordersTableBody');
        
        tbody.innerHTML = orders.map(order => `
            <tr>
                <td>${order._id.slice(-6)}</td>
                <td>${order.userId?.name || 'User'}</td>
                <td>${order.products.map(p => `${p.name} x${p.quantity}`).join(', ')}</td>
                <td>₹${order.totalAmount}</td>
                <td>
                    <select class="order-status" data-id="${order._id}" value="${order.status}">
                        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    </select>
                </td>
                <td>
                    <button class="btn-primary btn-small" onclick="updateOrderStatus('${order._id}')">Update</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

async function updateOrderStatus(id) {
    const select = document.querySelector(`.order-status[data-id="${id}"]`);
    const status = select.value;
    
    try {
        const response = await fetch(`${API_URL}/orders/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            showNotification('Order status updated', 'success');
            loadOrders();
        } else {
            showNotification('Failed to update order', 'error');
        }
    } catch (error) {
        console.error('Error updating order:', error);
        showNotification('Error updating order', 'error');
    }
}