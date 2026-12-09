import { Gate } from '../entities/Gate.js';
import { Mirror } from '../entities/Mirror.js';
import { Siphon } from '../entities/Siphon.js';
import { Vessel } from '../entities/Vessel.js';
import { DifficultyManager } from './DifficultyManager.js';
import { ObstacleManager } from './ObstacleManager.js';

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;
export const TOTAL_LEVELS = 10;

export const LEVEL_DEFINITIONS = {
  1: {
    id: 1,
    name: 'Level 1: Water Flow Training',
    shortName: '1 • Flow Training',
    difficulty: 'Easy',
    theme: 'calm',
    timeLimit: 120,
    baseRainRunoff: 0.35,
    gustInterval: 0,
    gustDuration: 0,
    gustExtraRunoff: 0,
    rainIntensity: 0.12,
    completionMessage: 'Training complete! You mastered the Clepsydra meniscus and sluice gate timing.',
    sources: [
      { id: 'SRC_1', x: 220, y: 142, baseFlow: 5.5, speed: 0.85, label: 'Mountain Spring' }
    ],
    channels: [
      { id: 'CH_1', from: [220, 152], to: [540, 178], material: 'stone', speed: 0.85, sourceId: 'SRC_1' },
      { id: 'CH_1_DROP', from: [540, 178], to: [540, 212], material: 'wood', speed: 1.0, sourceId: 'SRC_1', targetSiphonId: 'S1' },
      { id: 'CH_1_PIPE', from: [596, 446], to: [628, 446], material: 'stone', speed: 0.9, alwaysFlow: true },
      { id: 'CH_1_OUT', from: [635, 452], to: [835, 545], material: 'wood', speed: 1.2, gateId: 'G1' }
    ],
    terraces: [
      { id: 'TERRACE_1', label: 'Upper Rice Paddy', x: 760, y: 510, width: 390, height: 128, vesselId: 'V1' }
    ],
    mirrors: [],
    siphons: [
      { id: 'S1', label: 'Drip Siphon S1', x: 540, y: 222, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' }
    ],
    vessels: [
      { id: 'V1', label: 'Clepsydra V1', x: 540, y: 390, width: 114, height: 192, capacity: 100, initialLevel: 15, targetLevel: 70, tolerance: 7, associatedGateId: 'G1' }
    ],
    gates: [
      { id: 'G1', label: 'Sluice Gate G1', kind: 'terrace', x: 628, y: 446, width: 48, height: 70, vesselId: 'V1', direction: 'right' }
    ],
    obstacles: {}
  },

  2: {
    id: 2,
    name: 'Level 2: Dual Water Channels',
    shortName: '2 • Dual Channels',
    difficulty: 'Medium',
    theme: 'monsoon',
    timeLimit: 90,
    baseRainRunoff: 1.85,
    gustInterval: 16,
    gustDuration: 6,
    gustExtraRunoff: 2.0,
    rainIntensity: 0.9,
    completionMessage: 'Dual channels balanced! Both West and East terraces flourished despite monsoon gusts.',
    sources: [
      { id: 'SRC_MAIN', x: 640, y: 92, baseFlow: 6.2, speed: 1.15, label: 'Summit Cascade' },
      { id: 'SRC_A', x: 155, y: 158, baseFlow: 3.4, speed: 0.85, label: 'West Brook' },
      { id: 'SRC_B', x: 1125, y: 158, baseFlow: 5.2, speed: 1.45, label: 'East Torrent' }
    ],
    channels: [
      { id: 'CH_MAIN', from: [640, 100], to: [640, 172], material: 'stone', speed: 1.15, sourceId: 'SRC_MAIN', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 172], to: [320, 198], material: 'stone', speed: 0.9, mirrorId: 'M1', mirrorDir: 'left', targetJunctionId: 'J_W' },
      { id: 'CH_M1_R', from: [640, 172], to: [960, 198], material: 'wood', speed: 1.4, mirrorId: 'M1', mirrorDir: 'right', targetJunctionId: 'J_E' },
      { id: 'CH_M1_C', from: [640, 172], to: [640, 455], material: 'stone', speed: 1.25, mirrorId: 'M1', mirrorDir: 'down', isDrain: true },
      { id: 'CH_RELIEF_OUT', from: [640, 465], to: [640, 628], material: 'stone', speed: 1.4, gateId: 'G3' },

      { id: 'CH_A_IN', from: [155, 168], to: [320, 198], material: 'stone', speed: 0.85, sourceId: 'SRC_A', targetJunctionId: 'J_W' },
      { id: 'CH_A_DROP', from: [320, 198], to: [320, 260], material: 'stone', speed: 0.85, junctionId: 'J_W', targetMirrorId: 'M2' },
      { id: 'CH_M2_R', from: [320, 260], to: [425, 306], material: 'wood', speed: 0.95, mirrorId: 'M2', mirrorDir: 'right', targetSiphonId: 'S1' },
      { id: 'CH_M2_DRAIN', from: [320, 260], to: [320, 560], material: 'stone', speed: 1.1, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },
      { id: 'CH_V1_PIPE', from: [374, 510], to: [332, 510], material: 'stone', speed: 0.9, alwaysFlow: true },
      { id: 'CH_V1_OUT', from: [325, 515], to: [215, 572], material: 'wood', speed: 1.25, gateId: 'G1' },

      { id: 'CH_B_IN', from: [1125, 168], to: [960, 198], material: 'wood', speed: 1.45, sourceId: 'SRC_B', targetJunctionId: 'J_E' },
      { id: 'CH_B_DROP', from: [960, 198], to: [960, 260], material: 'wood', speed: 1.45, junctionId: 'J_E', targetMirrorId: 'M3' },
      { id: 'CH_M3_L', from: [960, 260], to: [855, 306], material: 'wood', speed: 1.4, mirrorId: 'M3', mirrorDir: 'left', targetSiphonId: 'S2' },
      { id: 'CH_M3_DRAIN', from: [960, 260], to: [960, 560], material: 'stone', speed: 1.3, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },
      { id: 'CH_V2_PIPE', from: [906, 510], to: [948, 510], material: 'stone', speed: 1.2, alwaysFlow: true },
      { id: 'CH_V2_OUT', from: [955, 515], to: [1065, 572], material: 'wood', speed: 1.4, gateId: 'G2' }
    ],
    terraces: [
      { id: 'TERRACE_L', label: 'West Rice Paddy', x: 70, y: 525, width: 235, height: 118, vesselId: 'V1' },
      { id: 'TERRACE_R', label: 'East Rice Paddy', x: 975, y: 525, width: 235, height: 118, vesselId: 'V2' }
    ],
    mirrors: [
      { id: 'M1', label: 'Summit Mirror M1', x: 640, y: 172, initialAngle: 135, switchOffsetX: 52, switchOffsetY: -22, routes: { left: 'WEST CH.', right: 'EAST CH.', down: 'SPILLWAY', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'West Mirror M2', x: 320, y: 260, initialAngle: 45, switchOffsetX: -48, switchOffsetY: -20, routes: { right: 'TO V1', down: 'DRAIN', left: 'SPILL!', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'East Mirror M3', x: 960, y: 260, initialAngle: 90, switchOffsetX: 48, switchOffsetY: -20, routes: { left: 'TO V2', down: 'DRAIN', right: 'SPILL!', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'West Siphon S1', x: 425, y: 318, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'East Siphon S2', x: 855, y: 318, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' }
    ],
    vessels: [
      { id: 'V1', label: 'West Vessel V1', x: 425, y: 458, width: 102, height: 176, capacity: 100, initialLevel: 12, targetLevel: 65, tolerance: 5, associatedGateId: 'G1' },
      { id: 'V2', label: 'East Vessel V2', x: 855, y: 458, width: 102, height: 176, capacity: 100, initialLevel: 15, targetLevel: 80, tolerance: 5, associatedGateId: 'G2' }
    ],
    gates: [
      { id: 'G1', label: 'West Gate G1', kind: 'terrace', x: 332, y: 510, width: 44, height: 64, vesselId: 'V1', direction: 'left' },
      { id: 'G3', label: 'Relief Gate G3', kind: 'relief', x: 640, y: 458, width: 52, height: 68, vesselId: null, direction: 'down' },
      { id: 'G2', label: 'East Gate G2', kind: 'terrace', x: 948, y: 510, width: 44, height: 64, vesselId: 'V2', direction: 'right' }
    ],
    obstacles: {}
  },

  3: {
    id: 3,
    name: 'Level 3: Rotating Mirror Challenge',
    shortName: '3 • Mirror Cascade',
    difficulty: 'Medium-Hard',
    theme: 'calm',
    timeLimit: 95,
    baseRainRunoff: 1.5,
    gustInterval: 20,
    gustDuration: 5,
    gustExtraRunoff: 1.5,
    rainIntensity: 0.45,
    completionMessage: 'Triple-mirror cascade aligned! Ordered sluice activation mastered under shifting pressure.',
    sources: [
      { id: 'SRC_1', x: 290, y: 92, baseFlow: 7.4, speed: 1.15, label: 'Ridge Spring' },
      { id: 'SRC_2', x: 930, y: 98, baseFlow: 3.4, speed: 1.35, label: 'Cliff Trickle' }
    ],
    channels: [
      { id: 'CH_S1', from: [290, 102], to: [290, 175], material: 'stone', speed: 1.15, sourceId: 'SRC_1', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [290, 175], to: [195, 290], material: 'wood', speed: 1.0, mirrorId: 'M1', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M1_R', from: [290, 175], to: [615, 200], material: 'stone', speed: 1.25, mirrorId: 'M1', mirrorDir: 'right', targetMirrorId: 'M2' },
      { id: 'CH_M1_D', from: [290, 175], to: [290, 390], material: 'stone', speed: 1.1, mirrorId: 'M1', mirrorDir: 'down', isDrain: true },

      { id: 'CH_M2_R', from: [615, 200], to: [930, 232], material: 'wood', speed: 1.35, mirrorId: 'M2', mirrorDir: 'right', targetJunctionId: 'J_R' },
      { id: 'CH_M2_L', from: [615, 200], to: [450, 290], material: 'stone', speed: 1.0, mirrorId: 'M2', mirrorDir: 'left', isDrain: true },
      { id: 'CH_M2_D', from: [615, 200], to: [615, 465], material: 'stone', speed: 1.2, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },
