import axios, { AxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import type {
  AuthResponse,
  LoginCredentials,
  Patient,
  CreatePatientPayload,
  Appointment,
  CreateAppointmentPayload,
  UpdateAppointmentStatusPayload,
  Invoice,
  CreateInvoicePayload,
  RevenueSummary,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const stored = localStorage.getItem('cms_user');
  if (stored) {
    const { token } = JSON.parse(stored) as { token: string };
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401 globally
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('cms_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
    return data;
  },
};

// Patients
export const patientsApi = {
  getAll: async (): Promise<Patient[]> => {
    const { data } = await apiClient.get<Patient[]>('/api/patients');
    return data;
  },
  create: async (payload: CreatePatientPayload): Promise<Patient> => {
    const { data } = await apiClient.post<Patient>('/api/patients', payload);
    return data;
  },
};

// Appointments
export const appointmentsApi = {
  getAll: async (from?: string, to?: string): Promise<Appointment[]> => {
    const { data } = await apiClient.get<Appointment[]>('/api/appointments', {
      params: {
        ...(from && { from }),
        ...(to && { to }),
      },
    });
    return data;
  },
  getById: async (id: number): Promise<Appointment> => {
    const { data } = await apiClient.get<Appointment>(`/api/appointments/${id}`);
    return data;
  },
  create: async (payload: CreateAppointmentPayload): Promise<Appointment> => {
    const { data } = await apiClient.post<Appointment>('/api/appointments', payload);
    return data;
  },
  updateStatus: async (id: number, payload: UpdateAppointmentStatusPayload): Promise<Appointment> => {
    const { data } = await apiClient.put<Appointment>(`/api/appointments/${id}/status`, payload);
    return data;
  },
};

// Invoices
export const invoicesApi = {
  getById: async (id: number): Promise<Invoice> => {
    const { data } = await apiClient.get<Invoice>(`/api/invoices/${id}`);
    return data;
  },
  create: async (payload: CreateInvoicePayload): Promise<Invoice> => {
    const { data } = await apiClient.post<Invoice>('/api/invoices', payload);
    return data;
  },
};

// Dashboard
export const dashboardApi = {
  getRevenueSummary: async (from: string, to: string): Promise<RevenueSummary> => {
    const { data } = await apiClient.get<RevenueSummary>('/api/dashboard/revenue-summary', {
      params: { from, to },
    });
    return data;
  },
};

export default apiClient;