import { obterToken } from './storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type AuthPayload = {
  token: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
  };
};

export type Produto = {
  codigo_barras: string;
  nome: string;
  marca?: string;
  imagem_url?: string;
  categoria?: string;
  alergenos?: string;
  ingredientes_text?: string;
  ingredientes_array?: object[];
};

export type ItemDespensa = {
  id: number;
  usuario_id: number;
  produto_codigo_barras: string;
  validade?: string;
  quantidade: number;
  status?: string;
  Produto?: Produto;
};

async function authHeaders() {
  const token = await obterToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// auth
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

// produtos

export async function buscarProdutoPorBarcode(barcode: string): Promise<{ produto: Produto; origem: string }> {
  const headers = await authHeaders();
  const response = await fetch(`${API_URL}/produtos/barcode/${barcode}`, { headers });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Produto não encontrado.');
  }

  return data;
}

// despensa

export type AdicionarDespensaPayload = {
  codigo_barras: string;
  nome: string;
  marca?: string;
  imagem_url?: string;
  categoria?: string;
  alergenos?: string;
  ingredientes_text?: string;
  ingredientes_array?: object[];
  validade?: string;
  quantidade?: number;
  status?: string;
};

export async function adicionarNaDespensa(payload: AdicionarDespensaPayload): Promise<{ despensa: ItemDespensa; produto: Produto }> {
  const headers = await authHeaders();
  const response = await fetch(`${API_URL}/produtos/despensa`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao adicionar produto na despensa.');
  }

  return data;
}

export async function listarDespensa(): Promise<{ itens: ItemDespensa[] }> {
  const headers = await authHeaders();
  const response = await fetch(`${API_URL}/produtos/despensa`, { headers });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao listar despensa.');
  }

  return data;
}

export async function atualizarItemDespensa(
  id: number,
  payload: { validade?: string; quantidade?: number; status?: string }
): Promise<{ despensa: ItemDespensa }> {
  const headers = await authHeaders();
  const response = await fetch(`${API_URL}/produtos/despensa/${id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao atualizar item da despensa.');
  }

  return data;
}

export async function removerItemDespensa(id: number): Promise<void> {
  const headers = await authHeaders();
  const response = await fetch(`${API_URL}/produtos/despensa/${id}`, {
    method: 'DELETE',
    headers,
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Erro ao remover item da despensa.');
  }
}
