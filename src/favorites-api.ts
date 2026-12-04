import type { Breed } from './api';
import { request } from './http';
export type Favorite = {
  id: string; breedId: string; nickname: string; notes: string; breed: Breed;
  createdAt: string; updatedAt: string;
};
export type FavoriteInput = { nickname: string; notes: string };
export const favoritesApi = {
  list: () => request<Favorite[]>('/api/favorites'),
  create: (breedId: string, input: FavoriteInput) => request<Favorite>('/api/favorites', { method: 'POST', body: JSON.stringify({ breedId, ...input }) }),
  update: (id: string, input: FavoriteInput) => request<Favorite>(`/api/favorites/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: string) => request<void>(`/api/favorites/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
