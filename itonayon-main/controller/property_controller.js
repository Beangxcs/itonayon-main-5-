/**
 * Property Controller
 * Handles property listing and detail viewing
 */

import { apiClient } from './api.js';

/**
 * Property Controller Class
 */
class PropertyController {
  constructor() {
    this.properties = [];
    this.currentProperty = null;
    this.pagination = null;
  }

  /**
   * Get all properties with optional filters
   * @param {Object} filters - Filter parameters (page, limit, location, etc.)
   * @returns {Promise<Object>} Properties response
   */
  async getProperties(filters = {}) {
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams();
      
      if (filters.page) queryParams.append('page', filters.page);
      if (filters.limit) queryParams.append('limit', filters.limit);
      if (filters.location) queryParams.append('location', filters.location);
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
      if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
      if (filters.rooms) queryParams.append('rooms', filters.rooms);

      const queryString = queryParams.toString();
      const endpoint = queryString ? `/properties?${queryString}` : '/properties';

      const response = await apiClient.get(endpoint);

      if (response.success) {
        this.properties = response.data.properties;
        this.pagination = response.data.pagination;
        return response;
      } else {
        throw new Error(response.message || 'Failed to fetch properties');
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
      throw error;
    }
  }

  /**
   * Get property by ID
   * @param {string} propertyId - Property ID
   * @returns {Promise<Object>} Property detail response
   */
  async getPropertyById(propertyId) {
    try {
      const response = await apiClient.get(`/properties/${propertyId}`);

      if (response.success) {
        this.currentProperty = response.data.property;
        return response;
      } else {
        throw new Error(response.message || 'Failed to fetch property details');
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      throw error;
    }
  }

  /**
   * Render properties to the page
   * @param {string} containerId - Container element ID
   * @param {Array} properties - Array of properties (optional, uses cached if not provided)
   */
  renderProperties(containerId, properties = null) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const propertiesToRender = properties || this.properties;

    if (!propertiesToRender || propertiesToRender.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #666;">No properties available at the moment.</p>';
      return;
    }

    container.innerHTML = propertiesToRender.map(property => this.createPropertyCard(property)).join('');

    // Add click event listeners to view details
    container.querySelectorAll('.property-card').forEach(card => {
      card.addEventListener('click', () => {
        const propertyId = card.dataset.propertyId;
        this.viewPropertyDetail(propertyId);
      });
    });
  }

  /**
   * Create property card HTML
   * @param {Object} property - Property object
   * @returns {string} HTML string
   */
  createPropertyCard(property) {
    const imageUrl = property.pictures && property.pictures.length > 0
      ? `http://localhost:5000/${property.pictures[0]}`
      : 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=500&q=80';

    const location = `${property.location.barangay}, ${property.location.city}`;
    const price = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(property.price);

    return `
      <div class="property-card" data-property-id="${property._id}" style="cursor: pointer;">
        <img src="${imageUrl}" alt="${property.item_name}" onerror="this.src='https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=500&q=80'">
        <div class="card-content">
          <h3>${property.item_name}</h3>
          <p class="location">${location}</p>
          <p class="description">${property.description || ''}</p>
          <div class="card-details">
            <span>🛏️ ${property.bed} Bed${property.bed > 1 ? 's' : ''}</span>
            <span>🚿 ${property.bathroom} Bath</span>
            <span>🚪 ${property.rooms} Room${property.rooms > 1 ? 's' : ''}</span>
          </div>
          <p class="price">${price}/month</p>
          <button class="card-btn" onclick="window.propertyController.viewPropertyDetail('${property._id}'); event.stopPropagation();">View Details</button>
        </div>
      </div>
    `;
  }

  /**
   * View property detail in modal
   * @param {string} propertyId - Property ID
   */
  async viewPropertyDetail(propertyId) {
    try {
      // Show loading
      this.showPropertyModal(this.createLoadingModal());

      // Fetch property details
      await this.getPropertyById(propertyId);

      // Display property details
      this.showPropertyModal(this.createPropertyDetailModal(this.currentProperty));
    } catch (error) {
      if (window.showToast) {
        window.showToast('error', 'Error', 'Failed to load property details');
      }
      this.closePropertyModal();
    }
  }

  /**
   * Create property detail modal HTML
   * @param {Object} property - Property object
   * @returns {string} HTML string
   */
  createPropertyDetailModal(property) {
    const price = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(property.price);
    const location = `${property.location.barangay}, ${property.location.city}, ${property.location.province}`;
    const uploadedDate = new Date(property.uploadedAt).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    // Image gallery
    const images = property.pictures && property.pictures.length > 0
      ? property.pictures
      : ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'];

    return `
      <div class="property-detail-content">
        <button class="modal-close" onclick="propertyController.closePropertyModal()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div class="property-gallery">
          <div class="main-image">
            <img id="mainPropertyImage" src="http://localhost:5000/${images[0]}" alt="${property.item_name}" onerror="this.src='https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'">
          </div>
          ${images.length > 1 ? `
            <div class="thumbnail-gallery">
              ${images.map((img, index) => `
                <img class="thumbnail ${index === 0 ? 'active' : ''}" 
                     src="http://localhost:5000/${img}" 
                     alt="View ${index + 1}"
                     onclick="propertyController.changeMainImage('http://localhost:5000/${img}', this)"
                     onerror="this.src='https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=200&q=80'">
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="property-info">
          <div class="property-header">
            <div>
              <span class="category-badge">${property.category}</span>
              <h2>${property.item_name}</h2>
              <p class="location-detail">📍 ${location}</p>
            </div>
            <div class="price-tag">${price}<span>/month</span></div>
          </div>

          <div class="property-features">
            <div class="feature-item">
              <span class="feature-icon">🛏️</span>
              <div>
                <strong>${property.bed}</strong>
                <span>Bedroom${property.bed > 1 ? 's' : ''}</span>
              </div>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🚿</span>
              <div>
                <strong>${property.bathroom}</strong>
                <span>Bathroom${property.bathroom > 1 ? 's' : ''}</span>
              </div>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🚪</span>
              <div>
                <strong>${property.rooms}</strong>
                <span>Room${property.rooms > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          <div class="property-description">
            <h3>Description</h3>
            <p>${property.description}</p>
          </div>

          <div class="property-owner">
            <h3>Listed By</h3>
            <div class="owner-info">
              <div class="owner-avatar">${property.uploadedBy.fullName.charAt(0).toUpperCase()}</div>
              <div>
                <strong>${property.uploadedBy.fullName}</strong>
                <p>${property.uploadedBy.email}</p>
                <p class="upload-date">Listed on ${uploadedDate}</p>
              </div>
            </div>
          </div>

          <div class="property-actions">
            <button class="btn-primary" onclick="propertyController.bookProperty('${property._id}')">Book Now</button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Create loading modal HTML
   * @returns {string} HTML string
   */
  createLoadingModal() {
    return `
      <div style="text-align: center; padding: 60px 20px;">
        <div class="spinner"></div>
        <p style="margin-top: 20px; color: #666;">Loading property details...</p>
      </div>
    `;
  }

  /**
   * Show property modal
   * @param {string} content - Modal content HTML
   */
  showPropertyModal(content) {
    let modal = document.getElementById('propertyModal');
    
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'propertyModal';
      modal.className = 'property-modal';
      document.body.appendChild(modal);
    }

    modal.innerHTML = content;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closePropertyModal();
      }
    });
  }

  /**
   * Close property modal
   */
  closePropertyModal() {
    const modal = document.getElementById('propertyModal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }
  }

  /**
   * Change main image in gallery
   * @param {string} imageUrl - Image URL
   * @param {HTMLElement} thumbnail - Thumbnail element
   */
  changeMainImage(imageUrl, thumbnail) {
    const mainImage = document.getElementById('mainPropertyImage');
    if (mainImage) {
      mainImage.src = imageUrl;
    }

    // Update active thumbnail
    document.querySelectorAll('.thumbnail').forEach(thumb => thumb.classList.remove('active'));
    if (thumbnail) {
      thumbnail.classList.add('active');
    }
  }

  /**
   * Book property
   * @param {string} propertyId - Property ID
   */
  bookProperty(propertyId) {
    // Get the property details
    const property = this.currentProperty || this.properties.find(p => p._id === propertyId);
    
    if (!property) {
      if (window.showToast) {
        window.showToast('error', 'Error', 'Property not found');
      }
      return;
    }

    // Show booking modal
    this.showBookingModal(property);
  }

  /**
   * Show booking modal with date selection
   * @param {Object} property - Property object
   */
  showBookingModal(property) {
    const price = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(property.price);
    
    // Calculate tomorrow's date for min check-in
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];

    const content = `
      <div class="booking-modal-content">
        <button class="modal-close" onclick="propertyController.closeBookingModal()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <h2>Book Property</h2>
        <div class="booking-property-info">
          <h3>${property.item_name}</h3>
          <p>${property.location.barangay}, ${property.location.city}</p>
          <p class="booking-price">${price} per night</p>
        </div>

        <form id="bookingForm" class="booking-form">
          <div class="form-group">
            <label for="checkInDate">Check-in Date</label>
            <input type="date" id="checkInDate" name="checkInDate" min="${minDate}" required>
          </div>

          <div class="form-group">
            <label for="checkOutDate">Check-out Date</label>
            <input type="date" id="checkOutDate" name="checkOutDate" min="${minDate}" required>
          </div>

          <div class="booking-summary" id="bookingSummary" style="display: none;">
            <div class="summary-row">
              <span>Number of Nights:</span>
              <strong id="nightsCount">0</strong>
            </div>
            <div class="summary-row">
              <span>Price per Night:</span>
              <strong>${price}</strong>
            </div>
            <div class="summary-row">
              <span>Deduction:</span>
              <strong id="deductionAmount">₱0</strong>
            </div>
            <div class="summary-row total">
              <span>Total Amount:</span>
              <strong id="totalAmount">₱0</strong>
            </div>
          </div>

          <div class="booking-actions">
            <button type="button" class="btn-secondary" onclick="propertyController.closeBookingModal()">Cancel</button>
            <button type="submit" class="btn-primary" id="confirmBookingBtn">Confirm Booking</button>
          </div>
        </form>
      </div>
    `;

    let modal = document.getElementById('bookingModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'bookingModal';
      modal.className = 'property-modal';
      document.body.appendChild(modal);
    }

    modal.innerHTML = content;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeBookingModal();
      }
    });

    // Setup form handlers
    this.setupBookingFormHandlers(property);
  }

  /**
   * Setup booking form event handlers
   * @param {Object} property - Property object
   */
  setupBookingFormHandlers(property) {
    const form = document.getElementById('bookingForm');
    const checkInInput = document.getElementById('checkInDate');
    const checkOutInput = document.getElementById('checkOutDate');
    const summary = document.getElementById('bookingSummary');
    const nightsCount = document.getElementById('nightsCount');
    const deductionAmount = document.getElementById('deductionAmount');
    const totalAmount = document.getElementById('totalAmount');

    // Calculate nights and total when dates change
    const calculateBooking = () => {
      const checkIn = checkInInput.value;
      const checkOut = checkOutInput.value;

      if (checkIn && checkOut) {
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

        if (nights > 0) {
          const deduction = 0; // Can add discount logic here
          const total = (property.price * nights) - deduction;

          nightsCount.textContent = nights;
          deductionAmount.textContent = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(deduction);
          totalAmount.textContent = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(total);
          summary.style.display = 'block';

          return { nights, deduction, total };
        } else {
          summary.style.display = 'none';
          if (window.showToast) {
            window.showToast('error', 'Invalid Dates', 'Check-out date must be after check-in date');
          }
        }
      }
      return null;
    };

    // Update check-out min date when check-in changes
    checkInInput.addEventListener('change', () => {
      const checkInDate = new Date(checkInInput.value);
      checkInDate.setDate(checkInDate.getDate() + 1);
      checkOutInput.min = checkInDate.toISOString().split('T')[0];
      calculateBooking();
    });

    checkOutInput.addEventListener('change', calculateBooking);

    // Handle form submission
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const bookingDetails = calculateBooking();
      if (!bookingDetails) return;

      const checkIn = checkInInput.value;
      const checkOut = checkOutInput.value;

      await this.submitBooking({
        property_id: property._id,
        check_in: checkIn,
        check_out: checkOut,
        nights: bookingDetails.nights,
        amount: bookingDetails.total,
        deduction: bookingDetails.deduction
      });
    });
  }

  /**
   * Submit booking to API
   * @param {Object} bookingData - Booking data
   */
  async submitBooking(bookingData) {
    try {
      const confirmBtn = document.getElementById('confirmBookingBtn');
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Processing...';
      }

      const response = await apiClient.post('/bookings', bookingData, { includeAuth: true });

      if (response.success) {
        if (window.showToast) {
          window.showToast('success', 'Booking Successful', response.message || 'Your booking has been confirmed!');
        }
        this.closeBookingModal();
        
        // Optionally redirect to bookings page after a delay
        setTimeout(() => {
          window.location.href = 'mybookings.html';
        }, 2000);
      } else {
        throw new Error(response.message || 'Booking failed');
      }
    } catch (error) {
      console.error('Booking error:', error);
      if (window.showToast) {
        const errorMessage = error.message || error.data?.message || 'Failed to create booking. Please try again.';
        window.showToast('error', 'Booking Failed', errorMessage);
      }

      const confirmBtn = document.getElementById('confirmBookingBtn');
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Booking';
      }
    }
  }

  /**
   * Close booking modal
   */
  closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }
  }
}

// Create and export singleton instance
const propertyController = new PropertyController();

// Make it globally available for onclick handlers
window.propertyController = propertyController;

export default propertyController;
