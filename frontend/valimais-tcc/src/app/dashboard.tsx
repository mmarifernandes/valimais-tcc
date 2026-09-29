import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, getCategoryIcon } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { useRouter } from 'expo-router';
import { PageHeader } from '@/components/page-header';

// dados mockados

const STATS = [
  {
    label: 'Itens na Despensa',
    value: 47,
    sub: 'Total registrados',
    icon: 'archive-outline',
    iconColor: COLORS.green,
    bg: COLORS.greenLight,
    valueColor: COLORS.green,
  },
  {
    label: 'Vencendo em breve',
    value: 5,
    sub: 'Em menos de 3 dias',
    icon: 'alert-outline',
    iconColor: COLORS.red,
    bg: COLORS.redLight,
    valueColor: COLORS.red,
  },
  {
    label: 'Consumidos',
    value: 128,
    sub: 'Este mês',
    icon: 'check-circle-outline',
    iconColor: COLORS.green,
    bg: COLORS.greenLight,
    valueColor: COLORS.green,
  },
  {
    label: 'Descartados',
    value: 12,
    sub: 'Este mês',
    icon: 'delete-outline',
    iconColor: COLORS.red,
    bg: COLORS.redLight,
    valueColor: COLORS.red,
  },
];

const EXPIRING_SOON = [
  {
    id: '1',
    name: 'Leite Integral',
    category: 'Laticínios',
    daysLeft: 0,
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&q=80',
  },
  {
    id: '2',
    name: 'Tomate',
    category: 'Hortifrúti',
    daysLeft: 2,
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&q=80',
  },
  {
    id: '3',
    name: 'Ovos (Dúzia)',
    category: 'Mercearia',
    daysLeft: 3,
    imageUrl: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&q=80',
  },
];

const CATEGORIES = [
  { label: 'Hortifrúti', count: 12, icon: getCategoryIcon('Hortifrúti') },
  { label: 'Laticínios', count: 5, icon: getCategoryIcon('Laticínios') },
  { label: 'Mercearia', count: 20, icon: getCategoryIcon('Mercearia') },
  { label: 'Congelados', count: 10, icon: getCategoryIcon('Congelados') },
];

// helpers

function ExpiryBadge({ daysLeft }: { daysLeft: number }) {
  if (daysLeft === 0) {
    return (
      <View style={[styles.badge, { backgroundColor: COLORS.red }]}>
        <Text style={[styles.badgeText, { color: COLORS.white }]}>Vence hoje</Text>
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: COLORS.yellowLight, borderWidth: 1, borderColor: COLORS.yellow }]}>
      <Text style={[styles.badgeText, { color: '#8B6914' }]}>{daysLeft} dias</Text>
    </View>
  );
}

// screen

export default function DashboardScreen() {
  const router = useRouter();

  function goToDetail(item: typeof EXPIRING_SOON[0]) {
    router.push({
      pathname: '/produto-detalhe',
      params: {
        id: item.id,
        name: item.name,
        category: item.category,
        quantity: '1',
        unit: 'unidade',
        validade: item.daysLeft === 0 ? 'Hoje' : `Em ${item.daysLeft} dias`,
        status: item.daysLeft === 0 ? 'expirado' : 'expira_breve',
        imageUrl: item.imageUrl,
      },
    });
  }
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header userName="SeuNome" />
      <PageHeader title="Dashboard" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* título */}
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>
          Lorem ipsum dolor sit amet consectetur. Donec in egestas eu neque
          pulvinar uma rutrum imperdiet.
        </Text>

        <View style={styles.statsGrid}>
          {STATS.map((s, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: s.bg }]}>
              <View style={styles.statCardHeader}>
                <Text style={styles.statCardLabel}>{s.label}</Text>
                <MaterialCommunityIcons name={s.icon as any} size={18} color={s.iconColor} />
              </View>
              <Text style={[styles.statCardValue, { color: s.valueColor }]}>{s.value}</Text>
              <Text style={styles.statCardSub}>{s.sub}</Text>
            </View>
          ))}
        </View>

        {/* taxa de desperdício */}
        <View style={styles.wasteCard}>
          <View style={styles.wasteHeader}>
            <Text style={styles.wasteTitle}>Taxa de Desperdício</Text>
            <MaterialCommunityIcons name="trending-down" size={20} color={COLORS.textSecondary} />
          </View>
          <Text style={styles.wasteValue}>8.5%</Text>
          <Text style={styles.wasteSub}>-2% em relação ao mês anterior</Text>
        </View>

        {/* atenção */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Atenção!</Text>

          {EXPIRING_SOON.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.expiringRow}
              onPress={() => goToDetail(item)}
              activeOpacity={0.75}
            >
              <Image source={{ uri: item.imageUrl }} style={styles.productThumb} />
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productCategory}>{item.category}</Text>
              </View>
              <ExpiryBadge daysLeft={item.daysLeft} />
            </TouchableOpacity>
          ))}
        </View>

        {/* categorias na despensa */}
        <Text style={styles.catTitle}>Categorias na Despensa</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map((cat, i) => (
            <View key={i} style={styles.catCard}>
              <MaterialCommunityIcons name={cat.icon as any} size={28} color={COLORS.green} />
              <Text style={styles.catLabel}>{cat.label}</Text>
              <Text style={styles.catCount}>{cat.count} itens</Text>
            </View>
          ))}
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
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  // cabeçalho da tela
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
    marginBottom: 16,
    lineHeight: 18,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    width: '47.5%',
    borderRadius: 14,
    padding: 14,
    gap: 2,
  },
  statCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statCardLabel: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    flex: 1,
    marginRight: 4,
  },
  statCardValue: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 32,
    lineHeight: 36,
  },
  statCardSub: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 10,
    color: COLORS.textSecondary,
  },

  // card de taxa de desperdício (amarelo)
  wasteCard: {
    backgroundColor: '#FFF8DC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F5E090',
    padding: 16,
    marginBottom: 14,
  },
  wasteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  wasteTitle: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  wasteValue: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 36,
    color: COLORS.black,
    lineHeight: 42,
  },
  wasteSub: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // seção "Atenção!"
  sectionCard: {
    backgroundColor: COLORS.redLight,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
    marginBottom: 2,
  },
  expiringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 10,
    gap: 10,
  },
  productThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.lightGray,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
  },
  productCategory: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 11,
  },

  // categorias na despensa
  catTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
    marginBottom: 12,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '47.5%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    padding: 16,
    gap: 4,
  },
  catLabel: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.black,
    marginTop: 4,
  },
  catCount: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
