/**
 * Login Controller
 * Handles authentication logic and user routing
 */

import { apiClient } from './api.js';
import logoutController from './logout_controller.js';

/**
 * Login Controller Class
 */
class LoginController {
  constructor() {
    this.isLoading = false;
  }

  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Login response
   */
  async login(email, password) {
    try {
      this.isLoading = true;
      
      // Make login request
      const response = await apiClient.post('/auth/login', {
        email: email.trim(),
        password: password,
      });

      // Check if login was successful
      if (response.success) {
        // Store authentication token
        if (response.data.token) {
          apiClient.setAuthToken(response.data.token);
        }

        // Store user data in localStorage
        this.storeUserData(response.data);

        // Route user based on userType
        this.routeUser(response.data.userType);

        return response;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Store user data in localStorage
   * @param {Object} data - User data from login response
   */
  storeUserData(data) {
    // Store user information
    if (data.user) {
      localStorage.setItem('userData', JSON.stringify(data.user));
    }

    // Store user type separately for easy access
    if (data.userType) {
      localStorage.setItem('userType', data.userType);
    }
  }

  /**
   * Route user to appropriate page based on user type
   * @param {string} userType - Type of user (admin, staff, rentor)
   */
  routeUser(userType) {
    const routes = {
      'admin': '../manager/manager.html',
      'staff': '../staff/staff.html',
      'rentor': '../costumer/rentease.html',
    };

    const targetRoute = routes[userType.toLowerCase()];

    if (targetRoute) {
      // Store last login time
      localStorage.setItem('lastLoginTime', new Date().toISOString());
      
      // Redirect to the appropriate page
      window.location.href = targetRoute;
    } else {
      throw new Error(`Unknown user type: ${userType}`);
    }
  }

  /**
   * Logout user
   * Delegates to logout controller
   */
  async logout() {
    await logoutController.logout();
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user is authenticated
   */
  isAuthenticated() {
    return logoutController.isAuthenticated();
  }

  /**
   * Get current user data
   * @returns {Object|null} User data or null if not logged in
   */
  getCurrentUser() {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  }

  /**
   * Get current user type
   * @returns {string|null} User type or null if not logged in
   */
  getCurrentUserType() {
    return localStorage.getItem('userType');
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} True if email is valid
   */
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {Object} Validation result with isValid and message
   */
  validatePassword(password) {
    if (password.length < 6) {
      return {
        isValid: false,
        message: 'Password must be at least 6 characters long',
      };
    }

    return {
      isValid: true,
      message: 'Password is valid',
    };
  }

  /**
   * Handle login form submission
   * @param {Event} event - Form submit event
   * @param {HTMLFormElement} form - Login form element
   */
  async handleLoginSubmit(event, form) {
    event.preventDefault();

    // Get form values
    const email = form.querySelector('#loginEmail').value;
    const password = form.querySelector('#loginPassword').value;
    const rememberMe = form.querySelector('#remember')?.checked || false;

    // Validate inputs
    if (!this.validateEmail(email)) {
      if (window.showToast) {
        window.showToast('error', 'Invalid Email', 'Please enter a valid email address');
      }
      return;
    }

    if (!password) {
      if (window.showToast) {
        window.showToast('error', 'Missing Password', 'Please enter your password');
      }
      return;
    }

    try {
      // Show loading state
      this.showLoading(true);

      // Attempt login
      const response = await this.login(email, password);

      // Store remember me preference
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('rememberedEmail');
      }

      // Show success toast
      if (window.showToast) {
        window.showToast('success', 'Login Successful', response.message || 'Redirecting to your dashboard...');
      }

    } catch (error) {
      // Show error toast
      const errorMessage = error.message || error.data?.message || 'Login failed. Please try again.';
      if (window.showToast) {
        window.showToast('error', 'Login Failed', errorMessage);
      }
    } finally {
      this.showLoading(false);
    }
  }

  /**
   * Show loading state
   * @param {boolean} isLoading - Loading state
   */
  showLoading(isLoading) {
    const submitButton = document.querySelector('#loginForm button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = isLoading;
      submitButton.textContent = isLoading ? 'Signing in...' : 'Sign In';
    }
  }

  /**
   * Remove all messages (kept for compatibility)
   */
  removeMessages() {
    document.querySelectorAll('.error-message, .success-message').forEach(el => el.remove());
  }

  /**
   * Initialize remembered email if exists
   */
  initRememberMe() {
    const rememberMe = localStorage.getItem('rememberMe');
    const rememberedEmail = localStorage.getItem('rememberedEmail');

    if (rememberMe === 'true' && rememberedEmail) {
      const emailInput = document.querySelector('#loginEmail');
      const rememberCheckbox = document.querySelector('#remember');

      if (emailInput) emailInput.value = rememberedEmail;
      if (rememberCheckbox) rememberCheckbox.checked = true;
    }
  }
}

// Create and export singleton instance
const loginController = new LoginController();

export default loginController;
