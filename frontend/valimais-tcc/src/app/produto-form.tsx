import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { PageHeader } from '@/components/page-header';
import { NavBar } from '@/components/navbar';

// mode: 'cadastrar' | 'editar' | 'confirmar'

const MODE_TITLES: Record<string, string> = {
  cadastrar: 'Cadastrar Produto',
  editar: 'Editar Produto',
  confirmar: 'Confirmar Produto',
};

export default function ProdutoFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    mode: string;
    id?: string;
    name?: string;
    brand?: string;
    category?: string;
    quantity?: string;
    unit?: string;
    validade?: string;
    imageUrl?: string;
    ingredients?: string;
    allergens?: string;
  }>();

  const mode = params.mode ?? 'cadastrar';
  const isConfirm = mode === 'confirmar';
  const isEdit = mode === 'editar';
  const title = MODE_TITLES[mode] ?? 'Cadastrar Produto';

  // form state pré-preenchido se vier params
  const [nome, setNome] = useState(params.name ?? '');
  const [marca, setMarca] = useState(params.brand ?? '');
  const [categoria, setCategoria] = useState(params.category ?? '');
  const [quantidade, setQuantidade] = useState(Number(params.quantity ?? 1));
  // validade: confirmar nunca vem preenchida; editar sim
  const [validade, setValidade] = useState(isConfirm ? '' : (params.validade ?? ''));
  const [imageUrl] = useState(params.imageUrl ?? '');
  const [ingredients, setIngredients] = useState<string[]>(
    params.ingredients && params.ingredients !== ''
      ? params.ingredients.split(',').map(s => s.trim()).filter(Boolean)
      : []
  );
  const [allergens, setAllergens] = useState(params.allergens ?? '');
  const [newIngredient, setNewIngredient] = useState('');
  const [validadeError, setValidadeError] = useState(false);

  function addIngredient() {
    const val = newIngredient.trim();
    if (!val) return;
    setIngredients(prev => [...prev, val]);
    setNewIngredient('');
  }

  function removeIngredient(idx: number) {
    setIngredients(prev => prev.filter((_, i) => i !== idx));
  }

  function handleConfirm() {
    if (!validade.trim()) {
      setValidadeError(true);
      return;
    }
    setValidadeError(false);
    Alert.alert(
      'Sucesso',
      isEdit ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!',
      [{ text: 'OK', onPress: () => router.back() }]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <Header userName="SeuNome" />
      <PageHeader title={title} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* imagem do produto */}
          <View style={styles.imageBox}>
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.productImage} resizeMode="cover" />
            ) : (
              <MaterialCommunityIcons name="camera-outline" size={36} color={COLORS.lightGray} />
            )}
            <TouchableOpacity style={styles.editImageBtn} activeOpacity={0.75}>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          {/* nome do produto */}
          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabel}>
              <MaterialCommunityIcons name="tag-outline" size={14} color={COLORS.textSecondary} />
              <Text style={styles.label}>Nome do Produto</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Ex: Maçã Gala"
              placeholderTextColor={COLORS.lightGray}
              value={nome}
              onChangeText={setNome}
            />
          </View>

          {/* marca + categoria */}
          <View style={styles.row}>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <View style={styles.fieldLabel}>
                <MaterialCommunityIcons name="store-outline" size={14} color={COLORS.textSecondary} />
                <Text style={styles.label}>Marca</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: Fazenda Bela Vista"
                placeholderTextColor={COLORS.lightGray}
                value={marca}
                onChangeText={setMarca}
              />
            </View>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <View style={styles.fieldLabel}>
                <MaterialCommunityIcons name="shape-outline" size={14} color={COLORS.textSecondary} />
                <Text style={styles.label}>Categoria</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: Frutas e Hortaliças"
                placeholderTextColor={COLORS.lightGray}
                value={categoria}
                onChangeText={setCategoria}
              />
            </View>
          </View>

          {/* quantidade + validade */}
          <View style={styles.row}>
            {/* quantidade */}
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <View style={styles.fieldLabel}>
                <MaterialCommunityIcons name="package-variant-closed" size={14} color={COLORS.textSecondary} />
                <Text style={styles.label}>Quantidade</Text>
              </View>
              <View style={styles.counter}>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() => setQuantidade(q => Math.max(1, q - 1))}
                  activeOpacity={0.75}
                >
                  <Text style={styles.counterBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.counterValue}>{quantidade}</Text>
                <TouchableOpacity
                  style={[styles.counterBtn, styles.counterBtnGreen]}
                  onPress={() => setQuantidade(q => q + 1)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.counterBtnText, { color: COLORS.white }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* validade */}
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <View style={styles.fieldLabel}>
                <MaterialCommunityIcons name="calendar-outline" size={14} color={COLORS.textSecondary} />
                <Text style={styles.label}>
                  Data de Validade <Text style={styles.required}>*</Text>
                </Text>
              </View>
              <TextInput
                style={[styles.input, validadeError && styles.inputError]}
                placeholder="dd/mm/aaaa"
                placeholderTextColor={COLORS.lightGray}
                value={validade}
                onChangeText={t => { setValidade(t); setValidadeError(false); }}
                keyboardType="numeric"
              />
              {validadeError && (
                <Text style={styles.errorText}>Campo obrigatório</Text>
              )}
            </View>
          </View>

          {/* ingredientes */}
          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabel}>
              <MaterialCommunityIcons name="clipboard-list-outline" size={14} color={COLORS.textSecondary} />
              <Text style={styles.label}>Ingredientes</Text>
            </View>
            <View style={styles.tagRow}>
              {ingredients.map((ing, i) => (
                <View key={i} style={styles.tag}>
                  <Text style={styles.tagText}>{ing}</Text>
                  <TouchableOpacity onPress={() => removeIngredient(i)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                    <MaterialCommunityIcons name="close" size={12} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                style={styles.addTag}
                onPress={addIngredient}
                activeOpacity={0.75}
              >
                <TextInput
                  style={styles.addTagInput}
                  placeholder="+ Adicionar"
                  placeholderTextColor={COLORS.green}
                  value={newIngredient}
                  onChangeText={setNewIngredient}
                  onSubmitEditing={addIngredient}
                  returnKeyType="done"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* alérgenos */}
          <View style={styles.fieldGroup}>
            <View style={styles.fieldLabel}>
              <MaterialCommunityIcons name="alert-outline" size={14} color={COLORS.yellow} />
              <Text style={styles.label}>Alérgenos {!isEdit && '(Opcional)'}</Text>
            </View>
            <TextInput
              style={[styles.input, { minHeight: 44 }]}
              placeholder="Ex: Contém glúten, pode conter traços de leite..."
              placeholderTextColor={COLORS.lightGray}
              value={allergens}
              onChangeText={setAllergens}
              multiline
            />
          </View>

          {/* aviso automático (confirmar e editar) */}
          {(isConfirm || isEdit) && (
            <Text style={styles.autoInfo}>
              Informações extraídas automaticamente. Verifique a embalagem.
            </Text>
          )}

          {/* botões */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.btn, styles.btnCancel]}
              onPress={() => router.back()}
              activeOpacity={0.85}
            >
              <Text style={[styles.btnText, { color: COLORS.white }]}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnConfirm]}
              onPress={handleConfirm}
              activeOpacity={0.85}
            >
              <Text style={[styles.btnText, { color: COLORS.white }]}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <NavBar />
    </SafeAreaView>
  );
}

// styles

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 14,
  },

  // imagem
  imageBox: {
    width: 140,
    height: 140,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.green,
    alignSelf: 'center',
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.greenLight,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  editImageBtn: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: COLORS.green,
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // campos
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  label: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 13,
    color: COLORS.black,
  },
  required: {
    color: COLORS.red,
  },
  input: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputError: {
    borderColor: COLORS.red,
  },
  errorText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.red,
    marginTop: 2,
  },

  // linha de 2 campos
  row: {
    flexDirection: 'row',
    gap: 10,
  },

  // contador de quantidade
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: 10,
    overflow: 'hidden',
    alignSelf: 'flex-start',
    height: 46,
  },
  counterBtn: {
    width: 38,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
  },
  counterBtnGreen: {
    backgroundColor: COLORS.green,
  },
  counterBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  counterValue: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 16,
    color: COLORS.black,
    paddingHorizontal: 16,
  },

  // tags de ingredientes
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: 10,
    padding: 10,
    minHeight: 46,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.greenLight,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.black,
  },
  addTag: {
    justifyContent: 'center',
  },
  addTagInput: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 12,
    color: COLORS.green,
    padding: 0,
    minWidth: 80,
  },

  // aviso automático
  autoInfo: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },

  // botões
  btnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    borderRadius: 30,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCancel: {
    backgroundColor: COLORS.red,
  },
  btnConfirm: {
    backgroundColor: COLORS.green,
  },
  btnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
  },
});
