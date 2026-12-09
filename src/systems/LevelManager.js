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

      { id: 'CH_E_IN', from: [1170, 165], to: [1000, 192], material: 'wood', speed: 1.45, sourceId: 'SRC_E', targetJunctionId: 'J_E' },
      { id: 'CH_E_DROP', from: [1000, 192], to: [1000, 245], material: 'wood', speed: 1.45, junctionId: 'J_E', targetMirrorId: 'M3' },
      { id: 'CH_M3_R', from: [1000, 245], to: [1080, 290], material: 'wood', speed: 1.45, mirrorId: 'M3', mirrorDir: 'right', targetSiphonId: 'S3' },
      { id: 'CH_M3_D', from: [1000, 245], to: [1000, 520], material: 'stone', speed: 1.3, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_PIPE', from: [200, 512], to: [200, 535], material: 'stone', speed: 1.1, alwaysFlow: true },
      { id: 'CH_V1_OUT', from: [200, 540], to: [140, 585], material: 'wood', speed: 1.2, gateId: 'G1' },
      { id: 'CH_V2_PIPE', from: [640, 512], to: [640, 535], material: 'stone', speed: 1.2, alwaysFlow: true },
      { id: 'CH_V2_OUT', from: [640, 540], to: [640, 590], material: 'wood', speed: 1.3, gateId: 'G2' },
      { id: 'CH_V3_PIPE', from: [1080, 512], to: [1080, 535], material: 'stone', speed: 1.3, alwaysFlow: true },
      { id: 'CH_V3_OUT', from: [1080, 540], to: [1140, 585], material: 'wood', speed: 1.4, gateId: 'G3' },
      { id: 'CH_REL_OUT', from: [450, 495], to: [450, 645], material: 'stone', speed: 1.5, gateId: 'G4' }
    ],
    terraces: [
      { id: 'T1', label: 'West Terrace', x: 65, y: 550, width: 225, height: 96, vesselId: 'V1' },
      { id: 'T2', label: 'Center Terrace', x: 525, y: 550, width: 230, height: 96, vesselId: 'V2' },
      { id: 'T3', label: 'East Terrace', x: 990, y: 550, width: 225, height: 96, vesselId: 'V3' }
    ],
    mirrors: [
      { id: 'M1', label: 'Summit Mirror M1', x: 640, y: 158, initialAngle: 90, cooldownDuration: 0.45, switchOffsetX: 50, switchOffsetY: -18, routes: { left: 'WEST', down: 'TO V2', right: 'EAST', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'West Mirror M2', x: 280, y: 245, initialAngle: 135, cooldownDuration: 0.45, switchOffsetX: 46, switchOffsetY: -18, routes: { left: 'TO V1', down: 'DRAIN', right: 'SPILL!', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'East Mirror M3', x: 1000, y: 245, initialAngle: 90, cooldownDuration: 0.45, switchOffsetX: -46, switchOffsetY: -18, routes: { right: 'TO V3', down: 'DRAIN', left: 'SPILL!', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'West Siphon', x: 200, y: 300, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'Center Siphon', x: 640, y: 300, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' },
      { id: 'S3', label: 'East Siphon', x: 1080, y: 300, initialModeIndex: 1, vesselId: 'V3', associatedGateId: 'G3' }
    ],
    vessels: [
      { id: 'V1', label: 'West V1', x: 200, y: 428, width: 88, height: 158, capacity: 88, initialLevel: 12, targetLevel: 50, tolerance: 4.5, associatedGateId: 'G1' },
      { id: 'V2', label: 'Center V2', x: 640, y: 428, width: 88, height: 158, capacity: 88, initialLevel: 14, targetLevel: 68, tolerance: 4.5, associatedGateId: 'G2' },
      { id: 'V3', label: 'East V3', x: 1080, y: 428, width: 88, height: 158, capacity: 88, initialLevel: 10, targetLevel: 78, tolerance: 4.5, associatedGateId: 'G3' }
    ],
    gates: [
      { id: 'G1', label: 'West Gate G1', kind: 'terrace', x: 280, y: 490, width: 42, height: 58, vesselId: 'V1' },
      { id: 'G4', label: 'Relief Gate G4', kind: 'relief', x: 450, y: 485, width: 46, height: 60, vesselId: null },
      { id: 'G2', label: 'Center Gate G2', kind: 'terrace', x: 720, y: 490, width: 42, height: 58, vesselId: 'V2' },
      { id: 'G3', label: 'East Gate G3', kind: 'terrace', x: 998, y: 490, width: 42, height: 58, vesselId: 'V3' }
    ],
    obstacles: {
      movingBarrier: { channelIds: ['CH_M1_C'], period: 9, openRatio: 0.62 }
    }
  },

  6: {
    id: 6,
    name: 'Level 6: Reverse Flow Challenge',
    shortName: '6 • Reverse Flow',
    difficulty: 'Very Hard',
    theme: 'monsoon',
    timeLimit: 100,
    baseRainRunoff: 2.25,
    gustInterval: 16,
    gustDuration: 5,
    gustExtraRunoff: 2.0,
    rainIntensity: 1.05,
    rainAccumulation: true,
    completionMessage: 'Reverse currents mastered! You adapted to flipping cross-flows and nailed the gate sequence.',
    sources: [
      { id: 'SRC_W', x: 205, y: 95, baseFlow: 6.2, speed: 1.25, label: 'West Headwater' },
      { id: 'SRC_E', x: 1075, y: 95, baseFlow: 6.6, speed: 1.45, label: 'East Headwater' }
    ],
    channels: [
      { id: 'CH_W_TOP', from: [205, 105], to: [205, 165], material: 'stone', speed: 1.25, sourceId: 'SRC_W', targetMirrorId: 'M1' },
      { id: 'CH_E_TOP', from: [1075, 105], to: [1075, 165], material: 'wood', speed: 1.45, sourceId: 'SRC_E', targetMirrorId: 'M2' },

      // M1 (205, 165) routes down->S1, right->cross to Center, left->drain
      { id: 'CH_M1_D', from: [205, 165], to: [205, 295], material: 'stone', speed: 1.25, mirrorId: 'M1', mirrorDir: 'down', targetSiphonId: 'S1' },
      { id: 'CH_CROSS_L', from: [205, 165], to: [540, 210], material: 'wood', speed: 1.35, mirrorId: 'M1', mirrorDir: 'right', targetMirrorId: 'M3', reverseTargetSiphonId: 'S1' },
      { id: 'CH_M1_L', from: [205, 165], to: [100, 320], material: 'stone', speed: 1.1, mirrorId: 'M1', mirrorDir: 'left', isDrain: true },

      // M2 (1075, 165) routes down->S3, left->cross to M4, right->drain
      { id: 'CH_M2_D', from: [1075, 165], to: [1075, 295], material: 'wood', speed: 1.45, mirrorId: 'M2', mirrorDir: 'down', targetSiphonId: 'S3' },
      { id: 'CH_CROSS_R', from: [1075, 165], to: [740, 210], material: 'wood', speed: 1.4, mirrorId: 'M2', mirrorDir: 'left', targetMirrorId: 'M4', reverseTargetSiphonId: 'S3' },
      { id: 'CH_M2_R', from: [1075, 165], to: [1180, 320], material: 'stone', speed: 1.2, mirrorId: 'M2', mirrorDir: 'right', isDrain: true },

      // M3 (540, 210) -> right to S2, down to Drain
      { id: 'CH_M3_R', from: [540, 210], to: [640, 295], material: 'wood', speed: 1.35, mirrorId: 'M3', mirrorDir: 'right', targetSiphonId: 'S2' },
      { id: 'CH_M3_D', from: [540, 210], to: [540, 520], material: 'stone', speed: 1.2, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },

      // M4 (740, 210) -> left to S2, down to Drain
      { id: 'CH_M4_L', from: [740, 210], to: [640, 295], material: 'wood', speed: 1.35, mirrorId: 'M4', mirrorDir: 'left', targetSiphonId: 'S2' },
      { id: 'CH_M4_D', from: [740, 210], to: [740, 520], material: 'stone', speed: 1.2, mirrorId: 'M4', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_OUT', from: [205, 515], to: [155, 580], material: 'wood', speed: 1.3, gateId: 'G1' },
      { id: 'CH_V2_OUT', from: [640, 515], to: [640, 580], material: 'wood', speed: 1.35, gateId: 'G2' },
      { id: 'CH_V3_OUT', from: [1075, 515], to: [1125, 580], material: 'wood', speed: 1.4, gateId: 'G3' },
      { id: 'CH_REL_OUT', from: [440, 495], to: [440, 640], material: 'stone', speed: 1.5, gateId: 'G4' }
    ],
    terraces: [
      { id: 'T1', label: 'Terrace #1 (1st)', x: 70, y: 548, width: 220, height: 96, vesselId: 'V1' },
      { id: 'T2', label: 'Terrace #2 (2nd)', x: 530, y: 548, width: 220, height: 96, vesselId: 'V2' },
      { id: 'T3', label: 'Terrace #3 (3rd)', x: 990, y: 548, width: 220, height: 96, vesselId: 'V3' }
    ],
    mirrors: [
      { id: 'M1', label: 'West Splitter M1', x: 205, y: 165, initialAngle: 90, cooldownDuration: 0.5, switchOffsetX: -46, switchOffsetY: -16, routes: { down: 'TO V1', right: 'CROSS→M3', left: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'East Splitter M2', x: 1075, y: 165, initialAngle: 45, cooldownDuration: 0.5, switchOffsetX: 46, switchOffsetY: -16, routes: { down: 'TO V3', left: 'CROSS→M4', right: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'Center-W Mirror M3', x: 540, y: 210, initialAngle: 45, cooldownDuration: 0.5, switchOffsetX: -44, switchOffsetY: -22, routes: { right: 'TO V2', down: 'DRAIN', left: 'SPILL!', blocked: 'SPLASH!' } },
      { id: 'M4', label: 'Center-E Mirror M4', x: 740, y: 210, initialAngle: 135, cooldownDuration: 0.5, switchOffsetX: 44, switchOffsetY: -22, routes: { left: 'TO V2', down: 'DRAIN', right: 'SPILL!', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'Siphon S1', x: 205, y: 305, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'Siphon S2', x: 640, y: 305, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' },
      { id: 'S3', label: 'Siphon S3', x: 1075, y: 305, initialModeIndex: 1, vesselId: 'V3', associatedGateId: 'G3' }
    ],
    vessels: [
      { id: 'V1', label: 'Vessel V1 (#1)', x: 205, y: 432, width: 86, height: 158, capacity: 86, initialLevel: 14, targetLevel: 58, tolerance: 4, associatedGateId: 'G1', sequenceOrder: 1 },
      { id: 'V2', label: 'Vessel V2 (#2)', x: 640, y: 432, width: 86, height: 158, capacity: 86, initialLevel: 10, targetLevel: 70, tolerance: 4, associatedGateId: 'G2', sequenceOrder: 2 },
      { id: 'V3', label: 'Vessel V3 (#3)', x: 1075, y: 432, width: 86, height: 158, capacity: 86, initialLevel: 12, targetLevel: 48, tolerance: 4, associatedGateId: 'G3', sequenceOrder: 3 }
    ],
    gates: [
      { id: 'G1', label: 'Gate G1 (#1)', kind: 'terrace', x: 285, y: 488, width: 42, height: 58, vesselId: 'V1', sequenceOrder: 1 },
      { id: 'G4', label: 'Relief Gate G4', kind: 'relief', x: 440, y: 488, width: 46, height: 60, vesselId: null },
      { id: 'G2', label: 'Gate G2 (#2)', kind: 'terrace', x: 720, y: 488, width: 42, height: 58, vesselId: 'V2', sequenceOrder: 2 },
      { id: 'G3', label: 'Gate G3 (#3)', kind: 'terrace', x: 995, y: 488, width: 42, height: 58, vesselId: 'V3', sequenceOrder: 3 }
    ],
    obstacles: {
      reverseFlow: { channelIds: ['CH_CROSS_L', 'CH_CROSS_R'], interval: 13, duration: 7 },
      brokenGate: { interval: 19, duration: 4.5 },
      sideOverflow: true
    }
  },

  7: {
    id: 7,
    name: 'Level 7: Storm and Flood',
    shortName: '7 • Storm & Flood',
    difficulty: 'Very Hard',
    theme: 'monsoon',
    timeLimit: 95,
    baseRainRunoff: 2.55,
    gustInterval: 13,
    gustDuration: 6,
    gustExtraRunoff: 2.4,
    rainIntensity: 1.35,
    fluctuatingRain: true,
    rainAccumulation: true,
    completionMessage: 'Cyclone weathered! Clearing channel debris and freeing jammed mirrors saved the valley.',
    sources: [
      { id: 'SRC_TOP', x: 640, y: 86, baseFlow: 8.6, speed: 1.45, label: 'Cyclone Peak' },
      { id: 'SRC_L', x: 130, y: 145, baseFlow: 4.2, speed: 1.25, label: 'West Flood' },
      { id: 'SRC_R', x: 1150, y: 145, baseFlow: 4.8, speed: 1.5, label: 'East Flood' }
    ],
    channels: [
      { id: 'CH_TOP', from: [640, 96], to: [640, 155], material: 'stone', speed: 1.45, sourceId: 'SRC_TOP', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 155], to: [390, 195], material: 'stone', speed: 1.3, mirrorId: 'M1', mirrorDir: 'left', targetMirrorId: 'M2' },
      { id: 'CH_M1_R', from: [640, 155], to: [890, 195], material: 'wood', speed: 1.45, mirrorId: 'M1', mirrorDir: 'right', targetMirrorId: 'M3' },
      { id: 'CH_M1_D', from: [640, 155], to: [640, 295], material: 'stone', speed: 1.4, mirrorId: 'M1', mirrorDir: 'down', targetSiphonId: 'S2' },

      { id: 'CH_L_IN', from: [130, 155], to: [390, 195], material: 'stone', speed: 1.25, sourceId: 'SRC_L', targetMirrorId: 'M2' },
      { id: 'CH_M2_L', from: [390, 195], to: [220, 295], material: 'wood', speed: 1.3, mirrorId: 'M2', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M2_D', from: [390, 195], to: [390, 520], material: 'stone', speed: 1.35, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },

      { id: 'CH_R_IN', from: [1150, 155], to: [890, 195], material: 'wood', speed: 1.5, sourceId: 'SRC_R', targetMirrorId: 'M3' },
      { id: 'CH_M3_R', from: [890, 195], to: [1060, 295], material: 'wood', speed: 1.5, mirrorId: 'M3', mirrorDir: 'right', targetSiphonId: 'S3' },
      { id: 'CH_M3_D', from: [890, 195], to: [890, 520], material: 'stone', speed: 1.4, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_OUT', from: [220, 512], to: [165, 580], material: 'wood', speed: 1.4, gateId: 'G1' },
      { id: 'CH_V2_OUT', from: [640, 512], to: [640, 580], material: 'wood', speed: 1.4, gateId: 'G2' },
      { id: 'CH_V3_OUT', from: [1060, 512], to: [1115, 580], material: 'wood', speed: 1.5, gateId: 'G3' },
      { id: 'CH_REL_OUT', from: [495, 488], to: [495, 645], material: 'stone', speed: 1.6, gateId: 'G4' }
    ],
    terraces: [
      { id: 'T1', label: 'West Floodplain', x: 75, y: 548, width: 225, height: 96, vesselId: 'V1' },
      { id: 'T2', label: 'Central Basin', x: 528, y: 548, width: 225, height: 96, vesselId: 'V2' },
      { id: 'T3', label: 'East Floodplain', x: 980, y: 548, width: 225, height: 96, vesselId: 'V3' }
    ],
    mirrors: [
      { id: 'M1', label: 'Crown Mirror M1', x: 640, y: 155, initialAngle: 45, cooldownDuration: 0.55, switchOffsetX: 50, switchOffsetY: -18, routes: { left: 'TO M2', right: 'TO M3', down: 'TO V2', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'West Mirror M2', x: 390, y: 195, initialAngle: 135, cooldownDuration: 0.55, switchOffsetX: -46, switchOffsetY: -18, routes: { left: 'TO V1', down: 'DRAIN', right: 'SPILL!', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'East Mirror M3', x: 890, y: 195, initialAngle: 90, cooldownDuration: 0.55, switchOffsetX: 46, switchOffsetY: -18, routes: { right: 'TO V3', down: 'DRAIN', left: 'SPILL!', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'Siphon S1', x: 220, y: 305, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'Siphon S2', x: 640, y: 305, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' },
      { id: 'S3', label: 'Siphon S3', x: 1060, y: 305, initialModeIndex: 1, vesselId: 'V3', associatedGateId: 'G3' }
    ],
    vessels: [
      { id: 'V1', label: 'Vessel V1', x: 220, y: 432, width: 86, height: 158, capacity: 84, initialLevel: 14, targetLevel: 62, tolerance: 4, associatedGateId: 'G1' },
      { id: 'V2', label: 'Vessel V2', x: 640, y: 432, width: 86, height: 158, capacity: 84, initialLevel: 12, targetLevel: 74, tolerance: 4, associatedGateId: 'G2' },
      { id: 'V3', label: 'Vessel V3', x: 1060, y: 432, width: 86, height: 158, capacity: 84, initialLevel: 10, targetLevel: 55, tolerance: 4, associatedGateId: 'G3' }
    ],
    gates: [
      { id: 'G1', label: 'Gate G1', kind: 'terrace', x: 298, y: 488, width: 42, height: 58, vesselId: 'V1' },
      { id: 'G4', label: 'Storm Relief G4', kind: 'relief', x: 495, y: 485, width: 46, height: 60, vesselId: null },
      { id: 'G2', label: 'Gate G2', kind: 'terrace', x: 718, y: 488, width: 42, height: 58, vesselId: 'V2' },
      { id: 'G3', label: 'Gate G3', kind: 'terrace', x: 982, y: 488, width: 42, height: 58, vesselId: 'V3' }
    ],
    obstacles: {
      pressureSurge: { interval: 14, duration: 5.5 },
      channelBlockage: { channelIds: ['CH_M1_L', 'CH_M1_R'], interval: 16, duration: 6 },
      mirrorMalfunction: { interval: 18, duration: 4 },
      vesselLeak: { interval: 17, rate: 1.8 },
      sideOverflow: true
    }
  },

  8: {
    id: 8,
    name: 'Level 8: Precision Engineering',
    shortName: '8 • Precision Matrix',
    difficulty: 'Extreme',
    theme: 'monsoon',
    timeLimit: 108,
    baseRainRunoff: 2.35,
    gustInterval: 15,
    gustDuration: 5,
    gustExtraRunoff: 2.2,
    rainIntensity: 1.15,
    rainAccumulation: true,
    completionMessage: 'Pinpoint hydraulic mastery! Four narrow targets hit within strict mechanical gate latch limits.',
    sources: [
      { id: 'SRC_MAIN', x: 640, y: 84, baseFlow: 9.2, speed: 1.45, label: 'High Weir' },
      { id: 'SRC_W', x: 120, y: 150, baseFlow: 4.0, speed: 1.25, label: 'West Feed' },
      { id: 'SRC_E', x: 1160, y: 150, baseFlow: 4.8, speed: 1.55, label: 'East Feed' }
    ],
    channels: [
      { id: 'CH_MAIN', from: [640, 92], to: [640, 148], material: 'stone', speed: 1.45, sourceId: 'SRC_MAIN', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 148], to: [340, 182], material: 'stone', speed: 1.35, mirrorId: 'M1', mirrorDir: 'left', targetMirrorId: 'M2' },
      { id: 'CH_M1_R', from: [640, 148], to: [940, 182], material: 'wood', speed: 1.5, mirrorId: 'M1', mirrorDir: 'right', targetMirrorId: 'M3' },
      { id: 'CH_M1_D', from: [640, 148], to: [640, 245], material: 'stone', speed: 1.45, mirrorId: 'M1', mirrorDir: 'down', targetMirrorId: 'M4' },

      { id: 'CH_W_IN', from: [120, 160], to: [340, 182], material: 'stone', speed: 1.25, sourceId: 'SRC_W', targetMirrorId: 'M2' },
      { id: 'CH_M2_L', from: [340, 182], to: [200, 290], material: 'wood', speed: 1.3, mirrorId: 'M2', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M2_R', from: [340, 182], to: [480, 290], material: 'wood', speed: 1.4, mirrorId: 'M2', mirrorDir: 'right', targetSiphonId: 'S2' },
      { id: 'CH_M2_D', from: [340, 182], to: [340, 520], material: 'stone', speed: 1.3, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },

      { id: 'CH_E_IN', from: [1160, 160], to: [940, 182], material: 'wood', speed: 1.55, sourceId: 'SRC_E', targetMirrorId: 'M3' },
      { id: 'CH_M3_L', from: [940, 182], to: [800, 290], material: 'wood', speed: 1.45, mirrorId: 'M3', mirrorDir: 'left', targetSiphonId: 'S3' },
      { id: 'CH_M3_R', from: [940, 182], to: [1080, 290], material: 'wood', speed: 1.55, mirrorId: 'M3', mirrorDir: 'right', targetSiphonId: 'S4' },
      { id: 'CH_M3_D', from: [940, 182], to: [940, 520], material: 'stone', speed: 1.4, mirrorId: 'M3', mirrorDir: 'down', isDrain: true },

      // M4 cross-balancer sends left->S2, right->S3, down->drain
      { id: 'CH_M4_L', from: [640, 245], to: [480, 290], material: 'stone', speed: 1.35, mirrorId: 'M4', mirrorDir: 'left', targetSiphonId: 'S2' },
      { id: 'CH_M4_R', from: [640, 245], to: [800, 290], material: 'wood', speed: 1.45, mirrorId: 'M4', mirrorDir: 'right', targetSiphonId: 'S3' },
      { id: 'CH_M4_D', from: [640, 245], to: [640, 490], material: 'stone', speed: 1.5, mirrorId: 'M4', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_OUT', from: [200, 512], to: [165, 580], material: 'wood', speed: 1.4, gateId: 'G1' },
      { id: 'CH_V2_OUT', from: [480, 512], to: [450, 580], material: 'wood', speed: 1.4, gateId: 'G2' },
      { id: 'CH_V3_OUT', from: [800, 512], to: [830, 580], material: 'wood', speed: 1.5, gateId: 'G3' },
      { id: 'CH_V4_OUT', from: [1080, 512], to: [1115, 580], material: 'wood', speed: 1.5, gateId: 'G4' },
      { id: 'CH_REL_OUT', from: [640, 505], to: [640, 645], material: 'stone', speed: 1.6, gateId: 'G5' }
    ],
    terraces: [
      { id: 'T1', label: 'Pad 1', x: 75, y: 552, width: 195, height: 92, vesselId: 'V1' },
      { id: 'T2', label: 'Pad 2', x: 355, y: 552, width: 195, height: 92, vesselId: 'V2' },
      { id: 'T3', label: 'Pad 3', x: 730, y: 552, width: 195, height: 92, vesselId: 'V3' },
      { id: 'T4', label: 'Pad 4', x: 1010, y: 552, width: 195, height: 92, vesselId: 'V4' }
    ],
    mirrors: [
      { id: 'M1', label: 'Weir Mirror M1', x: 640, y: 148, initialAngle: 135, cooldownDuration: 0.6, switchOffsetX: 46, switchOffsetY: -16, routes: { left: 'TO M2', right: 'TO M3', down: 'TO M4', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'West Mirror M2', x: 340, y: 182, initialAngle: 135, cooldownDuration: 0.6, switchOffsetX: -46, switchOffsetY: -16, routes: { left: 'TO V1', right: 'TO V2', down: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'East Mirror M3', x: 940, y: 182, initialAngle: 90, cooldownDuration: 0.6, switchOffsetX: 46, switchOffsetY: -16, routes: { left: 'TO V3', right: 'TO V4', down: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M4', label: 'Core Mirror M4', x: 640, y: 245, initialAngle: 90, cooldownDuration: 0.6, switchOffsetX: 46, switchOffsetY: -16, routes: { left: 'TO V2', right: 'TO V3', down: 'DRAIN', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'S1', x: 200, y: 300, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'S2', x: 480, y: 300, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' },
      { id: 'S3', label: 'S3', x: 800, y: 300, initialModeIndex: 1, vesselId: 'V3', associatedGateId: 'G3' },
      { id: 'S4', label: 'S4', x: 1080, y: 300, initialModeIndex: 1, vesselId: 'V4', associatedGateId: 'G4' }
    ],
    vessels: [
      { id: 'V1', label: 'V1', x: 200, y: 426, width: 78, height: 152, capacity: 82, initialLevel: 12, targetLevel: 52, tolerance: 3.5, associatedGateId: 'G1' },
      { id: 'V2', label: 'V2', x: 480, y: 426, width: 78, height: 152, capacity: 82, initialLevel: 10, targetLevel: 66, tolerance: 3.5, associatedGateId: 'G2' },
      { id: 'V3', label: 'V3', x: 800, y: 426, width: 78, height: 152, capacity: 82, initialLevel: 14, targetLevel: 72, tolerance: 3.5, associatedGateId: 'G3' },
      { id: 'V4', label: 'V4', x: 1080, y: 426, width: 78, height: 152, capacity: 82, initialLevel: 10, targetLevel: 45, tolerance: 3.5, associatedGateId: 'G4' }
    ],
    gates: [
      { id: 'G1', label: 'G1', kind: 'terrace', x: 266, y: 482, width: 38, height: 54, vesselId: 'V1', maxActivations: 3 },
      { id: 'G2', label: 'G2', kind: 'terrace', x: 546, y: 482, width: 38, height: 54, vesselId: 'V2', maxActivations: 3 },
      { id: 'G5', label: 'Relief G5', kind: 'relief', x: 640, y: 492, width: 44, height: 58, vesselId: null },
      { id: 'G3', label: 'G3', kind: 'terrace', x: 734, y: 482, width: 38, height: 54, vesselId: 'V3', maxActivations: 3 },
      { id: 'G4', label: 'G4', kind: 'terrace', x: 1014, y: 482, width: 38, height: 54, vesselId: 'V4', maxActivations: 3 }
    ],
    obstacles: {
      pressureSurge: { interval: 15, duration: 5 },
      movingBarrier: { channelIds: ['CH_M4_L'], period: 10, openRatio: 0.6 },
      channelBlockage: { channelIds: ['CH_M1_R'], interval: 18, duration: 5.5 }
    }
  },

  9: {
    id: 9,
    name: 'Level 9: Master Sluice System',
    shortName: '9 • Master Sluice',
    difficulty: 'Extreme',
    theme: 'monsoon',
    timeLimit: 118,
    baseRainRunoff: 2.5,
    gustInterval: 14,
    gustDuration: 6,
    gustExtraRunoff: 2.3,
    rainIntensity: 1.25,
    rainAccumulation: true,
    completionMessage: 'Master Sluice achieved! Five independent-capacity sections stabilized amid mechanical breakdowns.',
    sources: [
      { id: 'SRC_C', x: 640, y: 82, baseFlow: 9.8, speed: 1.5, label: 'Grand Weir' },
      { id: 'SRC_W', x: 105, y: 140, baseFlow: 4.2, speed: 1.3, label: 'West Stream' },
      { id: 'SRC_E', x: 1175, y: 140, baseFlow: 4.8, speed: 1.55, label: 'East Stream' }
    ],
    channels: [
      { id: 'CH_C', from: [640, 90], to: [640, 144], material: 'stone', speed: 1.5, sourceId: 'SRC_C', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 144], to: [295, 178], material: 'stone', speed: 1.35, mirrorId: 'M1', mirrorDir: 'left', targetMirrorId: 'M2' },
      { id: 'CH_M1_C', from: [640, 144], to: [640, 226], material: 'wood', speed: 1.45, mirrorId: 'M1', mirrorDir: 'down', targetMirrorId: 'M3' },
      { id: 'CH_M1_R', from: [640, 144], to: [985, 178], material: 'wood', speed: 1.55, mirrorId: 'M1', mirrorDir: 'right', targetMirrorId: 'M5' },

      { id: 'CH_W', from: [105, 150], to: [295, 178], material: 'stone', speed: 1.3, sourceId: 'SRC_W', targetMirrorId: 'M2' },
      { id: 'CH_M2_L', from: [295, 178], to: [165, 290], material: 'wood', speed: 1.35, mirrorId: 'M2', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M2_R', from: [295, 178], to: [400, 232], material: 'stone', speed: 1.4, mirrorId: 'M2', mirrorDir: 'right', targetMirrorId: 'M4' },
      { id: 'CH_M2_D', from: [295, 178], to: [295, 520], material: 'stone', speed: 1.35, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },

      { id: 'CH_M3_L', from: [640, 226], to: [400, 232], material: 'wood', speed: 1.4, mirrorId: 'M3', mirrorDir: 'left', targetMirrorId: 'M4', reverseTargetSiphonId: 'S3' },
      { id: 'CH_M3_D', from: [640, 226], to: [640, 290], material: 'wood', speed: 1.45, mirrorId: 'M3', mirrorDir: 'down', targetSiphonId: 'S3' },
      { id: 'CH_M3_R', from: [640, 226], to: [880, 290], material: 'wood', speed: 1.5, mirrorId: 'M3', mirrorDir: 'right', targetSiphonId: 'S4' },

      { id: 'CH_M4_D', from: [400, 232], to: [400, 290], material: 'stone', speed: 1.35, mirrorId: 'M4', mirrorDir: 'down', targetSiphonId: 'S2' },
      { id: 'CH_M4_R', from: [400, 232], to: [640, 290], material: 'wood', speed: 1.4, mirrorId: 'M4', mirrorDir: 'right', targetSiphonId: 'S3' },
      { id: 'CH_M4_L', from: [400, 232], to: [165, 290], material: 'stone', speed: 1.3, mirrorId: 'M4', mirrorDir: 'left', targetSiphonId: 'S1' },

      { id: 'CH_E', from: [1175, 150], to: [985, 178], material: 'wood', speed: 1.55, sourceId: 'SRC_E', targetMirrorId: 'M5' },
      { id: 'CH_M5_L', from: [985, 178], to: [880, 290], material: 'wood', speed: 1.45, mirrorId: 'M5', mirrorDir: 'left', targetSiphonId: 'S4' },
      { id: 'CH_M5_R', from: [985, 178], to: [1115, 290], material: 'wood', speed: 1.55, mirrorId: 'M5', mirrorDir: 'right', targetSiphonId: 'S5' },
      { id: 'CH_M5_D', from: [985, 178], to: [985, 520], material: 'stone', speed: 1.4, mirrorId: 'M5', mirrorDir: 'down', isDrain: true },

      { id: 'CH_V1_OUT', from: [165, 512], to: [145, 580], material: 'wood', speed: 1.4, gateId: 'G1' },
      { id: 'CH_V2_OUT', from: [400, 512], to: [395, 580], material: 'wood', speed: 1.4, gateId: 'G2' },
      { id: 'CH_V3_OUT', from: [640, 512], to: [640, 580], material: 'wood', speed: 1.45, gateId: 'G3' },
      { id: 'CH_V4_OUT', from: [880, 512], to: [885, 580], material: 'wood', speed: 1.5, gateId: 'G4' },
      { id: 'CH_V5_OUT', from: [1115, 512], to: [1135, 580], material: 'wood', speed: 1.55, gateId: 'G5' },
      { id: 'CH_REL_OUT', from: [520, 495], to: [520, 645], material: 'stone', speed: 1.6, gateId: 'G6' }
    ],
    terraces: [
      { id: 'T1', label: 'Sec 1', x: 55, y: 554, width: 195, height: 90, vesselId: 'V1' },
      { id: 'T2', label: 'Sec 2', x: 295, y: 554, width: 195, height: 90, vesselId: 'V2' },
      { id: 'T3', label: 'Sec 3', x: 540, y: 554, width: 200, height: 90, vesselId: 'V3' },
      { id: 'T4', label: 'Sec 4', x: 785, y: 554, width: 195, height: 90, vesselId: 'V4' },
      { id: 'T5', label: 'Sec 5', x: 1030, y: 554, width: 195, height: 90, vesselId: 'V5' }
    ],
    mirrors: [
      { id: 'M1', label: 'M1', x: 640, y: 144, initialAngle: 135, cooldownDuration: 0.65, switchOffsetX: 44, switchOffsetY: -14, routes: { left: 'TO M2', down: 'TO M3', right: 'TO M5', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'M2', x: 295, y: 178, initialAngle: 135, cooldownDuration: 0.65, switchOffsetX: -44, switchOffsetY: -14, routes: { left: 'TO V1', right: 'TO M4', down: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'M3', x: 640, y: 226, initialAngle: 90, cooldownDuration: 0.65, switchOffsetX: 44, switchOffsetY: -14, routes: { left: 'TO M4', down: 'TO V3', right: 'TO V4', blocked: 'SPLASH!' } },
      { id: 'M4', label: 'M4', x: 400, y: 232, initialAngle: 90, cooldownDuration: 0.65, switchOffsetX: -44, switchOffsetY: -14, routes: { down: 'TO V2', left: 'TO V1', right: 'TO V3', blocked: 'SPLASH!' } },
      { id: 'M5', label: 'M5', x: 985, y: 178, initialAngle: 90, cooldownDuration: 0.65, switchOffsetX: 44, switchOffsetY: -14, routes: { left: 'TO V4', right: 'TO V5', down: 'DRAIN', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'S1', x: 165, y: 300, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'S2', x: 400, y: 300, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' },
      { id: 'S3', label: 'S3', x: 640, y: 300, initialModeIndex: 1, vesselId: 'V3', associatedGateId: 'G3' },
      { id: 'S4', label: 'S4', x: 880, y: 300, initialModeIndex: 1, vesselId: 'V4', associatedGateId: 'G4' },
      { id: 'S5', label: 'S5', x: 1115, y: 300, initialModeIndex: 1, vesselId: 'V5', associatedGateId: 'G5' }
    ],
    vessels: [
      { id: 'V1', label: 'V1', x: 165, y: 426, width: 74, height: 152, capacity: 78, initialLevel: 12, targetLevel: 54, tolerance: 3.5, associatedGateId: 'G1' },
      { id: 'V2', label: 'V2', x: 400, y: 426, width: 74, height: 152, capacity: 84, initialLevel: 10, targetLevel: 64, tolerance: 3.5, associatedGateId: 'G2' },
      { id: 'V3', label: 'V3', x: 640, y: 426, width: 74, height: 152, capacity: 80, initialLevel: 14, targetLevel: 58, tolerance: 3.5, associatedGateId: 'G3' },
      { id: 'V4', label: 'V4', x: 880, y: 426, width: 74, height: 152, capacity: 86, initialLevel: 12, targetLevel: 72, tolerance: 3.5, associatedGateId: 'G4' },
      { id: 'V5', label: 'V5', x: 1115, y: 426, width: 74, height: 152, capacity: 76, initialLevel: 10, targetLevel: 48, tolerance: 3.5, associatedGateId: 'G5' }
    ],
    gates: [
      { id: 'G1', label: 'G1', kind: 'terrace', x: 226, y: 482, width: 36, height: 54, vesselId: 'V1' },
      { id: 'G2', label: 'G2', kind: 'terrace', x: 460, y: 482, width: 36, height: 54, vesselId: 'V2' },
      { id: 'G6', label: 'Relief G6', kind: 'relief', x: 520, y: 492, width: 42, height: 56, vesselId: null },
      { id: 'G3', label: 'G3', kind: 'terrace', x: 700, y: 482, width: 36, height: 54, vesselId: 'V3' },
      { id: 'G4', label: 'G4', kind: 'terrace', x: 940, y: 482, width: 36, height: 54, vesselId: 'V4' },
      { id: 'G5', label: 'G5', kind: 'terrace', x: 1054, y: 482, width: 36, height: 54, vesselId: 'V5' }
    ],
    obstacles: {
      reverseFlow: { channelIds: ['CH_M3_L'], interval: 14, duration: 7 },
      brokenGate: { interval: 18, duration: 4 },
      mirrorMalfunction: { interval: 20, duration: 4 },
      vesselLeak: { interval: 18, rate: 1.7 },
      movingBarrier: { channelIds: ['CH_M5_R'], period: 11, openRatio: 0.62 }
    }
  },

  10: {
    id: 10,
    name: 'Level 10: THE ULTIMATE MONSOON',
    shortName: '10 • ULTIMATE MONSOON',
    difficulty: 'Legendary',
    theme: 'monsoon',
    timeLimit: 128,
    baseRainRunoff: 2.7,
    gustInterval: 12,
    gustDuration: 6,
    gustExtraRunoff: 2.5,
    rainIntensity: 1.45,
    fluctuatingRain: true,
    rainAccumulation: true,
    completionMessage: 'LEGENDARY TRIUMPH! You conquered The Ultimate Monsoon and stabilized the entire mountain valley!',
    sources: [
      { id: 'SRC_SUMMIT', x: 640, y: 78, baseFlow: 10.2, speed: 1.6, label: 'Typhoon Summit' },
      { id: 'SRC_WEST', x: 95, y: 135, baseFlow: 4.6, speed: 1.4, label: 'West Cataract' },
      { id: 'SRC_EAST', x: 1185, y: 135, baseFlow: 5.2, speed: 1.65, label: 'East Cataract' }
    ],
    channels: [
      { id: 'CH_SUMMIT', from: [640, 86], to: [640, 140], material: 'stone', speed: 1.6, sourceId: 'SRC_SUMMIT', targetMirrorId: 'M1' },
      { id: 'CH_M1_L', from: [640, 140], to: [290, 175], material: 'stone', speed: 1.45, mirrorId: 'M1', mirrorDir: 'left', targetMirrorId: 'M2' },
      { id: 'CH_M1_C', from: [640, 140], to: [640, 214], material: 'wood', speed: 1.55, mirrorId: 'M1', mirrorDir: 'down', targetMirrorId: 'M3' },
      { id: 'CH_M1_R', from: [640, 140], to: [990, 175], material: 'wood', speed: 1.6, mirrorId: 'M1', mirrorDir: 'right', targetMirrorId: 'M5' },

      { id: 'CH_W', from: [95, 145], to: [290, 175], material: 'stone', speed: 1.4, sourceId: 'SRC_WEST', targetMirrorId: 'M2' },
      { id: 'CH_M2_L', from: [290, 175], to: [165, 290], material: 'wood', speed: 1.4, mirrorId: 'M2', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M2_R', from: [290, 175], to: [400, 232], material: 'stone', speed: 1.45, mirrorId: 'M2', mirrorDir: 'right', targetMirrorId: 'M4' },
      { id: 'CH_M2_D', from: [290, 175], to: [290, 520], material: 'stone', speed: 1.4, mirrorId: 'M2', mirrorDir: 'down', isDrain: true },

      { id: 'CH_M3_L', from: [640, 214], to: [400, 232], material: 'wood', speed: 1.5, mirrorId: 'M3', mirrorDir: 'left', targetMirrorId: 'M4', reverseTargetSiphonId: 'S3' },
      { id: 'CH_M3_D', from: [640, 214], to: [640, 290], material: 'wood', speed: 1.55, mirrorId: 'M3', mirrorDir: 'down', targetSiphonId: 'S3' },
      { id: 'CH_M3_R', from: [640, 214], to: [880, 232], material: 'wood', speed: 1.55, mirrorId: 'M3', mirrorDir: 'right', targetMirrorId: 'M6' },

      { id: 'CH_M4_D', from: [400, 232], to: [400, 290], material: 'stone', speed: 1.45, mirrorId: 'M4', mirrorDir: 'down', targetSiphonId: 'S2' },
      { id: 'CH_M4_L', from: [400, 232], to: [165, 290], material: 'stone', speed: 1.4, mirrorId: 'M4', mirrorDir: 'left', targetSiphonId: 'S1' },
      { id: 'CH_M4_R', from: [400, 232], to: [640, 290], material: 'wood', speed: 1.5, mirrorId: 'M4', mirrorDir: 'right', targetSiphonId: 'S3' },

      { id: 'CH_E', from: [1185, 145], to: [990, 175], material: 'wood', speed: 1.65, sourceId: 'SRC_EAST', targetMirrorId: 'M5' },
      { id: 'CH_M5_L', from: [990, 175], to: [880, 232], material: 'wood', speed: 1.55, mirrorId: 'M5', mirrorDir: 'left', targetMirrorId: 'M6' },
      { id: 'CH_M5_R', from: [990, 175], to: [1115, 290], material: 'wood', speed: 1.65, mirrorId: 'M5', mirrorDir: 'right', targetSiphonId: 'S5' },
      { id: 'CH_M5_D', from: [990, 175], to: [990, 520], material: 'stone', speed: 1.45, mirrorId: 'M5', mirrorDir: 'down', isDrain: true },

      { id: 'CH_M6_D', from: [880, 232], to: [880, 290], material: 'wood', speed: 1.5, mirrorId: 'M6', mirrorDir: 'down', targetSiphonId: 'S4' },
      { id: 'CH_M6_L', from: [880, 232], to: [640, 290], material: 'stone', speed: 1.5, mirrorId: 'M6', mirrorDir: 'left', targetSiphonId: 'S3' },
      { id: 'CH_M6_R', from: [880, 232], to: [1115, 290], material: 'wood', speed: 1.6, mirrorId: 'M6', mirrorDir: 'right', targetSiphonId: 'S5' },

      { id: 'CH_V1_OUT', from: [165, 512], to: [145, 580], material: 'wood', speed: 1.5, gateId: 'G1' },
      { id: 'CH_V2_OUT', from: [400, 512], to: [395, 580], material: 'wood', speed: 1.5, gateId: 'G2' },
      { id: 'CH_V3_OUT', from: [640, 512], to: [640, 580], material: 'wood', speed: 1.55, gateId: 'G3' },
      { id: 'CH_V4_OUT', from: [880, 512], to: [885, 580], material: 'wood', speed: 1.6, gateId: 'G4' },
      { id: 'CH_V5_OUT', from: [1115, 512], to: [1135, 580], material: 'wood', speed: 1.65, gateId: 'G5' },
      { id: 'CH_REL_OUT', from: [520, 495], to: [520, 645], material: 'stone', speed: 1.7, gateId: 'G6' }
    ],
    terraces: [
      { id: 'T1', label: 'Tier 1-W', x: 55, y: 554, width: 195, height: 90, vesselId: 'V1' },
      { id: 'T2', label: 'Tier 2-W', x: 295, y: 554, width: 195, height: 90, vesselId: 'V2' },
      { id: 'T3', label: 'Crown 3', x: 540, y: 554, width: 200, height: 90, vesselId: 'V3' },
      { id: 'T4', label: 'Tier 2-E', x: 785, y: 554, width: 195, height: 90, vesselId: 'V4' },
      { id: 'T5', label: 'Tier 1-E', x: 1030, y: 554, width: 195, height: 90, vesselId: 'V5' }
    ],
    mirrors: [
      { id: 'M1', label: 'M1', x: 640, y: 140, initialAngle: 135, cooldownDuration: 0.7, switchOffsetX: 44, switchOffsetY: -14, routes: { left: 'TO M2', down: 'TO M3', right: 'TO M5', blocked: 'SPLASH!' } },
      { id: 'M2', label: 'M2', x: 290, y: 175, initialAngle: 135, cooldownDuration: 0.7, switchOffsetX: -44, switchOffsetY: -14, routes: { left: 'TO V1', right: 'TO M4', down: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M3', label: 'M3', x: 640, y: 214, initialAngle: 90, cooldownDuration: 0.7, switchOffsetX: 44, switchOffsetY: -14, routes: { left: 'TO M4', down: 'TO V3', right: 'TO M6', blocked: 'SPLASH!' } },
      { id: 'M4', label: 'M4', x: 400, y: 232, initialAngle: 90, cooldownDuration: 0.7, switchOffsetX: -44, switchOffsetY: -14, routes: { down: 'TO V2', left: 'TO V1', right: 'TO V3', blocked: 'SPLASH!' } },
      { id: 'M5', label: 'M5', x: 990, y: 175, initialAngle: 90, cooldownDuration: 0.7, switchOffsetX: 44, switchOffsetY: -14, routes: { left: 'TO M6', right: 'TO V5', down: 'DRAIN', blocked: 'SPLASH!' } },
      { id: 'M6', label: 'M6', x: 880, y: 232, initialAngle: 90, cooldownDuration: 0.7, switchOffsetX: 44, switchOffsetY: -14, routes: { down: 'TO V4', left: 'TO V3', right: 'TO V5', blocked: 'SPLASH!' } }
    ],
    siphons: [
      { id: 'S1', label: 'S1', x: 165, y: 300, initialModeIndex: 1, vesselId: 'V1', associatedGateId: 'G1' },
      { id: 'S2', label: 'S2', x: 400, y: 300, initialModeIndex: 1, vesselId: 'V2', associatedGateId: 'G2' },
      { id: 'S3', label: 'S3', x: 640, y: 300, initialModeIndex: 1, vesselId: 'V3', associatedGateId: 'G3' },
      { id: 'S4', label: 'S4', x: 880, y: 300, initialModeIndex: 1, vesselId: 'V4', associatedGateId: 'G4' },
      { id: 'S5', label: 'S5', x: 1115, y: 300, initialModeIndex: 1, vesselId: 'V5', associatedGateId: 'G5' }
    ],
    vessels: [
      { id: 'V1', label: 'V1 (#1)', x: 165, y: 426, width: 74, height: 152, capacity: 78, initialLevel: 12, targetLevel: 50, tolerance: 3, associatedGateId: 'G1', sequenceOrder: 1 },
      { id: 'V5', label: 'V5 (#1)', x: 1115, y: 426, width: 74, height: 152, capacity: 78, initialLevel: 10, targetLevel: 52, tolerance: 3, associatedGateId: 'G5', sequenceOrder: 1 },
      { id: 'V2', label: 'V2 (#2)', x: 400, y: 426, width: 74, height: 152, capacity: 80, initialLevel: 10, targetLevel: 64, tolerance: 3, associatedGateId: 'G2', sequenceOrder: 2 },
      { id: 'V4', label: 'V4 (#2)', x: 880, y: 426, width: 74, height: 152, capacity: 82, initialLevel: 12, targetLevel: 66, tolerance: 3, associatedGateId: 'G4', sequenceOrder: 2 },
      { id: 'V3', label: 'V3 (#3)', x: 640, y: 426, width: 74, height: 152, capacity: 80, initialLevel: 12, targetLevel: 58, tolerance: 3, associatedGateId: 'G3', sequenceOrder: 3 }
    ],
    gates: [
      { id: 'G1', label: 'G1 (#1)', kind: 'terrace', x: 226, y: 482, width: 36, height: 54, vesselId: 'V1', sequenceOrder: 1, maxActivations: 3 },
      { id: 'G2', label: 'G2 (#2)', kind: 'terrace', x: 460, y: 482, width: 36, height: 54, vesselId: 'V2', sequenceOrder: 2, maxActivations: 3 },
      { id: 'G6', label: 'Relief G6', kind: 'relief', x: 520, y: 492, width: 42, height: 56, vesselId: null },
      { id: 'G3', label: 'G3 (#3)', kind: 'terrace', x: 700, y: 482, width: 36, height: 54, vesselId: 'V3', sequenceOrder: 3, maxActivations: 3 },
      { id: 'G4', label: 'G4 (#2)', kind: 'terrace', x: 940, y: 482, width: 36, height: 54, vesselId: 'V4', sequenceOrder: 2, maxActivations: 3 },
      { id: 'G5', label: 'G5 (#1)', kind: 'terrace', x: 1054, y: 482, width: 36, height: 54, vesselId: 'V5', sequenceOrder: 1, maxActivations: 3 }
    ],
    obstacles: {
      pressureSurge: { interval: 13, duration: 5.5 },
      channelBlockage: { channelIds: ['CH_M1_L', 'CH_M1_R'], interval: 17, duration: 5.5 },
      brokenGate: { interval: 20, duration: 4 },
      mirrorMalfunction: { interval: 21, duration: 4 },
      vesselLeak: { interval: 19, rate: 1.8 },
      reverseFlow: { channelIds: ['CH_M3_L'], interval: 15, duration: 7 },
      movingBarrier: { channelIds: ['CH_M5_R'], period: 11, openRatio: 0.6 },
      sideOverflow: true
    }
  }
};

export class LevelManager {
  static getAllLevels() {
    return Object.values(LEVEL_DEFINITIONS);
  }

  static getDefinition(levelNum) {
    return LEVEL_DEFINITIONS[levelNum] || LEVEL_DEFINITIONS[1];
  }

  static createSimulation(levelNum) {
    const def = this.getDefinition(levelNum);
    const diff = DifficultyManager.getProfile(def.id);

    const mirrors = def.mirrors.map((m) => new Mirror(m));
    const siphons = def.siphons.map((s) => new Siphon(s));
    const vessels = def.vessels.map((v) => new Vessel(v));
    const gates = def.gates.map((g) => new Gate(g));
    const interactables = [...mirrors, ...siphons, ...gates];

    const sim = {
      levelNum: def.id,
      definition: def,
      difficulty: diff,
      timeRemaining: def.timeLimit,
      elapsed: 0,
      runoffPressure: def.id === 1 ? 6 : 16,
      waterPressure: 30,
      rainfallIntensity: def.rainIntensity,
      gustActive: false,
      gustTimer: 0,
      score: 0,
      penalties: 0,
      scoreBreakdown: {
        timingPoints: 0,
        accuracyBonus: 0,
        mirrorRoutingBonus: 0,
        bullseyes: 0,
        overflowCount: 0,
        penalties: 0,
        timeBonus: 0,
        runoffBonus: 0,
        zeroOverflowBonus: 0,
        noLeakBonus: 0,
        efficiencyBonus: 0
      },
      waterBudget: {
        inflow: 0,
        delivered: 0,
        leaked: 0,
        spilled: 0,
        drained: 0
      },
      mirrors,
      siphons,
      vessels,
      gates,
      interactables,
      channelFlows: {},
      siphonInputs: {},
      particles: [],
      raindrops: [],
      callouts: [],
      totalFlowRate: 0,
      gameOverReason: '',
      overflowTimer: 0,
      overflowTriggered: false
    };

    ObstacleManager.initObstacles(sim);
    return sim;
  }
}

export function createLevelSimulation(levelNum) {
  return LevelManager.createSimulation(levelNum);
}
