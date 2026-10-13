import type { ProductStatus } from '@/components/product-card';
import { getCategoryIcon } from '@/constants/theme';
import type { ItemDespensa } from '@/services/api';

// dias até a validade (YYYY-MM-DD); negativo = vencido; null = sem validade
export function diasParaVencer(validade?: string): number | null {
  if (!validade) return null;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const exp = new Date(validade + 'T00:00:00');
  return Math.ceil((exp.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

// calcula status automaticamente pela data de validade (YYYY-MM-DD)
export function calcularStatus(validade?: string): ProductStatus {
  const dias = diasParaVencer(validade);
  if (dias === null) return 'ativo';
  if (dias < 0) return 'expirado';
  if (dias <= 7) return 'expira_breve';
  return 'ativo';
}

export function formatarDataExibicao(data?: string): string {
  if (!data) return '—';
  const [a, m, d] = data.split('-');
  return `${d}/${m}/${a}`;
}

export const DIAS_ALERTA = 3;

// helpers

function noMes(data: string | undefined, offset: number): boolean {
  if (!data) return false;
  const d = new Date(data);
  const ref = new Date();
  ref.setDate(1);
  ref.setMonth(ref.getMonth() - offset);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}

function taxaDesperdicio(consumidos: number, descartados: number): number | null {
  const total = consumidos + descartados;
  return total === 0 ? null : (descartados / total) * 100;
}

export function calcularDashboard(itens: ItemDespensa[]) {
  const ativos = itens.filter((i) => i.status !== 'consumido' && i.status !== 'descartado');
  const contarMes = (status: string, offset: number) =>
    itens.filter((i) => i.status === status && noMes(i.updatedAt, offset)).length;

  const consumidos = contarMes('consumido', 0);
  const descartados = contarMes('descartado', 0);
  const taxa = taxaDesperdicio(consumidos, descartados);
  const taxaAnterior = taxaDesperdicio(contarMes('consumido', 1), contarMes('descartado', 1));

  const vencendo = ativos.filter((i) => {
    const d = diasParaVencer(i.validade);
    return d !== null && d >= 0 && d <= DIAS_ALERTA;
  }).length;

  const atencao = ativos
    .map((item) => ({ item, dias: diasParaVencer(item.validade) }))
    .filter((x): x is { item: ItemDespensa; dias: number } => x.dias !== null && x.dias <= DIAS_ALERTA)
    .sort((a, b) => a.dias - b.dias)
    .slice(0, 3);

  const porCategoria = new Map<string, number>();
  ativos.forEach((i) => {
    const cat = i.Produto?.categoria || 'Outros';
    porCategoria.set(cat, (porCategoria.get(cat) ?? 0) + 1);
  });
  const categorias = [...porCategoria.entries()]
    .map(([label, count]) => ({ label, count, icon: getCategoryIcon(label) }))
    .sort((a, b) => b.count - a.count);

  return { total: ativos.length, vencendo, consumidos, descartados, taxa, taxaAnterior, atencao, categorias };
}

export function paramsDetalhe(item: ItemDespensa, status: string) {
  return {
    id: String(item.id),
    name: item.Produto?.nome ?? 'Produto',
    brand: item.Produto?.marca ?? '',
    category: item.Produto?.categoria ?? '',
    quantity: String(item.quantidade),
    unit: 'un.',
    validade: formatarDataExibicao(item.validade),
    status,
    imageUrl: item.Produto?.imagem_url ?? '',
    ingredients: item.Produto?.ingredientes_text ?? '',
    allergens: item.Produto?.alergenos ?? '',
  };
}
