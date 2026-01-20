/**
 * Live Search Module
 * Provides real-time search functionality in navbar
 */

class LiveSearch {
  constructor(searchInputSelector, resultsContainerSelector) {
    this.searchInput = document.querySelector(searchInputSelector);
    this.resultsContainer = document.querySelector(resultsContainerSelector);
    this.searchTimeout = null;
    this.init();
  }

  init() {
    if (!this.searchInput || !this.resultsContainer) return;

    // Handle input
    this.searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim();
      
      clearTimeout(this.searchTimeout);
      
      if (query.length < 2) {
        this.resultsContainer.style.display = 'none';
        return;
      }

      // Debounce search
      this.searchTimeout = setTimeout(() => {
        this.performSearch(query);
      }, 300);
    });

    // Hide results when clicking outside
    document.addEventListener('click', (e) => {
      if (!this.resultsContainer || !this.searchInput) return;
      
      const searchContainer = this.searchInput.closest('.collection-search-bar, .header-search');
      const isClickInsideSearch = searchContainer && (searchContainer.contains(e.target) || this.resultsContainer.contains(e.target));
      
      if (!isClickInsideSearch) {
        this.resultsContainer.style.display = 'none';
      }
    });

    // Handle form submission
    const form = this.searchInput.closest('form');
    if (form) {
      form.addEventListener('submit', (e) => {
        const query = this.searchInput.value.trim();
        if (query) {
          // Navigate to search page with query
          window.location.href = `/search?q=${encodeURIComponent(query)}`;
        }
        e.preventDefault();
      });
    }
  }

  async performSearch(query) {
    if (!this.resultsContainer || !this.searchInput) {
      console.warn('LiveSearch: Missing required elements', {
        resultsContainer: !!this.resultsContainer,
        searchInput: !!this.searchInput
      });
      return;
    }

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      console.warn('LiveSearch: Invalid query provided', { query });
      this.resultsContainer.style.display = 'none';
      return;
    }

    // Show loading state
    this.resultsContainer.style.display = 'block';
    this.resultsContainer.innerHTML = `
      <div class="search-result-item" style="text-align: center; color: var(--color-text-light); padding: 1rem;">
        Searching...
      </div>
    `;
    
    try {
      // Use Shopify search suggest endpoint
      // Format: /search/suggest.json?q=QUERY&resources[type]=product&resources[limit]=5
      const searchUrl = `/search/suggest.json?q=${encodeURIComponent(query)}&resources[type]=product&resources[limit]=5`;
      
      const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`Search request failed: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (!data || !data.resources || !data.resources.results) {
        console.warn('LiveSearch: Unexpected API response format', data);
        this.showNoResults(query);
        return;
      }
      
      this.displayResults(data, query);
    } catch (error) {
      console.error('LiveSearch error:', error);
      // Show error state but keep it visible so user knows something happened
      this.resultsContainer.innerHTML = `
        <div class="search-result-item" data-url="/collections/all" style="text-align: center; color: var(--color-text-light); cursor: pointer; padding: 1rem;">
          Search unavailable. Click to view catalog instead.
        </div>
      `;
      this.resultsContainer.style.display = 'block';
      this.attachClickHandlers();
    }
  }
  
  showNoResults(query) {
    if (!this.resultsContainer) return;
    
    this.resultsContainer.innerHTML = `
      <div class="search-result-item" data-url="/collections/all" style="text-align: center; color: var(--color-text-light); cursor: pointer; padding: 1rem;">
        No results found. Click to view catalog
      </div>
    `;
    this.resultsContainer.style.display = 'block';
    this.attachClickHandlers();
  }

  displayResults(data, query) {
    const products = data.resources?.results?.products || [];
    
    // Debug: log first product structure to understand API response format
    if (products.length > 0) {
      console.log('LiveSearch: First product structure:', {
        handle: products[0].handle,
        url: products[0].url,
        urlType: typeof products[0].url,
        title: products[0].title
      });
    }
    
    if (products.length === 0) {
      this.resultsContainer.innerHTML = `
        <div class="search-result-item" data-url="/collections/all" style="text-align: center; color: var(--color-text-light); cursor: pointer;">
          No results found. Click to view catalog
        </div>
      `;
      this.resultsContainer.style.display = 'block';
      this.attachClickHandlers();
      return;
    }

    let html = '';

    products.forEach(product => {
      const image = product.image || product.featured_image || '';
      const title = product.title || '';
      const price = product.price ? (product.price / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : '';
      
      // Construct URL safely - Shopify search suggest API format
      // The API typically returns product.handle or product.url
      // Always use handle as primary source since it's most reliable
      let url = '';
      
      // Primary: Use product.handle (always a string, always available)
      if (product.handle && typeof product.handle === 'string') {
        url = `/products/${product.handle}`;
      }
      // Fallback 1: product.url as string
      else if (product.url) {
        if (typeof product.url === 'string' && product.url.startsWith('/')) {
          url = product.url;
        } else if (typeof product.url === 'string' && !product.url.startsWith('/')) {
          // URL without leading slash
          url = `/products/${product.url}`;
        } else if (typeof product.url === 'object') {
          // If url is an object, try to extract the actual URL
          // Shopify might return { url: "...", type: "..." } structure
          const urlValue = product.url.url || product.url.path || product.url.handle;
          if (urlValue && typeof urlValue === 'string') {
            url = urlValue.startsWith('/') ? urlValue : `/products/${urlValue}`;
          } else {
            // Object has no usable URL property, log it
            console.warn('Product URL is object but no usable property found:', product.url);
          }
        }
      }
      // Fallback 2: construct from title
      else if (product.title) {
        const handle = product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (handle) url = `/products/${handle}`;
      }
      
      // Final validation - ensure we have a valid string URL
      let safeUrl = '';
      try {
        // Force conversion to string and validate
        safeUrl = String(url || '');
        
        // Final checks
        if (!safeUrl || !safeUrl.startsWith('/') || safeUrl.includes('[object') || safeUrl.includes('Object]') || safeUrl === 'undefined' || safeUrl === 'null') {
          console.warn('Invalid product URL detected, using fallback. Product data:', {
            handle: product.handle,
            url: product.url,
            urlType: typeof product.url,
            constructedUrl: url,
            safeUrl: safeUrl
          });
          safeUrl = '/collections/all';
        }
      } catch (e) {
        console.error('Error processing product URL:', e, {
          product: product,
          url: url,
          urlType: typeof url
        });
        safeUrl = '/collections/all';
      }
      
      const safeTitle = String(title || '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      
      html += `
        <div class="search-result-item" data-url="${safeUrl}">
          ${image ? `<img src="${image}" alt="${safeTitle}" loading="lazy">` : '<div style="width: 60px; height: 60px; background: var(--color-background-light); border-radius: var(--border-radius); border: 2px solid var(--color-border); flex-shrink: 0;"></div>'}
          <div class="search-result-item-info">
            <div class="search-result-item-title">${safeTitle}</div>
            ${price ? `<div class="search-result-item-price">${price}</div>` : ''}
          </div>
        </div>
      `;
    });

    // Add "View all results" link - goes to search results page
    const safeQuery = String(query).replace(/"/g, '&quot;');
    const searchUrl = `/search?q=${encodeURIComponent(query)}`;
    html += `
      <div class="search-result-item search-view-all" data-url="${searchUrl}" style="text-align: center; font-weight: 600; color: var(--color-primary); cursor: pointer; border-top: 2px solid var(--color-border); margin-top: 0; padding-top: 1rem; background: rgba(66, 133, 244, 0.05);">
        View all results for "${safeQuery}"
      </div>
    `;

    this.resultsContainer.innerHTML = html;
    
    // Force display and ensure visibility
    this.resultsContainer.style.display = 'block';
    this.resultsContainer.style.visibility = 'visible';
    this.resultsContainer.style.opacity = '1';
    
    // Log to verify display
    console.log('LiveSearch: Displaying results', {
      htmlLength: html.length,
      containerDisplay: window.getComputedStyle(this.resultsContainer).display,
      containerVisibility: window.getComputedStyle(this.resultsContainer).visibility,
      hasContent: this.resultsContainer.innerHTML.length > 0
    });
    
    // Attach click handlers after rendering
    this.attachClickHandlers();
  }

  attachClickHandlers() {
    const items = this.resultsContainer.querySelectorAll('.search-result-item[data-url]');
    items.forEach(item => {
      // Remove any existing listeners to prevent duplicates
      const newItem = item.cloneNode(true);
      item.parentNode.replaceChild(newItem, item);
      
      newItem.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        // Get URL from data attribute (always returns string or null)
        const urlAttr = newItem.getAttribute('data-url');
        
        // Ensure we have a valid string URL
        if (!urlAttr || typeof urlAttr !== 'string' || !urlAttr.startsWith('/') || urlAttr.includes('[object')) {
          console.warn('Invalid URL in search result, preventing navigation:', urlAttr);
          return;
        }
        
        // Validate it's a proper path before navigating
        try {
          const url = String(urlAttr).trim();
          if (url && url.startsWith('/') && !url.includes('[object')) {
            window.location.href = url;
          } else {
            console.warn('URL validation failed:', url);
          }
        } catch (error) {
          console.error('Error navigating to search result:', error, urlAttr);
        }
      });
    });
  }
}

// Initialize live search
if (typeof window !== 'undefined') {
  // Try both DOMContentLoaded and window load to ensure elements are available
  const initSearch = () => {
    // Initialize collection page search (most common)
    const collectionSearch = document.querySelector('#collection-search-input');
    const collectionResults = document.querySelector('#collection-search-results');
    
    console.log('LiveSearch: Checking for elements', {
      input: !!collectionSearch,
      inputId: collectionSearch?.id,
      results: !!collectionResults,
      resultsId: collectionResults?.id
    });
    
    if (collectionSearch && collectionResults) {
      console.log('LiveSearch: Initializing collection search');
      try {
        new LiveSearch('#collection-search-input', '#collection-search-results');
        console.log('LiveSearch: Successfully initialized');
      } catch (error) {
        console.error('LiveSearch: Initialization error', error);
      }
    } else {
      console.warn('LiveSearch: Collection search elements not found', {
        input: !!collectionSearch,
        results: !!collectionResults
      });
    }
    
    // Initialize header search if exists
    const headerSearch = document.querySelector('.search-input:not(#collection-search-input)');
    const headerResults = document.querySelector('#search-results');
    if (headerSearch && headerResults) {
      console.log('LiveSearch: Initializing header search');
      try {
        new LiveSearch('.search-input', '#search-results');
      } catch (error) {
        console.error('LiveSearch: Header search initialization error', error);
      }
    }
  };
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSearch);
  } else {
    // DOM is already loaded
    initSearch();
  }
}
