import { useSyncExternalStore } from 'react';
import { teachingFlags } from '@/services/teachingFlags';

/** Subscribes a component to the Teaching Panel switches (services/teachingFlags.js). */
export function useTeachingFlags() {
  return useSyncExternalStore(teachingFlags.subscribe, teachingFlags.get);
}
