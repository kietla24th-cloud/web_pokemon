// --- Data Initialization ---
const initialProducts = [
    { id: 1, name: "Pikachu", price: 1500000, category: "Hệ Điện", rarity: "Hiếm", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png", description: "Pokemon chuột hệ điện vô cùng đáng yêu.", detailDescription: "Pikachu có khả năng tích trữ điện trong má. Khi giải phóng năng lượng, nó có thể tạo ra những luồng điện cực mạnh." },
    { id: 2, name: "Charizard", price: 5000000, category: "Hệ Lửa", rarity: "Hiếm", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png", description: "Pokemon rồng lửa mạnh mẽ.", detailDescription: "Charizard bay quanh bầu trời để tìm kiếm những đối thủ mạnh. Nó thở ra ngọn lửa nóng đến mức có thể làm tan chảy đá." },
    { id: 3, name: "Squirtle", price: 1200000, category: "Hệ Nước", rarity: "Bình thường", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png", description: "Pokemon rùa nước tinh nghịch.", detailDescription: "Mai của Squirtle không chỉ để bảo vệ. Hình dáng tròn và các rãnh trên bề mặt giúp giảm lực cản trong nước, cho phép nó bơi với tốc độ cao." },
    { id: 4, name: "Bulbasaur", price: 1200000, category: "Hệ Cỏ", rarity: "Bình thường", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png", description: "Pokemon hạt giống hệ cỏ.", detailDescription: "Bulbasaur có thể được nhìn thấy đang ngủ trưa dưới ánh nắng mặt trời. Hạt giống trên lưng nó phát triển bằng cách hấp thụ các tia sáng." },
    { id: 5, name: "Ultra Ball", price: 50000, category: "Vật phẩm", rarity: "Bình thường", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/ultra-ball.png", description: "Quả cầu Poke cao cấp.", detailDescription: "Một Poke Ball có hiệu suất siêu cao. Nó cung cấp tỷ lệ bắt Pokemon cao hơn so với Great Ball." },
    { id: 6, name: "Mewtwo", price: 99000000, category: "Huyền Thoại", rarity: "Huyền thoại", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png", description: "Pokemon tâm linh huyền thoại.", detailDescription: "Một Pokemon được tạo ra bằng cách tái cấu trúc gen của Mew. Nó được cho là có trái tim tàn bạo nhất trong số các Pokemon." },
    { id: 7, name: "Mew", price: 150000000, category: "Siêu Linh", rarity: "Huyền ảo", image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/151.png", description: "Pokemon hiếm có trong truyền thuyết.", detailDescription: "Vì nó có thể học bất kỳ chiêu thức nào, nhiều học giả đã bắt đầu nghiên cứu xem nó có phải là tổ tiên của loài Pokemon hay không." }
];

let products = JSON.parse(localStorage.getItem('products')) || initialProducts;
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Save to localStorage
const saveProducts = () => localStorage.setItem('products', JSON.stringify(products));
const saveCart = () => localStorage.setItem('cart', JSON.stringify(cart));
const saveOrders = () => localStorage.setItem('orders', JSON.stringify(orders));

// --- UI Utilities ---
const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

const showToast = (message, type = 'success') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-custom animate__animated animate__fadeInDown`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.replace('animate__fadeInDown', 'animate__fadeOutUp');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
};

// --- Navigation ---
const showPage = (page) => {
    document.getElementById('home-page').classList.toggle('hidden', page !== 'home');
    document.getElementById('admin-page').classList.toggle('hidden', page !== 'admin');
    window.scrollTo(0, 0);

    if (page === 'admin') {
        if (!currentUser) {
            showPage('home');
            showAuthModal();
        } else {
            // Flower effect when clicking Admin button in user controls
            const adminLink = document.querySelector('button[onclick="showPage(\'admin\')"]');
            if (adminLink) {
                const rect = adminLink.getBoundingClientRect();
                createFlowerEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);
            }
        }
    }

    renderProducts();
    renderAdminProducts();
};

// --- Product Rendering ---
let currentCategory = 'Tất cả';
let currentRarity = 'Tất cả';
let searchQuery = '';

const RarityLevels = ['Tất cả', 'Bình thường', 'Hiếm', 'Huyền thoại', 'Huyền ảo'];

const renderFilters = () => {
    // Categories
    const categories = ['Tất cả', ...new Set(products.map(p => p.category))];
    const catContainer = document.getElementById('category-filters');
    catContainer.innerHTML = categories.map(cat => `
        <button onclick="filterCategory('${cat}')" class="px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${currentCategory === cat ? 'bg-poke-red text-white shadow-lg shadow-poke-red/20' : 'bg-white text-ink/40 hover:bg-poke-mist'}">
            ${cat}
        </button>
    `).join('');

    // Rarity
    const rarityContainer = document.getElementById('rarity-filters');
    if (rarityContainer) {
        rarityContainer.innerHTML = RarityLevels.map(r => `
            <button onclick="filterRarity('${r}')" class="px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${currentRarity === r ? 'bg-ink text-white shadow-lg shadow-ink/20' : 'bg-white text-ink/40 hover:bg-poke-mist'}">
                ${r}
            </button>
        `).join('');
    }
};

const filterCategory = (cat) => {
    currentCategory = cat;
    renderFilters();
    renderProducts();
};

const filterRarity = (rarity) => {
    currentRarity = rarity;
    renderFilters();
    renderProducts();
};

const getRarityBadge = (rarity) => {
    const configs = {
        'Bình thường': 'bg-gray-100 text-gray-500',
        'Hiếm': 'bg-blue-100 text-blue-600',
        'Huyền thoại': 'bg-orange-100 text-orange-600',
        'Huyền ảo': 'bg-purple-100 text-purple-600'
    };
    return `<span class="px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${configs[rarity] || 'bg-gray-100 text-gray-400'}">${rarity || 'N/A'}</span>`;
};

const renderProducts = () => {
    const filtered = products.filter(p => {
        const matchesCat = currentCategory === 'Tất cả' || p.category === currentCategory;
        const matchesRarity = currentRarity === 'Tất cả' || (p.rarity || 'Bình thường') === currentRarity;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesRarity && matchesSearch;
    });

    const container = document.getElementById('product-grid');
    container.innerHTML = filtered.map(p => `
        <div class="product-card group animate__animated animate__fadeIn">
            <div class="aspect-[4/5] rounded-[32px] overflow-hidden bg-poke-mist mb-6 relative">
                <div class="absolute top-4 left-4 z-10">
                    ${getRarityBadge(p.rarity || 'Bình thường')}
                </div>
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover transition-transform duration-700" loading="lazy">
                <div class="absolute inset-0 bg-ink/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button onclick="showQuickView(${p.id})" class="w-12 h-12 bg-white rounded-full flex items-center justify-center text-ink hover:bg-poke-red hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-500">
                        <i class="fa-solid fa-eye"></i>
                    </button>
                    <button onclick="addToCart(${p.id})" class="w-12 h-12 bg-white rounded-full flex items-center justify-center text-ink hover:bg-poke-red hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-500 delay-75">
                        <i class="fa-solid fa-cart-plus"></i>
                    </button>
                </div>
            </div>
            <h3 class="text-sm font-bold text-ink mb-2 line-clamp-1 cursor-pointer hover:text-poke-red transition-colors" onclick="showQuickView(${p.id})">${p.name}</h3>
            <p class="text-[10px] font-bold uppercase tracking-widest text-ink/30 mb-3">${p.category}</p>
            <p class="text-sm font-bold text-poke-red">${formatPrice(p.price)}</p>
        </div>
    `).join('');
};

// --- Quick View Logic ---
const showQuickView = (id) => {
    const p = products.find(prod => prod.id == id);
    if (!p) return;

    document.getElementById('qv-image').src = p.image;
    document.getElementById('qv-name').textContent = p.name;
    document.getElementById('qv-category').textContent = p.category;
    document.getElementById('qv-price').textContent = formatPrice(p.price);
    document.getElementById('qv-desc').textContent = p.description || 'Không có mô tả ngắn.';
    document.getElementById('qv-detail-desc').textContent = p.detailDescription || 'Không có thông tin chi tiết cho sản phẩm này.';
    
    const addBtn = document.getElementById('qv-add-btn');
    addBtn.onclick = () => {
        addToCart(p.id);
        hideQuickView();
    };

    document.getElementById('quickview-modal').classList.remove('hidden');
};

const hideQuickView = () => {
    document.getElementById('quickview-modal').classList.add('hidden');
};

// --- Cart Logic ---
const toggleCart = () => {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    const isOpen = sidebar.classList.contains('translate-x-0');
    
    if (isOpen) {
        sidebar.classList.add('translate-x-full');
        sidebar.classList.remove('translate-x-0');
        overlay.classList.add('hidden');
    } else {
        sidebar.classList.remove('translate-x-full');
        sidebar.classList.add('translate-x-0');
        overlay.classList.remove('hidden');
        renderCart();
    }
};

const addToCart = (id) => {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    updateCartCount();
    showToast(`Đã thêm ${product.name} vào giỏ hàng`);
};

const updateCartCount = () => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
};

const renderCart = () => {
    renderMiniCart();
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-ink/20 space-y-4">
                <i class="fa-solid fa-shopping-basket text-6xl"></i>
                <p class="text-[10px] font-bold uppercase tracking-widest">Giỏ hàng trống</p>
            </div>
        `;
        totalEl.textContent = '0₫';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="flex gap-5 group">
            <div class="w-20 h-20 rounded-xl overflow-hidden bg-poke-mist flex-shrink-0">
                <img src="${item.image}" class="w-full h-full object-cover mix-blend-multiply">
            </div>
            <div class="flex-1">
                <div class="flex justify-between">
                    <h4 class="font-bold text-ink text-sm line-clamp-1">${item.name}</h4>
                    <button onclick="removeFromCart(${item.id})" class="text-ink/20 hover:text-red-500 transition-colors">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
                <p class="text-poke-red font-bold text-sm mt-1">${formatPrice(item.price)}</p>
                <div class="flex items-center gap-3 mt-3">
                    <div class="flex items-center bg-poke-mist rounded-lg overflow-hidden">
                        <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})" class="p-1 px-2 hover:bg-black/5 text-ink/50"><i class="fa-solid fa-minus text-[10px]"></i></button>
                        <span class="px-2 text-xs font-bold w-8 text-center text-ink">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})" class="p-1 px-2 hover:bg-black/5 text-ink/50"><i class="fa-solid fa-plus text-[10px]"></i></button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalEl.textContent = formatPrice(total);
};

const renderMiniCart = () => {
    const container = document.getElementById('mini-cart-items');
    const totalEl = document.getElementById('mini-cart-total');
    
    if (!container || !totalEl) return;

    if (cart.length === 0) {
        container.innerHTML = '<p class="text-[10px] text-ink/40 italic">Giỏ hàng trống</p>';
        totalEl.textContent = '0₫';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-lg overflow-hidden bg-poke-mist flex-shrink-0">
                <img src="${item.image}" class="w-full h-full object-cover mix-blend-multiply">
            </div>
            <div class="flex-1 min-w-0">
                <h5 class="text-[10px] font-bold text-ink truncate">${item.name}</h5>
                <p class="text-[8px] text-ink/40 uppercase tracking-widest">${item.quantity} x ${formatPrice(item.price)}</p>
            </div>
            <div class="text-[10px] font-bold text-poke-red">${formatPrice(item.price * item.quantity)}</div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalEl.textContent = formatPrice(total);
};

const updateQuantity = (id, q) => {
    if (q < 1) return removeFromCart(id);
    const item = cart.find(i => i.id === id);
    if (item) item.quantity = q;
    saveCart();
    renderCart();
    updateCartCount();
};

const removeFromCart = (id) => {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
    updateCartCount();
};

// --- Checkout Logic ---
const showCheckoutModal = () => {
    if (cart.length === 0) return showToast('Giỏ hàng của bạn đang trống', 'error');
    toggleCart();
    document.getElementById('checkout-modal').classList.remove('hidden');
    renderCheckoutSummary();
};

const hideCheckoutModal = () => {
    document.getElementById('checkout-modal').classList.add('hidden');
};

const renderCheckoutSummary = () => {
    const container = document.getElementById('checkout-summary');
    container.innerHTML = cart.map(item => `
        <div class="flex justify-between items-center">
            <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0">
                    <img src="${item.image}" class="w-full h-full object-cover mix-blend-multiply">
                </div>
                <div>
                    <div class="text-sm font-bold text-ink line-clamp-1">${item.name}</div>
                    <div class="text-[10px] text-ink/40 uppercase tracking-widest">Số lượng: ${item.quantity}</div>
                </div>
            </div>
            <div class="text-sm font-bold text-poke-red">${formatPrice(item.price * item.quantity)}</div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById('checkout-total').textContent = formatPrice(total);
};

document.getElementById('checkout-form').onsubmit = (e) => {
    e.preventDefault();
    
    // Create order record
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = {
        id: Date.now(),
        items: [...cart],
        total: total,
        date: new Date().toISOString(),
        customer: {
            name: document.getElementById('customer-name').value,
            email: document.getElementById('customer-email').value,
            phone: document.getElementById('customer-phone').value,
            address: document.getElementById('customer-address').value
        }
    };
    
    orders.push(order);
    saveOrders();
    
    // Trigger storage event manually for same-tab notifications
    window.dispatchEvent(new CustomEvent('new-order-placed', { detail: order }));
    
    showToast('Đặt hàng thành công! Chúng tôi sẽ liên hệ sớm nhất.');
    cart = [];
    saveCart();
    updateCartCount();
    hideCheckoutModal();
    e.target.reset();
};

// --- Admin & Auth Logic ---
const showAuthModal = () => {
    document.getElementById('auth-modal').classList.remove('hidden');
    const adminBtn = document.getElementById('admin-btn');
    if (adminBtn) {
        const rect = adminBtn.getBoundingClientRect();
        createFlowerEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
};
const hideAuthModal = () => document.getElementById('auth-modal').classList.add('hidden');

const createFlowerEffect = (x, y) => {
    const container = document.getElementById('effect-container');
    if (!container) return;

    const flowers = ['🌸', '🌺', '🌻', '🌼', '🌷', '🏵️'];
    const count = 15;

    for (let i = 0; i < count; i++) {
        const flower = document.createElement('div');
        flower.className = 'flower-burst';
        flower.innerText = flowers[Math.floor(Math.random() * flowers.length)];
        
        const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5);
        const tx = Math.cos(angle) * 200 * (0.5 + Math.random());
        const ty = Math.sin(angle) * 200 * (0.5 + Math.random());
        
        flower.style.left = `${x}px`;
        flower.style.top = `${y}px`;
        flower.style.setProperty('--tx', `${tx}px`);
        flower.style.setProperty('--ty', `${ty}px`);
        flower.style.fontSize = `${15 + Math.random() * 15}px`;
        flower.style.position = 'fixed';
        flower.style.pointerEvents = 'none';
        
        container.appendChild(flower);
        setTimeout(() => flower.remove(), 2000);
    }
};

document.getElementById('auth-form').onsubmit = (e) => {
    e.preventDefault();
    const u = document.getElementById('auth-username').value;
    const p = document.getElementById('auth-password').value;

    if (u === 'admin' && p === '123456') {
        currentUser = { username: u, role: 'admin' };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateAuthUI();
        hideAuthModal();
        showPage('admin');
        showToast('Chào mừng Admin quay trở lại');
        
        // Flower blooming burst
        const btn = document.getElementById('admin-btn');
        const rect = btn.getBoundingClientRect();
        createFlowerEffect(rect.left + rect.width/2, rect.top + rect.height/2);
    } else {
        showToast('Tài khoản hoặc mật khẩu không đúng', 'error');
    }
};

const handleLogout = () => {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthUI();
    showPage('home');
    showToast('Đã đăng xuất');
};

const updateAuthUI = () => {
    const adminBtn = document.getElementById('admin-btn');
    const userControls = document.getElementById('user-controls');
    if (currentUser) {
        adminBtn.classList.add('hidden');
        userControls.classList.remove('hidden');
    } else {
        adminBtn.classList.remove('hidden');
        userControls.classList.add('hidden');
    }
};

const renderAdminProducts = () => {
    renderStats();
    const container = document.getElementById('admin-product-list');
    container.innerHTML = products.map(p => `
        <tr class="border-b border-black/5 hover:bg-poke-mist/50 transition-colors">
            <td class="px-8 py-5">
                <div class="flex items-center gap-4">
                    <img src="${p.image}" class="w-12 h-12 rounded-lg object-cover">
                    <span class="font-bold text-ink text-sm">${p.name}</span>
                </div>
            </td>
            <td class="px-8 py-5">
                <div class="flex flex-col gap-1">
                    <span class="text-xs text-ink/40 font-bold uppercase tracking-widest">${p.category}</span>
                    <div class="scale-75 origin-left">
                        ${getRarityBadge(p.rarity || 'Bình thường')}
                    </div>
                </div>
            </td>
            <td class="px-8 py-5 font-bold text-poke-red text-sm">${formatPrice(p.price)}</td>
            <td class="px-8 py-5">
                <div class="flex gap-3">
                    <button onclick="editProduct(${p.id})" class="p-2 text-ink/20 hover:text-poke-red transition-colors"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button onclick="deleteProduct(${p.id})" class="p-2 text-ink/20 hover:text-red-500 transition-colors"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
};

// --- Stats Logic ---
const renderStats = () => {
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;

    const revEl = document.getElementById('stat-revenue');
    const ordEl = document.getElementById('stat-orders');
    const prodEl = document.getElementById('stat-products');

    if (revEl) revEl.textContent = formatPrice(totalRevenue);
    if (ordEl) ordEl.textContent = totalOrders;
    if (prodEl) prodEl.textContent = totalProducts;
};

const showOrdersModal = () => {
    document.getElementById('orders-modal').classList.remove('hidden');
    renderOrdersList();
    
    // Blooming effect
    const card = document.querySelector('[onclick="showOrdersModal()"]');
    if (card) {
        const rect = card.getBoundingClientRect();
        createFlowerEffect(rect.left + rect.width/2, rect.top + rect.height/2);
    }
};

const hideOrdersModal = () => {
    document.getElementById('orders-modal').classList.add('hidden');
};

const renderOrdersList = () => {
    const container = document.getElementById('orders-list-container');
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="py-20 text-center text-ink/20">
                <i class="fa-solid fa-receipt text-6xl mb-4"></i>
                <p class="text-[10px] font-bold uppercase tracking-widest">Chưa có đơn hàng nào</p>
            </div>
        `;
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="bg-poke-mist/30 rounded-[32px] p-8 border border-black/5 cursor-pointer hover:bg-poke-mist/50 transition-all group" onclick="toggleOrderDetails(${order.id})">
            <div class="flex flex-wrap justify-between items-center gap-4 mb-0 pb-0 border-b-0 border-black/5" id="order-header-${order.id}">
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Mã đơn hàng</div>
                    <div class="font-bold text-ink">#${order.id}</div>
                </div>
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Khách hàng</div>
                    <div class="font-bold text-ink">${order.customer?.name || 'Vô danh'}</div>
                </div>
                <div class="hidden md:block">
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Địa chỉ</div>
                    <div class="font-bold text-ink line-clamp-1 max-w-[200px]">${order.customer?.address || 'N/A'}</div>
                </div>
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Ngày đặt</div>
                    <div class="font-bold text-ink">${new Date(order.date).toLocaleString('vi-VN')}</div>
                </div>
                <div class="flex items-center gap-8">
                    <div>
                        <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-1">Tổng tiền</div>
                        <div class="font-bold text-poke-red text-lg">${formatPrice(order.total)}</div>
                    </div>
                    <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center text-ink/20 group-hover:text-poke-red transition-all transform group-hover:scale-110" id="order-chevron-${order.id}">
                        <i class="fa-solid fa-chevron-down transition-transform duration-300"></i>
                    </div>
                </div>
            </div>
            
            <div id="order-details-${order.id}" class="hidden mt-8 pt-8 border-t border-black/5 animate__animated animate__fadeIn">
                ${order.customer ? `
                <div class="mb-6 p-4 bg-white/50 rounded-2xl border border-black/5">
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-3 border-b border-black/5 pb-2">Thông tin khách hàng</div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <div class="text-[8px] font-bold uppercase tracking-widest text-ink/30">Người mua</div>
                            <div class="text-xs font-bold text-ink">${order.customer.name}</div>
                        </div>
                        <div>
                            <div class="text-[8px] font-bold uppercase tracking-widest text-ink/30">Số điện thoại</div>
                            <div class="text-xs font-bold text-ink">${order.customer.phone}</div>
                        </div>
                        <div class="md:col-span-2">
                            <div class="text-[8px] font-bold uppercase tracking-widest text-ink/30">Địa chỉ giao hàng</div>
                            <div class="text-xs font-bold text-ink">${order.customer.address}</div>
                        </div>
                    </div>
                </div>
                ` : ''}

                <div class="space-y-4">
                    <div class="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-2">Danh sách sản phẩm</div>
                    ${order.items.map(item => `
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-4">
                                <img src="${item.image}" class="w-10 h-10 rounded-lg object-cover">
                                <div>
                                    <div class="text-xs font-bold text-ink">${item.name}</div>
                                    <div class="text-[10px] text-ink/40 uppercase tracking-widest">${item.quantity} x ${formatPrice(item.price)}</div>
                                </div>
                            </div>
                            <div class="text-xs font-bold text-ink">${formatPrice(item.price * item.quantity)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `).reverse().join('');
};

const toggleOrderDetails = (id) => {
    const details = document.getElementById(`order-details-${id}`);
    const chevron = document.querySelector(`#order-chevron-${id} i`);
    
    if (details.classList.contains('hidden')) {
        details.classList.remove('hidden');
        chevron.classList.add('rotate-180');
    } else {
        details.classList.add('hidden');
        chevron.classList.remove('rotate-180');
    }
};

// --- Product Modal Logic ---
let selectedFileBase64 = null;

const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            selectedFileBase64 = e.target.result;
            const preview = document.getElementById('image-preview');
            preview.querySelector('img').src = selectedFileBase64;
            preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
};

const showProductModal = (id = null) => {
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('product-form');
    const preview = document.getElementById('image-preview');
    
    selectedFileBase64 = null;
    preview.classList.add('hidden');
    preview.querySelector('img').src = '';
    
    if (id) {
        const p = products.find(prod => prod.id == id);
        title.textContent = 'Sửa sản phẩm';
        document.getElementById('edit-id').value = p.id;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-category').value = p.category;
        document.getElementById('p-rarity').value = p.rarity || 'Bình thường';
        document.getElementById('p-image').value = p.image;
        document.getElementById('p-desc').value = p.description;
        document.getElementById('p-detail-desc').value = p.detailDescription || '';
        
        if (p.image && p.image.startsWith('data:')) {
            preview.querySelector('img').src = p.image;
            preview.classList.remove('hidden');
        }
    } else {
        title.textContent = 'Thêm sản phẩm';
        form.reset();
        document.getElementById('edit-id').value = '';
    }
    modal.classList.remove('hidden');
};

const hideProductModal = () => document.getElementById('product-modal').classList.add('hidden');

document.getElementById('product-form').onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const urlImage = document.getElementById('p-image').value;
    
    const data = {
        name: document.getElementById('p-name').value,
        price: parseInt(document.getElementById('p-price').value),
        category: document.getElementById('p-category').value,
        rarity: document.getElementById('p-rarity').value,
        image: selectedFileBase64 || urlImage || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
        description: document.getElementById('p-desc').value,
        detailDescription: document.getElementById('p-detail-desc').value
    };

    if (id) {
        const index = products.findIndex(p => p.id == id);
        if (index !== -1) {
            products[index] = { ...products[index], ...data };
            showToast('Đã cập nhật sản phẩm');
        }
    } else {
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({ id: newId, ...data });
        showToast('Đã thêm sản phẩm mới');
    }

    saveProducts();
    renderAdminProducts();
    renderProducts();
    renderFilters();
    hideProductModal();
};

// --- Delete Logic ---
let productToDelete = null;

const deleteProduct = (id) => {
    productToDelete = id;
    document.getElementById('delete-modal').classList.remove('hidden');
};

const hideDeleteModal = () => {
    document.getElementById('delete-modal').classList.add('hidden');
    productToDelete = null;
};

document.getElementById('confirm-delete-btn').onclick = () => {
    if (productToDelete) {
        products = products.filter(p => p.id != productToDelete);
        saveProducts();
        renderAdminProducts();
        renderProducts();
        renderFilters();
        showToast('Đã xóa sản phẩm');
        hideDeleteModal();
    }
};

const editProduct = (id) => showProductModal(id);

// --- Falling Effects ---
const createPokeEffect = () => {
    const container = document.getElementById('effect-container');
    if (!container) return;

    const effect = document.createElement('div');
    const icons = ['⭐', '✨', '⚡', '🔴', '⚪', '🔵'];
    
    effect.className = 'poke-effect'; // Keep class for CSS animation
    effect.innerText = icons[Math.floor(Math.random() * icons.length)];
    
    const startLeft = Math.random() * 100;
    const size = Math.random() * (20 - 10) + 10;
    const duration = Math.random() * (10 - 4) + 4;
    const delay = Math.random() * 3;
    
    effect.style.left = `${startLeft}%`;
    effect.style.fontSize = `${size}px`;
    effect.style.animationDuration = `${duration}s`;
    effect.style.animationDelay = `${delay}s`;
    effect.style.opacity = Math.random() * 0.6 + 0.4;
    
    container.appendChild(effect);
    
    setTimeout(() => {
        effect.remove();
    }, (duration + delay) * 1000);
};

// Start effects
setInterval(createPokeEffect, 400);

// --- Countdown Timer ---
const startCountdown = () => {
    // Set target date to 7 days from now
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7);
    
    const updateTimer = () => {
        const now = new Date().getTime();
        const distance = targetDate.getTime() - now;
        
        if (distance < 0) {
            clearInterval(timerInterval);
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        const dEl = document.getElementById('timer-days');
        const hEl = document.getElementById('timer-hours');
        const mEl = document.getElementById('timer-minutes');
        const sEl = document.getElementById('timer-seconds');
        
        if (dEl) dEl.innerText = days.toString().padStart(2, '0');
        if (hEl) hEl.innerText = hours.toString().padStart(2, '0');
        if (mEl) mEl.innerText = minutes.toString().padStart(2, '0');
        if (sEl) sEl.innerText = seconds.toString().padStart(2, '0');
    };
    
    const timerInterval = setInterval(updateTimer, 1000);
    updateTimer();
};

// --- Init ---
document.getElementById('product-search').oninput = (e) => {
    searchQuery = e.target.value;
    renderProducts();
};

// --- Real-time Notifications for Admin ---
const setupRealTimeNotifications = () => {
    // Listen for storage events (orders added in other tabs)
    window.addEventListener('storage', (e) => {
        if (e.key === 'orders' && currentUser?.role === 'admin') {
            const newOrders = JSON.parse(e.newValue);
            const oldOrders = JSON.parse(e.oldValue || '[]');
            
            if (newOrders.length > oldOrders.length) {
                const latestOrder = newOrders[newOrders.length - 1];
                showToast(`🔔 CÓ ĐƠN HÀNG MỚI từ ${latestOrder.customer.name}!`, 'success');
                // Refresh local 'orders' variable
                orders = newOrders;
                renderStats();
            }
        }
    });

    // Listen for custom events (orders added in the same tab)
    window.addEventListener('new-order-placed', (e) => {
        if (currentUser?.role === 'admin') {
            const order = e.detail;
            showToast(`🔔 CÓ ĐƠN HÀNG MỚI từ ${order.customer.name}!`, 'success');
            renderStats();
        }
    });
};

updateAuthUI();
updateCartCount();
renderCart();
renderFilters();
renderProducts();
startCountdown();
renderAdminProducts();
setupRealTimeNotifications();
