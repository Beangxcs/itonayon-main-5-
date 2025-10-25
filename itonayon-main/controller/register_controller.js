/**
 * Registration Controller
 * Handles user registration logic
 */

import { apiClient } from './api.js';

/**
 * Registration Controller Class
 */
class RegisterController {
  constructor() {
    this.isLoading = false;
  }

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Registration response
   */
  async register(userData) {
    try {
      this.isLoading = true;

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('fullName', userData.fullName);
      formData.append('email', userData.email);
      formData.append('phoneNumber', userData.phoneNumber);
      formData.append('password', userData.password);
      formData.append('userType', userData.userType);
      formData.append('age', userData.age);
      formData.append('address', userData.address);
      
      // Append file if exists
      if (userData.valid_id) {
        formData.append('valid_id', userData.valid_id);
      }

      // Make registration request
      const response = await apiClient.upload('/auth/register', formData);

      // Check if registration was successful
      if (response.success) {
        return response;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Validate registration data
   * @param {Object} data - Registration form data
   * @returns {Object} Validation result
   */
  validateRegistrationData(data) {
    const errors = [];

    // Validate full name
    if (!data.fullName || data.fullName.trim().length < 2) {
      errors.push('Full name must be at least 2 characters long');
    }

    // Validate email
    if (!this.validateEmail(data.email)) {
      errors.push('Please enter a valid email address');
    }

    // Validate phone number
    if (!data.phoneNumber || data.phoneNumber.trim().length < 10) {
      errors.push('Please enter a valid phone number');
    }

    // Validate password
    if (!data.password || data.password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    // Validate password confirmation
    if (data.password !== data.confirmPassword) {
      errors.push('Passwords do not match');
    }

    // User type is always 'rentor' (no validation needed)

    // Validate age
    if (!data.age || data.age < 18) {
      errors.push('You must be at least 18 years old to register');
    }

    // Validate address
    if (!data.address || data.address.trim().length < 5) {
      errors.push('Please enter a valid address');
    }

    // Validate ID upload
    if (!data.valid_id) {
      errors.push('Please upload a valid ID');
    } else {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(data.valid_id.type)) {
        errors.push('Valid ID must be an image (JPG, PNG) or PDF file');
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (data.valid_id.size > maxSize) {
        errors.push('Valid ID file size must be less than 5MB');
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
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
   * Handle registration form submission
   * @param {Event} event - Form submit event
   * @param {HTMLFormElement} form - Registration form element
   */
  async handleRegisterSubmit(event, form) {
    event.preventDefault();

    // Get form values
    const formData = {
      fullName: form.querySelector('#regName').value.trim(),
      email: form.querySelector('#regEmail').value.trim(),
      phoneNumber: form.querySelector('#regPhone').value.trim(),
      password: form.querySelector('#regPassword').value,
      confirmPassword: form.querySelector('#regConfirm').value,
      userType: 'rentor', // Always send as rentor
      age: parseInt(form.querySelector('#regAge').value),
      address: form.querySelector('#regAddress').value.trim(),
      valid_id: form.querySelector('#regIdUpload').files[0]
    };

    // Validate form data
    const validation = this.validateRegistrationData(formData);
    if (!validation.isValid) {
      if (window.showToast) {
        window.showToast('error', 'Validation Error', validation.errors.join('<br>'));
      }
      return;
    }

    try {
      // Show loading state
      this.showLoading(true);

      // Attempt registration
      const response = await this.register(formData);

      // Show success toast
      if (window.showToast) {
        window.showToast('success', 'Registration Successful', response.message || 'Your account has been created successfully!');
      }

      // Clear the entire form including file upload
      this.clearForm(form);

      // Switch to login tab after 2 seconds
      setTimeout(() => {
        this.switchToLoginTab();
      }, 2000);

    } catch (error) {
      // Show error toast
      const errorMessage = error.message || error.data?.message || 'Registration failed. Please try again.';
      if (window.showToast) {
        window.showToast('error', 'Registration Failed', errorMessage);
      }
    } finally {
      this.showLoading(false);
    }
  }

  /**
   * Switch to login tab
   */
  switchToLoginTab() {
    const loginTab = document.querySelector('.tab[data-tab="login"]');
    if (loginTab) {
      loginTab.click();
    }
  }

  /**
   * Clear entire form including file upload preview
   * @param {HTMLFormElement} form - Form to clear
   */
  clearForm(form) {
    // Reset form fields
    form.reset();
    
    // Clear file upload preview
    const fileInput = document.getElementById('regIdUpload');
    const fileUploadWrapper = document.getElementById('fileUploadWrapper');
    const filePreview = document.getElementById('filePreview');
    
    if (fileInput) {
      fileInput.value = '';
    }
    
    if (fileUploadWrapper) {
      fileUploadWrapper.style.display = 'block';
    }
    
    if (filePreview) {
      filePreview.style.display = 'none';
    }
  }

  /**
   * Show loading state
   * @param {boolean} isLoading - Loading state
   */
  showLoading(isLoading) {
    const submitButton = document.querySelector('#registerForm button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = isLoading;
      submitButton.textContent = isLoading ? 'Registering...' : 'Register';
    }
  }

  /**
   * Remove all messages (kept for compatibility)
   */
  removeMessages() {
    document.querySelectorAll('.error-message, .success-message').forEach(el => el.remove());
  }
}

// Create and export singleton instance
const registerController = new RegisterController();

export default registerController;
