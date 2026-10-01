import { useState, useEffect, useCallback } from 'react';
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
import { ProductCard, Product, ProductStatus } from '@/components/product-card';
import { listarDespensa, atualizarItemDespensa, removerItemDespensa, ItemDespensa } from '@/services/api';

// calcula status automaticamente pela data de validade (YYYY-MM-DD)
function calcularStatus(validade?: string): ProductStatus {
  if (!validade) return 'ativo';
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const exp = new Date(validade + 'T00:00:00');
  const diffDias = Math.ceil((exp.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDias < 0) return 'expirado';
  if (diffDias <= 7) return 'expira_breve';
  return 'ativo';
}

function formatarDataExibicao(data?: string): string {
  if (!data) return '—';
  const [a, m, d] = data.split('-');
  return `${d}/${m}/${a}`;
}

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

export default function DespensaScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [search, setSearch] = useState('');
  const [addModalVisible, setAddModalVisible] = useState(false);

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

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(search.toLowerCase()))
  );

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
        <Text style={styles.subtitle}>Lorem ipsum dolor sit amet</Text>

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
          <TouchableOpacity style={styles.filterBtn} activeOpacity={0.75}>
            <MaterialCommunityIcons name="tune-variant" size={20} color={COLORS.textSecondary} />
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

      {/* modal: adicionar produto */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setAddModalVisible(false)}
        >
          <TouchableOpacity style={styles.modalCard} activeOpacity={1}>
            {/* header do modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Produto</Text>
              <TouchableOpacity onPress={() => setAddModalVisible(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <MaterialCommunityIcons name="close" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Como você gostaria de adicionar um novo produto à sua despensa?
            </Text>

            {/* opção: scanner */}
            <TouchableOpacity
              style={styles.modalOption}
              activeOpacity={0.8}
              onPress={() => {
                setAddModalVisible(false);
                router.push('/scanner');
              }}
            >
              <View style={[styles.modalIconBox, { backgroundColor: COLORS.yellowLight }]}>
                <MaterialCommunityIcons name="barcode-scan" size={26} color={COLORS.yellow} />
              </View>
              <View style={styles.modalOptionText}>
                <Text style={styles.modalOptionTitle}>Escanear Código de Barras</Text>
                <Text style={styles.modalOptionDesc}>Usar a câmera para adicionar rapidamente.</Text>
              </View>
            </TouchableOpacity>

            {/* opção: manual */}
            <TouchableOpacity
              style={styles.modalOption}
              activeOpacity={0.8}
              onPress={() => {
                setAddModalVisible(false);
                router.push({ pathname: '/produto-form', params: { mode: 'cadastrar' } });
              }}
            >
              <View style={[styles.modalIconBox, { backgroundColor: COLORS.background }]}>
                <MaterialCommunityIcons name="clipboard-edit-outline" size={26} color={COLORS.textSecondary} />
              </View>
              <View style={styles.modalOptionText}>
                <Text style={styles.modalOptionTitle}>Cadastro Manual</Text>
                <Text style={styles.modalOptionDesc}>Preencher os dados do produto.</Text>
              </View>
            </TouchableOpacity>

            {/* botão cancelar */}
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setAddModalVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  modalSubtitle: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.lightGray,
  },
  modalIconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOptionText: {
    flex: 1,
    gap: 3,
  },
  modalOptionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
  },
  modalOptionDesc: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  modalCancelBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.red,
    borderRadius: 20,
    marginTop: 4,
  },
  modalCancelText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.white,
  },
});
