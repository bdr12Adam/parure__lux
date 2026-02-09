// Products Data
const products = {
    pack: [
        { 
            id: 1, 
            name: 'Bracelets Pack', 
            price: 199, 
            images: ['img/3.jpeg','img/1.jpeg', 'img/2.jpeg' ],
            description: 'Collection complète de 3 bracelets élégants pour un look raffiné et tendance' 
        }
    ],
    elegance: [
        { 
            id: 2, 
            name: 'Bracelets Élégance', 
            price: 349, 
            images: ['img/4.jpeg', 'img/5.jpeg', 'img/6.jpeg'],
            description: 'Bracelets raffinés avec finitions de luxe et ornements délicats' 
        }
    ],
    wallet: [
        { 
            id: 3, 
            name: 'Porte-Monnaie de Luxe', 
            price: 249, 
            images: ['img/13.jpeg', 'img/14.jpeg',  'img/10.jpeg'],
            description: 'Collection de porte-monnaie en cuir premium avec design exécutif' 
        }
    ]
};

// Cart array
let cart = [];

// Current product for modal
let currentProduct = null;

// Initialize AOS
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeCollections();
    loadCart();
    updateCartCount();
    initNavbarScroll();
    initContactForm();
    initSmoothScroll();
});

// Initialize collections
function initializeCollections() {
    const grid = document.getElementById('collectionsGrid');
    if (!grid) return;
    
    const allProducts = [
        ...products.pack,
        ...products.elegance,
        ...products.wallet
    ];
    
    grid.innerHTML = allProducts.map((product, index) => {
        const carouselId = `carousel-${product.id}`;
        return `
            <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="collection-card">
                    <div class="collection-carousel">
                        <div id="${carouselId}" class="carousel slide" data-bs-ride="carousel">
                            <div class="carousel-indicators">
                                ${product.images.map((_, idx) => `
                                    <button type="button" data-bs-target="#${carouselId}" data-bs-slide-to="${idx}" 
                                            class="${idx === 0 ? 'active' : ''}" aria-label="Slide ${idx + 1}"></button>
                                `).join('')}
                            </div>
                            <div class="carousel-inner">
                                ${product.images.map((img, idx) => `
                                    <div class="carousel-item ${idx === 0 ? 'active' : ''}">
                                        <img src="${img}" class="d-block w-100 collection-image" alt="${product.name} - Image ${idx + 1}">
                                    </div>
                                `).join('')}
                            </div>
                            <button class="carousel-control-prev" type="button" data-bs-target="#${carouselId}" data-bs-slide="prev">
                                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                                <span class="visually-hidden">Précédent</span>
                            </button>
                            <button class="carousel-control-next" type="button" data-bs-target="#${carouselId}" data-bs-slide="next">
                                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                                <span class="visually-hidden">Suivant</span>
                            </button>
                        </div>
                    </div>
                    <div class="collection-info">
                        <h3 class="collection-name">${product.name}</h3>
                        <p class="collection-description">${product.description}</p>
                        <div class="collection-price">${product.price} DH</div>
                        
                            <button class="btn btn-outline-luxury w-100" onclick="quickAddToCart(${product.id})">
                                <i class="fas fa-shopping-bag"></i> Ajouter au Panier
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Open product modal
function openProductModal(productId) {
    // Find product across all categories
    let product = null;
    let category = '';
    
    for (const [cat, items] of Object.entries(products)) {
        const found = items.find(p => p.id === productId);
        if (found) {
            product = found;
            category = cat;
            break;
        }
    }
    
    if (!product) return;
    
    currentProduct = { ...product, category };
    
    document.getElementById('productModalTitle').textContent = product.name;
    document.getElementById('productModalImage').src = product.images[0];
    document.getElementById('productModalPrice').textContent = `${product.price} DH`;
    document.getElementById('productModalDescription').textContent = product.description;
    document.getElementById('productQuantity').value = 1;
    
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

// Change quantity in modal
function changeQuantity(change) {
    const input = document.getElementById('productQuantity');
    const newValue = parseInt(input.value) + change;
    if (newValue >= 1) {
        input.value = newValue;
    }
}

// Quick add to cart
function quickAddToCart(productId) {
    // Find product across all categories
    let product = null;
    
    for (const [cat, items] of Object.entries(products)) {
        const found = items.find(p => p.id === productId);
        if (found) {
            product = found;
            break;
        }
    }
    
    if (!product) return;
    
    addToCart({
        ...product,
        quantity: 1
    });
}

// Add to cart from modal
function addToCartFromModal() {
    if (!currentProduct) return;
    
    const quantity = parseInt(document.getElementById('productQuantity').value);
    
    addToCart({
        ...currentProduct,
        quantity: quantity
    });
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
    modal.hide();
}

// Add to cart
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += product.quantity;
    } else {
        cart.push(product);
    }
    
    saveCart();
    updateCartDisplay();
    updateCartCount();
    
    // Show notification
    showNotification('Produit ajouté au panier !');
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    
    if (cart.length === 0) {
        cartItems.style.display = 'none';
        emptyCart.style.display = 'block';
        return;
    }
    
    cartItems.style.display = 'block';
    emptyCart.style.display = 'none';
    
    cartItems.innerHTML = cart.map(item => {
        const imageUrl = item.images ? item.images[0] : item.image;
        return `
            <div class="cart-item">
                <img src="${imageUrl}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price} DH</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');
}

// Update cart quantity
function updateCartQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        updateCartDisplay();
        updateCartCount();
    }
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    updateCartCount();
}

// Update cart count
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartDisplay();
    }
}

// Order via WhatsApp
function orderViaWhatsApp() {
    if (cart.length === 0) {
        alert('Votre panier est vide !');
        return;
    }
    
    const whatsappNumber = '212694546656';
    let message = '🛍️ *Nouvelle Commande - Parure Lux*\n\n';
    
    cart.forEach(item => {
        message += `📦 *${item.name}*\n`;
        message += `   Quantité: ${item.quantity}\n`;
        message += `   Prix: ${item.price} DH\n`;
        message += `   Sous-total: ${item.price * item.quantity} DH\n\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    message += `💰 *Total: ${total} DH*\n\n`;
    message += '✨ Merci de votre confiance !';
    
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'alert alert-success position-fixed';
    notification.style.cssText = 'top: 100px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>${message}
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    notification.style.animation = 'fadeInUp 0.3s ease';
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Initialize navbar scroll effect
function initNavbarScroll() {
    const navbar = document.getElementById('mainNav');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Initialize contact form
function initContactForm() {
    const form = document.getElementById('contactForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const message = document.getElementById('message').value;
        
        const whatsappNumber = '212694546656';
        const whatsappMessage = `📧 *Nouveau Message - Contact*\n\n` +
                              `👤 Nom: ${name}\n` +
                              `📧 Email: ${email}\n` +
                              `📱 Téléphone: ${phone}\n\n` +
                              `💬 Message:\n${message}`;
        
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
        window.open(url, '_blank');
        
        form.reset();
        showNotification('Message envoyé ! Nous vous contacterons bientôt.');
    });
}

// Initialize smooth scroll
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Parallax effect for hero section
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-section');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Animate elements on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease forwards';
        }
    });
}, observerOptions);

// Observe all sections
document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// Video autoplay on scroll
const video = document.getElementById('autoplayVideo');
if (video) {
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                video.play();
            } else {
                video.pause();
            }
        });
    }, { threshold: 0.5 });
    
    videoObserver.observe(video);
}

// Add to window object for inline onclick handlers
window.openProductModal = openProductModal;
window.changeQuantity = changeQuantity;
window.quickAddToCart = quickAddToCart;
window.addToCartFromModal = addToCartFromModal;
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;
window.orderViaWhatsApp = orderViaWhatsApp;
