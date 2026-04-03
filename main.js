// ==================== API CONFIGURATION ====================
const API_URL = 'http://localhost:5000/api';

// ==================== LOAD PRODUCTS FROM DATABASE ====================
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();
        
        if (data.success) {
            const productsContainer = document.getElementById('productsList');
            if (productsContainer) {
                let html = '';
                data.data.forEach(product => {
                    html += `
                        <div class="col-md-4">
                            <div class="product-card">
                                <div class="product-image">
                                    <img src="http://localhost:5000/uploads/${product.image}" alt="${product.name}">
                                </div>
                                <div class="product-details">
                                    <h4>${product.name}</h4>
                                    <p class="product-price">₹${product.price}</p>
                                    <p>${product.description.substring(0, 80)}...</p>
                                    <button class="btn btn-primary w-100" onclick="addToCart('${product.name}', ${product.price})">
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                });
                productsContainer.innerHTML = html;
            }
        }
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// ==================== LOAD NOTICES FROM DATABASE ====================
async function loadNotices() {
    try {
        const response = await fetch(`${API_URL}/notices`);
        const data = await response.json();
        
        if (data.success) {
            const noticesContainer = document.getElementById('noticesContainer');
            if (noticesContainer) {
                let html = '';
                data.data.forEach(notice => {
                    html += `
                        <div class="notice-item">
                            <h5>${notice.title}</h5>
                            <p>${notice.description}</p>
                            <small>Posted on: ${new Date(notice.date).toLocaleDateString()}</small>
                        </div>
                    `;
                });
                noticesContainer.innerHTML = html;
            }
        }
    } catch (error) {
        console.error('Error loading notices:', error);
    }
}

// ==================== LOAD GOVT LINKS FROM DATABASE ====================
async function loadGovtLinks() {
    try {
        const response = await fetch(`${API_URL}/govtlinks`);
        const data = await response.json();
        
        if (data.success) {
            const govtContainer = document.getElementById('govtLinks');
            if (govtContainer) {
                let html = '';
                data.data.forEach(link => {
                    html += `
                        <div class="col-md-4">
                            <div class="govt-link-card text-center">
                                <i class="fas fa-link"></i>
                                <h4>${link.title}</h4>
                                <a href="${link.url}" target="_blank" class="btn btn-primary" onclick="trackClick('${link._id}')">
                                    Visit
                                </a>
                            </div>
                        </div>
                    `;
                });
                govtContainer.innerHTML = html;
            }
        }
    } catch (error) {
        console.error('Error loading govt links:', error);
    }
}

// ==================== TRACK LINK CLICKS ====================
async function trackClick(linkId) {
    try {
        await fetch(`${API_URL}/govtlinks/${linkId}/click`, { method: 'POST' });
    } catch (error) {
        console.error('Error tracking click:', error);
    }
}

// ==================== LOAD ALL DATA ON PAGE LOAD ====================
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadNotices();
    loadGovtLinks();
    
    // Auto-refresh every 10 seconds
    setInterval(() => {
        loadProducts();
        loadNotices();
        loadGovtLinks();
    }, 10000);
});