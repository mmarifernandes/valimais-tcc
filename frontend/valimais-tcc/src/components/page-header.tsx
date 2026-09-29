import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
}

export function PageHeader({ title, onBack, rightIcon, onRightPress }: PageHeaderProps) {
  const router = useRouter();

  function handleBack() {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
        <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.black} />
        <Text style={styles.title}>Voltar </Text>
      </TouchableOpacity>

      {rightIcon && onRightPress && (
        <TouchableOpacity onPress={onRightPress} activeOpacity={0.7} style={styles.rightBtn}>
          <MaterialCommunityIcons name={rightIcon as any} size={22} color={COLORS.green} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.background,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.black,
  },
  rightBtn: {
    padding: 4,
  },
});
