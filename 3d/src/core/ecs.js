// Lightweight miniplex ECS registry tracking live region entities for uniform lifecycle & leak verification
import { World } from 'miniplex';

export const ecsWorld = new World();
export const liveZombies = ecsWorld.with('kind', 'zombie');
export const liveWildlife = ecsWorld.with('kind', 'animal');
export const liveContainers = ecsWorld.with('kind', 'container');

export function clearEcsWorld() {
  for (const e of [...ecsWorld.entities]) {
    ecsWorld.remove(e);
  }
}

export function ecsStats() {
  return {
    total: ecsWorld.size,
    zombies: liveZombies.size,
    wildlife: liveWildlife.size,
    containers: liveContainers.size,
  };
}
