import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

interface AddProductModalProps {
  visible: boolean;
  onClose: () => void;
}

// popup "Adicionar Produto": escolhe entre ler o código de barras ou cadastrar manualmente
export function AddProductModal({ visible, onClose }: AddProductModalProps) {
  const router = useRouter();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={styles.card} activeOpacity={1}>
          {/* header do modal */}
          <View style={styles.header}>
            <Text style={styles.title}>Adicionar Produto</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Como você gostaria de adicionar um novo produto à sua despensa?
          </Text>

          {/* opção: scanner */}
          <TouchableOpacity
            style={styles.option}
            activeOpacity={0.8}
            onPress={() => {
              onClose();
              router.push('/scanner');
            }}
          >
            <View style={[styles.iconBox, { backgroundColor: COLORS.yellowLight }]}>
              <MaterialCommunityIcons name="barcode-scan" size={26} color={COLORS.yellow} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Escanear Código de Barras</Text>
              <Text style={styles.optionDesc}>Usar a câmera para adicionar rapidamente.</Text>
            </View>
          </TouchableOpacity>

          {/* opção: manual */}
          <TouchableOpacity
            style={styles.option}
            activeOpacity={0.8}
            onPress={() => {
              onClose();
              router.push({ pathname: '/produto-form', params: { mode: 'cadastrar' } });
            }}
          >
            <View style={[styles.iconBox, { backgroundColor: COLORS.background }]}>
              <MaterialCommunityIcons name="clipboard-edit-outline" size={26} color={COLORS.textSecondary} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Cadastro Manual</Text>
              <Text style={styles.optionDesc}>Preencher os dados do produto.</Text>
            </View>
          </TouchableOpacity>

          {/* botão cancelar */}
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 17,
    color: COLORS.black,
  },
  subtitle: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.lightGray,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 3,
  },
  optionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.black,
  },
  optionDesc: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  cancelBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.red,
    borderRadius: 20,
    marginTop: 4,
  },
  cancelText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 13,
    color: COLORS.white,
  },
});
