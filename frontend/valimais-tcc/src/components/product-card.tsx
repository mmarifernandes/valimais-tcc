import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, getCategoryIcon } from '@/constants/theme';

export type ProductStatus = 'ok' | 'expira_breve' | 'expirado' | 'consumido' | 'descartado';

export interface Product {
  id: string;
  name: string;
  category?: string;
  categoryIcon?: string;
  quantity: number;
  unit: string;
  validade: string;
  status: ProductStatus;
  imageUrl?: string;
}

interface ProductCardProps {
  product: Product;
  onMarkAs: (id: string, status: ProductStatus) => void;
  onDelete: (id: string) => void;
}

const STATUS_CONFIG: Record<ProductStatus, { label: string; bg: string; text: string }> = {
  ok: { label: 'Ok', bg: COLORS.greenLight, text: COLORS.green },
  expira_breve: { label: 'Expira em breve', bg: COLORS.yellowLight, text: COLORS.yellow },
  expirado: { label: 'Expirado', bg: COLORS.redLight, text: COLORS.red },
  consumido: { label: 'Consumido', bg: COLORS.greenLight, text: COLORS.green },
  descartado: { label: 'Descartado', bg: '#EEEEEE', text: '#616161' },
};

export function ProductCard({ product, onMarkAs, onDelete }: ProductCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const status = STATUS_CONFIG[product.status];
  const categoryIcon = product.categoryIcon || getCategoryIcon(product.category);

  function navigateToDetail() {
    router.push({
      pathname: '/produto-detalhe',
      params: {
        id: product.id,
        name: product.name,
        brand: (product as any).brand ?? '',
        category: product.category ?? '',
        quantity: String(product.quantity),
        unit: product.unit,
        validade: product.validade,
        status: product.status,
        imageUrl: product.imageUrl ?? '',
        ingredients: ((product as any).ingredients as string[] | undefined)?.join(',') ?? '',
        allergens: ((product as any).allergens as string[] | undefined)?.join(',') ?? '',
      },
    });
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardPressable}
        onPress={navigateToDetail}
        activeOpacity={0.75}
      >
        {/* imagem ou ícone do produto */}
        <View style={styles.imageBox}>
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <MaterialCommunityIcons name="food-apple" size={36} color={COLORS.green} />
          )}
        </View>

        {/* informações */}
        <View style={styles.info}>
          <View style={styles.categoryRow}>
            <Text style={styles.name}>{product.name}</Text>
            {product.category ? (
              <View style={styles.categoryRow}>
                <MaterialCommunityIcons
                  name={categoryIcon as any}
                  size={13}
                  color={COLORS.green}
                />
                <Text style={styles.detail}>{product.category}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.detail}>Qtd: {product.quantity} {product.unit}</Text>
          <Text style={styles.detail}>Validade: {product.validade}</Text>
        </View>

        {/* badge de status */}
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.text }]}>{status.label}</Text>
        </View>

      </TouchableOpacity>

      {/* três pontos  */}
      <TouchableOpacity style={styles.menuBtn} onPress={() => setMenuOpen(!menuOpen)} activeOpacity={0.7}>
        <MaterialCommunityIcons name="dots-vertical" size={20} color={COLORS.textSecondary} />
      </TouchableOpacity>

      {/* dropdown */}
      {menuOpen && (
        <View style={styles.dropdown}>
          {/* cabeçalho do dropdown com X para fechar */}
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownTitle}>Ações</Text>
            <TouchableOpacity onPress={() => setMenuOpen(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="close" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.dropdownItem} onPress={() => { onMarkAs(product.id, 'descartado'); setMenuOpen(false); }}>
            <MaterialCommunityIcons name="delete-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.dropdownText}>Descartado</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dropdownItem} onPress={() => { onMarkAs(product.id, 'consumido'); setMenuOpen(false); }}>
            <MaterialCommunityIcons name="check-circle-outline" size={18} color={COLORS.green} />
            <Text style={styles.dropdownText}>Consumido</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.dropdownItem} onPress={() => { onDelete(product.id); setMenuOpen(false); }}>
            <MaterialCommunityIcons name="close-circle-outline" size={18} color={COLORS.red} />
            <Text style={[styles.dropdownText, { color: COLORS.red }]}>Excluir</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    overflow: 'hidden',
  },
  cardPressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  imageBox: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#F0F9EA',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
    marginBottom: 2,
  },
  detail: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 10,
  },
  menuBtn: {
    padding: 4,
  },
  // Dropdown
  dropdown: {
    position: 'absolute',
    right: 8,
    top: 40,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    paddingVertical: 4,
    minWidth: 150,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 8,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dropdownTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 12,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  dropdownText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.black,
  },
  divider: {
    height: 0.5,
    backgroundColor: COLORS.lightGray,
    marginHorizontal: 10,
  },
});
