// All 49 routes in one place. Both developers use this file.
export const endpoints = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    me: '/auth/me',
    changePassword: '/auth/change-password',
  },
  users: {
    profile: '/users/profile',
    avatar: '/users/avatar',
  },
  specializations: {
    list: '/specializations',
    byId: (id) => `/specializations/${id}`,
  },
  doctors: {
    list: '/doctors',
    byId: (id) => `/doctors/${id}`,
    profile: '/doctors/profile',
    license: '/doctors/license',
    slots: (id, date) => `/doctors/${id}/slots?date=${date}`,
    reviews: (id) => `/doctors/${id}/reviews`,
  },
  availability: {
    my: '/availability/my',
    set: '/availability',
    leaves: '/availability/leaves',
    removeLeave: (id) => `/availability/leaves/${id}`,
  },
  appointments: {
    create: '/appointments',
    my: '/appointments/my',
    doctor: '/appointments/doctor',
    byId: (id) => `/appointments/${id}`,
    cancel: (id) => `/appointments/${id}/cancel`,
    confirm: (id) => `/appointments/${id}/confirm`,
    complete: (id) => `/appointments/${id}/complete`,
    noShow: (id) => `/appointments/${id}/no-show`,
    shareRecords: (id) => `/appointments/${id}/share-records`,
    prescription: (id) => `/appointments/${id}/prescription`,
    review: (id) => `/appointments/${id}/review`,
  },
  prescriptions: {
    my: '/prescriptions/my',
    byId: (id) => `/prescriptions/${id}`,
  },
  records: {
    create: '/records',
    my: '/records/my',
    byId: (id) => `/records/${id}`,
  },
  reviews: {
    byId: (id) => `/reviews/${id}`,
  },
  dashboard: {
    patient: '/dashboard/patient',
    doctor: '/dashboard/doctor',
  },
  admin: {
    stats: '/admin/stats',
    users: '/admin/users',
    userStatus: (id) => `/admin/users/${id}/status`,
    doctors: '/admin/doctors',
    verifyDoctor: (id) => `/admin/doctors/${id}/verify`,
    appointments: '/admin/appointments',
  },
};