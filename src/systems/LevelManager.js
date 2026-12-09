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

      { id: 'CH_S2', from: [930, 108], to: [930, 232], material: 'wood', speed: 1.35, sourceId: 'SRC_2', targetJunctionId: 'J_R' },
      { id: 'CH_JR_DROP', from: [930, 232], to: [930, 255], material: 'wood', speed: 1.35, junctionId: 'J_R', targetMirrorId: 'M3' },
      { id: 'CH_M3_R', from: [930, 255], to: [1035, 295], material: 'wood', speed: 1.4, mirrorId: 'M3', mirrorDir: 'right', targetSiphonId: 'S2' },
      { id: 'CH_M3_D', from: [930, 255], to: [930, 560], material: 'stone', speed: 1.25, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_PIPE', from: [248, 495], to: [310, 495], material: 'stone', speed: 1.0, alwaysFlow: true },
      { id: 'CH_V1_OUT', from: [318, 502], to: [410, 560], material: 'wood', speed: 1.3, gateId: 'G1' },
      { id: 'CH_V2_PIPE', from: [984, 495], to: [920, 495], material: 'stone', speed: 1.3, alwaysFlow: true },
      { id: 'CH_V2_OUT', from: [912, 502], to: [825, 560], material: 'wood', speed: 1.4, gateId: 'G2' },
      { id: 'CH_RELIEF_OUT', from: [615, 475], to: [615, 635], material: 'stone', speed: 1.4, gateId: 'G3' }
    ],
    terraces: [
      { id: 'T1', label: 'Terrace #1 (Open First)', x: 340, y: 525, width: 215, height: 112, vesselId: 'V1' },
      { id: 'T2', label: 'Terrace #2 (Open Second)', x: 705, y: 525, width: 215, height: 112, vesselId: 'V2' }
    ],
    mirrors: [
      { id: 'M1', label: 'Upper Mirror M1', x: 290, y: 175, initialAngle: 135, cooldownDuration: 0.25, switchOffsetX: -48, switchOffsetY: -22, routes: { left: 'TO V1', right: 'TO M2', down: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'Relay Mirror M2', x: 615, y: 200, initialAngle: 90, cooldownDuration: 0.25, switchOffsetX: 0, switchOffsetY: -46, routes: { right: 'TO M3', left: 'DRAIN', down: 'SPILLWAY', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'East Mirror M3', x: 930, y: 255, initialAngle: 90, cooldownDuration: 0.25, switchOffsetX: 48, switchOffsetY: -20, routes: { right: 'TO V2', down: 'DRAIN', left: 'SPILL!', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'Siphon S1', x: 195, y: 306, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'Siphon S2', x: 1035, y: 306, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' }
    ],
    vessels: [
      { id: 'V1', label: 'Vessel V1 (#1)', x: 195, y: 446, width: 98, height: 172, capacity: 95, initialLevel: 14, targetLevel: 55, tolerance: 5, associatedGateId: 'G1', sequenceOrder: 1 },
      { id: 'V2', label: 'Vessel V2 (#2)', x: 1035, y: 446, width: 98, height: 172, capacity: 95, initialLevel: 10, targetLevel: 75, tolerance: 5, associatedGateId: 'G2', sequenceOrder: 2 }
    ],
    gates: [
      { id: 'G1', label: 'Gate G1 (#1)', kind: 'terrace', x: 312, y: 495, width: 44, height: 64, vesselId: 'V1', sequenceOrder: 1 },
      { id: 'G3', label: 'Relief Gate G3', kind: 'relief', x: 615, y: 465, width: 48, height: 64, vesselId: null },
      { id: 'G2', label: 'Gate G2 (#2)', kind: 'terrace', x: 920, y: 495, width: 44, height: 64, vesselId: 'V2', sequenceOrder: 2 }
    ],
    obstacles: {
      pressureSurge: { interval: 16, duration: 5 }
    }
  },

  4: {
    id: 4,
    name: 'Level 4: Monsoon Pressure',
    shortName: '4 • Monsoon Pressure',
    difficulty: 'Hard',
    theme: 'monsoon',
    timeLimit: 90,
    baseRainRunoff: 2.35,
    gustInterval: 14,
    gustDuration: 6,
    gustExtraRunoff: 2.2,
    rainIntensity: 1.2,
    rainAccumulation: true,
    completionMessage: 'High-pressure monsoon contained! Rapid relief venting and leak repairs saved the cisterns.',
    sources: [
      { id: 'SRC_TOP', x: 640, y: 88, baseFlow: 7.2, speed: 1.3, label: 'Storm Reservoir' },
      { id: 'SRC_W', x: 150, y: 152, baseFlow: 4.0, speed: 1.1, label: 'West Surge' },
      { id: 'SRC_E', x: 1130, y: 152, baseFlow: 4.5, speed: 1.45, label: 'East Surge' }
    ],
    channels: [
      { id: 'CH_TOP', from: [640, 96], to: [640, 162], material: 'stone', speed: 1.3, sourceId: 'SRC_TOP', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 162], to: [330, 195], material: 'stone', speed: 1.15, mirrorId: 'M1', mirrorDir: 'left', targetJunctionId: 'J_W' },
      { id: 'CH_M1_R', from: [640, 162], to: [950, 195], material: 'wood', speed: 1.4, mirrorId: 'M1', mirrorDir: 'right', targetJunctionId: 'J_E' },
      { id: 'CH_M1_C', from: [640, 162], to: [640, 335], material: 'stone', speed: 1.4, mirrorId: 'M1', mirrorDir: 'down', isDrain: true },

      { id: 'CH_W_IN', from: [150, 162], to: [330, 195], material: 'stone', speed: 1.1, sourceId: 'SRC_W', targetJunctionId: 'J_W' },
      { id: 'CH_W_DROP', from: [330, 195], to: [330, 248], material: 'stone', speed: 1.1, junctionId: 'J_W', targetMirrorId: 'M2' },
      { id: 'CH_M2_R', from: [330, 248], to: [430, 295], material: 'wood', speed: 1.2, mirrorId: 'M2', mirrorDir: 'right', targetSiphonId: 'S1' },
      { id: 'CH_M2_D', from: [330, 248], to: [330, 560], material: 'stone', speed: 1.25, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },

      { id: 'CH_E_IN', from: [1130, 162], to: [950, 195], material: 'wood', speed: 1.45, sourceId: 'SRC_E', targetJunctionId: 'J_E' },
      { id: 'CH_E_DROP', from: [950, 195], to: [950, 248], material: 'wood', speed: 1.45, junctionId: 'J_E', targetMirrorId: 'M3' },
      { id: 'CH_M3_L', from: [950, 248], to: [850, 295], material: 'wood', speed: 1.35, mirrorId: 'M3', mirrorDir: 'left', targetSiphonId: 'S2' },
      { id: 'CH_M3_D', from: [950, 248], to: [950, 560], material: 'stone', speed: 1.35, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_PIPE', from: [380, 495], to: [320, 495], material: 'stone', speed: 1.1, alwaysFlow: true },
      { id: 'CH_V1_OUT', from: [315, 502], to: [215, 565], material: 'wood', speed: 1.3, gateId: 'G1' },
      { id: 'CH_V2_PIPE', from: [900, 495], to: [960, 495], material: 'stone', speed: 1.3, alwaysFlow: true },
      { id: 'CH_V2_OUT', from: [965, 502], to: [1065, 565], material: 'wood', speed: 1.4, gateId: 'G2' },
      { id: 'CH_R1_OUT', from: [640, 345], to: [640, 490], material: 'stone', speed: 1.5, gateId: 'G3' },
      { id: 'CH_R2_OUT', from: [640, 520], to: [640, 645], material: 'stone', speed: 1.6, gateId: 'G4' }
    ],
    terraces: [
      { id: 'T1', label: 'West Cistern Paddy', x: 75, y: 525, width: 235, height: 112, vesselId: 'V1' },
      { id: 'T2', label: 'East Cistern Paddy', x: 970, y: 525, width: 235, height: 112, vesselId: 'V2' }
    ],
    mirrors: [
      { id: 'M1', label: 'Summit Mirror M1', x: 640, y: 162, initialAngle: 90, cooldownDuration: 0.4, switchOffsetX: 50, switchOffsetY: -20, routes: { left: 'WEST', right: 'EAST', down: 'RELIEF', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'West Mirror M2', x: 330, y: 248, initialAngle: 45, cooldownDuration: 0.4, switchOffsetX: -48, switchOffsetY: -18, routes: { right: 'TO V1', down: 'DRAIN', left: 'SPILL!', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'East Mirror M3', x: 950, y: 248, initialAngle: 135, cooldownDuration: 0.4, switchOffsetX: 48, switchOffsetY: -18, routes: { left: 'TO V2', down: 'DRAIN', right: 'SPILL!', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'Siphon S1', x: 430, y: 308, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'Siphon S2', x: 850, y: 308, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' }
    ],
    vessels: [
      { id: 'V1', label: 'Cistern V1', x: 430, y: 446, width: 98, height: 166, capacity: 88, initialLevel: 12, targetLevel: 60, tolerance: 5, associatedGateId: 'G1' },
      { id: 'V2', label: 'Cistern V2', x: 850, y: 446, width: 98, height: 166, capacity: 88, initialLevel: 16, targetLevel: 72, tolerance: 5, associatedGateId: 'G2' }
    ],
    gates: [
      { id: 'G1', label: 'West Gate G1', kind: 'terrace', x: 320, y: 495, width: 44, height: 64, vesselId: 'V1' },
      { id: 'G3', label: 'Upper Relief G3', kind: 'relief', x: 640, y: 338, width: 48, height: 60, vesselId: null },
      { id: 'G4', label: 'Lower Relief G4', kind: 'relief', x: 640, y: 512, width: 48, height: 60, vesselId: null },
      { id: 'G2', label: 'East Gate G2', kind: 'terrace', x: 960, y: 495, width: 44, height: 64, vesselId: 'V2' }
    ],
    obstacles: {
      pressureSurge: { interval: 15, duration: 6 },
      vesselLeak: { interval: 17, rate: 1.6 },
      sideOverflow: true
    }
  },

  5: {
    id: 5,
    name: 'Level 5: Split-Terrace Challenge',
    shortName: '5 • Split-Terrace',
    difficulty: 'Hard',
    theme: 'monsoon',
    timeLimit: 98,
    baseRainRunoff: 2.1,
    gustInterval: 18,
    gustDuration: 6,
    gustExtraRunoff: 1.8,
    rainIntensity: 0.95,
    rainAccumulation: true,
    completionMessage: 'Three-lane split balanced! You timed the moving flood barrier across all three terrace heights.',
    sources: [
      { id: 'SRC_TOP', x: 640, y: 88, baseFlow: 7.5, speed: 1.3, label: 'Main Aqueduct' },
      { id: 'SRC_W', x: 110, y: 155, baseFlow: 3.5, speed: 1.0, label: 'West Brook' },
      { id: 'SRC_E', x: 1170, y: 155, baseFlow: 4.8, speed: 1.45, label: 'East Brook' }
    ],
    channels: [
      { id: 'CH_TOP', from: [640, 96], to: [640, 158], material: 'stone', speed: 1.3, sourceId: 'SRC_TOP', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 158], to: [280, 192], material: 'stone', speed: 1.15, mirrorId: 'M1', mirrorDir: 'left', targetJunctionId: 'J_W' },
      { id: 'CH_M1_C', from: [640, 158], to: [640, 286], material: 'wood', speed: 1.35, mirrorId: 'M1', mirrorDir: 'down', targetSiphonId: 'S2' },
      { id: 'CH_M1_R', from: [640, 158], to: [1000, 192], material: 'wood', speed: 1.4, mirrorId: 'M1', mirrorDir: 'right', targetJunctionId: 'J_E' },

      { id: 'CH_W_IN', from: [110, 165], to: [280, 192], material: 'stone', speed: 1.0, sourceId: 'SRC_W', targetJunctionId: 'J_W' },
      { id: 'CH_W_DROP', from: [280, 192], to: [280, 245], material: 'stone', speed: 1.0, junctionId: 'J_W', targetMirrorId: 'M2' },
      { id: 'CH_M2_L', from: [280, 245], to: [200, 290], material: 'wood', speed: 1.15, mirrorId: 'M2', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M2_D', from: [280, 245], to: [280, 520], material: 'stone', speed: 1.2, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },
