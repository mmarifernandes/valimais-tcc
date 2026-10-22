import AsyncStorage from '@react-native-async-storage/async-storage';
import { cancelarNotificacoes } from './notificacoes';

const TOKEN_KEY = '@valimais:token';
const USUARIO_KEY = '@valimais:usuario';

export const salvarToken = (token: string) => AsyncStorage.setItem(TOKEN_KEY, token);
export const obterToken = () => AsyncStorage.getItem(TOKEN_KEY);
export const removerToken = () => AsyncStorage.removeItem(TOKEN_KEY);

export const salvarUsuario = (usuario: object) =>
  AsyncStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
export const obterUsuario = async () => {
  const data = await AsyncStorage.getItem(USUARIO_KEY);
  return data ? JSON.parse(data) : null;
};
export const removerUsuario = () => AsyncStorage.removeItem(USUARIO_KEY);

export const logout = async () => {
  await cancelarNotificacoes();
  await removerToken();
  await removerUsuario();
};
