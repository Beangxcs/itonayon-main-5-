/**
 * Login Page Script
 * Integrates with login_controller.js and register_controller.js for authentication
 */

import loginController from '../controller/login_controller.js';
import registerController from '../controller/register_controller.js';

/**
 * Show toast notification
 * @param {string} type - 'success' or 'error'
 * @param {string} title - Toast title
 * @param {string} message - Toast message
 */
function showToast(type, title, message) {
  const toastContainer = document.getElementById('toastContainer');
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' 
    ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>'
    : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
  
  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <p class="toast-message">${message}</p>
    </div>
    <button class="toast-close">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;
  
  toastContainer.appendChild(toast);
  
  // Close button
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => removeToast(toast));
  
  // Auto remove after 5 seconds
  setTimeout(() => removeToast(toast), 5000);
}

/**
 * Remove toast with animation
 * @param {HTMLElement} toast - Toast element to remove
 */
function removeToast(toast) {
  if (toast && toast.parentElement) {
    toast.classList.add('removing');
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 300);
  }
}

// Export showToast for controllers to use
window.showToast = showToast;

// Get DOM elements
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const tabButtons = document.querySelectorAll(".tab");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

/**
 * Initialize the login page
 */
function initLoginPage() {
  // Check if user is already authenticated
  if (loginController.isAuthenticated()) {
    // Redirect to appropriate page based on user type
    const userType = loginController.getCurrentUserType();
    if (userType) {
      loginController.routeUser(userType);
      return;
    }
  }

  // Initialize remember me functionality
  loginController.initRememberMe();

  // Attach event listeners
  attachEventListeners();
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
  // Handle tab switching
  tabButtons.forEach(tab => {
    tab.addEventListener("click", () => {
      const tabType = tab.dataset.tab;
      switchTab(tabType);
    });
  });

  // Handle login form submission
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      await loginController.handleLoginSubmit(e, loginForm);
    });
  }

  // Handle registration form submission
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      await registerController.handleRegisterSubmit(e, registerForm);
    });
  }

  // Handle enter key on password fields
  const loginPasswordInput = document.getElementById("loginPassword");
  if (loginPasswordInput) {
    loginPasswordInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        loginForm.dispatchEvent(new Event("submit"));
      }
    });
  }

  // Password confirmation validation
  const regConfirm = document.getElementById("regConfirm");
  const regPassword = document.getElementById("regPassword");
  if (regConfirm && regPassword) {
    regConfirm.addEventListener("input", () => {
      if (regConfirm.value && regPassword.value !== regConfirm.value) {
        regConfirm.setCustomValidity("Passwords do not match");
      } else {
        regConfirm.setCustomValidity("");
      }
    });
  }

  // Password visibility toggle
  const toggleButtons = document.querySelectorAll('.toggle-password');
  toggleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.dataset.target;
      const passwordInput = document.getElementById(targetId);
      
      if (passwordInput) {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        button.classList.toggle('visible', !isPassword);
      }
    });
  });

  // Phone number input restriction (numbers only)
  const phoneInput = document.getElementById('regPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      // Allow only numbers, +, -, space, and parentheses
      e.target.value = e.target.value.replace(/[^0-9+\-\s()]/g, '');
    });

    phoneInput.addEventListener('keypress', (e) => {
      // Prevent typing letters
      const char = String.fromCharCode(e.which);
      if (!/[0-9+\-\s()]/.test(char)) {
        e.preventDefault();
      }
    });
  }

  // Modern file upload UI
  const fileInput = document.getElementById('regIdUpload');
  const fileUploadWrapper = document.getElementById('fileUploadWrapper');
  const filePreview = document.getElementById('filePreview');
  const fileName = document.getElementById('fileName');
  const fileSize = document.getElementById('fileSize');
  const removeFileBtn = document.getElementById('removeFile');

  if (fileUploadWrapper && fileInput) {
    // Click to upload
    fileUploadWrapper.addEventListener('click', () => {
      fileInput.click();
    });

    // Drag and drop
    fileUploadWrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileUploadWrapper.style.borderColor = '#0078d7';
      fileUploadWrapper.style.background = '#f0f8ff';
    });

    fileUploadWrapper.addEventListener('dragleave', (e) => {
      e.preventDefault();
      fileUploadWrapper.style.borderColor = '#ccc';
      fileUploadWrapper.style.background = '#fafafa';
    });

    fileUploadWrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      fileUploadWrapper.style.borderColor = '#ccc';
      fileUploadWrapper.style.background = '#fafafa';
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        fileInput.files = files;
        displayFilePreview(files[0]);
      }
    });

    // File selection
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        displayFilePreview(file);
      }
    });

    // Remove file
    if (removeFileBtn) {
      removeFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.value = '';
        fileUploadWrapper.style.display = 'block';
        filePreview.style.display = 'none';
      });
    }
  }

  function displayFilePreview(file) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    fileName.textContent = file.name;
    fileSize.textContent = `${sizeInMB} MB`;
    fileUploadWrapper.style.display = 'none';
    filePreview.style.display = 'flex';
  }
}

/**
 * Switch between login and register tabs
 * @param {string} tabType - Type of tab ('login' or 'register')
 */
function switchTab(tabType) {
  // Update tab buttons
  tabButtons.forEach(tab => {
    if (tab.dataset.tab === tabType) {
      tab.classList.add("active");
      tab.style.borderBottom = "3px solid #007bff";
      tab.style.color = "#007bff";
    } else {
      tab.classList.remove("active");
      tab.style.borderBottom = "3px solid transparent";
      tab.style.color = "#666";
    }
  });

  // Update forms
  if (tabType === "login") {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    formTitle.textContent = "Sign In";
    formSubtitle.textContent = "Enter your credentials to access your account";
  } else if (tabType === "register") {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    formTitle.textContent = "Register";
    formSubtitle.textContent = "Create a new account to get started";
  }

  // Remove any existing messages
  document.querySelectorAll('.error-message, .success-message').forEach(el => el.remove());
}

/**
 * Initialize on DOM ready
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLoginPage);
} else {
  initLoginPage();
}
