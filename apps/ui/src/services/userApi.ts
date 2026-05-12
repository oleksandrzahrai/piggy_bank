import type { AxiosResponse } from 'axios';
import http from './http';
import type { AppResponse } from '../shared/interfaces/AppResponse';
import type { User } from './user';

export const me = async (): Promise<AxiosResponse<AppResponse<{ user: User }>>> => {
  return http.get('/users/me');
};
