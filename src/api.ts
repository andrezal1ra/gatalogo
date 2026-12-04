import { request } from './http';

export type Breed = {
  id: string;
  name: string;
  origin: string;
  temperament: string;
  description: string;
  life_span: string;
  wikipedia_url?: string;
  reference_image_id?: string;
  image?: { url?: string };
  adaptability?: number;
  affection_level?: number;
  child_friendly?: number;
  energy_level?: number;
  intelligence?: number;
};

export async function fetchBreeds(): Promise<Breed[]> {
  return request<Breed[]>('/api/breeds');
}

export function breedImage(breed: Breed): string | undefined {
  return breed.image?.url || (breed.reference_image_id
    ? `https://cdn2.thecatapi.com/images/${encodeURIComponent(breed.reference_image_id)}.jpg`
    : undefined);
}
