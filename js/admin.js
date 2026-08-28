/**
 * Admin Panel & Product Management Module
 */

const Admin = {
  editingProductId: null,

  init() {
    // Check if session is already unlocked in sessionStorage
    if (sessionStorage.getItem('admin_authenticated') === 'true') {
      this.enableAdminMode();
    }
    this.setupAdminEvents();
  },

  setupAdminEvents() {
    // Price / Discount auto calculation
    const priceInput = document.getElementById('prodPrice');
    const oldPriceInput = document.getElementById('prodOriginalPrice');
    const discountInput = document.getElementById('prodDiscount');

    const updateDiscount = () => {
      const p = parseFloat(priceInput.value) || 0;
      const op = parseFloat(oldPriceInput.value) || 0;
      if (op > p && p > 0) {
        discountInput.value = Math.round(((op - p) / op) * 100);
      } else {
        discountInput.value = 0;
      }
    };

    if (priceInput && oldPriceInput) {
      priceInput.addEventListener('input', updateDiscount);
      oldPriceInput.addEventListener('input', updateDiscount);
    }

    // Image URL preview
    const imgInput = document.getElementById('prodImage');
    const previewImg = document.getElementById('previewImg');
    const previewPlaceholder = document.getElementById('previewPlaceholder');

    if (imgInput) {
      imgInput.addEventListener('input', (e) => {
        const url = e.target.value.trim();
        if (url) {
          previewImg.src = url;
          previewImg.style.display = 'block';
          previewPlaceholder.style.display = 'none';
        } else {
          previewImg.style.display = 'none';
          previewPlaceholder.style.display = 'flex';
        }
      });

      previewImg.addEventListener('error', () => {
        previewImg.style.display = 'none';
        previewPlaceholder.style.display = 'flex';
      });
    }

    // Local file upload to Data URL
    const fileInput = document.getElementById('prodImageFile');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            imgInput.value = event.target.result;
            previewImg.src = event.target.result;
            previewImg.style.display = 'block';
            previewPlaceholder.style.display = 'none';
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // Product Form Submit
    const productForm = document.getElementById('productForm');
    if (productForm) {
      productForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveProductFromForm();
      });
    }

    // PIN Form Submit
    const pinForm = document.getElementById('pinForm');
    if (pinForm) {
      pinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.verifyPIN();
      });
    }
  },

  /**
   * Request Admin PIN
   */
  requestAdminAccess() {
    if (sessionStorage.getItem('admin_authenticated') === 'true') {
      this.enableAdminMode();
      showToast('Modo Administrador já está ativo!', 'fa-shield-halved');
      return;
    }
    const pinModal = document.getElementById('pinModal');
    const pinInput = document.getElementById('adminPinInput');
    if (pinModal) {
      pinModal.classList.add('active');
      if (pinInput) {
        pinInput.value = '';
        setTimeout(() => pinInput.focus(), 150);
      }
    }
  },

  verifyPIN() {
    const pinInput = document.getElementById('adminPinInput');
    const correctPin = Storage.getAdminPIN();
    
    if (pinInput.value === correctPin) {
      sessionStorage.setItem('admin_authenticated', 'true');
      this.closeModal('pinModal');
      this.enableAdminMode();
      showToast('Acesso de Administrador liberado!', 'fa-lock-open');
    } else {
      showToast('PIN de segurança incorreto! Tente novamente.', 'fa-triangle-exclamation');
      pinInput.value = '';
      pinInput.focus();
    }
  },

  changePIN() {
    const newPin = prompt('Digite o novo PIN de segurança (somente números):');
    if (newPin && newPin.trim().length >= 4) {
      Storage.setAdminPIN(newPin.trim());
      showToast('PIN de segurança alterado com sucesso!', 'fa-key');
    } else if (newPin !== null) {
      showToast('O PIN precisa ter no mínimo 4 dígitos.', 'fa-circle-exclamation');
    }
  },

  enableAdminMode() {
    document.body.classList.add('admin-mode-active');
    const adminBar = document.getElementById('adminBar');
    if (adminBar) {
      adminBar.style.display = 'flex';
    }
    renderProducts();
  },

  logoutAdmin() {
    sessionStorage.removeItem('admin_authenticated');
    document.body.classList.remove('admin-mode-active');
    const adminBar = document.getElementById('adminBar');
    if (adminBar) {
      adminBar.style.display = 'none';
    }
    renderProducts();
    showToast('Você saiu do modo administrador.', 'fa-right-from-bracket');
  },

  /**
   * Modal management
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  },

  /**
   * Open Modal to Add Product
   */
  openAddProductModal() {
    this.editingProductId = null;
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');
    if (form) form.reset();
    if (title) title.innerHTML = '<i class="fa-solid fa-plus-circle"></i> Adicionar Novo Produto';

    const previewImg = document.getElementById('previewImg');
    const previewPlaceholder = document.getElementById('previewPlaceholder');
    if (previewImg) previewImg.style.display = 'none';
    if (previewPlaceholder) previewPlaceholder.style.display = 'flex';

    this.openModal('productModal');
  },

  /**
   * Open Modal to Edit Product
   */
  openEditProductModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    this.editingProductId = productId;
    const title = document.getElementById('productModalTitle');
    if (title) title.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Editar Produto';

    // Fill form
    document.getElementById('prodTitle').value = product.title || '';
    document.getElementById('prodCategory').value = product.category || 'outros';
    document.getElementById('prodPrice').value = product.price || '';
    document.getElementById('prodOriginalPrice').value = product.originalPrice || '';
    document.getElementById('prodDiscount').value = product.discount || '';
    document.getElementById('prodImage').value = product.image || '';
    document.getElementById('prodAffiliateLink').value = product.affiliateLink || '';
    document.getElementById('prodBadge').value = product.badge || '';
    document.getElementById('prodCoupon').value = product.coupon || '';
    document.getElementById('prodRating').value = product.rating || 5.0;
    document.getElementById('prodSales').value = product.salesCount || 0;
    document.getElementById('prodFreeShipping').checked = !!product.freeShipping;
    document.getElementById('prodDescription').value = product.description || '';

    // Update Image Preview
    const previewImg = document.getElementById('previewImg');
    const previewPlaceholder = document.getElementById('previewPlaceholder');
    if (product.image) {
      previewImg.src = product.image;
      previewImg.style.display = 'block';
      previewPlaceholder.style.display = 'none';
    } else {
      previewImg.style.display = 'none';
      previewPlaceholder.style.display = 'flex';
    }

    this.openModal('productModal');
  },

  /**
   * Save (Create or Update) Product
   */
  saveProductFromForm() {
    const title = document.getElementById('prodTitle').value.trim();
    const category = document.getElementById('prodCategory').value;
    const price = parseFloat(document.getElementById('prodPrice').value);
    const originalPrice = parseFloat(document.getElementById('prodOriginalPrice').value) || null;
    const discount = parseInt(document.getElementById('prodDiscount').value) || null;
    const image = document.getElementById('prodImage').value.trim() || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=60';
    const affiliateLink = document.getElementById('prodAffiliateLink').value.trim() || 'https://shopee.com.br';
    const badge = document.getElementById('prodBadge').value.trim();
    const coupon = document.getElementById('prodCoupon').value.trim();
    const rating = parseFloat(document.getElementById('prodRating').value) || 5.0;
    const salesCount = parseInt(document.getElementById('prodSales').value) || 0;
    const freeShipping = document.getElementById('prodFreeShipping').checked;
    const description = document.getElementById('prodDescription').value.trim();

    if (!title || isNaN(price)) {
      showToast('Por favor, preencha o título e um preço válido.', 'fa-circle-exclamation');
      return;
    }

    if (this.editingProductId) {
      // Update existing
      const index = allProducts.findIndex(p => p.id === this.editingProductId);
      if (index !== -1) {
        allProducts[index] = {
          ...allProducts[index],
          title,
          category,
          price,
          originalPrice,
          discount,
          image,
          affiliateLink,
          badge,
          coupon,
          rating,
          salesCount,
          freeShipping,
          description,
          updatedAt: new Date().toISOString()
        };
        showToast('Produto atualizado com sucesso!', 'fa-check');
      }
    } else {
      // Create new
      const newProduct = {
        id: 'prod-' + Date.now(),
        title,
        category,
        price,
        originalPrice,
        discount,
        image,
        affiliateLink,
        badge,
        coupon,
        rating,
        salesCount,
        freeShipping,
        description,
        createdAt: new Date().toISOString()
      };
      allProducts.unshift(newProduct);
      showToast('Novo produto adicionado à vitrine!', 'fa-circle-check');
    }

    // Save and re-render
    Storage.saveProducts(allProducts);
    this.closeModal('productModal');
    renderProducts();
  },

  /**
   * Delete product
   */
  confirmDeleteProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    if (confirm(`Tem certeza que deseja remover o produto:\n"${product.title}"?`)) {
      allProducts = allProducts.filter(p => p.id !== productId);
      Storage.saveProducts(allProducts);
      renderProducts();
      showToast('Produto removido com sucesso!', 'fa-trash');
    }
  },

  /**
   * Export products.json for GitHub Pages deployment
   */
  exportForGitHub() {
    Storage.exportJSON(allProducts);
    showToast('Arquivo products.json baixado! Substitua-o na pasta data/ do seu projeto.', 'fa-download');
  },

  /**
   * Open Export/Sync instructions modal
   */
  openSyncModal() {
    const previewEl = document.getElementById('jsonCodePreview');
    if (previewEl) {
      previewEl.textContent = JSON.stringify(allProducts, null, 2);
    }
    this.openModal('syncModal');
  },

  copyCurrentJSON() {
    const jsonStr = JSON.stringify(allProducts, null, 2);
    navigator.clipboard.writeText(jsonStr).then(() => {
      showToast('JSON copiado para a área de transferência!', 'fa-copy');
    });
  },

  /**
   * Reset data to default
   */
  async resetData() {
    if (confirm('Atenção: Isso irá restaurar o catálogo para a versão inicial do arquivo data/products.json. Deseja continuar?')) {
      allProducts = await Storage.resetToDefault();
      renderProducts();
      showToast('Catálogo restaurado com sucesso!', 'fa-rotate-left');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Admin.init();
});
