import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface CraftBridgeStageInfo {
  id: string;
  stepNumber: number;
  title: string;
  shortLabel: string;
  desc: string;
  metricLabel: string;
}

export const DEFAULT_CRAFTBRIDGE_STAGES: CraftBridgeStageInfo[] = [
  {
    id: 'trade-profile',
    stepNumber: 1,
    title: 'Trade Profile & Skills',
    shortLabel: 'Trade Profile',
    desc: 'Select service categories, years of experience, and verified work history.',
    metricLabel: '10 Craft Tracks',
  },
  {
    id: 'service-zone',
    stepNumber: 2,
    title: 'Service Zone & Radius',
    shortLabel: 'Service Zone',
    desc: 'Pin your primary city, postal region, and travel coverage radius.',
    metricLabel: 'Geo Coverage',
  },
  {
    id: 'document-vault',
    stepNumber: 3,
    title: 'Document Vault Upload',
    shortLabel: 'Document Vault',
    desc: 'Attach profile photo, Government ID, and trade licenses securely.',
    metricLabel: 'Encrypted KYC',
  },
  {
    id: 'admin-review',
    stepNumber: 4,
    title: 'Admin Review & Approval',
    shortLabel: 'Admin Review',
    desc: 'Track live status updates, respond to remarks, and unlock your badge.',
    metricLabel: 'Audit Verified',
  },
];

export interface MatteThemePalette {
  sceneBg: number;
  plinthTier1: number;
  plinthTier2: number;
  radarGroove: number;
  hubBase: number;
  pedestalBase: number;
  pedestalCap: number;
  trackInactive: number;
  spruce: number;
  spruceMint: number;
  terracotta: number;
  coral: number;
  charcoal: number;
  warmOak: number;
  paperCream: number;
  hemiSky: number;
  hemiGround: number;
  keyLight: number;
  fillLight: number;
  rimLight: number;
}

export const LIGHT_MATTE_PALETTE: MatteThemePalette = {
  sceneBg: 0xf2ede4,
  plinthTier1: 0xe4ddd2,
  plinthTier2: 0xfaf8f5,
  radarGroove: 0xd2c9bc,
  hubBase: 0xeae2d6,
  pedestalBase: 0xe9e1d5,
  pedestalCap: 0xffffff,
  trackInactive: 0xd6cdc0,
  spruce: 0x165b4a,
  spruceMint: 0x2da082,
  terracotta: 0xc24e2b,
  coral: 0xe06a46,
  charcoal: 0x2a2521,
  warmOak: 0xb8875a,
  paperCream: 0xfaf8f5,
  hemiSky: 0xfffcf7,
  hemiGround: 0xdcd3c5,
  keyLight: 0xfff8ef,
  fillLight: 0xf2ede4,
  rimLight: 0xe6f2ee,
};

export const DARK_MATTE_PALETTE: MatteThemePalette = {
  sceneBg: 0x121110,
  plinthTier1: 0x1c1a18,
  plinthTier2: 0x262320,
  radarGroove: 0x3a342e,
  hubBase: 0x2d2925,
  pedestalBase: 0x201d1a,
  pedestalCap: 0x332e29,
  trackInactive: 0x38322c,
  spruce: 0x2da082,
  spruceMint: 0x45b597,
  terracotta: 0xe06a46,
  coral: 0xc24e2b,
  charcoal: 0xebe4da,
  warmOak: 0xc89566,
  paperCream: 0xe8e1d7,
  hemiSky: 0xfaf8f5,
  hemiGround: 0x1c1a18,
  keyLight: 0xfff5eb,
  fillLight: 0x474038,
  rimLight: 0x2da082,
};

export function getMatteThemePalette(theme: 'light' | 'dark'): MatteThemePalette {
  return theme === 'dark' ? DARK_MATTE_PALETTE : LIGHT_MATTE_PALETTE;
}

export interface ThemeMaterials {
  plinthTier1: THREE.MeshStandardMaterial;
  plinthTier2: THREE.MeshStandardMaterial;
  radarGroove: THREE.MeshStandardMaterial;
  hubBase: THREE.MeshStandardMaterial;
  pedestalBase: THREE.MeshStandardMaterial;
  pedestalCap: THREE.MeshStandardMaterial;
  spruce: THREE.MeshStandardMaterial;
  spruceMint: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  coral: THREE.MeshStandardMaterial;
  charcoal: THREE.MeshStandardMaterial;
  warmOak: THREE.MeshStandardMaterial;
  paperCream: THREE.MeshStandardMaterial;
  stageRings: THREE.MeshStandardMaterial[];
  stageTracks: THREE.MeshStandardMaterial[];
  stagePips: THREE.MeshStandardMaterial[];
}

function matteMat(color: number, roughness = 0.8, metalness = 0.05): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
}

export function createThemeMaterials(palette: MatteThemePalette): ThemeMaterials {
  return {
    plinthTier1: matteMat(palette.plinthTier1, 0.87, 0.04),
    plinthTier2: matteMat(palette.plinthTier2, 0.84, 0.04),
    radarGroove: matteMat(palette.radarGroove, 0.86, 0.03),
    hubBase: matteMat(palette.hubBase, 0.82, 0.06),
    pedestalBase: matteMat(palette.pedestalBase, 0.84, 0.05),
    pedestalCap: matteMat(palette.pedestalCap, 0.74, 0.05),
    spruce: matteMat(palette.spruce, 0.75, 0.08),
    spruceMint: matteMat(palette.spruceMint, 0.74, 0.08),
    terracotta: matteMat(palette.terracotta, 0.75, 0.07),
    coral: matteMat(palette.coral, 0.73, 0.07),
    charcoal: matteMat(palette.charcoal, 0.8, 0.06),
    warmOak: matteMat(palette.warmOak, 0.78, 0.06),
    paperCream: matteMat(palette.paperCream, 0.77, 0.04),
    stageRings: [0, 1, 2, 3].map(() => matteMat(palette.radarGroove, 0.72, 0.08)),
    stageTracks: [0, 1, 2, 3].map(() => matteMat(palette.trackInactive, 0.78, 0.05)),
    stagePips: [0, 1, 2, 3].map(() => matteMat(palette.radarGroove, 0.72, 0.07)),
  };
}

export function applyPaletteToMaterials(
  mats: ThemeMaterials,
  palette: MatteThemePalette,
): void {
  mats.plinthTier1.color.setHex(palette.plinthTier1);
  mats.plinthTier2.color.setHex(palette.plinthTier2);
  mats.radarGroove.color.setHex(palette.radarGroove);
  mats.hubBase.color.setHex(palette.hubBase);
  mats.pedestalBase.color.setHex(palette.pedestalBase);
  mats.pedestalCap.color.setHex(palette.pedestalCap);
  mats.spruce.color.setHex(palette.spruce);
  mats.spruceMint.color.setHex(palette.spruceMint);
  mats.terracotta.color.setHex(palette.terracotta);
  mats.coral.color.setHex(palette.coral);
  mats.charcoal.color.setHex(palette.charcoal);
  mats.warmOak.color.setHex(palette.warmOak);
  mats.paperCream.color.setHex(palette.paperCream);
}

function enableShadows(mesh: THREE.Mesh, cast = true, receive = true): THREE.Mesh {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function createShieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.34);
  shape.quadraticCurveTo(0.18, 0.32, 0.25, 0.24);
  shape.lineTo(0.25, 0.02);
  shape.quadraticCurveTo(0.24, -0.18, 0, -0.32);
  shape.quadraticCurveTo(-0.24, -0.18, -0.25, 0.02);
  shape.lineTo(-0.25, 0.24);
  shape.quadraticCurveTo(-0.18, 0.32, 0, 0.34);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geom.center();
  return geom;
}

export function buildCentralHubEmblem(
  mats: ThemeMaterials,
): { hubGroup: THREE.Group; collarRing: THREE.Mesh } {
  const hubGroup = new THREE.Group();

  // Stepped circular base + chamfered diamond keystone pad
  const baseDisc = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.14, 40), mats.hubBase),
  );
  baseDisc.position.y = 0.07;
  hubGroup.add(baseDisc);

  const keystonePad = enableShadows(
    new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.09, 0.92, 4, 0.035), mats.pedestalCap),
  );
  keystonePad.position.y = 0.16;
  keystonePad.rotation.y = Math.PI / 4;
  hubGroup.add(keystonePad);

  // Rotating subtle collar ring around hub
  const collarRing = enableShadows(
    new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.022, 14, 56), mats.radarGroove),
    false,
    true,
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.025;
  hubGroup.add(collarRing);

  // 4 architectural corner piers + crossed double arches (reads clearly from all 360° angles)
  const pierGeo = new RoundedBoxGeometry(0.15, 0.42, 0.15, 4, 0.036);
  const pierOffsets: [number, number][] = [
    [-0.36, -0.36],
    [0.36, -0.36],
    [-0.36, 0.36],
    [0.36, 0.36],
  ];
  pierOffsets.forEach(([px, pz]) => {
    const pier = enableShadows(new THREE.Mesh(pierGeo, mats.pedestalBase));
    pier.position.set(px, 0.39, pz);
    hubGroup.add(pier);
  });

  // Primary & perpendicular CraftBridge arches forming a matte cross-vault pavilion
  const archGeo = new THREE.TorusGeometry(0.46, 0.068, 16, 42, Math.PI);
  const archX = enableShadows(new THREE.Mesh(archGeo, mats.spruce));
  archX.position.set(0, 0.54, 0);
  archX.rotation.y = Math.PI / 4;
  hubGroup.add(archX);

  const archZ = enableShadows(new THREE.Mesh(archGeo, mats.spruceMint));
  archZ.position.set(0, 0.54, 0);
  archZ.rotation.y = -Math.PI / 4;
  hubGroup.add(archZ);

  // Terracotta Keystone Wedge crown uniting the crossed arches
  const keystoneCrown = enableShadows(
    new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.22, 0.24, 4, 0.045), mats.terracotta),
  );
  keystoneCrown.position.set(0, 1.02, 0);
  keystoneCrown.rotation.y = Math.PI / 4;
  hubGroup.add(keystoneCrown);

  const crownFinial = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.08, 24), mats.coral),
  );
  crownFinial.position.set(0, 1.16, 0);
  hubGroup.add(crownFinial);

  // Central octagonal verification core column inside the pavilion
  const corePillar = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.38, 8), mats.paperCream),
  );
  corePillar.position.set(0, 0.38, 0);
  hubGroup.add(corePillar);

  const coreBand = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.075, 8), mats.terracotta),
  );
  coreBand.position.set(0, 0.44, 0);
  hubGroup.add(coreBand);

  return { hubGroup, collarRing };
}

export function buildStageTotem(stageIndex: number, mats: ThemeMaterials): THREE.Group {
  const totem = new THREE.Group();

  switch (stageIndex) {
    case 0: {
      // Stage 0: Trade Profile & Skills — Rounded profile card + avatar seal + skill bars + mallet badge
      const slab = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.56, 0.13, 4, 0.045), mats.paperCream),
      );
      slab.position.set(0, 0.34, 0);
      totem.add(slab);

      const frameHeader = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.145, 3, 0.03), mats.spruce),
      );
      frameHeader.position.set(0, 0.53, 0);
      totem.add(frameHeader);

      const avatarDisc = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.045, 28), mats.terracotta),
      );
      avatarDisc.rotation.x = Math.PI / 2;
      avatarDisc.position.set(-0.1, 0.37, 0.065);
      totem.add(avatarDisc);

      const bar1 = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.045, 0.04, 2, 0.014), mats.spruceMint),
      );
      bar1.position.set(0.09, 0.39, 0.065);
      totem.add(bar1);

      const bar2 = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.04, 0.04, 2, 0.014), mats.warmOak),
      );
      bar2.position.set(0.07, 0.32, 0.065);
      totem.add(bar2);

      const bar3 = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.055, 0.045, 2, 0.016), mats.charcoal),
      );
      bar3.position.set(0, 0.19, 0.065);
      totem.add(bar3);

      // Craft mallet / artisan badge at shoulder
      const handle = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.28, 16), mats.warmOak),
      );
      handle.position.set(0.24, 0.26, 0.08);
      handle.rotation.z = -0.36;
      totem.add(handle);

      const malletHead = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.08, 0.08, 3, 0.024), mats.terracotta),
      );
      malletHead.position.set(0.29, 0.38, 0.08);
      malletHead.rotation.z = -0.36;
      totem.add(malletHead);
      break;
    }

    case 1: {
      // Stage 1: Service Zone & Radius — Topographic disc + concentric radar rings + sculptural pin
      const mapDisc = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.055, 36), mats.paperCream),
      );
      mapDisc.position.y = 0.045;
      totem.add(mapDisc);

      const outerZoneRing = enableShadows(
        new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.018, 12, 40), mats.spruce),
      );
      outerZoneRing.rotation.x = Math.PI / 2;
      outerZoneRing.position.y = 0.078;
      totem.add(outerZoneRing);

      const innerZoneRing = enableShadows(
        new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 12, 32), mats.spruceMint),
      );
      innerZoneRing.rotation.x = Math.PI / 2;
      innerZoneRing.position.y = 0.085;
      totem.add(innerZoneRing);

      // Sculptural location pin floating neatly above center
      const pinCone = enableShadows(
        new THREE.Mesh(new THREE.ConeGeometry(0.138, 0.24, 28), mats.terracotta),
      );
      pinCone.rotation.x = Math.PI;
      pinCone.position.set(0, 0.27, 0);
      totem.add(pinCone);

      const pinHead = enableShadows(
        new THREE.Mesh(new THREE.SphereGeometry(0.152, 28, 22), mats.terracotta),
      );
      pinHead.position.set(0, 0.41, 0);
      totem.add(pinHead);

      const pinEyelet = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.316, 24), mats.paperCream),
      );
      pinEyelet.rotation.x = Math.PI / 2;
      pinEyelet.position.set(0, 0.41, 0);
      totem.add(pinEyelet);

      // Corner beacon markers
      const markerGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.06, 16);
      const markerPositions: [number, number][] = [
        [0.21, 0.16],
        [-0.22, 0.12],
        [0.05, -0.24],
      ];
      markerPositions.forEach(([mx, mz]) => {
        const marker = enableShadows(new THREE.Mesh(markerGeo, mats.spruce));
        marker.position.set(mx, 0.1, mz);
        totem.add(marker);
      });
      break;
    }

    case 2: {
      // Stage 2: Document Vault Upload — Layered credentials behind faceted vault shield & clasp
      const backDoc = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.48, 0.06, 3, 0.028), mats.pedestalBase),
      );
      backDoc.position.set(-0.08, 0.31, -0.07);
      backDoc.rotation.z = 0.1;
      totem.add(backDoc);

      const frontDoc = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.48, 0.06, 3, 0.028), mats.paperCream),
      );
      frontDoc.position.set(0.07, 0.33, -0.02);
      frontDoc.rotation.z = -0.07;
      totem.add(frontDoc);

      const docStripe = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.04, 0.02, 2, 0.01), mats.warmOak),
      );
      docStripe.position.set(0.07, 0.44, 0.015);
      docStripe.rotation.z = -0.07;
      totem.add(docStripe);

      // Beveled Vault Shield
      const shield = enableShadows(new THREE.Mesh(createShieldGeometry(), mats.spruce));
      shield.position.set(0, 0.34, 0.09);
      totem.add(shield);

      // Tactile Terracotta Padlock Clasp on shield
      const lockBody = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.15, 0.09, 3, 0.03), mats.terracotta),
      );
      lockBody.position.set(0, 0.27, 0.17);
      totem.add(lockBody);

      const lockShackle = enableShadows(
        new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.018, 12, 24, Math.PI), mats.paperCream),
      );
      lockShackle.position.set(0, 0.35, 0.17);
      totem.add(lockShackle);
      break;
    }

    case 3:
    default: {
      // Stage 3: Admin Review & Approval — Stepped audit seal podium + terracotta stamp + 3D checkmark
      const sealBase = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.08, 32), mats.paperCream),
      );
      sealBase.position.y = 0.07;
      totem.add(sealBase);

      const waxSeal = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.08, 32), mats.terracotta),
      );
      waxSeal.position.y = 0.14;
      totem.add(waxSeal);

      // Scalloped seal rim beads
      const beadGeo = new THREE.SphereGeometry(0.032, 12, 10);
      for (let b = 0; b < 10; b++) {
        const theta = (b / 10) * Math.PI * 2;
        const bead = enableShadows(new THREE.Mesh(beadGeo, mats.coral));
        bead.position.set(Math.cos(theta) * 0.23, 0.145, Math.sin(theta) * 0.23);
        totem.add(bead);
      }

      // Elevated verification ring + porcelain medallion + 3D checkmark chevron
      const haloRing = enableShadows(
        new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 14, 42), mats.spruce),
      );
      haloRing.position.set(0, 0.48, 0);
      totem.add(haloRing);

      const haloBacking = enableShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.042, 32), mats.paperCream),
      );
      haloBacking.rotation.x = Math.PI / 2;
      haloBacking.position.set(0, 0.48, 0);
      totem.add(haloBacking);

      const checkShort = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.135, 0.056, 0.075, 3, 0.018), mats.spruceMint),
      );
      checkShort.position.set(-0.062, 0.455, 0);
      checkShort.rotation.z = -0.72;
      totem.add(checkShort);

      const checkLong = enableShadows(
        new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.056, 0.075, 3, 0.018), mats.spruce),
      );
      checkLong.position.set(0.052, 0.495, 0);
      checkLong.rotation.z = 0.78;
      totem.add(checkLong);
      break;
    }
  }

  return totem;
}

export function disposeSceneResources(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) {
        geometries.add(obj.geometry);
      }
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => materials.add(m));
      } else if (obj.material) {
        materials.add(obj.material);
      }
    }
  });

  geometries.forEach((geom) => geom.dispose());
  materials.forEach((mat) => mat.dispose());
}
