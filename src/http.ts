const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!baseUrl || !/^https?:\/\//i.test(baseUrl) || baseUrl.includes('SEU_IP')) throw new Error('Configure EXPO_PUBLIC_API_URL no .env com o endereço do backend e reinicie o Expo.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options, signal: controller.signal,
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(typeof data.message === 'string' ? data.message : `Falha na API (${response.status}).`);
    }
    if (response.status === 204) return undefined as T;
    return await response.json() as T;
  } catch (error) {
    if (error instanceof TypeError || (error instanceof Error && error.name === 'AbortError')) {
      throw new Error('Sem conexão com o backend. Confira se ele está aberto e se o endereço está correto. Se estava salvando, atualize a lista antes de tentar novamente.');
    }
    throw error;
  } finally { clearTimeout(timeout); }
}
