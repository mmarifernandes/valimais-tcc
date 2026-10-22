import { Platform } from 'react-native';
import type * as NotificationsTypes from 'expo-notifications';
import type { ItemDespensa } from './api';

let Notifications: typeof NotificationsTypes | null = null;
try {
  Notifications = require('expo-notifications');
} catch {
  Notifications = null;
  console.warn('[notificacoes] modulo nativo indisponivel (Expo Go ou build antigo): notificacoes desativadas.');
}

// avisa 1 semana e 1 dia antes do vencimento, sempre as 09:00 (horario local)
const ANTECEDENCIAS = [
  { dias: 7, sufixo: '7d', texto: 'vence em 1 semana' },
  { dias: 1, sufixo: '1d', texto: 'vence amanhã' },
] as const;
const HORA_AVISO = 9;
const CANAL = 'validade';
const MODO_TESTE = process.env.EXPO_PUBLIC_TESTE_NOTIFICACAO === '1';

const STATUS_INATIVOS = ['consumido', 'descartado'];

export async function configurarNotificacoes() {
  if (!Notifications) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Validade dos produtos',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    await Notifications.requestPermissionsAsync();
  }
}

const idNotificacao = (itemId: number, sufixo: string) => `validade-${itemId}-${sufixo}`;

export async function cancelarNotificacoesItem(itemId: number) {
  if (!Notifications) return;
  const N = Notifications;
  await Promise.all(
    ANTECEDENCIAS.map((a) =>
      N.cancelScheduledNotificationAsync(idNotificacao(itemId, a.sufixo)).catch(() => { }),
    ),
  );
}

// agenda os avisos de um item; datas que ja passaram sao ignoradas
export async function agendarNotificacoesItem(item: { id: number; nome: string; validade?: string | null }) {
  if (!Notifications) return;
  try {
    await cancelarNotificacoesItem(item.id);
    if (!item.validade) return;

    const [ano, mes, dia] = item.validade.split('-').map(Number);
    if (!ano || !mes || !dia) return;

    for (const a of ANTECEDENCIAS) {
      // modo de teste (EXPO_PUBLIC_TESTE_NOTIFICACAO=1): dispara em 30 s (aviso de 1 semana) e 60 s (aviso de 1 dia)
      const quando = MODO_TESTE
        ? new Date(Date.now() + (a.dias === 7 ? 30_000 : 60_000))
        : new Date(ano, mes - 1, dia - a.dias, HORA_AVISO, 0, 0);
      if (quando.getTime() <= Date.now()) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: idNotificacao(item.id, a.sufixo),
        content: {
          title: 'ValiMais',
          body: `${item.nome} ${a.texto}. Que tal aproveitar numa receita?`,
          data: { itemId: item.id },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quando, channelId: CANAL },
      });
    }
  } catch {
    // sem permissao ou falha ao agendar: nao deve impedir o uso do app
  }
}

export async function sincronizarNotificacoes(itens: ItemDespensa[]) {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const item of itens) {
      if (item.status && STATUS_INATIVOS.includes(item.status)) continue;
      await agendarNotificacoesItem({
        id: item.id,
        nome: item.Produto?.nome ?? 'Produto',
        validade: item.validade,
      });
    }
  } catch {
    // ignora
  }
}

export async function cancelarNotificacoes() {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // ignora
  }
}
