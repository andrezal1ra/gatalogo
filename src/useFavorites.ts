import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Breed } from './api';
import { createFavoritesStore, snapshot } from './favorites';

const store = createFavoritesStore(AsyncStorage);

export function useFavorites() {
  const [favorites, setFavorites] = useState<Breed[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const current = useRef<Breed[]>([]);
  const locked = useRef(false);
  const reload = useCallback(async () => {
    setReady(false);
    setError('');
    try {
      current.current = await store.load();
      setFavorites(current.current);
      setReady(true);
    } catch {
      setError('Não foi possível ler os favoritos. Tente novamente. Os dados salvos não foram alterados.');
    }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  const toggle = async (breed: Breed) => {
    if (!ready || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    const next = current.current.some(b => b.id === breed.id)
      ? current.current.filter(b => b.id !== breed.id)
      : [...current.current, snapshot(breed)];
    try {
      await store.save(next);
      current.current = next;
      setFavorites(next);
    } catch {
      setError('Não foi possível salvar. Seus favoritos continuam como antes. Tente tocar no coração novamente.');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  return { favorites, ready, busy, error, reload, toggle };
}
