import type { ReceitaSalva } from '@/services/api';

export type PassoReceita = { title: string; description: string };

export type ReceitaDetalhe = {
  name: string;
  timeMin: number;
  difficulty: string;
  ingredients: string[];
  steps: PassoReceita[];
};

function lerJson<T>(texto: string | null | undefined, padrao: T): T {
  if (!texto) return padrao;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return padrao;
  }
}

export function receitaParaPayload(r: ReceitaDetalhe) {
  return {
    titulo: r.name,
    conteudo: JSON.stringify({ timeMin: r.timeMin, difficulty: r.difficulty, steps: r.steps }),
    ingredientes: JSON.stringify(r.ingredients),
  };
}

export function receitaSalvaParaDetalhe(r: ReceitaSalva): ReceitaDetalhe {
  const conteudo = lerJson<Partial<Pick<ReceitaDetalhe, 'timeMin' | 'difficulty' | 'steps'>>>(r.conteudo, {});
  return {
    name: r.titulo,
    timeMin: conteudo.timeMin ?? 0,
    difficulty: conteudo.difficulty ?? '—',
    ingredients: lerJson<string[]>(r.ingredientes, []),
    steps: conteudo.steps ?? [],
  };
}
