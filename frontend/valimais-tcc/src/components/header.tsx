import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '@/constants/theme';
import { useUsuario } from '@/hooks/use-usuario';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { logout } from '@/services/storage';

export function Header() {
  const usuario = useUsuario();
  const router = useRouter();

  async function handleLogout() {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/bem-vindo');
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.greeting}>Olá, {usuario?.nome ?? '...'}!</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn} activeOpacity={0.7}>
          <MaterialCommunityIcons name="logout" size={14} color={COLORS.textSecondary} />
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>
      <Image
        source={require('@/assets/images/logo-header.png')}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  left: {
    gap: 2,
  },
  greeting: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  logoutText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  logo: {
    width: 80,
    height: 40,
  },
});
