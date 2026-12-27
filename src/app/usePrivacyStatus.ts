import { getKey, useKeysVersion } from '../ai/credentials/keys';
import { PROVIDERS } from '../ai/providers/registry';
import { useAsrRoute } from '../asr/route';
import { privacyStatus, type PrivacyStatus } from '../core/privacy-status';
import { AI_TASKS } from '../ai/routing';
import { routedSettings, useAiSettings } from './AiOptions';

/** Estado real do que sai do computador agora (#153), atualizado quando a rota, a chave ou a autorização mudam. */
export function usePrivacyStatus(): PrivacyStatus {
  const route = useAsrRoute();
  const ai = useAiSettings();
  useKeysVersion();
  const tasks = AI_TASKS.map(task => routedSettings(ai, task));
  const providers = [...new Set(tasks.flatMap(t =>
    t.mode === 'provedor' && t.provider && t.remote ? [t.provider] : []
  ))];
  const enabled = providers.filter(id => getKey(id) && ai.consent.includes(id));
  const first = enabled[0] ?? providers[0];
  return privacyStatus({
    asr: {
      kind: route.kind,
      providerName: route.provider ? PROVIDERS[route.provider].name : null,
      keyOpen: !!route.provider && !!getKey(route.provider),
      audioConsent: !!route.provider && route.audioConsent.includes(route.provider),
      fallbackLocal: route.fallbackLocal,
    },
    text: {
      kind: first ? 'provedor' : tasks.some(t => t.mode === 'local') ? 'local' : 'regras',
      providerName: enabled.length ? enabled.map(id => PROVIDERS[id].name).join(', ') : first ? PROVIDERS[first].name : null,
      keyOpen: !!first && !!getKey(first),
      textConsent: !!first && ai.consent.includes(first),
    },
  });
}
