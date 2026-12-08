import * as THREE from 'three';

export interface AtmosphericSkyRig {
  mesh: THREE.Mesh;
  update: (
    timeHours: number,
    camX: number,
    camY: number,
    camZ: number,
    fogColorOut: THREE.Color,
    elapsedSec?: number,
    cloudCover?: number,
    overcast?: number
  ) => void;
  sunDirection: THREE.Vector3;
  sunColor: THREE.Color;
  hemiSkyColor: THREE.Color;
  hemiGroundColor: THREE.Color;
  dispose: () => void;
}

const _dayZenith = new THREE.Color(0x2764ab);
const _dayHorizon = new THREE.Color(0xa6c7e2);
const _duskZenith = new THREE.Color(0x212c56);
const _duskHorizon = new THREE.Color(0xe67c47);
const _nightZenith = new THREE.Color(0x050914);
const _nightHorizon = new THREE.Color(0x162442);

const _stormZenithDay = new THREE.Color(0x3a4350);
const _stormHorizonDay = new THREE.Color(0x5c6673);
const _stormZenithNight = new THREE.Color(0x0a0d14);
const _stormHorizonNight = new THREE.Color(0x181f2b);

const _sunDayCol = new THREE.Color(0xfff1d4);
const _sunDuskCol = new THREE.Color(0xff984f);
const _sunNightCol = new THREE.Color(0x8bb5f0);
const _sunStormCol = new THREE.Color(0x7c8796);

const _hemiSkyDay = new THREE.Color(0xa4cceb);
const _hemiSkyDusk = new THREE.Color(0xc98874);
const _hemiSkyNight = new THREE.Color(0x273b5e);
const _hemiSkyStorm = new THREE.Color(0x636e7c);

const _hemiGndDay = new THREE.Color(0x4f3e2d);
const _hemiGndDusk = new THREE.Color(0x36271d);
const _hemiGndNight = new THREE.Color(0x121720);

export function createAtmosphericSkyDome(): AtmosphericSkyRig {
  // Radius 42 sits comfortably inside every draw distance preset, while clip.xyww anchors depth to far plane
  const geo = new THREE.SphereGeometry(42, 32, 20);
  const zenithCol = _dayZenith.clone();
  const horizonCol = _dayHorizon.clone();
  const sunDir = new THREE.Vector3(0.45, 0.72, 0.35).normalize();
  const sunCol = _sunDayCol.clone();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZenithColor: { value: zenithCol },
      uHorizonColor: { value: horizonCol },
      uSunDir: { value: sunDir },
      uSunColor: { value: sunCol },
      uNightFactor: { value: 0 },
      uDuskFactor: { value: 0 },
      uTime: { value: 0 },
      uCloudCover: { value: 0.45 },
      uOvercast: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = clipPos.xyww;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNightFactor;
      uniform float uDuskFactor;
      uniform float uTime;
      uniform float uCloudCover;
      uniform float uOvercast;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbmClouds(vec2 p) {
        float v = 0.0;
        v += 0.56 * noise2(p);
        v += 0.30 * noise2(p * 2.13 + vec2(1.7, 9.2));
        v += 0.14 * noise2(p * 4.41 + vec2(5.1, 2.3));
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);
        float horizonBlend = pow(1.0 - h, 2.25);
        vec3 col = mix(uZenithColor, uHorizonColor, horizonBlend);

        // Solar / Lunar disc & atmospheric Mie glow (attenuated by overcast cloud cover)
        float clearSunMask = 1.0 - smoothstep(0.25, 0.85, uOvercast);
        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sunAmt, mix(13.0, 5.0, uDuskFactor)) * mix(0.52, 0.92, uDuskFactor) * (0.2 + 0.8 * clearSunMask);
        float disc = smoothstep(0.9972, 0.9994, sunAmt) * clearSunMask;
        col += uSunColor * (halo * (1.0 - uNightFactor * 0.7) + disc * mix(2.35, 0.95, uNightFactor));

        // Subtle horizon sunset band around solar azimuth
        vec2 dXZ = d.xz;
        vec2 sXZ = uSunDir.xz;
        float sunAzimuthGlow = 0.0;
        if (dot(dXZ, dXZ) > 1e-4 && dot(sXZ, sXZ) > 1e-4) {
          sunAzimuthGlow = pow(max(dot(normalize(dXZ), normalize(sXZ)), 0.0), 3.0);
        }
        col += vec3(0.5, 0.22, 0.09) * sunAzimuthGlow * horizonBlend * uDuskFactor * clearSunMask;

        // Crisp procedural stars at night above horizon when sky is clear/partly cloudy
        if (uNightFactor > 0.05 && d.y > 0.04 && uOvercast < 0.7) {
          vec2 starUv = floor(vec2(atan(d.z, d.x) * 44.0, d.y * 92.0));
          float n = hash21(starUv);
          if (n > 0.985) {
            float twinkle = 0.75 + 0.25 * sin(uTime * 2.2 + n * 120.0);
            float starIntensity = smoothstep(0.985, 0.999, n) * uNightFactor * smoothstep(0.04, 0.28, d.y) * twinkle * (1.0 - uOvercast);
            col += vec3(0.86, 0.91, 1.0) * starIntensity * 1.25;
          }
        }

        // Dynamic drifting procedural cloud layer driven by weather cover (zero extra draw calls)
        if (d.y > 0.015) {
          float speedMult = 1.0 + uOvercast * 0.9;
          vec2 cloudUv = (d.xz / (d.y + 0.19)) * 0.78 + vec2(uTime * 0.011 * speedMult, uTime * 0.0045 * speedMult);
          float cDensity = fbmClouds(cloudUv);
          float lo = mix(0.68, 0.26, clamp(uCloudCover, 0.0, 1.0));
          float hi = mix(0.92, 0.62, clamp(uCloudCover, 0.0, 1.0));
          float cloudMask = smoothstep(lo, hi, cDensity) * smoothstep(0.015, 0.22, d.y);
          vec3 clearCloud = mix(vec3(0.90, 0.93, 0.97), vec3(0.94, 0.64, 0.45), uDuskFactor);
          clearCloud = mix(clearCloud, vec3(0.14, 0.19, 0.30), uNightFactor);
          vec3 stormCloud = mix(vec3(0.27, 0.31, 0.37), vec3(0.08, 0.10, 0.14), uNightFactor);
          vec3 cloudBase = mix(clearCloud, stormCloud, uOvercast);
          vec3 cloudHighlight = uSunColor * (0.22 + 0.55 * pow(sunAmt, 3.0)) * (1.0 - uNightFactor * 0.72) * (1.0 - uOvercast * 0.82);
          col = mix(col, cloudBase + cloudHighlight, cloudMask * mix(0.68, 0.88, uOvercast) * mix(1.0, 0.62, uNightFactor));
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthFunc: THREE.LessEqualDepth,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  const hemiSkyColor = _hemiSkyDay.clone();
  const hemiGroundColor = _hemiGndDay.clone();
  const sunColor = _sunDayCol.clone();

  const update = (
    timeHours: number,
    camX: number,
    camY: number,
    camZ: number,
    fogColorOut: THREE.Color,
    elapsedSec = 0,
    cloudCover = 0.35,
    overcast = 0.0
  ) => {
    mesh.position.set(camX, camY, camZ);
    mat.uniforms.uTime.value = elapsedSec;
    mat.uniforms.uCloudCover.value = cloudCover;
    mat.uniforms.uOvercast.value = overcast;

    // Sun azimuth sweeps East -> South -> West between 05:30 and 20:30; moon arcs gently at night
    const isNight = timeHours >= 20.5 || timeHours < 5.5;
    let sunElev = 0.72;
    let azim = 0.65;
    let duskWeight = 0;
    let nightWeight = 0;

    if (!isNight) {
      const dayT = THREE.MathUtils.clamp((timeHours - 5.5) / 15.0, 0, 1); // 0=dawn, 0.5=noon, 1=sunset
      azim = THREE.MathUtils.lerp(-1.25, 1.25, dayT);
      sunElev = 0.14 + Math.sin(dayT * Math.PI) * 0.78;
      const edge = Math.min(dayT, 1 - dayT);
      duskWeight = THREE.MathUtils.smoothstep(0.22 - edge, 0, 0.22);
    } else {
      nightWeight = 1;
      if (timeHours >= 20.5 && timeHours < 21.5) {
        nightWeight = timeHours - 20.5;
        duskWeight = 1 - nightWeight;
      } else if (timeHours >= 4.5 && timeHours < 5.5) {
        nightWeight = 5.5 - timeHours;
        duskWeight = 1 - nightWeight;
      }
      sunElev = 0.55;
      azim = -0.6;
    }

    sunDir.set(Math.sin(azim), sunElev, Math.cos(azim) * 0.65).normalize();

    if (nightWeight > 0.001) {
      zenithCol.copy(_duskZenith).lerp(_nightZenith, nightWeight);
      horizonCol.copy(_duskHorizon).lerp(_nightHorizon, nightWeight);
      sunColor.copy(_sunDuskCol).lerp(_sunNightCol, nightWeight);
      hemiSkyColor.copy(_hemiSkyDusk).lerp(_hemiSkyNight, nightWeight);
      hemiGroundColor.copy(_hemiGndDusk).lerp(_hemiGndNight, nightWeight);
    } else {
      zenithCol.copy(_dayZenith).lerp(_duskZenith, duskWeight);
      horizonCol.copy(_dayHorizon).lerp(_duskHorizon, duskWeight);
      sunColor.copy(_sunDayCol).lerp(_sunDuskCol, duskWeight);
      hemiSkyColor.copy(_hemiSkyDay).lerp(_hemiSkyDusk, duskWeight);
      hemiGroundColor.copy(_hemiGndDay).lerp(_hemiGndDusk, duskWeight);
    }

    if (overcast > 0.001) {
      zenithCol.lerp(nightWeight > 0.5 ? _stormZenithNight : _stormZenithDay, overcast * 0.85);
      horizonCol.lerp(nightWeight > 0.5 ? _stormHorizonNight : _stormHorizonDay, overcast * 0.88);
      sunColor.lerp(_sunStormCol, overcast * 0.75);
      hemiSkyColor.lerp(_hemiSkyStorm, overcast * 0.72);
    }

    sunCol.copy(sunColor);
    mat.uniforms.uNightFactor.value = nightWeight;
    mat.uniforms.uDuskFactor.value = duskWeight;
    fogColorOut.copy(horizonCol);
  };

  return {
    mesh,
    update,
    sunDirection: sunDir,
    sunColor,
    hemiSkyColor,
    hemiGroundColor,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
