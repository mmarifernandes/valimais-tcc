import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  observation?: string;
}

interface ShoppingItemProps {
  item: ShoppingItem;
  index: number;
  onRemove: (id: string) => void;
}

export function ShoppingItemRow({ item, index, onRemove }: ShoppingItemProps) {
  return (
    <View style={styles.row}>
      {/* nome do produto com numeração e observação opcional */}
      <View style={styles.nameContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {index}. {item.name}
        </Text>
        {item.observation ? (
          <Text style={styles.observation} numberOfLines={1}>
            {item.observation}
          </Text>
        ) : null}
      </View>

      {/* quantidade */}
      <Text style={styles.quantity}>{item.quantity}</Text>

      {/* botão remover */}
      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => onRemove(item.id)}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="close" size={18} color={COLORS.red} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.creamBorder,
  },
  nameContainer: {
    flex: 1,
    paddingRight: 8,
  },
  name: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
  },
  observation: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  quantity: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
    minWidth: 32,
    textAlign: 'center',
  },
  removeBtn: {
    padding: 4,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
