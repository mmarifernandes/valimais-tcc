import { useFonts, Roboto_400Regular, Roboto_700Bold } from '@expo-google-fonts/roboto';
import { COLORS } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { View, Text, Image, TouchableOpacity, StyleSheet, StatusBar, ActivityIndicator, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Roboto_400Regular,
    Roboto_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* titulo */}
      <Text style={styles.title}>Bem-vindo!</Text>

      {/* logo */}
      <Image
        source={require('@/assets/images/logo_comprida.png')}
        style={styles.logo}
        resizeMode='contain'
      />

      {/* descrição */}
      <Text style={styles.description}>
        Gerencie sua alimentação de forma inteligente. Escaneie produtos,
        organize sua lista de compras e cuide da sua alimentação com o ValiMais.
      </Text>

      {/* imagem */}
      <Image
        source={require('@/assets/images/landing_page_items.png')}
        style={styles.illustration}
        resizeMode="contain"
      />

      {/* botão iniciar */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push('/cadastro')}
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>Iniciar!</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 20,
  },
  title: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 22,
    color: COLORS.black,
    textAlign: 'center',
    marginTop: 8,
  },
  logo: {
    width: 200,
    height: 150,
  },
  description: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: '#444444',
    textAlign: 'center',
    lineHeight: 18,
  },
  illustration: {
    width: '100%',
    height: 290,
  },
  button: {
    backgroundColor: COLORS.red,
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
    marginBottom: 8,
  },
  buttonText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 18,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
});
