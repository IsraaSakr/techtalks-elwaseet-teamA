/**
 * API layer: the ONLY file that talks to the backend.
 *
 * Every function here matches a real Spring Boot endpoint. Pages call these
 * functions and never write URLs themselves.
 *
 * Good to know:
 * - Every function returns the response body directly (no `.data` needed).
 * - Lists marked "Page" come back as { content: [...], totalPages, totalElements, number, size }.
 *   Page numbers start at 0.
 * - On failure, every function throws { status, message, errors }.
 *   `errors` is a list like ["title: size must be between 10 and 100"], or [].
 */
import axios from 'axios';
import { storage } from './utils';

// No default Content-Type on purpose: axios picks JSON for objects and
// multipart/form-data for FormData. Forcing JSON would break photo uploads.
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
    timeout: 15000,
});

// Send the login token with every request
api.interceptors.request.use((config) => {
    const token = storage.get('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (!error.response) {
            return Promise.reject({
                status: 0,
                message: 'Cannot reach the server. Check your connection and try again.',
                errors: [],
            });
        }

        const { status, data } = error.response;
        const message = data?.message;

        // The backend also uses 401 for "this isn't yours" and "wrong password".
        // Only a missing or expired token should log the user out. That response
        // comes from Spring itself, which adds a `path` field that ours don't have.
        const tokenRejected = status === 401 && (!data || data.path);
        if (tokenRejected && storage.get('authToken')) {
            storage.remove('authToken');
            storage.remove('user');
            window.location.href = '/login';
        }

        return Promise.reject({
            status,
            message: message || 'Something went wrong. Please try again.',
            errors: data?.errors || [],
        });
    }
);

/**
 * Builds the form that endpoints with a "data" part + "photos" part expect.
 * The JSON must be a Blob, otherwise Spring rejects it with a 415.
 */
const toMultipart = (data, photos = []) => {
    const form = new FormData();
    form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    photos.forEach((file) => form.append('photos', file));
    return form;
};

const photosOnly = (photos) => {
    const form = new FormData();
    photos.forEach((file) => form.append('photos', file));
    return form;
};

// ---------------------------------------------------------------- Auth
export const authAPI = {
    /** { name, email, password, phone, location, accountType: 'CUSTOMER' | 'HYBRID_PROVIDER' } */
    register: (data) => api.post('/auth/register', data),
    /** { email, code }: code is the 6-digit OTP */
    verifyOTP: (data) => api.post('/auth/verify-otp', data),
    resendOTP: (email) => api.post('/auth/resend-otp', { email }),
    /** { email, password } → { token, user } */
    login: (data) => api.post('/auth/login', data),
    /** { email, password } → { token, user: null } */
    adminLogin: (data) => api.post('/auth/admin/login', data),
    /** Logged-in customer or provider */
    me: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout'),
    /** { currentPassword, newPassword } */
    changePassword: (data) => api.put('/auth/password', data),
};

// ---------------------------------------------------------------- Categories
export const categoriesAPI = {
    /** → { categories: [{ categoryId, categoryName, subcategories }] } */
    getAll: () => api.get('/api/categories'),
};

// ---------------------------------------------------------------- Jobs
export const jobsAPI = {
    /**
     * Page of jobs. Filters, all optional: category (id), location, minBudget,
     * maxBudget, urgency, status, page, size (max 50), sortBy, sortDir
     */
    getAll: (params) => api.get('/api/jobs', { params }),
    /** Page of jobs posted by the logged-in user. { page, size } */
    getMyJobs: (params) => api.get('/api/jobs/my-jobs', { params }),
    getById: (id) => api.get(`/api/jobs/${id}`),
    /**
     * data: { title, description, categoryId, budgetMin, budgetMax, location, urgency }
     * photos: File[] from an <input type="file">
     */
    create: (data, photos) => api.post('/api/jobs', toMultipart(data, photos)),
    /** data: any of { title, description, budgetMin, budgetMax, urgency, location } */
    update: (id, data, photos) => api.put(`/api/jobs/${id}`, toMultipart(data, photos)),
    addPhotos: (id, photos) => api.post(`/api/jobs/${id}/photos`, photosOnly(photos)),
    deletePhoto: (id, photoId) => api.delete(`/api/jobs/${id}/photos/${photoId}`),
    /** Only while the job is OPEN */
    deleteJob: (id) => api.delete(`/api/jobs/${id}`),
};

// ---------------------------------------------------------------- Applications
export const applicationsAPI = {
    /**
     * Providers only.
     * data: { quotedPrice, message, availableDate: 'YYYY-MM-DDTHH:mm' }
     */
    apply: (jobId, data, photos) => api.post(`/api/jobs/${jobId}/apply`, toMultipart(data, photos)),
    /** Array of applications. Job owner only */
    getByJob: (jobId) => api.get(`/api/jobs/${jobId}/applications`),
    /** → { totalApplications, pendingApplications } */
    getCount: (jobId) => api.get(`/api/jobs/${jobId}/applications/count`),
    /** providerId is application.provider.userId. This also creates the escrow transaction */
    accept: (jobId, providerId) => api.post(`/api/jobs/${jobId}/accept/${providerId}`),
    /** Page of the logged-in provider's applications. { status, page, size } */
    getMyApplications: (params) => api.get('/api/applications/my', { params }),
    getById: (id) => api.get(`/api/applications/${id}`),
    cancel: (id) => api.delete(`/api/applications/${id}`),
};

// ---------------------------------------------------------------- Escrow transactions
// COMMITTED → start → IN_PROGRESS → complete → COMPLETED → confirm → CONFIRMED → release → PAID
export const transactionsAPI = {
    /** Page of the logged-in user's transactions. { page, size } */
    getAll: (params) => api.get('/api/transactions/my-history', { params }),
    getById: (id) => api.get(`/api/transactions/${id}`),
    /** The logged-in user's transactions as { jobId: transaction }. Each job has at most one */
    getAllByJob: async () => {
        const page = await transactionsAPI.getAll({ size: 100 });
        return Object.fromEntries(page.content.map((tx) => [tx.jobId, tx]));
    },
    /** Provider */
    start: (id) => api.post(`/api/transactions/${id}/start`),
    /** Provider */
    complete: (id) => api.post(`/api/transactions/${id}/complete`),
    /** Customer: the work is accepted */
    confirm: (id) => api.post(`/api/transactions/${id}/confirm`),
    /** Customer: the provider gets paid. Only works after confirm */
    release: (id) => api.post(`/api/transactions/${id}/release`),
};

// ---------------------------------------------------------------- Reviews
export const reviewsAPI = {
    /** { transactionId, rating: 1-5, comment }. Only once the transaction is CONFIRMED or PAID */
    create: (data) => api.post('/api/reviews', data),
    /** { rating, comment } */
    update: (id, data) => api.put(`/api/reviews/${id}`, data),
    delete: (id) => api.delete(`/api/reviews/${id}`),
    getById: (id) => api.get(`/api/reviews/${id}`),
    /** Page of a provider's public reviews. { page, size, sortBy, direction } */
    getByProvider: (providerId, params) => api.get(`/api/reviews/provider/${providerId}`, { params }),
    getByTransaction: (transactionId) => api.get(`/api/reviews/transaction/${transactionId}`),
    getMine: () => api.get('/api/reviews/my-reviews'),
};

// ---------------------------------------------------------------- Disputes
export const disputesAPI = {
    /**
     * data: { transactionId, reasonCategory, description }
     * reasonCategory: WORK_INCOMPLETE, WORK_POOR_QUALITY, PROVIDER_NO_SHOW, PROVIDER_LATE,
     * CUSTOMER_CHANGED_REQUIREMENTS, PAYMENT_DISPUTE, DAMAGED_PROPERTY, SAFETY_ISSUE, OTHER
     */
    open: ({ transactionId, reasonCategory, description }, evidenceFiles = []) => {
        // This endpoint wants plain form fields, not a JSON "data" part
        const form = new FormData();
        form.append('transactionId', transactionId);
        form.append('reasonCategory', reasonCategory);
        form.append('description', description);
        evidenceFiles.forEach((file) => form.append('evidenceFiles', file));
        return api.post('/api/disputes', form);
    },
    /** Array of disputes opened by the logged-in user */
    getMine: () => api.get('/api/disputes/my-disputes'),
    getById: (id) => api.get(`/api/disputes/${id}`),
    appeal: (id, appealReason) => api.post(`/api/disputes/${id}/appeal`, { appealReason }),
};

// ---------------------------------------------------------------- Providers (public)
export const providersAPI = {
    /** Page of providers. { category (id), location, minRating, verified, page, size } */
    getAll: (params) => api.get('/api/providers', { params }),
    /** Takes the profileId from getAll, NOT the userId */
    getById: (profileId) => api.get(`/api/providers/${profileId}`),
};

// ---------------------------------------------------------------- My account
export const userAPI = {
    /** { name, phone: '+961XXXXXXXX', location } */
    updateProfile: (data) => api.put('/api/users/me', data),
    /** Providers only: my own page, with services and portfolioPhotos */
    getProviderProfile: () => api.get('/api/users/me/profile'),
    /** Providers only: { bio, serviceAreas, availabilityDescription } */
    updateProviderProfile: (data) => api.put('/api/users/me/profile', data),
    /** Providers only: { serviceName, price, description, categoryId } */
    addService: (data) => api.post('/api/users/me/services', data),
    deleteService: (serviceId) => api.delete(`/api/users/me/services/${serviceId}`),
    uploadPortfolio: (photos) => api.post('/api/users/me/portfolio', photosOnly(photos)),
    deletePortfolioPhoto: (photoUrl) => api.delete('/api/users/me/portfolio', { data: { photoUrl } }),
};

// ---------------------------------------------------------------- Admin
export const adminAPI = {
    getStats: () => api.get('/api/admin/stats'),
    /** Page of users. { accountType, isVerified, isBanned, page, size } */
    getUsers: (params) => api.get('/api/admin/users', { params }),
    verifyProvider: (userId) => api.put(`/api/admin/users/${userId}/verify`),
    banUser: (userId, reason) => api.put(`/api/admin/users/${userId}/ban`, { reason }),
    unbanUser: (userId) => api.put(`/api/admin/users/${userId}/unban`),
    /** Page of disputes. { status, page, size } */
    getDisputes: (params) => api.get('/api/admin/disputes', { params }),
    getDisputeById: (id) => api.get(`/api/admin/disputes/${id}`),
    /**
     * { resolution: 'PROVIDER_FULL' | 'CUSTOMER_FULL' | 'SPLIT' | 'FIX_REQUIRED', resolutionNotes,
     *   providerSplitPercentage, customerSplitPercentage }: percentages only for SPLIT
     */
    resolveDispute: (id, data) => api.post(`/api/admin/disputes/${id}/resolve`, data),
};

// ---------------------------------------------------------------- Files
export const filesAPI = {
    /** Downloads a private file, e.g. 'uploads/disputes/x.jpg', as a Blob */
    get: (path) => api.get(`/${path}`, { responseType: 'blob' }),
};

// ---------------------------------------------------------------- Notifications
// TODO: the backend has no notification endpoints yet. These return nothing so
// that pages don't crash. Replace them once a NotificationController exists.
export const notificationsAPI = {
    getAll: async () => ({ notifications: [], unreadCount: 0 }),
    markAsRead: async () => {},
    markAllAsRead: async () => {},
};

export default api;
