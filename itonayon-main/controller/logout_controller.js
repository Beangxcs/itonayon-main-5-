/**
 * Logout Controller
 * Handles user logout functionality
 */

import { apiClient } from './api.js';

/**
 * Logout Controller Class
 */
class LogoutController {
  /**
   * Logout the current user
   * Calls the logout API endpoint and clears all authentication data
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      // Get token to check if user is logged in
      const token = apiClient.getAuthToken();
      
      if (token) {
        // Call logout API endpoint
        const response = await apiClient.post('/auth/logout', {}, {
          includeAuth: true // Include JWT token in Authorization header
        });

        console.log('Logout API response:', response);
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with client-side cleanup even if API fails
    } finally {
      // Clear all authentication data from localStorage
      this.clearAuthData();

      // Redirect to login page
      this.redirectToLogin();
    }
  }

  /**
   * Clear all authentication data from localStorage
   */
  clearAuthData() {
    apiClient.removeAuthToken();
    localStorage.removeItem('userData');
    localStorage.removeItem('userType');
    localStorage.removeItem('lastLoginTime');
    // Optionally clear remember me data
    // localStorage.removeItem('rememberMe');
    // localStorage.removeItem('rememberedEmail');
  }

  /**
   * Redirect to login page
   * Automatically detects the correct path based on current location
   */
  redirectToLogin() {
    // Check if we're in a subfolder
    const isInSubfolder = window.location.pathname.includes('/manager/') || 
                          window.location.pathname.includes('/staff/') || 
                          window.location.pathname.includes('/costumer/');
    
    if (isInSubfolder) {
      window.location.href = '../log in/login.html';
    } else {
      window.location.href = 'login.html';
    }
  }

  /**
   * Logout with confirmation dialog
   * @param {string} message - Optional custom confirmation message
   * @returns {Promise<void>}
   */
  async logoutWithConfirmation(message = 'Are you sure you want to logout?') {
    if (confirm(message)) {
      await this.logout();
    }
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user has valid token and user data
   */
  isAuthenticated() {
    const token = apiClient.getAuthToken();
    const userData = localStorage.getItem('userData');
    return !!(token && userData);
  }
}

// Create and export singleton instance
const logoutController = new LogoutController();

export default logoutController;
