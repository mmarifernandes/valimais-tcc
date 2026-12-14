import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface StatCardProps {
  iconName: string;
  label: string;
  value: string | number;
  style?: ViewStyle;
}

export function StatCard({ iconName, label, value, style }: StatCardProps) {
  return (
    <View style={[styles.card, style]}>
      <MaterialCommunityIcons name={iconName as any} size={24} color={COLORS.green} style={styles.icon} />
      <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 72,
  },
  icon: {
    marginBottom: 4,
  },
  label: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 2,
  },
  value: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.green,
    textAlign: 'center',
  },
});
