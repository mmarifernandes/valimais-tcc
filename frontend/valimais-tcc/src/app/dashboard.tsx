import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { useRouter, useFocusEffect } from 'expo-router';
import { PageHeader } from '@/components/page-header';
import { listarDespensa, ItemDespensa } from '@/services/api';
import { calcularDashboard, DIAS_ALERTA, paramsDetalhe } from '@/utils/despensa';

function textoComparacao(taxa: number | null, anterior: number | null): string {
  if (taxa === null) return 'Sem consumos ou descartes neste mês';
  if (anterior === null) return 'Sem dados do mês anterior para comparar';
  const diff = Math.round(taxa - anterior);
  if (diff === 0) return 'Igual ao mês anterior';
  return `${diff > 0 ? '+' : ''}${diff}% em relação ao mês anterior`;
}

function ExpiryBadge({ daysLeft }: { daysLeft: number }) {
  if (daysLeft <= 0) {
    return (
      <View style={[styles.badge, { backgroundColor: COLORS.red }]}>
        <Text style={[styles.badgeText, { color: COLORS.white }]}>
          {daysLeft === 0 ? 'Vence hoje' : 'Vencido'}
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: COLORS.yellowLight, borderWidth: 1, borderColor: COLORS.yellow }]}>
      <Text style={[styles.badgeText, { color: '#8B6914' }]}>
        {daysLeft} {daysLeft === 1 ? 'dia' : 'dias'}
      </Text>
    </View>
  );
}

// screen

export default function DashboardScreen() {
  const router = useRouter();
  const [itens, setItens] = useState<ItemDespensa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        try {
          const { itens } = await listarDespensa();
          if (ativo) {
            setItens(itens);
            setErro(false);
          }
        } catch (err) {
          console.error('Erro ao carregar dashboard:', err);
          if (ativo) setErro(true);
        } finally {
          if (ativo) setCarregando(false);
        }
      })();
      return () => {
        ativo = false;
      };
    }, []),
  );

  const dash = useMemo(() => calcularDashboard(itens), [itens]);

  const stats = [
    { label: 'Itens na Despensa', value: dash.total, sub: 'Total registrados', icon: 'archive-outline', iconColor: COLORS.green, bg: COLORS.greenLight, valueColor: COLORS.green },
    { label: 'Vencendo em breve', value: dash.vencendo, sub: `Em até ${DIAS_ALERTA} dias`, icon: 'alert-outline', iconColor: COLORS.red, bg: COLORS.redLight, valueColor: COLORS.red },
    { label: 'Consumidos', value: dash.consumidos, sub: 'Este mês', icon: 'check-circle-outline', iconColor: COLORS.green, bg: COLORS.greenLight, valueColor: COLORS.green },
    { label: 'Descartados', value: dash.descartados, sub: 'Este mês', icon: 'delete-outline', iconColor: COLORS.red, bg: COLORS.redLight, valueColor: COLORS.red },
  ];

  function goToDetail({ item, dias }: { item: ItemDespensa; dias: number }) {
    router.push({
      pathname: '/produto-detalhe',
      params: paramsDetalhe(item, dias < 0 ? 'expirado' : 'expira_breve'),
    });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header />
      <PageHeader title="Dashboard" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* título */}
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>
          Acompanhe o que há na sua despensa, o que está perto de vencer e quanto você está desperdiçando.
        </Text>

        {carregando ? (
          <ActivityIndicator color={COLORS.green} style={{ marginTop: 32 }} />
        ) : (
          <>
            {erro && (
              <Text style={styles.subtitle}>Não foi possível atualizar os dados. Exibindo o último estado.</Text>
            )}

            <View style={styles.statsGrid}>
              {stats.map((s, i) => (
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
              <Text style={styles.wasteValue}>
                {dash.taxa === null ? '—' : `${dash.taxa.toFixed(1)}%`}
              </Text>
              <Text style={styles.wasteSub}>{textoComparacao(dash.taxa, dash.taxaAnterior)}</Text>
            </View>

            {/* atenção */}
            {dash.atencao.length > 0 && (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Atenção!</Text>

                {dash.atencao.map((entry) => (
                  <TouchableOpacity
                    key={entry.item.id}
                    style={styles.expiringRow}
                    onPress={() => goToDetail(entry)}
                    activeOpacity={0.75}
                  >
                    {entry.item.Produto?.imagem_url ? (
                      <Image source={{ uri: entry.item.Produto.imagem_url }} style={styles.productThumb} />
                    ) : (
                      <View style={[styles.productThumb, { alignItems: 'center', justifyContent: 'center' }]}>
                        <MaterialCommunityIcons name="package-variant" size={22} color={COLORS.textSecondary} />
                      </View>
                    )}
                    <View style={styles.productInfo}>
                      <Text style={styles.productName}>{entry.item.Produto?.nome ?? 'Produto'}</Text>
                      <Text style={styles.productCategory}>{entry.item.Produto?.categoria || 'Outros'}</Text>
                    </View>
                    <ExpiryBadge daysLeft={entry.dias} />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* categorias na despensa */}
            <Text style={styles.catTitle}>Categorias na Despensa</Text>
            {dash.categorias.length === 0 ? (
              <Text style={styles.subtitle}>Sua despensa está vazia. Adicione produtos para ver as categorias.</Text>
            ) : (
              <View style={styles.catGrid}>
                {dash.categorias.map((cat) => (
                  <View key={cat.label} style={styles.catCard}>
                    <MaterialCommunityIcons name={cat.icon as any} size={28} color={COLORS.green} />
                    <Text style={styles.catLabel}>{cat.label}</Text>
                    <Text style={styles.catCount}>{cat.count} {cat.count === 1 ? 'item' : 'itens'}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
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
