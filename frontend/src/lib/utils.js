import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
import { VALIDATION, LOCATIONS } from './constants';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Validation Helpers
export const validators = {
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  password: (password) => {
    if (password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
      return { valid: false, message: `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters` };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/\d/.test(password)) {
      return { valid: false, message: 'Password must contain at least one digit' };
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one special character' };
    }
    return { valid: true };
  },

  phone: (phone) => {
    // Lebanese phone format: +9611234567 or similar
    const phoneRegex = /^\+\d{10,15}$/;
    return phoneRegex.test(phone);
  },

  fileSize: (file) => {
    const maxSizeBytes = VALIDATION.MAX_FILE_SIZE_MB * 1024 * 1024;
    return file.size <= maxSizeBytes;
  },

  fileType: (file) => {
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    return VALIDATION.ALLOWED_IMAGE_TYPES.includes(extension);
  },
};

// Date Formatters
// Date Formatters
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) return 'Invalid Date';
    
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Error';
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch (error) {
    return 'Error';
  }
};

export const formatRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(dateString);
};

// Currency Formatter
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

// String Helpers
export const truncate = (str, maxLength) => {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
};

export const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const getInitials = (name) =>
  (name || '?').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

// When a provider can start. Older applications only have the free text
export const formatAvailability = (application) =>
  application.availableDate
    ? `From ${formatDateTime(application.availableDate)}`
    : application.availability || 'Not specified';

// 'MOUNT_LEBANON' -> 'Mount Lebanon'
export const formatLocation = (value) =>
  LOCATIONS.find((l) => l.value === value)?.label || value || 'N/A';

// The backend saves photos as 'uploads/jobs/x.jpg', so add its address in front
export const fileUrl = (path) => {
  if (!path || /^(https?:|blob:|data:)/.test(path)) return path;
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
  return `${base}/${path.replace(/^\//, '')}`;
};

// Turns an API error into one readable message, including the field errors
export const errorText = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.errors?.length ? error.errors.join('. ') : error?.message || fallback;

// Array Helpers
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
};

// Local Storage Helpers
export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      if (!item || item === 'undefined' || item === 'null') return null;
      return JSON.parse(item);
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      localStorage.removeItem(key); // clean up the bad value
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },

  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  },
};

// Debounce Helper
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

