import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { PageHeader } from '@/components/page-header';

// dados mockados

const MOCK_RECIPE = {
  name: 'Omelete de Legumes',
  timeMin: 15,
  difficulty: 'Fácil',
  ingredients: [
    '3 Ovos orgânicos',
    'Tomate',
    'Queijo Mussarela',
    'Cebola e alho a gosto',
    'Sal, pimenta e azeite',
  ],
  steps: [
    {
      title: 'Preparo dos Vegetais',
      description:
        'Pique a abobrinha e o tomate em cubos pequenos. Pique finamente a cebola e o alho. Aqueça os talos ao desapar mais tortura.',
    },
    {
      title: 'Refogar',
      description:
        'Em uma frigideira antiaderente, aqueça um fio de azeite. Refogar a cebola e o alho até cozinhar. Adicionar a abobrinha e o tomate e refogar por 3 minutos.',
    },
    {
      title: 'Bater os Ovos',
      description:
        'Enquanto os vegetais refoguem, bata os ovos em uma tigela com um garfo. Tempere com sal e pimenta a gosto.',
    },
    {
      title: 'Finalização',
      description:
        'Despeje os ovos batidos sobre os vegetais na frigideira. Cozinhe em fogo baixo até as bordas firmarem. Dobre ao meio e sirva quente.',
    },
  ],
};

// screen

export default function ReceitaGeradaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ name?: string }>();
  const recipe = MOCK_RECIPE;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      <Header userName="SeuNome" />

      <PageHeader title="Receita Gerada" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* título da receita */}
        <Text style={styles.recipeTitle}>{recipe.name}</Text>

        {/* chips: tempo + dificuldade */}
        <View style={styles.chipsRow}>
          <View style={styles.chip}>
            <MaterialCommunityIcons name="clock-outline" size={14} color={COLORS.green} />
            <Text style={styles.chipText}>{recipe.timeMin} Minutos</Text>
          </View>
          <View style={styles.chip}>
            <MaterialCommunityIcons name="lightning-bolt" size={14} color={COLORS.green} />
            <Text style={styles.chipText}>{recipe.difficulty}</Text>
          </View>
        </View>

        {/* seção ingredientes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="basket-outline" size={18} color={COLORS.green} />
            <Text style={styles.sectionTitle}>Ingredientes</Text>
          </View>

          <View style={styles.ingredientsList}>
            {recipe.ingredients.map((ing, i) => (
              <View key={i} style={styles.ingredientItem}>
                <View style={styles.bullet} />
                <Text style={styles.ingredientText}>{ing}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* botão salvar receita */}
        <TouchableOpacity
          style={styles.saveBtn}
          activeOpacity={0.85}
          onPress={() => Alert.alert('Receita Salva!', `"${recipe.name}" foi salva com sucesso.`)}
        >
          <MaterialCommunityIcons name="bookmark-outline" size={20} color={COLORS.white} />
          <Text style={styles.saveBtnText}>Salvar Receita</Text>
        </TouchableOpacity>

        {/* seção modo de preparo */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="format-list-numbered" size={18} color={COLORS.black} />
            <Text style={[styles.sectionTitle, { color: COLORS.black }]}>Modo de Preparo</Text>
          </View>

          <View style={styles.stepsList}>
            {recipe.steps.map((step, i) => (
              <View key={i} style={styles.stepItem}>
                {/* número do passo */}
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>

                {/* conteúdo */}
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDescription}>{step.description}</Text>
                </View>
              </View>
            ))}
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
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  // título
  recipeTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 26,
    color: COLORS.black,
    marginTop: 16,
    marginBottom: 10,
    lineHeight: 32,
  },

  // chips tempo + dificuldade
  chipsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.greenLight,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 12,
    color: COLORS.green,
  },

  // seções genéricas
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.green,
  },

  // lista de ingredientes
  ingredientsList: {
    gap: 8,
    paddingLeft: 4,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.green,
  },
  ingredientText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
  },

  // botão salvar receita
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.green,
    borderRadius: 30,
    paddingVertical: 15,
    marginBottom: 24,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  // passos do modo de preparo
  stepsList: {
    gap: 16,
  },
  stepItem: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  stepNumberText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.white,
  },
  stepContent: {
    flex: 1,
    gap: 4,
  },
  stepTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
  },
  stepDescription: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
