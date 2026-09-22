import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface MenuCardProps {
  iconName: string;
  title: string;
  description: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export function MenuCard({ iconName, title, description, onPress, style }: MenuCardProps) {
  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.iconRow}>
        <MaterialCommunityIcons name={iconName as any} size={24} color={COLORS.green} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <View style={styles.arrowContainer}>
        <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.green} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.lightGray,
    borderWidth: 0.5,
    borderRadius: 12,
    padding: 14,
    flex: 1,
    shadowColor: '#00000070',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  iconRow: {
    marginBottom: 8,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.black,
    marginBottom: 4,
  },
  description: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 15,
  },
  arrowContainer: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
});
