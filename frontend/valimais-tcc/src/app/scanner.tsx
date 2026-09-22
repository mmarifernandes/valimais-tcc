import { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export default function ScannerScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const cameraRef = useRef(null);

  // solicita permissão se ainda não foi concedida
  if (!permission) {
    return <View style={styles.fill} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <MaterialCommunityIcons name="camera-off" size={64} color={COLORS.lightGray} />
        <Text style={styles.permissionTitle}>Câmera bloqueada</Text>
        <Text style={styles.permissionSub}>Precisamos de acesso à câmera para escanear produtos.</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Permitir acesso</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  function handleBarCodeScanned({ data }: { data: string }) {
    if (scanned) return;
    setScanned(true);
    // TODO: processar o código de barras
    alert(`Código lido: ${data}`);
  }

  return (
    <View style={styles.fill}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <CameraView
        ref={cameraRef}
        style={styles.fill}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['ean13'] }}
      >
        <View style={styles.overlay}>

          <SafeAreaView edges={['top']} style={styles.topBar}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.white} />
              <Text style={styles.backText}>Voltar</Text>
            </TouchableOpacity>
          </SafeAreaView>

          <View style={styles.viewfinderArea}>
            <View style={styles.viewfinder}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            <Text style={styles.hint}>
              Posicione o código de barras do{'\n'}produto ao centro.
            </Text>
          </View>

          {/* botão da câmera */}
          <View style={styles.bottomBar}>
            <TouchableOpacity
              style={[styles.captureBtn, scanned && styles.captureBtnScanned]}
              onPress={() => setScanned(false)}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons
                name={scanned ? 'refresh' : 'camera'}
                size={32}
                color={COLORS.green}
              />
            </TouchableOpacity>
          </View>

        </View>
      </CameraView>
    </View>
  );
}

const CORNER = 28;
const CORNER_W = 4;

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: '#000',
  },

  permissionContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  permissionTitle: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 20,
    color: COLORS.black,
    marginTop: 8,
  },
  permissionSub: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  permissionBtn: {
    marginTop: 16,
    backgroundColor: COLORS.green,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
  },
  permissionBtnText: {
    fontFamily: 'Roboto_700Bold',
    fontSize: 15,
    color: COLORS.white,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'space-between',
  },

  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  backText: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 16,
    color: COLORS.white,
  },

  viewfinderArea: {
    alignItems: 'center',
    gap: 24,
  },
  viewfinder: {
    width: 240,
    height: 160,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: COLORS.green,
  },
  cornerTL: {
    top: 0, left: 0,
    borderTopWidth: CORNER_W, borderLeftWidth: CORNER_W,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 0, right: 0,
    borderTopWidth: CORNER_W, borderRightWidth: CORNER_W,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 0, left: 0,
    borderBottomWidth: CORNER_W, borderLeftWidth: CORNER_W,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 0, right: 0,
    borderBottomWidth: CORNER_W, borderRightWidth: CORNER_W,
    borderBottomRightRadius: 4,
  },
  hint: {
    fontFamily: 'Roboto_400Regular',
    fontSize: 14,
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 20,
  },

  bottomBar: {
    alignItems: 'center',
    paddingBottom: 48,
  },
  captureBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  captureBtnScanned: {
    backgroundColor: '#EEF7E8',
  },
});
