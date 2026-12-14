import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { obterToken, logout } from '@/services/storage';

// lê o vencimento (exp, em segundos) do token JWT; null se não conseguir ler
function tokenExpirado(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
  } catch {
    return false;
  }
}

export default function Index() {
  const [destino, setDestino] = useState<'/home' | '/bem-vindo' | null>(null);

  useEffect(() => {
    (async () => {
      const token = await obterToken();
      if (token && !tokenExpirado(token)) {
        setDestino('/home');
        return;
      }
      if (token) await logout();
      setDestino('/bem-vindo');
    })();
  }, []);

  if (!destino) return null;
  return <Redirect href={destino} />;
}
