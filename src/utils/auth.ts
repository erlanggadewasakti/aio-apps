import { jwtDecode } from 'jwt-decode';
import axiosServices from './axios';

// ==============================|| AUTH UTILITIES ||============================== //

export const verifyToken = (serviceToken: string) => {
  if (!serviceToken) {
    return false;
  }

  const decoded: any = jwtDecode(serviceToken);
  return decoded.exp > Date.now() / 1000;
};

export const setSession = (serviceToken: string | null) => {
  if (serviceToken) {
    localStorage.setItem('serviceToken', serviceToken);
    axiosServices.defaults.headers.common.Authorization = `Bearer ${serviceToken}`;
  } else {
    localStorage.removeItem('serviceToken');
    delete axiosServices.defaults.headers.common.Authorization;
  }
};

// Optional: Helper to check if token is valid without verifying (just existence + simple check)
export const isValidToken = (serviceToken: string) => {
  if (!serviceToken) {
    return false;
  }
  const decoded: any = jwtDecode(serviceToken);
  const currentTime = Date.now() / 1000;
  return decoded.exp > currentTime;
};
