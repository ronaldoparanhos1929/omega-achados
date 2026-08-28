/**
 * Storage Manager for Shopee Deals Showcase
 * Handles products retrieval from data/products.json and local overrides via localStorage.
 */

const STORAGE_KEY = 'shopee_deals_products_v1';
const PIN_KEY = 'shopee_deals_admin_pin';
const DEFAULT_PIN = '1234';

const Storage = {
  /**
   * Get all products (checks localStorage first, falls back to fetching data/products.json)
   */
  async getProducts() {
    const localData = localStorage.getItem(STORAGE_KEY);
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Error reading localStorage, fetching default JSON:', e);
      }
    }

    // Fallback: Fetch products.json
    try {
      const response = await fetch('data/products.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      this.saveProducts(data);
      return data;
    } catch (err) {
      console.warn('Could not fetch data/products.json. Using memory fallback.', err);
      return [];
    }
  },

  /**
   * Save products list to localStorage
   */
  saveProducts(products) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
      return true;
    } catch (e) {
      console.error('Error saving to localStorage:', e);
      return false;
    }
  },

  /**
   * Reset to initial products.json
   */
  async resetToDefault() {
    localStorage.removeItem(STORAGE_KEY);
    return await this.getProducts();
  },

  /**
   * Export products as a downloadable JSON file
   */
  exportJSON(products) {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "products.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  /**
   * Admin PIN validation & storage
   */
  getAdminPIN() {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN;
  },

  setAdminPIN(newPin) {
    localStorage.setItem(PIN_KEY, newPin);
  }
};
