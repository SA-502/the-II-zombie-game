// Strategic Base Projects: Pickup Truck & Radio Tower
import * as THREE from 'three';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { propMesh, ensureProp } from '../assets/loader.js';
import { bagCount, bagTake } from '../inventory/containers.js';
import { itemName } from '../inventory/items.js';
import { scene } from '../render/pipeline.js';

export const PICKUP_STAGES = [
  { ar: 'هيكل وعجلات', en: 'Wheels & Chassis', req: { car_tire: 4, scrap: 8, nails: 6 } },
  { ar: 'المحرك والبطارية', en: 'Engine & Battery', req: { engine_part: 6, car_battery: 1, wire: 4, iron_ingot: 6 } },
];

export const RADIO_REQ = { antenna_part: 4, wire: 6, car_battery: 1, iron_ingot: 6, copper_ingot: 2 };

export const PROJECT_POS = {
  pickup: { x: -12, z: 8, yaw: 0.45 },
  radio: { x: 11, z: -8, yaw: -0.3 },
};

let projectGroup = null;
let projectCols = [];

export function clearProjectsVisuals() {
  if (projectGroup) {
    scene.remove(projectGroup);
    projectGroup = null;
  }
  for (const c of projectCols) c.dead = true;
  projectCols = [];
}

export function spawnProjectSites(addColliderFn, sitesList) {
  clearProjectsVisuals();
  if (S.regionId !== 'camp' || S.floorId !== 'surface') return;

  projectGroup = new THREE.Group();
  scene.add(projectGroup);

  const pk = S.projects.pickup;
  const pPos = PROJECT_POS.pickup;
  const pProp = pk.stage === 0 ? 'Prop_Pickup_Stage0' : pk.stage === 1 ? 'Prop_Pickup_Stage1' : 'Prop_Pickup_A';
  ensureProp(pProp);
  const pMesh = propMesh(pProp);
  pMesh.position.set(pPos.x, 0, pPos.z);
  pMesh.rotation.y = pPos.yaw;
  projectGroup.add(pMesh);
  const pCol = { x: pPos.x, z: pPos.z, r: 1.85, kind: 'project', dead: false };
  addColliderFn(pCol);
  projectCols.push(pCol);
  sitesList.push({ kind: 'project_pickup', x: pPos.x, z: pPos.z, r: 3.1 });

  const rd = S.projects.radio;
  const rPos = PROJECT_POS.radio;
  const rProp = rd.stage >= 1 ? 'Prop_RadioTower_Built' : 'Prop_RadioTower_Broken';
  const rMesh = propMesh(rProp);
  rMesh.position.set(rPos.x, 0, rPos.z);
  rMesh.rotation.y = rPos.yaw;
  projectGroup.add(rMesh);
  const rCol = { x: rPos.x, z: rPos.z, r: 1.0, kind: 'project', dead: false };
  addColliderFn(rCol);
  projectCols.push(rCol);
  sitesList.push({ kind: 'project_radio', x: rPos.x, z: rPos.z, r: 2.8 });
}

export function contributePickupPart(id) {
  const pk = S.projects.pickup;
  if (pk.stage >= 2) {
    if (id === 'gas_can' && pk.fuel < 100 && bagCount('gas_can') > 0) {
      bagTake('gas_can', 1);
      pk.fuel = Math.min(100, pk.fuel + 50);
      return true;
    }
    return false;
  }
  const st = PICKUP_STAGES[pk.stage];
  const need = st.req[id] || 0;
  const have = pk.parts[id] || 0;
  if (have >= need || bagCount(id) <= 0) return false;
  const take = Math.min(need - have, bagCount(id));
  bagTake(id, take);
  pk.parts[id] = have + take;
  if (Object.keys(st.req).every((k) => (pk.parts[k] || 0) >= st.req[k])) {
    pk.stage++;
    if (pk.stage === 2) {
      pk.fuel = 40;
      if (!S.unlockedRegions.includes('quarry_mine')) S.unlockedRegions.push('quarry_mine');
    }
  }
  return true;
}

export function contributeRadioPart(id) {
  const rd = S.projects.radio;
  if (rd.stage >= 1) return false;
  const need = RADIO_REQ[id] || 0;
  const have = rd.parts[id] || 0;
  if (have >= need || bagCount(id) <= 0) return false;
  const take = Math.min(need - have, bagCount(id));
  bagTake(id, take);
  rd.parts[id] = have + take;
  if (Object.keys(RADIO_REQ).every((k) => (rd.parts[k] || 0) >= RADIO_REQ[k])) {
    rd.stage = 1;
    if (!S.unlockedRegions.includes('sector_zero')) S.unlockedRegions.push('sector_zero');
  }
  return true;
}

export function scanRadioSignal(spawnEventFn, toastFn) {
  const rd = S.projects.radio;
  if (rd.stage < 1) return false;
  if (rd.lastScanDay === S.day) {
    if (toastFn) toastFn(tr(`شفرة المخبأ اليوم: ${rd.sectorCode}`, `Today's Sector Zero code: ${rd.sectorCode}`));
    return true;
  }
  rd.lastScanDay = S.day;
  rd.sectorCode = String(1000 + ((S.day * 731 + 193) % 9000));
  if (spawnEventFn) spawnEventFn();
  if (toastFn) toastFn(tr(`تم التقاط إشارة! الشفرة: ${rd.sectorCode} وظهر حدث على الخريطة`, `Signal locked! Code ${rd.sectorCode} & new event on map`), 'rare');
  return true;
}
