import { useState, useCallback, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar, Modal, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { Header } from '@/components/header';
import { NavBar } from '@/components/navbar';
import { ShoppingItem } from '@/components/shopping-item';
import { ShoppingCard } from '@/components/shopping-card';
import { PageHeader } from '@/components/page-header';
import {
  listarListaDeCompras,
  adicionarNaLista,
  removerDaLista,
  ItemLista,
} from '@/services/api';

function mapearParaShoppingItem(item: ItemLista): ShoppingItem {
  return {
    id: String(item.id),
    name: item.nome,
    quantity: item.quantidade,
    observation: item.observacao ?? undefined,
  };
}

const NOVO_PREFIXO = 'novo-';

export default function ListaScreen() {
  const navigation = useNavigation();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [removidos, setRemovidos] = useState<number[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('1');
  const [newItemObs, setNewItemObs] = useState('');

  const alterada = removidos.length > 0 || items.some(i => i.id.startsWith(NOVO_PREFIXO));
  const alteradaRef = useRef(false);
  alteradaRef.current = alterada;

  async function carregarLista() {
    try {
      const { itens } = await listarListaDeCompras();
      setItems(itens.map(mapearParaShoppingItem));
      setRemovidos([]);
    } catch (err) {
      console.error('Erro ao carregar lista de compras:', err);
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (!alteradaRef.current) carregarLista();
      else setCarregando(false);
    }, []),
  );

  useEffect(() => {
    return navigation.addListener('beforeRemove', (e) => {
      if (!alteradaRef.current) return;
      e.preventDefault();
      Alert.alert('Alterações não salvas', 'Deseja sair sem salvar a lista de compras?', [
        { text: 'Continuar editando', style: 'cancel' },
        { text: 'Sair sem salvar', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
      ]);
    });
  }, [navigation]);

  // remove um item da lista 
  function handleRemoveItem(id: string) {
    if (!id.startsWith(NOVO_PREFIXO)) setRemovidos(prev => [...prev, Number(id)]);
    setItems(prev => prev.filter(item => item.id !== id));
  }

  // adiciona um novo item na lista 
  function handleAddItem() {
    if (!newItemName.trim()) {
      Alert.alert('Atenção', 'Informe o nome do produto.');
      return;
    }

    const qty = parseInt(newItemQty, 10);
    const validQty = isNaN(qty) || qty <= 0 ? 1 : qty;

    setItems(prev => [
      ...prev,
      {
        id: `${NOVO_PREFIXO}${Date.now()}`,
        name: newItemName.trim(),
        quantity: validQty,
        observation: newItemObs.trim() || undefined,
      },
    ]);
    setNewItemName('');
    setNewItemQty('1');
    setNewItemObs('');
    setModalVisible(false);
  }

  // apaga todos os itens da lista
  function handleClearList() {
    if (items.length === 0) return;

    Alert.alert(
      'Limpar Lista',
      'Deseja apagar todos os itens da lista de compras?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => {
            const gravados = items.filter(i => !i.id.startsWith(NOVO_PREFIXO)).map(i => Number(i.id));
            setRemovidos(prev => [...prev, ...gravados]);
            setItems([]);
          },
        },
      ]
    );
  }

  //  remove o que foi tirado e adiciona o que é novo
  async function handleSaveList() {
    if (!alterada) {
      Alert.alert('Lista de compras', 'Não há alterações para salvar.');
      return;
    }

    setSalvando(true);
    try {
      for (const id of removidos) {
        try {
          await removerDaLista(id);
        } catch (err) {
          console.warn('Item já não existia na lista:', id, err);
        }
      }
      for (const item of items.filter(i => i.id.startsWith(NOVO_PREFIXO))) {
        await adicionarNaLista({
          nome: item.name,
          quantidade: item.quantity,
          observacao: item.observation,
        });
      }
      Alert.alert('Sucesso', 'Lista de compras salva com sucesso!');
    } catch (err) {
      console.error('Erro ao salvar a lista:', err);
      Alert.alert('Erro', 'Não foi possível salvar toda a lista. Confira os itens e tente novamente.');
    } finally {
      await carregarLista();
      setSalvando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <Header />
      <PageHeader title="Lista de Compras" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* título e subtítulo */}
        <Text style={styles.title}>Lista de Compras</Text>
        <Text style={styles.subtitle}>Os produtos que você precisa comprar. Toque em Salvar para gravar as alterações.</Text>

        {/* botão adicionar */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.addBtnText}>Adicionar</Text>
          <MaterialCommunityIcons name="plus" size={20} color={COLORS.white} />
        </TouchableOpacity>

        {/* bloco de notas com os produtos */}
        {carregando ? (
          <ActivityIndicator color={COLORS.green} style={{ marginVertical: 32 }} />
        ) : (
          <ShoppingCard items={items} onRemove={handleRemoveItem} minLines={11} />
        )}

        {/* botões de ação na parte inferior */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleClearList}
            activeOpacity={0.85}
          >
            <Text style={styles.actionBtnText}>Apagar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveBtn, (salvando || !alterada) && { opacity: 0.6 }]}
            onPress={handleSaveList}
            activeOpacity={0.85}
            disabled={salvando}
          >
            <Text style={styles.actionBtnText}>{salvando ? 'Salvando...' : 'Salvar'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* modal para adicionar produto */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setNewItemName('');
          setNewItemQty('1');
          setNewItemObs('');
          setModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Produto</Text>
              <TouchableOpacity
                onPress={() => {
                  setNewItemName('');
                  setNewItemQty('1');
                  setNewItemObs('');
                  setModalVisible(false);
                }}
              >
                <MaterialCommunityIcons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nome do produto</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Arroz"
              placeholderTextColor={COLORS.textSecondary}
              value={newItemName}
              onChangeText={setNewItemName}
              autoFocus
            />

            <Text style={styles.inputLabel}>Quantidade</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
              value={newItemQty}
              onChangeText={setNewItemQty}
            />

            <Text style={styles.inputLabel}>Observação (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Marca específica, detalhes..."
              placeholderTextColor={COLORS.textSecondary}
              value={newItemObs}
              onChangeText={setNewItemObs}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelModalBtn}
                onPress={() => {
                  setNewItemName('');
                  setNewItemQty('1');
                  setNewItemObs('');
                  setModalVisible(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelModalText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmModalBtn}
                onPress={handleAddItem}
                activeOpacity={0.85}
              >
                <Text style={styles.confirmModalText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <NavBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  // cabeçalho
  title: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 28,
    color: COLORS.black,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 14,
  },

  // botão adicionar
  addBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.green,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  addBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  // botões de ação
  actionRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 10,
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: COLORS.red,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.green,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  actionBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  // modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 18,
    color: COLORS.black,
  },
  inputLabel: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 6,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: COLORS.lightGray,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.black,
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  cancelModalBtn: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelModalText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  confirmModalBtn: {
    flex: 1,
    backgroundColor: COLORS.green,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmModalText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 14,
    color: COLORS.white,
  },
});
