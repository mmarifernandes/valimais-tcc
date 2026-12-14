import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, getCategoryIcon } from '@/constants/theme';
import { NavBar } from '@/components/navbar';
import { Header } from '@/components/header';
import { PageHeader } from '@/components/page-header';
import { atualizarItemDespensa, removerItemDespensa, adicionarDaDespensaNaLista } from '@/services/api';

// mapa de status

const STATUS_DAYS: Record<string, string> = {
  ativo: 'Dentro do prazo',
  expira_breve: 'Em 3 dias',
  expirado: 'Expirado',
  consumido: 'Consumido',
  descartado: 'Descartado',
};

// tela

export default function ProdutoDetalheScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    name: string;
    brand?: string;
    category?: string;
    quantity: string;
    unit: string;
    validade: string;
    status: string;
    imageUrl?: string;
    ingredients?: string;
    allergens?: string;
  }>();

  const product = {
    id: params.id ?? '0',
    name: params.name ?? 'Produto',
    brand: params.brand && params.brand !== '' ? params.brand : '',
    category: params.category && params.category !== '' ? params.category : 'Sem categoria',
    quantity: Number(params.quantity ?? 1),
    unit: params.unit ?? 'un.',
    validade: params.validade ?? '-',
    status: params.status ?? 'ativo',
    imageUrl: params.imageUrl && params.imageUrl !== '' ? params.imageUrl : undefined,
    ingredients: params.ingredients && params.ingredients !== ''
      ? params.ingredients.split(',').map(s => s.trim()).filter(Boolean)
      : [],
    allergens: params.allergens && params.allergens !== ''
      ? params.allergens.split(',').map(s => s.trim()).filter(Boolean)
      : [],
  };

  const categoryIcon = getCategoryIcon(product.category);
  const daysLabel = STATUS_DAYS[product.status] ?? 'Dentro do prazo';

  // formata validade para "15 Out" se vier no formato dd/mm/yyyy
  function formatValidadeDisplay(v: string): { day: string; month: string } {
    const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const parts = v.split('/');
    if (parts.length === 3) {
      const day = parts[0];
      const monthIndex = parseInt(parts[1], 10) - 1;
      return { day, month: MONTHS[monthIndex] ?? parts[1] };
    }
    return { day: v, month: '' };
  }

  const { day: vDay, month: vMonth } = formatValidadeDisplay(product.validade);

  async function moverParaLista() {
    try {
      const { jaExistia } = await adicionarDaDespensaNaLista(Number(product.id));
      Alert.alert(
        'Lista de compras',
        jaExistia
          ? `"${product.name}" já está na lista de compras.`
          : `"${product.name}" adicionado à lista!`,
      );
    } catch (err) {
      console.error('Erro ao adicionar à lista de compras:', err);
      Alert.alert('Erro', 'Não foi possível adicionar o produto à lista.');
    }
  }

  function confirmAction(action: string, status: 'consumido' | 'descartado' | 'excluir') {
    Alert.alert(
      action,
      `Marcar "${product.name}" como ${action.toLowerCase()}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: action,
          onPress: async () => {
            try {
              if (status === 'excluir') {
                await removerItemDespensa(Number(product.id));
              } else {
                await atualizarItemDespensa(Number(product.id), { status });
              }
            } catch (err) {
              console.error('Erro ao atualizar item:', err);
            }
            router.back();
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header />

      <PageHeader
        title="Ver Produto"
        rightIcon="pencil"
        onRightPress={() =>
          router.push({
            pathname: '/produto-form',
            params: {
              mode: 'editar',
              id: product.id,
              name: product.name,
              brand: product.brand,
              category: product.category,
              quantity: String(product.quantity),
              unit: product.unit,
              validade: product.validade,
              imageUrl: product.imageUrl ?? '',
              ingredients: product.ingredients.join(','),
              allergens: product.allergens.join(','),
            },
          })
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* imagem */}
        <View style={styles.hero}>
          {product.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={styles.heroImg} resizeMode="cover" />
          ) : (
            <MaterialCommunityIcons name={categoryIcon as any} size={100} color={COLORS.green} />
          )}
        </View>

        {/* card branco de conteúdo */}
        <View style={styles.contentCard}>

          {/* nome + badge categoria */}
          <View style={styles.nameRow}>
            <Text style={styles.productName}>{product.name}</Text>
            {product.category ? (
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>{product.category.toUpperCase()}</Text>
              </View>
            ) : null}
          </View>
          {product.brand !== '' && (
            <Text style={styles.brandText}>{product.brand}</Text>
          )}

          {/* validade + quantidade */}
          <View style={styles.infoGrid}>

            {/* card validade */}
            <View style={[styles.infoCard, styles.infoCardGreen]}>
              <View style={styles.infoCardTop}>
                <MaterialCommunityIcons name="calendar-outline" size={14} color={COLORS.green} />
                <Text style={styles.infoCardLabel}>Validade</Text>
              </View>
              <Text style={styles.infoDateBig}>
                {vDay}
                {vMonth !== '' ? ` ${vMonth}` : ''}
              </Text>
              <Text style={styles.infoDays}>{daysLabel}</Text>
            </View>

            {/* card quantidade */}
            <View style={[styles.infoCard, styles.infoCardWhite]}>
              <View style={styles.infoCardTop}>
                <MaterialCommunityIcons name="package-variant-closed" size={14} color={COLORS.green} />
                <Text style={styles.infoCardLabel}>Quantidade</Text>
              </View>
              <Text style={styles.infoQtyBig}>{product.quantity}</Text>
              <Text style={styles.infoUnit}>{product.unit}</Text>
            </View>
          </View>

          {/* ingredientes */}
          {product.ingredients.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons name="clipboard-list-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.sectionTitle}>Ingredientes</Text>
              </View>
              <View style={styles.tagRow}>
                {product.ingredients.map((ing, i) => (
                  <View key={i} style={styles.tag}>
                    <Text style={styles.tagText}>{ing}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* alérgenos */}
          {product.allergens.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons name="alert" size={16} color={COLORS.yellow} />
                <Text style={styles.sectionTitle}>Alérgenos</Text>
              </View>
              {product.allergens.map((al, i) => (
                <Text key={i} style={styles.allergenText}>{al}</Text>
              ))}
            </View>
          )}

          {/* botão mover para lista de compras */}
          <TouchableOpacity
            style={styles.listBtn}
            activeOpacity={0.85}
            onPress={moverParaLista}
          >
            <MaterialCommunityIcons name="cart-outline" size={20} color={COLORS.white} />
            <Text style={styles.listBtnText}>Mover para lista de compras</Text>
          </TouchableOpacity>

          {/* ações: consumido / descartado / excluir */}
          <View style={styles.actionBar}>
            <TouchableOpacity
              style={styles.actionItem}
              activeOpacity={0.75}
              onPress={() => confirmAction('Consumido', 'consumido')}
            >
              <View style={[styles.actionIcon, { backgroundColor: COLORS.greenLight }]}>
                <MaterialCommunityIcons name="check-circle-outline" size={22} color={COLORS.green} />
              </View>
              <Text style={[styles.actionLabel, { color: COLORS.green }]}>Consumido</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              activeOpacity={0.75}
              onPress={() => confirmAction('Descartado', 'descartado')}
            >
              <View style={[styles.actionIcon, { backgroundColor: COLORS.redLight }]}>
                <MaterialCommunityIcons name="delete-outline" size={22} color={COLORS.red} />
              </View>
              <Text style={[styles.actionLabel, { color: COLORS.red }]}>Descartado</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              activeOpacity={0.75}
              onPress={() => confirmAction('Excluir', 'excluir')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#F0F0F0' }]}>
                <MaterialCommunityIcons name="trash-can-outline" size={22} color={COLORS.textSecondary} />
              </View>
              <Text style={[styles.actionLabel, { color: COLORS.textSecondary }]}>Excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <NavBar />
    </SafeAreaView>
  );
}

// styles

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scroll: { flex: 1 },
  content: { paddingBottom: 8 },

  // hero image
  hero: {
    width: '100%',
    height: 210,
    backgroundColor: '#EEF6E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },

  // card branco com conteúdo
  contentCard: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },

  // nome + categoria
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  productName: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 22,
    color: COLORS.black,
    flex: 1,
    lineHeight: 28,
  },
  catBadge: {
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
    maxWidth: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catBadgeText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 9,
    color: COLORS.green,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  brandText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },

  // grade validade + quantidade
  infoGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  infoCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  infoCardGreen: {
    backgroundColor: COLORS.greenLight,
  },
  infoCardWhite: {
    backgroundColor: COLORS.surface,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
  },
  infoCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  infoCardLabel: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  // validade: data grande "15 Out"
  infoDateBig: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 30,
    color: COLORS.black,
    lineHeight: 36,
  },
  infoDays: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  // quantidade
  infoQtyBig: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 30,
    color: COLORS.black,
    lineHeight: 36,
  },
  infoUnit: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // seções
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: COLORS.greenLight,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.black,
  },
  allergenText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.red,
    lineHeight: 18,
  },

  // botão amarelo: Mover para lista de compras
  listBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.yellow,
    borderRadius: 30,
    paddingVertical: 15,
    marginTop: 4,
    marginBottom: 8,
    shadowColor: COLORS.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  listBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  // barra de 3 ações com ícone + label
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 4,
    marginBottom: 8,
  },
  actionItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
  },
});
