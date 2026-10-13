import { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { PageHeader } from '@/components/page-header';
import {
  listarDespensa,
  listarReceitas,
  removerReceita,
  gerarReceitaComIA,
  ItemDespensa,
  ReceitaSalva,
} from '@/services/api';
import { diasParaVencer } from '@/utils/despensa';
import { receitaSalvaParaDetalhe } from '@/utils/receita';

const DIAS_ALERTA = 3;

type Ingrediente = { id: number; name: string; dias: number | null; imageUrl?: string };

// itens ativos da despensa e dentro da validade, os que vencem primeiro no topo (sem validade por último)
function itensParaIngredientes(itens: ItemDespensa[]): Ingrediente[] {
  return itens
    .filter(i => i.status !== 'consumido' && i.status !== 'descartado')
    .filter(i => { const d = diasParaVencer(i.validade); return d === null || d >= 0; })
    .map(i => ({
      id: i.id,
      name: i.Produto?.nome ?? 'Produto',
      dias: diasParaVencer(i.validade),
      imageUrl: i.Produto?.imagem_url ?? undefined,
    }))
    .sort((a, b) => (a.dias ?? Infinity) - (b.dias ?? Infinity));
}

function textoValidade(dias: number | null): string {
  if (dias === null) return 'Sem validade';
  if (dias === 0) return 'Vence hoje';
  return `Vence em ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

// screen

export default function ReceitasScreen() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState<Ingrediente[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [receitas, setReceitas] = useState<ReceitaSalva[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [gerando, setGerando] = useState(false);
  const selecaoInicialFeita = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        try {
          const [{ itens }, { receitas }] = await Promise.all([listarDespensa(), listarReceitas()]);
          if (!ativo) return;
          const lista = itensParaIngredientes(itens);
          setIngredients(lista);
          setReceitas(receitas);
          if (!selecaoInicialFeita.current) {
            // load e já marca os ingredientes que estão perto de vencer
            selecaoInicialFeita.current = true;
            setSelectedIds(new Set(lista.filter(i => i.dias !== null && i.dias <= DIAS_ALERTA).map(i => i.id)));
          } else {
            // mantêm a seleção só dos itens que ainda existem
            setSelectedIds(prev => new Set(lista.filter(i => prev.has(i.id)).map(i => i.id)));
          }
        } catch (err) {
          console.error('Erro ao carregar receitas:', err);
        } finally {
          if (ativo) setCarregando(false);
        }
      })();
      return () => { ativo = false; };
    }, []),
  );

  const allSelected = ingredients.length > 0 && ingredients.every(i => selectedIds.has(i.id));

  function toggleIngredient(id: number) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelectedIds(allSelected ? new Set() : new Set(ingredients.map(i => i.id)));
  }

  async function handleGenerate() {
    if (selectedIds.size === 0) {
      Alert.alert('Atenção', 'Selecione pelo menos um ingrediente.');
      return;
    }
    if (gerando) return;

    setGerando(true);
    try {
      const { receita } = await gerarReceitaComIA([...selectedIds]);
      router.push({ pathname: '/receita-gerada', params: { receita: JSON.stringify(receita) } });
    } catch (err: any) {
      console.error('Erro ao gerar receita:', err);
      Alert.alert('Não foi possível gerar a receita', err?.message ?? 'Tente novamente em instantes.');
    } finally {
      setGerando(false);
    }
  }

  function abrirReceita(r: ReceitaSalva) {
    router.push({
      pathname: '/receita-gerada',
      params: { receita: JSON.stringify(receitaSalvaParaDetalhe(r)), salva: '1' },
    });
  }

  function confirmarRemocao(r: ReceitaSalva) {
    Alert.alert('Remover receita', `Remover "${r.titulo}" das receitas salvas?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await removerReceita(r.id);
            setReceitas(prev => prev.filter(x => x.id !== r.id));
          } catch (err) {
            console.error('Erro ao remover receita:', err);
            Alert.alert('Erro', 'Não foi possível remover a receita.');
          }
        },
      },
    ]);
  }

  const receitasDetalhe = useMemo(
    () => receitas.map(r => ({ salva: r, detalhe: receitaSalvaParaDetalhe(r) })),
    [receitas],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header />
      <PageHeader title="Receitas" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* título + subtítulo */}
        <Text style={styles.title}>Gerar Receita</Text>
        <Text style={styles.subtitle}>
          Selecione os ingredientes disponíveis e deixe a inteligência artificial
          criar pratos deliciosos para evitar o desperdício.
        </Text>

        {/* ingredientes da despensa */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ingredientes da sua{'\n'}Despensa</Text>
          <TouchableOpacity onPress={toggleAll} activeOpacity={0.7}>
            <Text style={styles.selectAll}>
              {allSelected ? 'Desmarcar Todos' : 'Selecionar Todos'}
            </Text>
          </TouchableOpacity>
        </View>

        {carregando ? (
          <ActivityIndicator color={COLORS.green} style={{ marginVertical: 24 }} />
        ) : ingredients.length === 0 ? (
          <Text style={[styles.subtitle, { marginBottom: 20 }]}>
            Sua despensa está vazia. Adicione produtos para gerar receitas.
          </Text>
        ) : (
          <ScrollView
            style={styles.ingredientScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <View style={styles.ingredientList}>
              {ingredients.map(item => {
                const selected = selectedIds.has(item.id);
                const urgente = item.dias !== null && item.dias <= DIAS_ALERTA;
                const cor = item.dias === null ? COLORS.textSecondary : urgente ? COLORS.red : COLORS.green;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.ingredientRow}
                    onPress={() => toggleIngredient(item.id)}
                    activeOpacity={0.75}
                  >
                    {item.imageUrl ? (
                      <Image source={{ uri: item.imageUrl }} style={styles.ingredientThumb} />
                    ) : (
                      <View style={[styles.ingredientThumb, { alignItems: 'center', justifyContent: 'center' }]}>
                        <MaterialCommunityIcons name="package-variant" size={22} color={COLORS.green} />
                      </View>
                    )}

                    {/* info */}
                    <View style={styles.ingredientInfo}>
                      <Text style={styles.ingredientName}>{item.name}</Text>
                      <View style={styles.expiryRow}>
                        <MaterialCommunityIcons name="clock-alert-outline" size={12} color={cor} />
                        <Text style={[styles.expiryText, { color: cor }]}>{textoValidade(item.dias)}</Text>
                      </View>
                    </View>

                    {/* checkbox */}
                    <View style={[styles.checkbox, selected && styles.checkboxChecked]}>
                      {selected && (
                        <MaterialCommunityIcons name="check" size={14} color={COLORS.white} />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* botão gerar receita com IA */}
        <TouchableOpacity
          style={[styles.generateBtn, gerando && { opacity: 0.7 }]}
          onPress={handleGenerate}
          activeOpacity={0.85}
          disabled={gerando}
        >
          {gerando ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <MaterialCommunityIcons name="robot-outline" size={20} color={COLORS.white} />
          )}
          <Text style={styles.generateBtnText}>{gerando ? 'Gerando receita...' : 'Gerar Receita com IA'}</Text>
        </TouchableOpacity>

        {/* receitas salvas */}
        <View style={styles.savedHeader}>
          <MaterialCommunityIcons name="lightbulb-outline" size={18} color={COLORS.yellow} />
          <Text style={styles.savedTitle}>Receitas Salvas</Text>
        </View>

        <View style={styles.recipeList}>
          {!carregando && receitasDetalhe.length === 0 && (
            <Text style={styles.subtitle}>Você ainda não salvou nenhuma receita.</Text>
          )}
          {receitasDetalhe.map(({ salva, detalhe }) => (
            <View key={salva.id} style={styles.recipeCard}>
              <View style={styles.recipeTop}>
                <Text style={styles.recipeName}>{detalhe.name}</Text>
                <TouchableOpacity onPress={() => confirmarRemocao(salva)} hitSlop={8} activeOpacity={0.7}>
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.red} />
                </TouchableOpacity>
              </View>

              {detalhe.steps[0] && (
                <Text style={styles.recipeDescription} numberOfLines={2}>
                  {detalhe.steps[0].description}
                </Text>
              )}

              <View style={styles.recipeFooter}>
                <View style={styles.recipeTime}>
                  <MaterialCommunityIcons name="clock-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.recipeTimeText}>{detalhe.timeMin} min</Text>
                </View>
                <TouchableOpacity
                  style={styles.verMaisBtn}
                  activeOpacity={0.75}
                  onPress={() => abrirReceita(salva)}
                >
                  <Text style={styles.verMaisText}>Ver mais</Text>
                </TouchableOpacity>
              </View>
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
    lineHeight: 18,
    marginBottom: 20,
  },

  // header da seção de ingredientes
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.black,
    lineHeight: 22,
  },
  selectAll: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 12,
    color: COLORS.green,
    marginTop: 2,
  },

  // scroll e lista de ingredientes
  ingredientScroll: {
    maxHeight: 260,
    marginBottom: 20,
  },
  ingredientList: {
    gap: 8,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    padding: 10,
    gap: 12,
  },
  ingredientThumb: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: COLORS.greenLight,
  },
  ingredientInfo: {
    flex: 1,
    gap: 3,
  },
  ingredientName: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
  },
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expiryText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  checkboxChecked: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },

  // botão gerar receita
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.red,
    borderRadius: 30,
    paddingVertical: 15,
    marginBottom: 24,
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  generateBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  // receitas salvas
  savedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  savedTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
  },

  // cards de receita
  recipeList: {
    gap: 10,
  },
  recipeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    padding: 14,
    gap: 6,
  },
  recipeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipeName: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.black,
    flex: 1,
    marginRight: 8,
  },
  recipeDescription: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  recipeTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recipeTimeText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  verMaisBtn: {
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  verMaisText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 12,
    color: COLORS.green,
  },
});
