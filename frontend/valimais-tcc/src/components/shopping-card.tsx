import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/theme';
import { ShoppingItem, ShoppingItemRow } from '@/components/shopping-item';

interface ShoppingCardProps {
  items: ShoppingItem[];
  onRemove: (id: string) => void;
  minLines?: number;
}

const ALTURAS_DENTES = [9, 14, 8, 12, 10, 15, 7, 13, 9, 11];
const LARGURA_DENTE = 14;

// borda inferior rasgada, como uma folha arrancada de bloco: triangulos com contorno
function BordaRasgada() {
  const [largura, setLargura] = useState(0);
  const qtd = largura > 0 ? Math.ceil(largura / LARGURA_DENTE) : 0;
  const w = qtd > 0 ? largura / qtd : 0;

  return (
    <View style={styles.tearWrap} onLayout={e => setLargura(e.nativeEvent.layout.width)}>
      {Array.from({ length: qtd }).map((_, i) => {
        const h = ALTURAS_DENTES[i % ALTURAS_DENTES.length];
        return (
          <View key={i} style={{ width: w, height: h }}>
            {/* contorno */}
            <View style={[styles.tooth, { borderLeftWidth: w / 2, borderRightWidth: w / 2, borderTopWidth: h, borderTopColor: COLORS.creamBorder }]} />
            {/* preenchimento, 1px acima para sobrar so o contorno */}
            <View style={[styles.tooth, { position: 'absolute', top: -1, borderLeftWidth: w / 2, borderRightWidth: w / 2, borderTopWidth: h, borderTopColor: COLORS.cream }]} />
          </View>
        );
      })}
    </View>
  );
}

export function ShoppingCard({ items, onRemove, minLines = 11 }: ShoppingCardProps) {
  const emptyLinesCount = Math.max(0, minLines - items.length);
  const emptyLines = Array.from({ length: emptyLinesCount });

  return (
    <View style={styles.wrapper}>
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
      <BordaRasgada />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: COLORS.creamBorder,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  tearWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    height: 15,
    marginTop: -1,
  },
  tooth: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderStyle: 'solid',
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
