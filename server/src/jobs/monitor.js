import { config } from '../config.js';
import { syncAllCompetitors } from '../services/syncService.js';

let interval;

export function startMonitor() {
  if (interval) {
    return interval;
  }

  interval = setInterval(async () => {
    try {
      await syncAllCompetitors();
    } catch (error) {
      // Keep monitor alive even on transient sync errors.
      console.error('[monitor] sync error', error.message);
    }
  }, config.pollIntervalMs);

  return interval;
}

export function stopMonitor() {
  if (interval) {
    clearInterval(interval);
    interval = null;
  }
}
