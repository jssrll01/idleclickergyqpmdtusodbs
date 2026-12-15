import { useGame } from '../store/gameStore.js';

const s0 = useGame.getState();

export const session = {
  startedAt: Date.now(),
  lifetime0: s0.stats.lifetime,
  clicks0: s0.stats.clicks,
  upgrades0: s0.stats.upgradesBought,
};
