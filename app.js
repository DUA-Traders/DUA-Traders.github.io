/**
 * DUA Traders — Interactive Storefront, Cart & WhatsApp Order Controller
 * Depends on window.DUA_CATALOG from products-data.js
 */
(function () {
    'use strict';

    const catalog = window.DUA_CATALOG;
    if (!catalog || !Array.isArray(catalog.products)) {
        console.error('[DUA Traders] Catalog data not loaded.');
        return;
    }

    const PRODUCTS = catalog.products;
    const WHATSAPP_NUMBER = catalog.business.whatsappNumber;

    // Storefront State
    const state = {
        cart: [],
        activeCategory: 'All',
        activeBrand: 'All',
        sortBy: 'featured',
        searchQuery: '',
        isCartOpen: false,
        isMobileNavOpen: false,
        activeModalProductId: null,
        modalQuantity: 1,
        detectedLocation: null,
        isFetchingLocation: false
    };

    // Normalize text so minor spelling differences (chili/chilli, jalapeno/jalapeño, plural s) still match
    function normalizeText(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/chilli/g, 'chili')
            .replace(/souce/g, 'sauce')
            .replace(/mayo\b/g, 'mayonnaise')
            .replace(/ketchap/g, 'ketchup')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Initialization
    function init() {
        loadSavedState();
        populateDynamicCounts();
        renderCategoryPills();
        renderSpecialtyChips();
        renderBrandFilter();
        renderProducts();
        updateCartUI();
        bindGlobalEvents();
        initBackgroundMusic();
        fetchCurrentLocation(false);
    }

    function loadSavedState() {
        try {
            const savedCart = localStorage.getItem('dua_traders_cart');
            if (savedCart) {
                const parsed = JSON.parse(savedCart);
                if (Array.isArray(parsed)) {
                    // Reconcile against live catalog so stale items never crash rendering
                    state.cart = parsed
                        .map(function (item) {
                            const match = PRODUCTS.find(function (p) { return p.id === item.id; });
                            if (!match) return null;
                            const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
                            return {
                                id: match.id,
                                name: match.name,
                                displayName: match.displayName,
                                brand: match.brand,
                                image: match.image,
                                packSize: match.packSize,
                                quantity: qty
                            };
                        })
                        .filter(Boolean);
                }
            }

            const savedName = localStorage.getItem('dua_customer_name');
            const savedBusiness = localStorage.getItem('dua_customer_business');
            const savedAddress = localStorage.getItem('dua_customer_address');

            const nameEl = document.getElementById('cart-customer-name');
            const bizEl = document.getElementById('cart-business-name');
            const addrEl = document.getElementById('cart-customer-address');

            if (savedName && nameEl) nameEl.value = savedName;
            if (savedBusiness && bizEl) bizEl.value = savedBusiness;
            if (savedAddress && addrEl) addrEl.value = savedAddress;
        } catch (err) {
            console.warn('[DUA Traders] Unable to restore saved cart:', err);
        }
    }

    function saveCart() {
        try {
            localStorage.setItem('dua_traders_cart', JSON.stringify(state.cart));
        } catch (err) { /* ignore storage quota errors */ }
    }

    // Sync all dynamic counts across hero, search placeholder, empty state, and footer
    function populateDynamicCounts() {
        const total = PRODUCTS.length;
        const brandCount = catalog.getUniqueBrands().length;

        document.querySelectorAll('[data-dynamic-total]').forEach(function (el) {
            el.textContent = total;
        });

        const brandCountEl = document.getElementById('hero-brand-count');
        if (brandCountEl) brandCountEl.textContent = brandCount;

        const mobileSearch = document.getElementById('mobile-search-input');
        if (mobileSearch) {
            mobileSearch.placeholder = 'Search all ' + total + ' wholesale products...';
        }

        const desktopSearch = document.getElementById('desktop-search-input');
        if (desktopSearch) {
            desktopSearch.placeholder = 'Search ' + total + ' products by name, brand, or category...';
        }
    }

    // Render Primary Category Pills dynamically with exact product counts
    function renderCategoryPills() {
        const container = document.getElementById('category-pills');
        if (!container) return;

        container.innerHTML = catalog.primaryCategories.map(function (cat) {
            const count = catalog.getCategoryCount(cat);
            const isActive = state.activeCategory === cat;
            const label = cat === 'All' ? 'All Products' : cat;
            const activeCls = 'bg-[#1C1917] text-white border-[#1C1917] shadow-sm';
            const idleCls = 'bg-white text-[#292524] border-[#E7E2D8] hover:border-[#B91C1C] hover:text-[#B91C1C]';
            const badgeActive = 'bg-white/20 text-white';
            const badgeIdle = 'bg-[#FAF7F2] text-[#57534E]';

            return '<button type="button" onclick="window.DUAApp.filterCategory(\'' + escapeHtml(cat) + '\')" data-cat="' + escapeHtml(cat) + '" ' +
                'class="category-btn whitespace-nowrap px-3.5 py-2 rounded-full border text-xs font-bold transition-all active:scale-95 flex items-center gap-2 ' + (isActive ? activeCls : idleCls) + '">' +
                '<span>' + escapeHtml(label) + '</span>' +
                '<span class="text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ' + (isActive ? badgeActive : badgeIdle) + '">' + count + '</span>' +
                '</button>';
        }).join('');
    }

    // Render Specialty Quick-Filter Chips (Mozzarella, Pizza Cheese, Shredded, Diced, Mushrooms, Jalapenos, etc.)
    function renderSpecialtyChips() {
        const container = document.getElementById('specialty-chips');
        if (!container) return;

        const chips = catalog.specialtyFilters.filter(function (f) {
            return catalog.getCategoryCount(f.key) > 0;
        });

        container.innerHTML = chips.map(function (chip) {
            const count = catalog.getCategoryCount(chip.key);
            const isActive = state.activeCategory === chip.key;
            const activeCls = 'bg-[#B91C1C] text-white border-[#B91C1C]';
            const idleCls = 'bg-[#FAF7F2] text-[#57534E] border-[#E7E2D8] hover:border-[#B91C1C] hover:text-[#B91C1C]';

            return '<button type="button" onclick="window.DUAApp.filterCategory(\'' + escapeHtml(chip.key) + '\')" ' +
                'class="whitespace-nowrap px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all flex items-center gap-1.5 ' + (isActive ? activeCls : idleCls) + '">' +
                '<span>' + escapeHtml(chip.label) + '</span>' +
                '<span class="opacity-75 text-[10px]">(' + count + ')</span>' +
                '</button>';
        }).join('');
    }

    // Populate Brand Filter Dropdown dynamically
    function renderBrandFilter() {
        const select = document.getElementById('brand-filter-select');
        if (!select) return;

        const brands = catalog.getUniqueBrands();
        let optionsHtml = '<option value="All">All Brands (' + PRODUCTS.length + ')</option>';
        brands.forEach(function (brand) {
            const count = PRODUCTS.filter(function (p) { return p.brand === brand; }).length;
            const selected = state.activeBrand === brand ? ' selected' : '';
            optionsHtml += '<option value="' + escapeHtml(brand) + '"' + selected + '>' + escapeHtml(brand) + ' (' + count + ')</option>';
        });
        select.innerHTML = optionsHtml;
    }

    // Filter + Sort pipeline
    function getFilteredProducts() {
        const q = normalizeText(state.searchQuery);
        const queryTokens = q ? q.split(' ').filter(Boolean) : [];

        const filtered = PRODUCTS.filter(function (p) {
            const matchesCat = catalog.matchesCategoryOrTag(p, state.activeCategory);
            const matchesBrand = state.activeBrand === 'All' || p.brand === state.activeBrand;

            if (!matchesCat || !matchesBrand) return false;
            if (queryTokens.length === 0) return true;

            const haystack = normalizeText([
                p.name,
                p.displayName,
                p.brand,
                p.category,
                (p.tags || []).join(' '),
                p.packSize,
                p.description
            ].join(' '));

            return queryTokens.every(function (token) {
                if (haystack.includes(token)) return true;
                // Handle simple trailing 's' singular/plural searches
                if (token.length > 3 && token.endsWith('s')) {
                    return haystack.includes(token.slice(0, -1));
                }
                return false;
            });
        });

        const sorted = filtered.slice();
        if (state.sortBy === 'name-asc') {
            sorted.sort(function (a, b) { return a.displayName.localeCompare(b.displayName); });
        } else if (state.sortBy === 'name-desc') {
            sorted.sort(function (a, b) { return b.displayName.localeCompare(a.displayName); });
        } else if (state.sortBy === 'brand-asc') {
            sorted.sort(function (a, b) {
                const brandCmp = a.brand.localeCompare(b.brand);
                return brandCmp !== 0 ? brandCmp : a.displayName.localeCompare(b.displayName);
            });
        } else if (state.sortBy === 'category') {
            sorted.sort(function (a, b) {
                const catCmp = a.category.localeCompare(b.category);
                return catCmp !== 0 ? catCmp : a.displayName.localeCompare(b.displayName);
            });
        } else {
            sorted.sort(function (a, b) { return a.id - b.id; });
        }

        return sorted;
    }

    // Render Product Grid
    function renderProducts() {
        const grid = document.getElementById('product-grid');
        const emptyMsg = document.getElementById('no-products-msg');
        const titleEl = document.getElementById('active-category-title');
        const countBadge = document.getElementById('catalog-count-badge');
        const activeFilterBar = document.getElementById('active-filters-bar');

        if (!grid) return;

        const filtered = getFilteredProducts();

        if (titleEl) {
            titleEl.textContent = state.activeCategory === 'All' ? 'Complete Wholesale Catalog' : state.activeCategory;
        }
        if (countBadge) {
            countBadge.textContent = filtered.length + ' of ' + PRODUCTS.length + ' Products';
        }

        // Toggle active filter summary strip
        if (activeFilterBar) {
            const hasActiveFilter = state.activeCategory !== 'All' || state.activeBrand !== 'All' || state.searchQuery.trim() !== '';
            if (hasActiveFilter) {
                const parts = [];
                if (state.activeCategory !== 'All') parts.push('Category: ' + state.activeCategory);
                if (state.activeBrand !== 'All') parts.push('Brand: ' + state.activeBrand);
                if (state.searchQuery.trim()) parts.push('Search: "' + state.searchQuery.trim() + '"');
                const summaryEl = document.getElementById('active-filters-summary');
                if (summaryEl) summaryEl.textContent = parts.join(' • ');
                activeFilterBar.classList.remove('hidden');
            } else {
                activeFilterBar.classList.add('hidden');
            }
        }

        if (filtered.length === 0) {
            grid.innerHTML = '';
            if (emptyMsg) emptyMsg.classList.remove('hidden');
            return;
        }

        if (emptyMsg) emptyMsg.classList.add('hidden');

        grid.innerHTML = filtered.map(function (product) {
            const cartItem = state.cart.find(function (item) { return item.id === product.id; });
            const quantity = cartItem ? cartItem.quantity : 0;
            const waText = encodeURIComponent('Hello DUA Traders, I would like wholesale pricing and availability for: ' + product.displayName + ' (' + product.packSize + ').');

            return '<article class="bg-white rounded-2xl border border-[#E7E2D8] shadow-xs hover:shadow-xl hover:border-[#B91C1C]/40 transition-all duration-300 flex flex-col h-full group overflow-hidden relative">' +
                '<div class="relative">' +
                    '<div class="absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1 pointer-events-none">' +
                        '<span class="bg-[#1C1917]/90 text-white font-bold text-[10px] px-2.5 py-1 rounded-md tracking-wide">' +
                            escapeHtml(product.badge) +
                        '</span>' +
                    '</div>' +
                    '<button type="button" onclick="window.DUAApp.openProductModal(' + product.id + ')" aria-label="View details for ' + escapeHtml(product.displayName) + '" ' +
                        'class="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-[#B91C1C] text-[#292524] hover:text-white border border-[#E7E2D8] shadow-sm flex items-center justify-center transition-all">' +
                        '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>' +
                    '</button>' +
                    '<div class="card-img-stage relative aspect-square cursor-pointer overflow-hidden border-b border-[#F3ECE1]" onclick="window.DUAApp.openProductModal(' + product.id + ')">' +
                        '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.displayName + ' — ' + product.brand + ' ' + product.packSize) + '" loading="lazy" ' +
                            'onerror="this.onerror=null; this.src=\'https://placehold.co/600x600/FAF7F2/B91C1C?text=DUA+Traders\';" ' +
                            'class="w-full h-full object-contain p-3 sm:p-5 group-hover:scale-105 transition-transform duration-300">' +
                    '</div>' +
                '</div>' +
                '<div class="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">' +
                    '<div>' +
                        '<div class="flex items-center justify-between gap-2 mb-1.5">' +
                            '<span class="text-[10px] sm:text-[11px] font-extrabold text-[#B91C1C] uppercase tracking-wider truncate">' + escapeHtml(product.brand) + '</span>' +
                            '<span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">In Stock</span>' +
                        '</div>' +
                        '<h3 onclick="window.DUAApp.openProductModal(' + product.id + ')" class="cursor-pointer text-xs sm:text-[15px] font-bold text-[#1C1917] group-hover:text-[#B91C1C] transition-colors leading-snug line-clamp-2 min-h-[2.25rem] sm:min-h-[2.6rem]" title="' + escapeHtml(product.displayName) + '">' +
                            escapeHtml(product.displayName) +
                        '</h3>' +
                        '<p class="text-[11px] text-[#57534E] mt-1 line-clamp-1">' + escapeHtml(product.category) + ' • ' + escapeHtml(product.packSize) + '</p>' +
                        '<p class="text-[11px] sm:text-xs font-bold text-[#1C1917] mt-2 bg-[#FAF7F2] border border-[#E7E2D8] rounded-lg px-2.5 py-1.5">' +
                            escapeHtml(product.priceLabel) +
                        '</p>' +
                    '</div>' +
                    '<div class="mt-3 pt-3 border-t border-[#F3ECE1] flex flex-col gap-2">' +
                        (quantity === 0
                            ? '<button type="button" onclick="window.DUAApp.addToCart(' + product.id + ', 1)" ' +
                                'class="w-full flex items-center justify-center gap-1.5 bg-[#1C1917] hover:bg-[#B91C1C] text-white py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-colors active:scale-95">' +
                                '<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>' +
                                '<span>Add to Cart</span>' +
                              '</button>'
                            : '<div class="flex items-center justify-between bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-1">' +
                                '<button type="button" onclick="window.DUAApp.updateQuantity(' + product.id + ', -1)" aria-label="Decrease quantity" class="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-[#1C1917] font-bold hover:bg-[#F3ECE1] transition-colors">-</button>' +
                                '<span class="text-xs sm:text-sm font-extrabold text-[#991B1B] px-2">' + quantity + ' in cart</span>' +
                                '<button type="button" onclick="window.DUAApp.updateQuantity(' + product.id + ', 1)" aria-label="Increase quantity" class="w-8 h-8 flex items-center justify-center rounded-lg bg-[#B91C1C] text-white font-bold hover:bg-[#991B1B] transition-colors">+</button>' +
                              '</div>'
                        ) +
                        '<div class="flex items-center justify-between gap-2">' +
                            '<button type="button" onclick="window.DUAApp.openProductModal(' + product.id + ')" class="flex-1 py-1.5 px-2 text-[11px] font-bold text-[#57534E] hover:text-[#1C1917] bg-[#FAF7F2] hover:bg-[#F3ECE1] rounded-lg transition-colors text-center">' +
                                'Details' +
                            '</button>' +
                            '<a href="https://wa.me/' + WHATSAPP_NUMBER + '?text=' + waText + '" target="_blank" rel="noopener noreferrer" ' +
                                'class="flex-1 py-1.5 px-2 text-[11px] font-bold text-[#128C7E] hover:text-white bg-emerald-50 hover:bg-[#25D366] border border-emerald-200 rounded-lg transition-colors text-center">' +
                                'WhatsApp' +
                            '</a>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</article>';
        }).join('');
    }

    // Filter / Search / Sort Handlers
    function filterCategory(categoryName, scrollToGrid) {
        state.activeCategory = categoryName || 'All';
        renderCategoryPills();
        renderSpecialtyChips();
        renderProducts();

        if (scrollToGrid) {
            const productsSection = document.getElementById('products');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }

    function filterBrand(brandName) {
        state.activeBrand = brandName || 'All';
        renderProducts();
    }

    function sortProducts(sortValue) {
        state.sortBy = sortValue || 'featured';
        renderProducts();
    }

    function handleSearch(val) {
        state.searchQuery = val || '';

        const dInput = document.getElementById('desktop-search-input');
        const mInput = document.getElementById('mobile-search-input');
        if (dInput && dInput.value !== state.searchQuery) dInput.value = state.searchQuery;
        if (mInput && mInput.value !== state.searchQuery) mInput.value = state.searchQuery;

        const dBtn = document.getElementById('clear-search-btn-desktop');
        const mBtn = document.getElementById('clear-search-btn-mobile');
        const hasText = state.searchQuery.trim().length > 0;
        if (dBtn) dBtn.classList.toggle('hidden', !hasText);
        if (mBtn) mBtn.classList.toggle('hidden', !hasText);

        renderProducts();
    }

    function clearSearch() {
        handleSearch('');
    }

    function resetAllFilters() {
        state.activeCategory = 'All';
        state.activeBrand = 'All';
        state.sortBy = 'featured';
        state.searchQuery = '';

        const dInput = document.getElementById('desktop-search-input');
        const mInput = document.getElementById('mobile-search-input');
        const brandSelect = document.getElementById('brand-filter-select');
        const sortSelect = document.getElementById('sort-select');
        const dBtn = document.getElementById('clear-search-btn-desktop');
        const mBtn = document.getElementById('clear-search-btn-mobile');

        if (dInput) dInput.value = '';
        if (mInput) mInput.value = '';
        if (brandSelect) brandSelect.value = 'All';
        if (sortSelect) sortSelect.value = 'featured';
        if (dBtn) dBtn.classList.add('hidden');
        if (mBtn) mBtn.classList.add('hidden');

        renderCategoryPills();
        renderSpecialtyChips();
        renderProducts();
    }

    // Cart Operations
    function addToCart(productId, qtyToAdd) {
        const amount = Math.max(1, parseInt(qtyToAdd, 10) || 1);
        const prod = PRODUCTS.find(function (p) { return p.id === productId; });
        if (!prod) return;

        const existing = state.cart.find(function (item) { return item.id === productId; });
        if (existing) {
            existing.quantity += amount;
        } else {
            state.cart.push({
                id: prod.id,
                name: prod.name,
                displayName: prod.displayName,
                brand: prod.brand,
                image: prod.image,
                packSize: prod.packSize,
                quantity: amount
            });
        }

        saveCart();
        updateCartUI();
        renderProducts();
        showToast('Added ' + amount + 'x ' + prod.displayName + ' to cart');
    }

    function updateQuantity(productId, delta) {
        const idx = state.cart.findIndex(function (item) { return item.id === productId; });
        if (idx === -1) return;

        state.cart[idx].quantity += delta;
        if (state.cart[idx].quantity <= 0) {
            state.cart.splice(idx, 1);
        }

        saveCart();
        updateCartUI();
        renderProducts();
    }

    function removeItem(productId) {
        state.cart = state.cart.filter(function (item) { return item.id !== productId; });
        saveCart();
        updateCartUI();
        renderProducts();
        showToast('Item removed from cart');
    }

    function clearCart() {
        if (state.cart.length === 0) return;
        if (window.confirm('Clear all items from your wholesale cart?')) {
            state.cart = [];
            saveCart();
            updateCartUI();
            renderProducts();
            showToast('Cart cleared');
        }
    }

    function updateCartUI() {
        const totalPackages = state.cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
        const uniqueItems = state.cart.length;

        const badge = document.getElementById('cart-badge');
        const mobileBadge = document.getElementById('mobile-bottom-badge');
        const totalQtyText = document.getElementById('cart-total-qty');
        const totalSkusText = document.getElementById('cart-total-skus');

        if (badge) {
            badge.textContent = totalPackages;
            if (totalPackages > 0) {
                badge.classList.add('animate-badge-pop');
                setTimeout(function () { badge.classList.remove('animate-badge-pop'); }, 300);
            }
        }
        if (mobileBadge) mobileBadge.textContent = totalPackages;
        if (totalQtyText) {
            totalQtyText.textContent = totalPackages + ' package' + (totalPackages === 1 ? '' : 's');
        }
        if (totalSkusText) {
            totalSkusText.textContent = uniqueItems + ' product' + (uniqueItems === 1 ? '' : 's');
        }

        const emptyMsg = document.getElementById('empty-cart-msg');
        const itemsList = document.getElementById('cart-items-list');
        const checkoutBtn = document.getElementById('whatsapp-checkout-btn');

        if (state.cart.length === 0) {
            if (emptyMsg) emptyMsg.classList.remove('hidden');
            if (itemsList) itemsList.classList.add('hidden');
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        if (emptyMsg) emptyMsg.classList.add('hidden');
        if (itemsList) itemsList.classList.remove('hidden');
        if (checkoutBtn) checkoutBtn.disabled = false;

        if (itemsList) {
            itemsList.innerHTML = state.cart.map(function (item) {
                return '<li class="flex items-center gap-3 bg-white p-3 rounded-2xl border border-[#E7E2D8] shadow-xs">' +
                    '<div class="w-16 h-16 rounded-xl bg-[#FAF7F2] border border-[#E7E2D8] p-1.5 flex-shrink-0 flex items-center justify-center">' +
                        '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.displayName) + '" class="w-full h-full object-contain">' +
                    '</div>' +
                    '<div class="flex-1 min-w-0">' +
                        '<span class="text-[10px] font-bold text-[#B91C1C] uppercase tracking-wider block">' + escapeHtml(item.brand) + '</span>' +
                        '<h4 class="text-xs sm:text-sm font-bold text-[#1C1917] truncate" title="' + escapeHtml(item.displayName) + '">' + escapeHtml(item.displayName) + '</h4>' +
                        '<span class="text-[11px] text-[#57534E] block">' + escapeHtml(item.packSize) + '</span>' +
                        '<div class="flex items-center gap-2 mt-2">' +
                            '<div class="flex items-center bg-[#FAF7F2] border border-[#E7E2D8] rounded-lg p-0.5">' +
                                '<button type="button" onclick="window.DUAApp.updateQuantity(' + item.id + ', -1)" aria-label="Decrease quantity" class="w-6 h-6 flex items-center justify-center rounded bg-white text-[#1C1917] font-bold hover:bg-[#F3ECE1] text-xs">-</button>' +
                                '<span class="w-8 text-center text-xs font-extrabold text-[#1C1917]">' + item.quantity + '</span>' +
                                '<button type="button" onclick="window.DUAApp.updateQuantity(' + item.id + ', 1)" aria-label="Increase quantity" class="w-6 h-6 flex items-center justify-center rounded bg-[#1C1917] text-white font-bold hover:bg-[#B91C1C] text-xs">+</button>' +
                            '</div>' +
                            '<button type="button" onclick="window.DUAApp.removeItem(' + item.id + ')" class="text-[11px] text-[#B91C1C] hover:underline font-semibold ml-auto">Remove</button>' +
                        '</div>' +
                    '</div>' +
                '</li>';
            }).join('');
        }
    }

    // Drawer & Mobile Navigation
    function toggleCart(forceState) {
        state.isCartOpen = typeof forceState === 'boolean' ? forceState : !state.isCartOpen;
        const drawer = document.getElementById('cart-drawer');
        const overlay = document.getElementById('cart-overlay');

        if (!drawer || !overlay) return;

        if (state.isCartOpen) {
            overlay.classList.remove('hidden');
            void overlay.offsetWidth;
            overlay.classList.remove('opacity-0');
            drawer.classList.remove('translate-x-full');
            document.body.classList.add('overflow-hidden');
            fetchCurrentLocation(false);
        } else {
            overlay.classList.add('opacity-0');
            drawer.classList.add('translate-x-full');
            if (!state.activeModalProductId) {
                document.body.classList.remove('overflow-hidden');
            }
            setTimeout(function () {
                if (!state.isCartOpen) overlay.classList.add('hidden');
            }, 300);
        }
    }

    function toggleMobileNav(forceState) {
        state.isMobileNavOpen = typeof forceState === 'boolean' ? forceState : !state.isMobileNavOpen;
        const menu = document.getElementById('mobile-nav-menu');
        const iconOpen = document.getElementById('nav-icon-open');
        const iconClose = document.getElementById('nav-icon-close');

        if (!menu) return;
        menu.classList.toggle('hidden', !state.isMobileNavOpen);
        if (iconOpen) iconOpen.classList.toggle('hidden', state.isMobileNavOpen);
        if (iconClose) iconClose.classList.toggle('hidden', !state.isMobileNavOpen);
    }

    // Customer Validation & GPS
    function validateCartInputs() {
        const nameInput = document.getElementById('cart-customer-name');
        const addressInput = document.getElementById('cart-customer-address');
        const nameError = document.getElementById('cart-name-error');
        const addressError = document.getElementById('cart-address-error');

        const hasName = Boolean(nameInput && nameInput.value.trim().length > 0);
        const hasAddress = Boolean(addressInput && addressInput.value.trim().length > 0);

        if (nameInput && hasName) {
            nameInput.classList.remove('border-red-500', 'bg-red-50/50');
            nameInput.classList.add('border-[#E7E2D8]');
            if (nameError) nameError.classList.add('hidden');
        }
        if (addressInput && hasAddress) {
            addressInput.classList.remove('border-red-500', 'bg-red-50/50');
            addressInput.classList.add('border-[#E7E2D8]');
            if (addressError) addressError.classList.add('hidden');
        }

        return hasName && hasAddress;
    }

    function fetchCurrentLocation(isManual) {
        const locStatus = document.getElementById('cart-location-status');
        const refreshBtn = document.getElementById('refresh-location-btn');

        if (!navigator.geolocation) {
            if (locStatus) {
                locStatus.textContent = 'GPS not supported on this device';
                locStatus.className = 'text-[11px] text-[#57534E] truncate';
            }
            return Promise.resolve(null);
        }

        if (state.isFetchingLocation) return Promise.resolve(state.detectedLocation);
        state.isFetchingLocation = true;

        if (locStatus) {
            locStatus.textContent = 'Locating GPS pin...';
            locStatus.className = 'text-[11px] text-amber-700 truncate font-medium';
        }
        if (refreshBtn) refreshBtn.disabled = true;

        return new Promise(function (resolve) {
            navigator.geolocation.getCurrentPosition(
                function (position) {
                    state.isFetchingLocation = false;
                    if (refreshBtn) refreshBtn.disabled = false;
                    const lat = position.coords.latitude.toFixed(6);
                    const lng = position.coords.longitude.toFixed(6);
                    const mapUrl = 'https://maps.google.com/?q=' + lat + ',' + lng;
                    state.detectedLocation = { lat: lat, lng: lng, mapUrl: mapUrl };

                    if (locStatus) {
                        locStatus.innerHTML = 'GPS Pin Ready (<a href="' + mapUrl + '" target="_blank" rel="noopener noreferrer" class="underline font-bold text-emerald-700">View Map</a>)';
                        locStatus.className = 'text-[11px] text-emerald-700 truncate font-semibold';
                    }
                    if (isManual) showToast('Live GPS coordinates attached to order');
                    resolve(state.detectedLocation);
                },
                function (error) {
                    state.isFetchingLocation = false;
                    if (refreshBtn) refreshBtn.disabled = false;
                    if (locStatus) {
                        locStatus.textContent = error.code === 1
                            ? 'GPS permission denied (optional)'
                            : 'GPS signal unavailable (optional)';
                        locStatus.className = 'text-[11px] text-[#57534E] truncate';
                    }
                    if (isManual) showToast('Could not detect GPS location. Address text is sufficient.', 'error');
                    resolve(null);
                },
                { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
            );
        });
    }

    async function checkoutWhatsApp() {
        if (state.cart.length === 0) return;

        const nameInput = document.getElementById('cart-customer-name');
        const bizInput = document.getElementById('cart-business-name');
        const addressInput = document.getElementById('cart-customer-address');
        const nameError = document.getElementById('cart-name-error');
        const addressError = document.getElementById('cart-address-error');
        const checkoutBtn = document.getElementById('whatsapp-checkout-btn');

        const customerName = nameInput ? nameInput.value.trim() : '';
        const businessName = bizInput ? bizInput.value.trim() : '';
        const customerAddress = addressInput ? addressInput.value.trim() : '';

        let hasError = false;
        if (!customerName) {
            hasError = true;
            if (nameInput) nameInput.classList.add('border-red-500', 'bg-red-50/50');
            if (nameError) nameError.classList.remove('hidden');
        }
        if (!customerAddress) {
            hasError = true;
            if (addressInput) addressInput.classList.add('border-red-500', 'bg-red-50/50');
            if (addressError) addressError.classList.remove('hidden');
        }

        if (hasError) {
            showToast('Please enter your Name and Delivery City / Address', 'error');
            return;
        }

        try {
            localStorage.setItem('dua_customer_name', customerName);
            localStorage.setItem('dua_customer_business', businessName);
            localStorage.setItem('dua_customer_address', customerAddress);
        } catch (e) { /* ignore */ }

        let locationData = state.detectedLocation;
        if (!locationData && navigator.geolocation) {
            const originalHTML = checkoutBtn ? checkoutBtn.innerHTML : '';
            if (checkoutBtn) {
                checkoutBtn.disabled = true;
                checkoutBtn.textContent = 'Preparing WhatsApp Order...';
            }
            locationData = await Promise.race([
                fetchCurrentLocation(false),
                new Promise(function (r) { setTimeout(function () { r(null); }, 2500); })
            ]);
            if (checkoutBtn) {
                checkoutBtn.disabled = false;
                checkoutBtn.innerHTML = originalHTML;
            }
        }

        const totalPackages = state.cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);

        let msg = '*DUA TRADERS — WHOLESALE ORDER INQUIRY*\n';
        msg += '━━━━━━━━━━━━━━━━━━━━━━\n';
        msg += 'Customer Name: ' + customerName + '\n';
        if (businessName) {
            msg += 'Restaurant / Business: ' + businessName + '\n';
        }
        msg += 'Delivery City & Address: ' + customerAddress + '\n';
        if (locationData && locationData.mapUrl) {
            msg += 'Google Maps Pin: ' + locationData.mapUrl + '\n';
        }
        msg += '━━━━━━━━━━━━━━━━━━━━━━\n';
        msg += 'ORDERED ITEMS (' + state.cart.length + ' products, ' + totalPackages + ' packages):\n';

        state.cart.forEach(function (item, idx) {
            msg += (idx + 1) + '. *' + item.displayName + '* (' + item.brand + ')\n';
            msg += '   Pack: ' + item.packSize + ' | Qty: *' + item.quantity + '*\n';
        });

        msg += '━━━━━━━━━━━━━━━━━━━━━━\n';
        msg += 'Please share wholesale pricing, stock availability, and delivery schedule. Thank you!';

        const waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    // Premium Product Detail Modal
    function openProductModal(productId) {
        const product = PRODUCTS.find(function (p) { return p.id === productId; });
        if (!product) return;

        state.activeModalProductId = product.id;
        state.modalQuantity = 1;

        const cartItem = state.cart.find(function (item) { return item.id === product.id; });
        const inCartQty = cartItem ? cartItem.quantity : 0;

        // Find up to 4 related products (same category first, then same brand)
        const related = PRODUCTS.filter(function (p) {
            return p.id !== product.id && (p.category === product.category || p.brand === product.brand);
        }).slice(0, 4);

        const content = document.getElementById('quickview-content');
        const modal = document.getElementById('quickview-modal');
        if (!content || !modal) return;

        content.innerHTML =
            '<div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">' +
                '<div class="md:col-span-5">' +
                    '<div class="card-img-stage rounded-2xl border border-[#E7E2D8] p-5 aspect-square flex items-center justify-center relative">' +
                        '<span class="absolute top-3 left-3 bg-[#1C1917] text-white text-[10px] font-bold px-2.5 py-1 rounded-md">' + escapeHtml(product.badge) + '</span>' +
                        '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.displayName) + '" class="w-full h-full object-contain">' +
                    '</div>' +
                '</div>' +
                '<div class="md:col-span-7 flex flex-col justify-between">' +
                    '<div>' +
                        '<div class="flex flex-wrap items-center gap-2 mb-2">' +
                            '<span class="text-[11px] font-extrabold text-[#B91C1C] uppercase tracking-wider bg-[#FEF2F2] border border-[#FECACA] px-2.5 py-0.5 rounded-full">' + escapeHtml(product.brand) + '</span>' +
                            '<span class="text-[11px] font-semibold text-[#57534E] bg-[#FAF7F2] border border-[#E7E2D8] px-2.5 py-0.5 rounded-full">' + escapeHtml(product.category) + '</span>' +
                            '<span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">' + escapeHtml(product.availability) + '</span>' +
                        '</div>' +
                        '<h2 class="text-xl sm:text-2xl font-extrabold text-[#1C1917] leading-tight mb-2">' + escapeHtml(product.displayName) + '</h2>' +
                        '<div class="inline-block text-sm font-extrabold text-[#B91C1C] bg-[#FAF7F2] border border-[#E7E2D8] px-3 py-1.5 rounded-xl mb-3">' +
                            escapeHtml(product.priceLabel) +
                        '</div>' +
                        '<p class="text-sm text-[#57534E] leading-relaxed mb-4">' + escapeHtml(product.description) + '</p>' +

                        '<div class="bg-[#FAF7F2] rounded-2xl border border-[#E7E2D8] p-3.5 mb-4">' +
                            '<h3 class="text-xs font-extrabold uppercase tracking-wider text-[#1C1917] mb-2.5">Product Specifications</h3>' +
                            '<dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">' +
                                '<div><dt class="text-[#57534E]">Brand</dt><dd class="font-bold text-[#1C1917]">' + escapeHtml(product.brand) + '</dd></div>' +
                                '<div><dt class="text-[#57534E]">Package Size</dt><dd class="font-bold text-[#1C1917]">' + escapeHtml(product.packSize) + '</dd></div>' +
                                '<div class="sm:col-span-2"><dt class="text-[#57534E]">Storage Instructions</dt><dd class="font-bold text-[#1C1917]">' + escapeHtml(product.storage) + '</dd></div>' +
                            '</dl>' +
                        '</div>' +

                        '<ul class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">' +
                            product.features.map(function (f) {
                                return '<li class="text-xs text-[#292524] bg-white border border-[#E7E2D8] rounded-xl px-2.5 py-2 flex items-start gap-1.5">' +
                                    '<span class="text-[#B91C1C] font-bold">✓</span><span>' + escapeHtml(f) + '</span></li>';
                            }).join('') +
                        '</ul>' +
                    '</div>' +

                    '<div class="pt-4 border-t border-[#E7E2D8] space-y-3">' +
                        '<div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">' +
                            '<div class="flex items-center justify-between bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl px-2 py-1.5 sm:w-36">' +
                                '<button type="button" onclick="window.DUAApp.changeModalQty(-1)" aria-label="Decrease quantity" class="w-8 h-8 rounded-lg bg-white border border-[#E7E2D8] font-bold text-[#1C1917] hover:bg-[#F3ECE1]">-</button>' +
                                '<span id="modal-qty-value" class="font-extrabold text-sm text-[#1C1917]">1</span>' +
                                '<button type="button" onclick="window.DUAApp.changeModalQty(1)" aria-label="Increase quantity" class="w-8 h-8 rounded-lg bg-[#1C1917] font-bold text-white hover:bg-[#B91C1C]">+</button>' +
                            '</div>' +
                            '<button type="button" onclick="window.DUAApp.addModalProductToCart()" ' +
                                'class="flex-1 py-3 px-5 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2">' +
                                '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>' +
                                '<span>Add to Cart' + (inCartQty > 0 ? ' (' + inCartQty + ' in cart)' : '') + '</span>' +
                            '</button>' +
                        '</div>' +
                        '<a id="modal-whatsapp-link" href="' + buildSingleProductWhatsAppUrl(product, 1) + '" target="_blank" rel="noopener noreferrer" ' +
                            'class="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2">' +
                            '<span>Order / Inquire via WhatsApp (' + catalog.business.phoneDisplay + ')</span>' +
                        '</a>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            (related.length > 0
                ? '<div class="mt-6 pt-5 border-t border-[#E7E2D8]">' +
                    '<h3 class="text-xs font-extrabold uppercase tracking-wider text-[#57534E] mb-3">Related Wholesale Products</h3>' +
                    '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">' +
                        related.map(function (rel) {
                            return '<button type="button" onclick="window.DUAApp.openProductModal(' + rel.id + ')" ' +
                                'class="text-left bg-[#FAF7F2] hover:bg-white border border-[#E7E2D8] hover:border-[#B91C1C] rounded-xl p-2.5 transition-all group">' +
                                '<div class="aspect-square bg-white rounded-lg p-1.5 mb-2 flex items-center justify-center">' +
                                    '<img src="' + escapeHtml(rel.image) + '" alt="' + escapeHtml(rel.displayName) + '" class="w-full h-full object-contain group-hover:scale-105 transition-transform">' +
                                '</div>' +
                                '<p class="text-[11px] font-bold text-[#1C1917] line-clamp-2 leading-tight">' + escapeHtml(rel.displayName) + '</p>' +
                                '<span class="text-[10px] text-[#57534E] block mt-0.5 truncate">' + escapeHtml(rel.packSize) + '</span>' +
                            '</button>';
                        }).join('') +
                    '</div>' +
                  '</div>'
                : '');

        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
    }

    function buildSingleProductWhatsAppUrl(product, qty) {
        const text = 'Hello DUA Traders, I would like to order / inquire about:\n' +
            'Product: ' + product.displayName + ' (' + product.brand + ')\n' +
            'Package: ' + product.packSize + '\n' +
            'Quantity: ' + qty + '\n' +
            'Please share wholesale pricing and availability.';
        return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    }

    function changeModalQty(delta) {
        state.modalQuantity = Math.max(1, state.modalQuantity + delta);
        const qtyEl = document.getElementById('modal-qty-value');
        if (qtyEl) qtyEl.textContent = state.modalQuantity;

        const product = PRODUCTS.find(function (p) { return p.id === state.activeModalProductId; });
        const waLink = document.getElementById('modal-whatsapp-link');
        if (product && waLink) {
            waLink.href = buildSingleProductWhatsAppUrl(product, state.modalQuantity);
        }
    }

    function addModalProductToCart() {
        if (!state.activeModalProductId) return;
        addToCart(state.activeModalProductId, state.modalQuantity);
        closeProductModal();
    }

    function closeProductModal() {
        state.activeModalProductId = null;
        const modal = document.getElementById('quickview-modal');
        if (modal) modal.classList.add('hidden');
        if (!state.isCartOpen) {
            document.body.classList.remove('overflow-hidden');
        }
    }

    function bindGlobalEvents() {
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                if (state.activeModalProductId) {
                    closeProductModal();
                } else if (state.isCartOpen) {
                    toggleCart(false);
                }
            }
        });

        const modal = document.getElementById('quickview-modal');
        if (modal) {
            modal.addEventListener('click', function (e) {
                if (e.target === modal) {
                    closeProductModal();
                }
            });
        }
    }

    // Background Music Controller (autoplay with graceful browser-policy fallback)
    function updateMusicUI(isPlaying, needsInteraction) {
        const btn = document.getElementById('bg-music-toggle');
        const icon = document.getElementById('bg-music-icon');
        const label = document.getElementById('bg-music-label');
        if (!btn || !icon || !label) return;

        if (isPlaying) {
            icon.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse';
            label.textContent = 'Music On';
            btn.setAttribute('aria-pressed', 'true');
        } else if (needsInteraction) {
            icon.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
            label.textContent = 'Tap for Music';
            btn.setAttribute('aria-pressed', 'false');
        } else {
            icon.className = 'w-2.5 h-2.5 rounded-full bg-stone-400';
            label.textContent = 'Music Off';
            btn.setAttribute('aria-pressed', 'false');
        }
    }

    function initBackgroundMusic() {
        const audio = document.getElementById('bg-music');
        if (!audio) return;

        audio.volume = 0.35;
        audio.loop = true;

        let userPaused = false;
        try {
            userPaused = sessionStorage.getItem('dua_bg_music_paused') === '1';
        } catch (e) { /* ignore */ }

        if (userPaused) {
            updateMusicUI(false, false);
            return;
        }

        function unlockOnFirstInteraction(e) {
            if (e && e.target && e.target.closest && e.target.closest('#bg-music-toggle')) {
                return;
            }
            let manuallyPaused = false;
            try {
                manuallyPaused = sessionStorage.getItem('dua_bg_music_paused') === '1';
            } catch (e) { /* ignore */ }
            if (manuallyPaused || !audio.paused) {
                removeUnlockListeners();
                return;
            }
            const p = audio.play();
            if (p && typeof p.then === 'function') {
                p.then(function () {
                    updateMusicUI(true, false);
                    removeUnlockListeners();
                }).catch(function () {
                    updateMusicUI(false, true);
                });
            }
        }

        function removeUnlockListeners() {
            document.removeEventListener('click', unlockOnFirstInteraction);
            document.removeEventListener('touchstart', unlockOnFirstInteraction);
            document.removeEventListener('pointerdown', unlockOnFirstInteraction);
            document.removeEventListener('keydown', unlockOnFirstInteraction);
        }

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
            playPromise.then(function () {
                updateMusicUI(true, false);
            }).catch(function () {
                updateMusicUI(false, true);
                document.addEventListener('click', unlockOnFirstInteraction, { passive: true });
                document.addEventListener('touchstart', unlockOnFirstInteraction, { passive: true });
                document.addEventListener('pointerdown', unlockOnFirstInteraction, { passive: true });
                document.addEventListener('keydown', unlockOnFirstInteraction, { passive: true });
            });
        } else {
            updateMusicUI(!audio.paused, audio.paused);
        }
    }

    function toggleBackgroundMusic() {
        const audio = document.getElementById('bg-music');
        if (!audio) return;

        if (audio.paused) {
            try { sessionStorage.removeItem('dua_bg_music_paused'); } catch (e) { /* ignore */ }
            const p = audio.play();
            if (p && typeof p.then === 'function') {
                p.then(function () {
                    updateMusicUI(true, false);
                }).catch(function () {
                    updateMusicUI(false, true);
                });
            } else {
                updateMusicUI(true, false);
            }
        } else {
            audio.pause();
            try { sessionStorage.setItem('dua_bg_music_paused', '1'); } catch (e) { /* ignore */ }
            updateMusicUI(false, false);
        }
    }

    // Toast Notifications
    function showToast(msg, type) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const isError = type === 'error';
        const toast = document.createElement('div');
        toast.className = 'bg-[#1C1917] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold border ' +
            (isError ? 'border-red-500' : 'border-stone-700') + ' transition-all duration-200 transform translate-y-2 opacity-0 pointer-events-auto';

        toast.innerHTML =
            '<div class="w-5 h-5 rounded-full ' + (isError ? 'bg-red-600' : 'bg-emerald-600') + ' text-white flex items-center justify-center flex-shrink-0 text-[10px] font-bold">' +
            (isError ? '!' : '✓') +
            '</div>' +
            '<div class="flex-1">' + escapeHtml(msg) + '</div>';

        container.appendChild(toast);

        requestAnimationFrame(function () {
            toast.classList.remove('translate-y-2', 'opacity-0');
        });

        setTimeout(function () {
            toast.classList.add('opacity-0', 'translate-y-2');
            setTimeout(function () { toast.remove(); }, 250);
        }, 2800);
    }

    // Public API for HTML event handlers
    window.DUAApp = {
        filterCategory: filterCategory,
        filterBrand: filterBrand,
        sortProducts: sortProducts,
        handleSearch: handleSearch,
        clearSearch: clearSearch,
        resetAllFilters: resetAllFilters,
        addToCart: addToCart,
        updateQuantity: updateQuantity,
        removeItem: removeItem,
        clearCart: clearCart,
        toggleCart: toggleCart,
        toggleMobileNav: toggleMobileNav,
        validateCartInputs: validateCartInputs,
        fetchCurrentLocation: fetchCurrentLocation,
        checkoutWhatsApp: checkoutWhatsApp,
        openProductModal: openProductModal,
        closeProductModal: closeProductModal,
        changeModalQty: changeModalQty,
        addModalProductToCart: addModalProductToCart,
        toggleBackgroundMusic: toggleBackgroundMusic
    };

    document.addEventListener('DOMContentLoaded', init);
})();
