export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  timeoutMs: 15000,
  endpoints: {
    auth: {
      login: '/auth/login',
      refresh: '/auth/refresh',
      me: '/auth/me',
    },
    assets: {
      base: '/assets',
      byId: (id: string) => `/assets/${id}`,
      history: (id: string) => `/assets/${id}/history`,
    },
    employees: {
      base: '/employees',
      byId: (id: string) => `/employees/${id}`,
    },
    categories: {
      base: '/categories',
      byId: (id: string) => `/categories/${id}`,
    },
    assignments: {
      base: '/assignments',
      byId: (id: string) => `/assignments/${id}`,
    },
    returns: {
      base: '/returns',
    },
    dashboard: {
      summary: '/dashboard/summary',
    },
    users: {
      base: '/users',
      byId: (id: string) => `/users/${id}`,
    },
    roles: {
      base: '/roles',
      byId: (id: string) => `/roles/${id}`,
    },
    assetRequests: {
      base: '/asset-requests',
      myRequests: '/asset-requests/my-requests',
      resolve: (id: string) => `/asset-requests/${id}/resolve`,
    },
    health: {
      base: '/health',
    },
  },
};
