export interface AuthResponse {
  token: string;
  username: string;
  clinicId: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface Patient {
  id: number;
  name: string;
  mobileNumber: string;
  clinicId: number;
}

export interface CreatePatientPayload {
  name: string;
  mobileNumber: string;
}

export type AppointmentStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export interface Appointment {
  id: number;
  patientId: number;
  doctorName: string;
  appointmentDate: string;
  status: AppointmentStatus;
  clinicId: number;
  rowVersion: string;
}

export interface CreateAppointmentPayload {
  patientId: number;
  doctorName: string;
  appointmentDate: string;
}

export interface UpdateAppointmentStatusPayload {
  status: AppointmentStatus;
  rowVersion: string;
}

export interface Invoice {
  id: number;
  appointmentId: number;
  amount: number;
  createdAt: string;
  clinicId: number;
}

export interface CreateInvoicePayload {
  appointmentId: number;
  amount: number;
}

export interface RevenueSummary {
  totalRevenue: number;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface AuthUser {
  token: string;
  username: string;
  clinicId: number;
}
