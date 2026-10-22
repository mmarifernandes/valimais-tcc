import { Alert } from 'react-native';
import { router } from 'expo-router';
import { obterToken, logout } from './storage';
import { agendarNotificacoesItem, cancelarNotificacoesItem, sincronizarNotificacoes } from './notificacoes';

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
  createdAt?: string;
  updatedAt?: string;
  Produto?: Produto;
};

// nome dos itens da despensa, usado no texto das notificacoes quando so o item chega do servidor
const nomesItens = new Map<number, string>();

let sessaoExpirada = false;

async function request(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  const enviouToken = !!(init?.headers as Record<string, string> | undefined)?.Authorization;

  if (response.status === 401 && enviouToken) {
    if (!sessaoExpirada) {
      sessaoExpirada = true;
      await logout();
      Alert.alert('Sessão expirada', 'Faça login novamente para continuar.');
      router.replace('/login');
      setTimeout(() => { sessaoExpirada = false; }, 2000);
    }
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  return response;
}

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
  const response = await request(`${API_URL}/produtos/barcode/${barcode}`, { headers });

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
  const response = await request(`${API_URL}/produtos/despensa`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao adicionar produto na despensa.');
  }

  // avisos de validade (1 semana e 1 dia antes) agendados assim que o produto entra na despensa
  nomesItens.set(data.despensa.id, data.produto.nome);
  await agendarNotificacoesItem({ id: data.despensa.id, nome: data.produto.nome, validade: data.despensa.validade });

  return data;
}

export async function listarDespensa(): Promise<{ itens: ItemDespensa[] }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/produtos/despensa`, { headers });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao listar despensa.');
  }

  data.itens.forEach((i: ItemDespensa) => nomesItens.set(i.id, i.Produto?.nome ?? 'Produto'));
  await sincronizarNotificacoes(data.itens);

  return data;
}

export async function atualizarItemDespensa(
  id: number,
  payload: {
    validade?: string;
    quantidade?: number;
    status?: string;
    produto?: Partial<Pick<Produto, 'nome' | 'marca' | 'categoria' | 'alergenos' | 'ingredientes_text'>>;
  }
): Promise<{ despensa: ItemDespensa }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/produtos/despensa/${id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao atualizar item da despensa.');
  }

  // a resposta traz so o item; o nome (possivelmente editado) vem do payload ou do cache da ultima listagem
  const item = data.despensa as ItemDespensa;
  if (item.status && ['consumido', 'descartado'].includes(item.status)) {
    await cancelarNotificacoesItem(item.id);
  } else {
    await agendarNotificacoesItem({
      id: item.id,
      nome: payload.produto?.nome ?? nomesItens.get(item.id) ?? 'Produto',
      validade: item.validade,
    });
  }

  return data;
}

export async function removerItemDespensa(id: number): Promise<void> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/produtos/despensa/${id}`, {
    method: 'DELETE',
    headers,
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Erro ao remover item da despensa.');
  }

  nomesItens.delete(id);
  await cancelarNotificacoesItem(id);
}

export type ItemLista = {
  id: number;
  usuario_id: number;
  produto_codigo_barras?: string | null;
  nome: string;
  quantidade: number;
  observacao?: string | null;
  comprado: boolean;
};

export async function listarListaDeCompras(): Promise<{ itens: ItemLista[] }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/lista`, { headers });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao listar lista de compras.');
  }

  return data;
}

export async function adicionarNaLista(
  payload: { nome: string; quantidade?: number; observacao?: string }
): Promise<{ item: ItemLista }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/lista`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao adicionar item na lista.');
  }

  return data;
}

// adiciona à lista um item da despensa (a despensa não é alterada)
export async function adicionarDaDespensaNaLista(
  despensaId: number
): Promise<{ item: ItemLista; jaExistia: boolean }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/lista/despensa/${despensaId}`, {
    method: 'POST',
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao adicionar produto na lista.');
  }

  return data;
}

export async function removerDaLista(id: number): Promise<void> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/lista/${id}`, { method: 'DELETE', headers });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Erro ao remover item da lista.');
  }
}

export type ReceitaSalva = {
  id: number;
  usuario_id: number;
  titulo: string;
  conteudo?: string | null;
  ingredientes?: string | null;
  createdAt?: string;
};

export async function listarReceitas(): Promise<{ receitas: ReceitaSalva[] }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/receitas`, { headers });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao listar receitas.');
  }

  return data;
}

export async function salvarReceita(
  payload: { titulo: string; conteudo?: string; ingredientes?: string }
): Promise<{ receita: ReceitaSalva }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/receitas`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao salvar receita.');
  }

  return data;
}

export async function removerReceita(id: number): Promise<void> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/receitas/${id}`, { method: 'DELETE', headers });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Erro ao remover receita.');
  }
}

export type ReceitaGerada = {
  name: string;
  timeMin: number;
  difficulty: string;
  ingredients: string[];
  steps: { title: string; description: string }[];
};

export async function gerarReceitaComIA(itens: number[]): Promise<{ receita: ReceitaGerada }> {
  const headers = await authHeaders();
  const response = await request(`${API_URL}/receitas/gerar`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ itens }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro ao gerar receita.');
  }

  return data;
}
