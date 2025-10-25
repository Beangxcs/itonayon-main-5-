/**
 * Authentication Utilities
 * Shared authentication functions for all pages
 * Uses logout_controller for logout functionality
 */

/**
 * Logout the current user
 * Calls the logout API and redirects to login page
 */
async function logout() {
  try {
    // Get token from localStorage
    const token = localStorage.getItem('authToken');
    
    if (token) {
      // Call logout API endpoint
      const response = await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      console.log('Logout response:', data);
    }
  } catch (error) {
    console.error('Logout API error:', error);
    // Continue with client-side cleanup even if API fails
  } finally {
    // Clear all authentication data
    clearAuthData();

    // Redirect to login page
    redirectToLogin();
  }
}

/**
 * Clear all authentication data from localStorage
 */
function clearAuthData() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
  localStorage.removeItem('userType');
  localStorage.removeItem('lastLoginTime');
  // Optionally clear remember me data
  // localStorage.removeItem('rememberMe');
  // localStorage.removeItem('rememberedEmail');
}

/**
 * Redirect to login page based on current location
 */
function redirectToLogin() {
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
 * Check if user is authenticated
 * @returns {boolean} True if user has valid token and user data
 */
function isAuthenticated() {
  const token = localStorage.getItem('authToken');
  const userData = localStorage.getItem('userData');
  return !!(token && userData);
}

/**
 * Get current user data
 * @returns {Object|null} User data or null if not logged in
 */
function getCurrentUser() {
  const userData = localStorage.getItem('userData');
  return userData ? JSON.parse(userData) : null;
}

/**
 * Get current user type
 * @returns {string|null} User type or null if not logged in
 */
function getCurrentUserType() {
  return localStorage.getItem('userType');
}

/**
 * Protect page - redirect to login if not authenticated
 * @param {string} requiredUserType - Optional: specific user type required (admin, staff, rentor)
 */
function protectPage(requiredUserType = null) {
  if (!isAuthenticated()) {
    // Not authenticated, redirect to login
    redirectToLogin();
    return false;
  }

  // Check if specific user type is required
  if (requiredUserType) {
    const currentUserType = getCurrentUserType();
    if (currentUserType !== requiredUserType) {
      alert(`Access denied. ${requiredUserType} privileges required.`);
      logout();
      return false;
    }
  }

  return true;
}

/**
 * Initialize auth UI elements
 * Updates UI to show user info and logout button
 */
function initAuthUI() {
  const user = getCurrentUser();
  if (!user) return;

  // Update user info displays
  const userNameElements = document.querySelectorAll('.user-name, #userName');
  userNameElements.forEach(el => {
    if (el) el.textContent = user.fullName || user.email;
  });

  const userEmailElements = document.querySelectorAll('.user-email, #userEmail');
  userEmailElements.forEach(el => {
    if (el) el.textContent = user.email;
  });

  const userTypeElements = document.querySelectorAll('.user-type, #userType');
  userTypeElements.forEach(el => {
    if (el) el.textContent = user.userType || getCurrentUserType();
  });

  // Attach logout handlers to all logout buttons
  const logoutButtons = document.querySelectorAll('[data-action="logout"], #logoutBtn, .logout-btn');
  logoutButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to logout?')) {
        logout();
      }
    });
  });
}

// Auto-initialize on DOM load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthUI);
} else {
  initAuthUI();
}

// Export functions for ES6 modules (if needed)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    logout,
    isAuthenticated,
    getCurrentUser,
    getCurrentUserType,
    protectPage,
    initAuthUI
  };
}
