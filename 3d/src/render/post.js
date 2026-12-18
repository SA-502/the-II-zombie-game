// Postprocessing stack powered by pmndrs/postprocessing (selective Bloom, ACES Filmic, Vignette, SMAA on high)
import * as THREE from 'three';
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
  SMAAEffect,
  SMAAPreset,
} from 'postprocessing';
import { SET, IS_TOUCH_ENV } from '../core/config.js';

let composer = null;
let bloomEffect = null;
let vignetteEffect = null;
let smaaEffect = null;
let effectPass = null;
let activeEnabled = false;
let initFailed = false;

export function initPostProcessing(renderer, scene, camera) {
  if (composer || initFailed) return composer;
  try {
    // postprocessing ToneMappingEffect applies ACES Filmic once at the end of the pipeline
    renderer.toneMapping = THREE.NoToneMapping;

    composer = new EffectComposer(renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: IS_TOUCH_ENV ? 0 : 2,
    });
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    bloomEffect = new BloomEffect({
      mipmapBlur: true,
      luminanceThreshold: 1.22,
      luminanceSmoothing: 0.25,
      intensity: IS_TOUCH_ENV ? 0.16 : 0.20,
      radius: 0.58,
    });

    vignetteEffect = new VignetteEffect({
      eskil: false,
      offset: 0.38,
      darkness: 0.28,
    });

    const toneEffect = new ToneMappingEffect({
      mode: ToneMappingMode.ACES_FILMIC,
    });

    const effects = [bloomEffect, vignetteEffect, toneEffect];
    if (!IS_TOUCH_ENV || SET.quality === 'high') {
      smaaEffect = new SMAAEffect({ preset: SMAAPreset.MEDIUM });
      effects.unshift(smaaEffect);
    }

    effectPass = new EffectPass(camera, ...effects);
    composer.addPass(effectPass);
    activeEnabled = SET.quality !== 'low';
    return composer;
  } catch (err) {
    console.warn('Postprocessing fallback to direct render:', err && err.message ? err.message : err);
    initFailed = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    composer = null;
    activeEnabled = false;
    return null;
  }
}

export function setPostQuality(quality, renderer) {
  if (initFailed || !composer) {
    if (renderer) renderer.toneMapping = THREE.ACESFilmicToneMapping;
    activeEnabled = false;
    return;
  }
  activeEnabled = quality !== 'low';
  if (activeEnabled) {
    renderer.toneMapping = THREE.NoToneMapping;
    if (bloomEffect) bloomEffect.intensity = quality === 'high' ? 0.20 : 0.14;
  } else {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
  }
}

export function resizePost(w, h) {
  if (composer) {
    try { composer.setSize(w, h, false); } catch (e) { /* safe */ }
  }
}

export function renderFrame(renderer, scene, camera, dt, darkAmt = 0) {
  if (activeEnabled && composer) {
    try {
      // Crisp daylight with zero sand washout; rich selective bloom and vignette during night & underground rooms
      if (bloomEffect) bloomEffect.intensity = (SET.quality === 'high' ? 0.18 : 0.12) + darkAmt * 0.44;
      if (vignetteEffect) vignetteEffect.darkness = 0.22 + darkAmt * 0.26;
      composer.render(dt);
      return true;
    } catch (e) {
      activeEnabled = false;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
    }
  }
  renderer.render(scene, camera);
  return false;
}

export function postStats() {
  return {
    active: activeEnabled && !!composer,
    failed: initFailed,
  };
}
