import axios from 'axios';
import type {
  AxiosResponse,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosError,
} from 'axios';
import { getCookie } from './auth'; //redirectToGoogleAuth

const options: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_VUE_APP_API_HOST as string,
  proxy: false,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 10000,
};

const instance: AxiosInstance = axios.create(options);

instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const isLoggedIn = getCookie('logged_in');

    if (!isLoggedIn) {
      // redirectToGoogleAuth();
    }
    return config;
  },
  (error) => {
    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
    return Promise.reject(error);
  },
);

instance.interceptors.response.use(
  (response): AxiosResponse => {
    return response;
  },
  (error) => {
    if ((error as AxiosError).response?.status === 401) {
      // redirectToGoogleAuth();
    }
    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
    return Promise.reject(error);
  },
);
console.log('instance', instance);
export default instance;
