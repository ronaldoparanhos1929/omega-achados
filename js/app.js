/**
 * Main Application Logic for Shopee Showcase
 */

let allProducts = [];
let currentCategory = 'all';
let searchQuery = '';
let currentSort = 'recent';

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  await loadAndRenderProducts();
  setupEventListeners();
  setupScrollTop();
});

/**
 * Load products from Storage and render
 */
async function loadAndRenderProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  // Show skeleton or loading indicator if needed
  allProducts = await Storage.getProducts();
  renderProducts();
  updateCategoryCounts();
}

/**
 * Filter, sort, and render product cards
 */
function renderProducts() {
  const container = document.getElementById('productsGrid');
  const countEl = document.getElementById('productCount');
  if (!container) return;

  // 1. Filter by category
  let filtered = allProducts.filter(item => {
    if (currentCategory === 'all') return true;
    return item.category && item.category.toLowerCase() === currentCategory.toLowerCase();
  });

  // 2. Filter by search query
  if (searchQuery.trim() !== '') {
    const query = searchQuery.toLowerCase().trim();
    filtered = filtered.filter(item => {
      return (
        item.title.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query)) ||
        (item.badge && item.badge.toLowerCase().includes(query))
      );
    });
  }

  // 3. Sort products
  filtered.sort((a, b) => {
    if (currentSort === 'price-asc') {
      return a.price - b.price;
    } else if (currentSort === 'price-desc') {
      return b.price - a.price;
    } else if (currentSort === 'discount') {
      const discountA = a.discount || (a.originalPrice ? Math.round(((a.originalPrice - a.price) / a.originalPrice) * 100) : 0);
      const discountB = b.discount || (b.originalPrice ? Math.round(((b.originalPrice - b.price) / b.originalPrice) * 100) : 0);
      return discountB - discountA;
    } else if (currentSort === 'popular') {
      return (b.salesCount || 0) - (a.salesCount || 0);
    } else {
      // Recent (by creation date or ID)
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
  });

  // Update total count
  if (countEl) {
    countEl.textContent = filtered.length;
  }

  // Render cards
  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <i class="fa-solid fa-bag-shopping"></i>
        </div>
        <h3 class="empty-state-title">Nenhum achadinho encontrado</h3>
        <p class="empty-state-desc">Tente buscar por outro termo ou limpar os filtros de categoria.</p>
        <button class="btn-primary" onclick="resetFilters()">Ver todos os produtos</button>
      </div>
    `;
    return;
  }

  const isAdmin = document.body.classList.contains('admin-mode-active');

  container.innerHTML = filtered.map(product => {
    const discount = product.discount || (product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);
    const formattedPrice = product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const formattedOldPrice = product.originalPrice ? product.originalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : null;

    return `
      <article class="product-card" data-id="${product.id}">
        <!-- Admin Actions (Edit/Delete) -->
        <div class="card-admin-actions admin-only">
          <button class="btn-card-admin btn-card-edit" title="Editar Produto" onclick="Admin.openEditProductModal('${product.id}')">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button class="btn-card-admin btn-card-delete" title="Excluir Produto" onclick="Admin.confirmDeleteProduct('${product.id}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>

        <div class="card-img-wrapper">
          ${discount > 0 ? `<span class="card-discount-tag">-${discount}%</span>` : ''}
          ${product.badge ? `<span class="card-feature-badge"><i class="fa-solid fa-fire"></i> ${escapeHTML(product.badge)}</span>` : ''}
          ${product.freeShipping ? `<span class="card-shipping-tag"><i class="fa-solid fa-truck-fast"></i> Frete Grátis</span>` : ''}
          <img src="${product.image}" alt="${escapeHTML(product.title)}" class="card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=60'">
        </div>

        <div class="card-content">
          <div class="card-category">${escapeHTML(product.category || 'Geral')}</div>
          <h3 class="card-title" title="${escapeHTML(product.title)}">${escapeHTML(product.title)}</h3>
          
          <div class="card-meta">
            ${product.rating ? `
              <span class="card-rating">
                <i class="fa-solid fa-star"></i> ${product.rating.toFixed(1)}
              </span>
            ` : ''}
            ${product.salesCount ? `
              <span class="card-sales">(${product.salesCount > 1000 ? (product.salesCount/1000).toFixed(1) + 'k' : product.salesCount} vendidos)</span>
            ` : ''}
          </div>

          ${product.coupon ? `
            <div class="card-coupon" onclick="copyCoupon('${escapeHTML(product.coupon)}')" title="Clique para copiar o cupom">
              <span>Cupom: <code>${escapeHTML(product.coupon)}</code></span>
              <i class="fa-regular fa-copy"></i>
            </div>
          ` : ''}

          <div class="card-price-box">
            ${formattedOldPrice ? `<span class="card-old-price">R$ ${formattedOldPrice}</span>` : ''}
            <div class="card-current-price">
              <span class="currency">R$</span>
              <span>${formattedPrice}</span>
            </div>
          </div>

          <div class="card-actions">
            <a href="${product.affiliateLink || '#'}" target="_blank" rel="noopener noreferrer" class="btn-buy">
              <i class="fa-solid fa-bag-shopping"></i> Ver na Shopee
            </a>
            <button class="btn-share-item" onclick="shareProduct('${product.id}')" title="Compartilhar produto">
              <i class="fa-solid fa-share-nodes"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * Update active chips and category badge counts
 */
function updateCategoryCounts() {
  const chips = document.querySelectorAll('.category-chip');
  chips.forEach(chip => {
    const cat = chip.getAttribute('data-category');
    chip.classList.toggle('active', cat === currentCategory);
  });
}

/**
 * Event Listeners for Search, Filter, Sort
 */
function setupEventListeners() {
  // Search input with debounce
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');

  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      searchQuery = e.target.value;
      if (searchClear) {
        searchClear.classList.toggle('visible', searchQuery.length > 0);
      }
      debounceTimer = setTimeout(() => {
        renderProducts();
      }, 250);
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchQuery = '';
        searchClear.classList.remove('visible');
        renderProducts();
        searchInput.focus();
      }
    });
  }

  // Category filter chips
  const categoryChips = document.querySelectorAll('.category-chip');
  categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      currentCategory = chip.getAttribute('data-category');
      updateCategoryCounts();
      renderProducts();
    });
  });

  // Sort dropdown
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderProducts();
    });
  }

  // Dark/Light Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
}

/**
 * Reset all active filters
 */
function resetFilters() {
  currentCategory = 'all';
  searchQuery = '';
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  if (searchInput) searchInput.value = '';
  if (searchClear) searchClear.classList.remove('visible');
  updateCategoryCounts();
  renderProducts();
}

/**
 * Theme Support (Dark / Light)
 */
function initTheme() {
  const savedTheme = localStorage.getItem('shopee_deals_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('shopee_deals_theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const icon = document.querySelector('#themeToggle i');
  if (icon) {
    if (theme === 'dark') {
      icon.className = 'fa-solid fa-sun';
    } else {
      icon.className = 'fa-solid fa-moon';
    }
  }
}

/**
 * Toast notifications
 */
function showToast(message, iconClass = 'fa-check') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast-notification';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
  toast.classList.add('active');

  setTimeout(() => {
    toast.classList.remove('active');
  }, 2800);
}

/**
 * Copy coupon code to clipboard
 */
function copyCoupon(code) {
  navigator.clipboard.writeText(code).then(() => {
    showToast(`Cupom <strong>${code}</strong> copiado com sucesso!`, 'fa-ticket');
  }).catch(() => {
    showToast(`Cupom: ${code}`);
  });
}

/**
 * Share Product
 */
function shareProduct(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const shareData = {
    title: product.title,
    text: `Olha esse achadinho na Shopee por apenas R$ ${product.price.toFixed(2)}!`,
    url: product.affiliateLink || window.location.href
  };

  if (navigator.share) {
    navigator.share(shareData).catch(() => {});
  } else {
    navigator.clipboard.writeText(`${shareData.text} 👉 ${shareData.url}`).then(() => {
      showToast('Link do produto copiado para compartilhar!', 'fa-share-nodes');
    });
  }
}

/**
 * Scroll to top button
 */
function setupScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 350) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * HTML Escape Helper
 */
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
