import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { useAuthStore } from '../stores/authStore';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const NO_RETRY_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout', '/auth/register'];

interface RetriableConfig extends AxiosRequestConfig {
  _retried?: boolean;
}

let refreshInFlight: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  try {
    const { data } = await axios.post<{ accessToken: string; user: unknown }>(
      `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true },
    );
    // Re-fetch user from the response so the store stays in sync after rotation.
    const store = useAuthStore.getState();
    if (store.user) {
      store.setAuth(data.accessToken, store.user);
    }
    return data.accessToken;
  } catch {
    return null;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const url = original?.url ?? '';

    const shouldTryRefresh =
      status === 401 &&
      original &&
      !original._retried &&
      !NO_RETRY_PATHS.some((p) => url.includes(p));

    if (!shouldTryRefresh) {
      if (status === 401) useAuthStore.getState().clear();
      return Promise.reject(error);
    }

    original._retried = true;
    refreshInFlight = refreshInFlight ?? performRefresh();
    const newToken = await refreshInFlight;
    refreshInFlight = null;

    if (!newToken) {
      useAuthStore.getState().clear();
      return Promise.reject(error);
    }

    original.headers = original.headers ?? {};
    (original.headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
    return api.request(original);
  },
);
