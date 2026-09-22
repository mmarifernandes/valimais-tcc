import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/theme';

interface HeaderProps {
  userName?: string;
}

export function Header({ userName = 'SeuNome' }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>Olá, {userName}!</Text>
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
    // backgroundColor: COLORS.white,
  },
  greeting: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
  },
  logo: {
    width: 80,
    height: 40,
  },
});
