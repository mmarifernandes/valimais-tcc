import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, getCategoryIcon } from '@/constants/theme';

export type ProductStatus = 'ativo' | 'expira_breve' | 'expirado' | 'consumido' | 'descartado';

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
  ativo: { label: 'Ativo', bg: COLORS.greenLight, text: COLORS.green },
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
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          {product.category ? (
            <View style={styles.categoryRow}>
              <MaterialCommunityIcons
                name={categoryIcon as any}
                size={13}
                color={COLORS.green}
              />
              <Text style={styles.categoryText} numberOfLines={1}>
                {product.category.length > 10
                  ? product.category.slice(0, 10) + '...'
                  : product.category}
              </Text>
            </View>
          ) : null}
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

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            {/* cabeçalho do menu com X para fechar */}
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle} numberOfLines={1}>
                Ações | {product.name}
              </Text>
              <TouchableOpacity
                onPress={() => setMenuOpen(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons name="close" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                onMarkAs(product.id, 'descartado');
                setMenuOpen(false);
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: '#F5F5F5' }]}>
                <MaterialCommunityIcons name="delete-outline" size={20} color={COLORS.textSecondary} />
              </View>
              <Text style={styles.dropdownText}>Marcar como Descartado</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                onMarkAs(product.id, 'consumido');
                setMenuOpen(false);
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: COLORS.greenLight }]}>
                <MaterialCommunityIcons name="check-circle-outline" size={20} color={COLORS.green} />
              </View>
              <Text style={styles.dropdownText}>Marcar como Consumido</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                onDelete(product.id);
                setMenuOpen(false);
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: COLORS.redLight }]}>
                <MaterialCommunityIcons name="close-circle-outline" size={20} color={COLORS.red} />
              </View>
              <Text style={[styles.dropdownText, { color: COLORS.red }]}>Excluir Produto</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
    marginBottom: 2,
  },
  categoryText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.green,
    lineHeight: 16,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginBottom: 4,
  },
  dropdownTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
    flex: 1,
    marginRight: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
  },
  divider: {
    height: 0.5,
    backgroundColor: COLORS.lightGray,
    marginVertical: 4,
  },
});
