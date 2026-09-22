import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/theme';
import { ShoppingItem, ShoppingItemRow } from '@/components/shopping-item';

interface ShoppingCardProps {
  items: ShoppingItem[];
  onRemove: (id: string) => void;
  minLines?: number;
}

export function ShoppingCard({ items, onRemove, minLines = 11 }: ShoppingCardProps) {
  const emptyLinesCount = Math.max(0, minLines - items.length);
  const emptyLines = Array.from({ length: emptyLinesCount });

  return (
    <View style={styles.card}>
      {/* cabeçalho da tabela */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Produto</Text>
        <Text style={styles.headerQuantity}>Qntd.</Text>
      </View>

      {/* itens da lista */}
      {items.map((item, index) => (
        <ShoppingItemRow
          key={item.id}
          item={item}
          index={index + 1}
          onRemove={onRemove}
        />
      ))}

      {emptyLines.map((_, i) => (
        <View key={`empty-${i}`} style={styles.emptyLine} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cream,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.creamBorder,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.creamBorder,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
  },
  headerQuantity: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
    paddingRight: 26,
    textAlign: 'center',
  },
  emptyLine: {
    height: 38,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.creamBorder,
  },
});
