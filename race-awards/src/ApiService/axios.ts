// import type { GridRowId } from "@mui/x-data-grid";
import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7179/api", // Change to your API URL
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;


// utils/auth.ts

export interface StoredUser {
  employeeName?: string;
  employeeNo?: string;
  department?: string;
  designation?: string;
  [key: string]: unknown;
}

export const getStoredUser = (): StoredUser | null => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getUserDept = (): string => {
  return getStoredUser()?.department || '';
};

export const getUser = (): string => {
  return getStoredUser()?.employeeNo || '';
};

// import axios from 'axios';

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

export interface User {
  userId: number;
  id: number;
  employeeNo: string;
  employeeName: string;
  email: string;
  mobileNo: string;
  role: string;
  department: string;
  designation: string;
  company: string;
  employeeType: string;
  profileImage?: string;
  isActive: string;
  lastLogin?: string;
  pageIds: number[];
  departmentIds: number[];
}

export interface UserFilters {
  search?: string;
  role?: string;
  department?: string;
  status?: string;
  company?: string;
  employeeType?: string;
  page?: number;
  pageSize?: number;
}

export interface MasterOption {
  value: string;
  // value: string;
  text: string;
  id: number;
  name: string;
  code?: string;
}

export interface CreateUserPayload extends Omit<User, 'id' | 'isActive' | 'lastLogin'> {
  password?: string;
}

export interface UpdateUserPayload extends User {}

export interface ResetPasswordPayload {
  userId: number;
  newPassword: string;
}

export interface ChangeStatusPayload {
  userId: number;
  isActive: 'Y' | 'N';
  updatedBy: string | number; // <--- Allow both string and number
}

export const userService = {
  getUsers: async (filters: UserFilters) => {
    const response = await api.get<{ data: User[]; total: number }>('/Data/GetUsers', { params: filters });
    return response.data;
  },

  createUser: async (payload: CreateUserPayload) => {
    const response = await api.post<User>('/Data/SaveUser', payload);
    return response.data;
  },

  updateUser: async (payload: UpdateUserPayload) => {
    const response = await api.put<User>('/Data/UpdateUser', payload);
    return response.data;
  },

  resetPassword: async (payload: ResetPasswordPayload) => {
    const response = await api.put('/Data/ResetPassword', payload);
    return response.data;
  },

  changeStatus: async (payload: ChangeStatusPayload) => {
    const response = await api.put('/Data/ChangeStatus', payload);
    return response.data;
  },

  // Master Dropdown API calls using /api/Data/GetDropdown?type=
  getPageMaster: async (): Promise<MasterOption[]> => {
    const response = await api.get('/Data/GetDropdown', {
      params: { type: 'PAGE' },
    });
    return response.data?.data || response.data || [];
  },

  getDepartmentMaster: async (): Promise<MasterOption[]> => {
    const response = await api.get('/Data/GetDropdown', {
      params: { type: 'DEPARTMENT' },
    });
    return response.data?.data || response.data || [];
  },

  getRolesMaster: async (): Promise<MasterOption[]> => {
    const response = await api.get('/Data/GetDropdown', {
      params: { type: 'ROLE' },
    });
    return response.data?.data || response.data || [];
  },

  getCompaniesMaster: async (): Promise<MasterOption[]> => {
    const response = await api.get('/Data/GetDropdown', {
      params: { type: 'COMPANY' },
    });
    return response.data?.data || response.data || [];
  },
};