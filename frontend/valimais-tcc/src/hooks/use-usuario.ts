import { useEffect, useState } from 'react';
import { obterUsuario } from '@/services/storage';

type Usuario = {
  id: number;
  nome: string;
  email: string;
};

export function useUsuario() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    obterUsuario().then(setUsuario);
  }, []);

  return usuario;
}
