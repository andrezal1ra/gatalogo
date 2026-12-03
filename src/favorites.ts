import type { Breed } from './api';

export const FAVORITES_KEY = '@gatalogo/favorites:v1';
type Storage = { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> };

// Only breed data is stored. Credentials never belong in this storage.
export function snapshot(breed: Breed): Breed {
  return {
    id: breed.id, name: breed.name, origin: breed.origin, temperament: breed.temperament,
    description: breed.description, life_span: breed.life_span,
    wikipedia_url: breed.wikipedia_url, reference_image_id: breed.reference_image_id,
    image: breed.image?.url ? { url: breed.image.url } : undefined,
    adaptability: breed.adaptability, affection_level: breed.affection_level,
    child_friendly: breed.child_friendly, energy_level: breed.energy_level,
    intelligence: breed.intelligence,
  };
}

export function createFavoritesStore(storage: Storage) {
  return {
    async load(): Promise<Breed[]> {
      const raw = await storage.getItem(FAVORITES_KEY);
      if (raw === null) return [];
      const data: unknown = JSON.parse(raw);
      if (!Array.isArray(data) || !data.every(b => b && typeof b === 'object' &&
        typeof b.id === 'string' && b.id && typeof b.name === 'string' &&
        ['origin', 'temperament', 'description', 'life_span'].every(k => typeof b[k] === 'string') &&
        (b.image === undefined || (b.image && typeof b.image.url === 'string')) &&
        ['wikipedia_url', 'reference_image_id'].every(k => b[k] === undefined || typeof b[k] === 'string') &&
        ['adaptability', 'affection_level', 'child_friendly', 'energy_level', 'intelligence'].every(k => b[k] === undefined || typeof b[k] === 'number'))) {
        throw new Error('Formato de favoritos inválido');
      }
      return Array.from(new Map((data as Breed[]).map(b => [b.id, snapshot(b)])).values());
    },
    async save(breeds: Breed[]) {
      await storage.setItem(FAVORITES_KEY, JSON.stringify(breeds.map(snapshot)));
    },
  };
}
