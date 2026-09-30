const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type AuthPayload = {
  token: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
  };
};

export async function Cadastro(nome: string, email: string, senha: string): Promise<AuthPayload> {
  const response = await fetch(`${API_URL}/auth/cadastro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, email, senha }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao cadastrar.');
  }

  return data;
}

export async function Login(email: string, senha: string): Promise<AuthPayload> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao fazer login.');
  }

  return data;
}
