import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar, TextInput, Modal, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { PageHeader } from '@/components/page-header';
import { AddProductModal } from '@/components/add-product-modal';
import { ProductCard, Product, ProductStatus } from '@/components/product-card';
import { listarDespensa, atualizarItemDespensa, removerItemDespensa, ItemDespensa } from '@/services/api';

import { calcularStatus, formatarDataExibicao } from '@/utils/despensa';

function mapearParaProduct(item: ItemDespensa): Product {
  // status salvo tem prioridade se for consumido ou descartado;
  // nos demais casos ('ativo', null) recalcula automaticamente pela validade
  const statusSalvo = item.status as ProductStatus | null | undefined;
  const status: ProductStatus =
    (statusSalvo === 'consumido' || statusSalvo === 'descartado')
      ? statusSalvo
      : calcularStatus(item.validade);

  return {
    id: String(item.id),
    name: item.Produto?.nome ?? 'Produto',
    category: item.Produto?.categoria ?? undefined,
    quantity: item.quantidade,
    unit: 'un.',
    validade: formatarDataExibicao(item.validade),
    status,
    imageUrl: item.Produto?.imagem_url ?? undefined,
    // campos extras usados pelo produto-detalhe via (product as any)
    ...(item.Produto?.marca ? { brand: item.Produto.marca } : {}),
    ...(item.Produto?.ingredientes_text ? { ingredients: [item.Produto.ingredientes_text] } : {}),
    ...(item.Produto?.alergenos ? { allergens: [item.Produto.alergenos] } : {}),
  } as Product;
}

const STATUS_FILTROS: { value: ProductStatus | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'ativo', label: 'Ativos' },
  { value: 'expira_breve', label: 'Expira em breve' },
  { value: 'expirado', label: 'Vencidos' },
  { value: 'consumido', label: 'Consumidos' },
  { value: 'descartado', label: 'Descartados' },
];

export default function DespensaScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [search, setSearch] = useState('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [statusFiltro, setStatusFiltro] = useState<ProductStatus | 'todos'>('todos');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string | null>(null);

  const carregarDespensa = useCallback(async () => {
    try {
      setCarregando(true);
      const { itens } = await listarDespensa();
      setProducts(itens.map(mapearParaProduct));
    } catch (err) {
      console.error('Erro ao carregar despensa:', err);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregarDespensa(); }, [carregarDespensa]);

  const categoriasDisponiveis = useMemo(
    () => [...new Set(products.map(p => p.category).filter((c): c is string => !!c))].sort(),
    [products],
  );

  const filtered = products.filter(p =>
    (p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(search.toLowerCase()))) &&
    (statusFiltro === 'todos' || p.status === statusFiltro) &&
    (categoriaFiltro === null || p.category === categoriaFiltro)
  );

  const filtrosAtivos = (statusFiltro !== 'todos' ? 1 : 0) + (categoriaFiltro !== null ? 1 : 0);

  function limparFiltros() {
    setStatusFiltro('todos');
    setCategoriaFiltro(null);
  }

  const total = products.length;
  const paraVencer = products.filter(p => p.status === 'expira_breve').length;
  const vencidos = products.filter(p => p.status === 'expirado').length;

  async function handleMarkAs(id: string, status: ProductStatus) {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    try {
      await atualizarItemDespensa(Number(id), { status });
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
  }

  async function handleDelete(id: string) {
    setProducts(prev => prev.filter(p => p.id !== id));
    try {
      await removerItemDespensa(Number(id));
    } catch (err) {
      console.error('Erro ao remover item:', err);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <Header />
      <PageHeader title="Despensa" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* título */}
        <Text style={styles.title}>Despensa</Text>
        <Text style={styles.subtitle}>Os produtos que você tem em casa e as validades de cada um.</Text>

        {/* busca + filtro */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={20} color={COLORS.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar produto..."
              placeholderTextColor={COLORS.textSecondary}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, filtrosAtivos > 0 && styles.filterBtnActive]}
            activeOpacity={0.75}
            onPress={() => setFilterModalVisible(true)}
          >
            <MaterialCommunityIcons
              name="tune-variant"
              size={20}
              color={filtrosAtivos > 0 ? COLORS.white : COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* botão adicionar */}
        <TouchableOpacity
          style={styles.addBtn}
          activeOpacity={0.85}
          onPress={() => setAddModalVisible(true)}
        >
          <MaterialCommunityIcons name="plus" size={20} color={COLORS.white} />
          <Text style={styles.addBtnText}>Adicionar Produto</Text>
        </TouchableOpacity>

        {/* mini stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statChip, { backgroundColor: COLORS.greenLight }]}>
            <MaterialCommunityIcons name="archive-outline" size={22} color={COLORS.green} />
            <Text style={[styles.statNumber, { color: COLORS.green }]}>{String(total).padStart(2, '0')}</Text>
            <Text style={styles.statLabel}>Total de Itens</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: COLORS.yellowLight }]}>
            <MaterialCommunityIcons name="clock-alert-outline" size={22} color={COLORS.yellow} />
            <Text style={[styles.statNumber, { color: COLORS.yellow }]}>{String(paraVencer).padStart(2, '0')}</Text>
            <Text style={styles.statLabel}>Itens para Vencer</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: COLORS.redLight }]}>
            <MaterialCommunityIcons name="alert-circle-outline" size={22} color={COLORS.red} />
            <Text style={[styles.statNumber, { color: COLORS.red }]}>{String(vencidos).padStart(2, '0')}</Text>
            <Text style={styles.statLabel}>Itens Vencidos</Text>
          </View>
        </View>

        {/* lista de produtos */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Meus Produtos</Text>
          <Text style={styles.listCount}>{filtered.length} itens</Text>
        </View>

        <View style={styles.list}>
          {carregando ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={COLORS.green} />
              <Text style={styles.emptyText}>Carregando despensa...</Text>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="fridge-outline" size={48} color={COLORS.lightGray} />
              <Text style={styles.emptyText}>
                {products.length === 0 ? 'Sua despensa está vazia' : 'Nenhum produto encontrado'}
              </Text>
            </View>
          ) : (
            filtered.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onMarkAs={handleMarkAs}
                onDelete={handleDelete}
              />
            ))
          )}
        </View>
      </ScrollView>

      <NavBar />

      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setFilterModalVisible(false)}
        >
          <TouchableOpacity style={styles.modalCard} activeOpacity={1}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtrar Produtos</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <MaterialCommunityIcons name="close" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterGroupTitle}>Status</Text>
            <View style={styles.chipRow}>
              {STATUS_FILTROS.map(f => (
                <TouchableOpacity
                  key={f.value}
                  style={[styles.chip, statusFiltro === f.value && styles.chipActive]}
                  onPress={() => setStatusFiltro(f.value)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, statusFiltro === f.value && styles.chipTextActive]}>{f.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {categoriasDisponiveis.length > 0 && (
              <>
                <Text style={styles.filterGroupTitle}>Categoria</Text>
                <View style={styles.chipRow}>
                  <TouchableOpacity
                    style={[styles.chip, categoriaFiltro === null && styles.chipActive]}
                    onPress={() => setCategoriaFiltro(null)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.chipText, categoriaFiltro === null && styles.chipTextActive]}>Todas</Text>
                  </TouchableOpacity>
                  {categoriasDisponiveis.map(cat => (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.chip, categoriaFiltro === cat && styles.chipActive]}
                      onPress={() => setCategoriaFiltro(cat)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipText, categoriaFiltro === cat && styles.chipTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <View style={styles.filterActions}>
              <TouchableOpacity onPress={limparFiltros} activeOpacity={0.7} disabled={filtrosAtivos === 0}>
                <Text style={[styles.clearFiltersText, filtrosAtivos === 0 && { opacity: 0.4 }]}>Limpar filtros</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => setFilterModalVisible(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.modalCancelText}>Aplicar</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* modal: adicionar produto */}
      <AddProductModal visible={addModalVisible} onClose={() => setAddModalVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  // cabeçalho
  title: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 28,
    color: COLORS.black,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },

  // busca
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    paddingHorizontal: 12,
    gap: 8,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
  },
  filterBtn: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },

  filterBtnActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },

  // botão adicionar
  addBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.green,
    borderRadius: 30,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  // mini stats
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  statChip: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    gap: 2,
  },
  statNumber: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 20,
  },
  statLabel: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 9,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  // lista
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
  },
  listCount: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  list: {
    gap: 10,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
  },

  // modal adicionar produto
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 17,
    color: COLORS.black,
  },
  modalCancelText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.white,
  },

  // modal filtro
  filterGroupTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.black,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    backgroundColor: COLORS.white,
  },
  chipActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  chipText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
    fontFamily: 'Roboto_700Bold',
  },
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  clearFiltersText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.red,
  },
  applyBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: COLORS.green,
    borderRadius: 20,
  },
});
