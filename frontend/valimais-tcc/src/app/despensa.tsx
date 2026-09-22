import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';

export default function DespensaScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header userName="SeuNome" />
      <View style={styles.center}>
        <Text style={styles.text}>Minha Despensa</Text>
        <Text style={styles.sub}>Em breve...</Text>
      </View>
      <NavBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: 'Roboto_700Bold', fontSize: 24, color: COLORS.black },
  sub: { fontFamily: 'Roboto_400Regular', fontSize: 14, color: COLORS.textSecondary, marginTop: 8 },
});
