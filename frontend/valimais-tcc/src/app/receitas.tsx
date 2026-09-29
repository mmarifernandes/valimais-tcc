import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { PageHeader } from '@/components/page-header';

// dados mockados

const INGREDIENTS = [
  {
    id: '1',
    name: 'Tomate',
    expiresIn: 2,
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&q=80',
    selected: true,
  },
  {
    id: '2',
    name: 'Queijo Mussarela',
    expiresIn: 4,
    imageUrl: 'https://images.unsplash.com/photo-1631379578550-7038263db699?w=200&q=80',
    selected: true,
  },
  {
    id: '3',
    name: 'Ovos',
    expiresIn: 15,
    imageUrl: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&q=80',
    selected: false,
  },
  {
    id: '4',
    name: 'Pão de Forma',
    expiresIn: 7,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&q=80',
    selected: false,
  },
];

const SAVED_RECIPES = [
  {
    id: '1',
    name: 'Omelete de Legumes',
    description: 'Uma opção rápida e saudável para salvar os tomates que estão quase...',
    timeMin: 15,
    icon: 'silverware-fork-knife',
  },
  {
    id: '2',
    name: 'Sanduíche de Forno',
    description: 'Aproveite o pão de forma e o queijo para um lanche quente e...',
    timeMin: 15,
    icon: 'bread-slice',
  },
];

// screen

export default function ReceitasScreen() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState(INGREDIENTS);

  const allSelected = ingredients.every(i => i.selected);

  function toggleIngredient(id: string) {
    setIngredients(prev =>
      prev.map(i => (i.id === id ? { ...i, selected: !i.selected } : i))
    );
  }

  function toggleAll() {
    const next = !allSelected;
    setIngredients(prev => prev.map(i => ({ ...i, selected: next })));
  }

  function handleGenerate() {
    const selected = ingredients.filter(i => i.selected).map(i => i.name);
    if (selected.length === 0) {
      Alert.alert('Atenção', 'Selecione pelo menos um ingrediente.');
      return;
    }
    router.push('/receita-gerada');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header userName="SeuNome" />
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

        <ScrollView
          style={styles.ingredientScroll}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          <View style={styles.ingredientList}>
            {ingredients.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.ingredientRow}
                onPress={() => toggleIngredient(item.id)}
                activeOpacity={0.75}
              >
                <Image source={{ uri: item.imageUrl }} style={styles.ingredientThumb} />

                {/* info */}
                <View style={styles.ingredientInfo}>
                  <Text style={styles.ingredientName}>{item.name}</Text>
                  <View style={styles.expiryRow}>
                    <MaterialCommunityIcons
                      name="clock-alert-outline"
                      size={12}
                      color={item.expiresIn <= 3 ? COLORS.red : COLORS.green}
                    />
                    <Text
                      style={[
                        styles.expiryText,
                        { color: item.expiresIn <= 3 ? COLORS.red : COLORS.green },
                      ]}
                    >
                      Vence em {item.expiresIn} dias
                    </Text>
                  </View>
                </View>

                {/* checkbox */}
                <View style={[styles.checkbox, item.selected && styles.checkboxChecked]}>
                  {item.selected && (
                    <MaterialCommunityIcons name="check" size={14} color={COLORS.white} />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* botão gerar receita com IA */}
        <TouchableOpacity
          style={styles.generateBtn}
          onPress={handleGenerate}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="robot-outline" size={20} color={COLORS.white} />
          <Text style={styles.generateBtnText}>Gerar Receita com IA</Text>
        </TouchableOpacity>

        {/* receitas salvas */}
        <View style={styles.savedHeader}>
          <MaterialCommunityIcons name="lightbulb-outline" size={18} color={COLORS.yellow} />
          <Text style={styles.savedTitle}>Receitas Salvas</Text>
        </View>

        <View style={styles.recipeList}>
          {SAVED_RECIPES.map(recipe => (
            <View key={recipe.id} style={styles.recipeCard}>
              <View style={styles.recipeTop}>
                <Text style={styles.recipeName}>{recipe.name}</Text>
                <MaterialCommunityIcons
                  name={recipe.icon as any}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </View>

              <Text style={styles.recipeDescription}>{recipe.description}</Text>

              <View style={styles.recipeFooter}>
                <View style={styles.recipeTime}>
                  <MaterialCommunityIcons name="clock-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.recipeTimeText}>{recipe.timeMin} min</Text>
                </View>
                <TouchableOpacity
                  style={styles.verMaisBtn}
                  activeOpacity={0.75}
                  onPress={() => router.push('/receita-gerada')}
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
