import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { favoritesApi, Favorite, FavoriteInput } from './favorites-api';

const CACHE_KEY = '@gatalogo/server-favorites:v2';
const message = (error: unknown) => error instanceof Error ? error.message : 'Não foi possível concluir a operação.';

export function useFavorites() {
  const [records, setRecords] = useState<Favorite[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const current = useRef<Favorite[]>([]);
  const locked = useRef(false);

  const cache = async (next: Favorite[]) => {
    current.current = next;
    setRecords(next);
    try { await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next)); }
    catch { setError('Dados salvos no backend. Não foi possível atualizar o cache deste aparelho.'); }
  };

  const reload = useCallback(async () => {
    if (locked.current) return;
    locked.current = true;
    setLoading(true);
    setError('');
    try {
      await cache(await favoritesApi.list());
      setReady(true);
    } catch (err) {
      setReady(false);
      setError(`${message(err)} O cache disponível é somente para leitura.`);
    } finally { locked.current = false; setLoading(false); }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        const data: unknown = raw ? JSON.parse(raw) : [];
        if (Array.isArray(data) && data.every(x => x && typeof x.id === 'string' && typeof x.nickname === 'string' && typeof x.notes === 'string' && x.breed && typeof x.breed.id === 'string')) {
          current.current = data;
          setRecords(data);
        }
      } catch { /* Cache is optional; the backend is the source of truth. */ }
      await reload();
    })();
  }, [reload]);

  const mutate = async (operation: () => Promise<Favorite[]>) => {
    if (!ready || locked.current) return false;
    locked.current = true;
    setBusy(true);
    setError('');
    try { await cache(await operation()); return true; }
    catch (err) { setError(message(err)); return false; }
    finally { locked.current = false; setBusy(false); }
  };

  return {
    records, favorites: records.map(r => r.breed), ready, loading, busy, error, reload,
    create: (breedId: string, input: FavoriteInput) => mutate(async () => [await favoritesApi.create(breedId,input), ...current.current]),
    update: (id: string, input: FavoriteInput) => mutate(async () => {
      const updated = await favoritesApi.update(id,input);
      return current.current.map(r => r.id === id ? updated : r);
    }),
    remove: (id: string) => mutate(async () => {
      await favoritesApi.remove(id);
      return current.current.filter(r => r.id !== id);
    }),
  };
}
