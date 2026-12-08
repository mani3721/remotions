import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PB, PB_HAND_FONT } from "../../characters/PaperBillionChar";
import { ease, stop15 } from "../../kit/Studio";
import type { VisualComponent } from "../../engine/visualTypes";
import { AO, AOChar } from "./cast";
import { AO_SETS } from "./sets";

/** Apple vs OpenAI · Visuals 1–166. Ids "v01"…"v166". 30fps, 16:9, 12-frame fade-in on every shot.
 *  Timeline is locked to the narration: each visual starts at its script second and runs
 *  (scriptDur + 12) frames so a 12-frame tail feeds the crossfade into the next visual. */
export const AOV_FRAMES: Record<string, number> = {
  v01: 123, v02: 123, v03: 123, v04: 123, v05: 123, v06: 123,
  v07: 123, v08: 123, v09: 151, v10: 123, v11: 95, v12: 123,
  v13: 123, v14: 123, v15: 123, v16: 123, v17: 123, v18: 123,
  v19: 151, v20: 123, v21: 95, v22: 123, v23: 95, v24: 123,
  v25: 123, v26: 123, v27: 95, v28: 151, v29: 123, v30: 123,
  v31: 123, v32: 95, v33: 123, v34: 151, v35: 123, v36: 123,
  v37: 95, v38: 123, v39: 123, v40: 123, v41: 95, v42: 123,
  v43: 123, v44: 95, v45: 151, v46: 151, v47: 95, v48: 95,
  v49: 123, v50: 123, v51: 95, v52: 95, v53: 123, v54: 123,
  v55: 123, v56: 123, v57: 123, v58: 123, v59: 123, v60: 151,
  v61: 123, v62: 123, v63: 95, v64: 151, v65: 123, v66: 123,
  v67: 123, v68: 123, v69: 123, v70: 151, v71: 123, v72: 95,
  v73: 123, v74: 151, v75: 151, v76: 95, v77: 151, v78: 123,
  v79: 123, v80: 123, v81: 95, v82: 123, v83: 151, v84: 123,
  v85: 151, v86: 123, v87: 95, v88: 95, v89: 95, v90: 123,
  v91: 151, v92: 123, v93: 123, v94: 95, v95: 123, v96: 123,
  v97: 123, v98: 123, v99: 95, v100: 123, v101: 123, v102: 151,
  v103: 123, v104: 123, v105: 123, v106: 123, v107: 123, v108: 123,
  v109: 95, v110: 95, v111: 151, v112: 95, v113: 123, v114: 123,
  v115: 123, v116: 123, v117: 151, v118: 123, v119: 123, v120: 123,
  v121: 95, v122: 123, v123: 123, v124: 95, v125: 151, v126: 95,
  v127: 151, v128: 123, v129: 123, v130: 123, v131: 123, v132: 123,
  v133: 95, v134: 95, v135: 123, v136: 151, v137: 151, v138: 123,
  v139: 123, v140: 123, v141: 123, v142: 123, v143: 123, v144: 123,
  v145: 123, v146: 123, v147: 123, v148: 123, v149: 123, v150: 123,
  v151: 123, v152: 123, v153: 123, v154: 95, v155: 151, v156: 123,
  v157: 123, v158: 95, v159: 123, v160: 123, v161: 95, v162: 151,
  v163: 123, v164: 123, v165: 123, v166: 123,
};

/** Absolute start frame for each visual — narration-locked to voice.mp3 (608.52s).
 *  Design beats (656s) are time-scaled by 656/608.52 ≈ 1.078 so the reel ends exactly with the voice. */
export const AOV_STARTS: Record<string, number> = {
  v01: 0, v02: 111, v03: 223, v04: 334, v05: 445, v06: 557,
  v07: 668, v08: 779, v09: 891, v10: 1030, v11: 1141, v12: 1224,
  v13: 1336, v14: 1447, v15: 1558, v16: 1670, v17: 1781, v18: 1892,
  v19: 2004, v20: 2143, v21: 2254, v22: 2338, v23: 2449, v24: 2532,
  v25: 2644, v26: 2755, v27: 2866, v28: 2950, v29: 3089, v30: 3200,
  v31: 3312, v32: 3423, v33: 3506, v34: 3618, v35: 3757, v36: 3868,
  v37: 3979, v38: 4063, v39: 4174, v40: 4286, v41: 4397, v42: 4480,
  v43: 4592, v44: 4703, v45: 4787, v46: 4926, v47: 5065, v48: 5148,
  v49: 5232, v50: 5343, v51: 5454, v52: 5538, v53: 5621, v54: 5733,
  v55: 5844, v56: 5955, v57: 6067, v58: 6178, v59: 6289, v60: 6401,
  v61: 6540, v62: 6651, v63: 6762, v64: 6846, v65: 6985, v66: 7096,
  v67: 7208, v68: 7319, v69: 7430, v70: 7542, v71: 7681, v72: 7792,
  v73: 7876, v74: 7987, v75: 8126, v76: 8265, v77: 8349, v78: 8488,
  v79: 8599, v80: 8710, v81: 8822, v82: 8905, v83: 9016, v84: 9156,
  v85: 9267, v86: 9406, v87: 9517, v88: 9601, v89: 9684, v90: 9768,
  v91: 9879, v92: 10018, v93: 10130, v94: 10241, v95: 10324, v96: 10436,
  v97: 10547, v98: 10658, v99: 10770, v100: 10853, v101: 10964, v102: 11076,
  v103: 11215, v104: 11326, v105: 11438, v106: 11549, v107: 11660, v108: 11772,
  v109: 11883, v110: 11966, v111: 12050, v112: 12189, v113: 12272, v114: 12384,
  v115: 12495, v116: 12606, v117: 12718, v118: 12857, v119: 12968, v120: 13079,
  v121: 13191, v122: 13274, v123: 13386, v124: 13497, v125: 13580, v126: 13720,
  v127: 13803, v128: 13942, v129: 14053, v130: 14165, v131: 14276, v132: 14387,
  v133: 14499, v134: 14582, v135: 14666, v136: 14777, v137: 14916, v138: 15055,
  v139: 15167, v140: 15278, v141: 15389, v142: 15501, v143: 15612, v144: 15723,
  v145: 15835, v146: 15946, v147: 16057, v148: 16168, v149: 16280, v150: 16391,
  v151: 16502, v152: 16614, v153: 16725, v154: 16836, v155: 16920, v156: 17059,
  v157: 17170, v158: 17282, v159: 17365, v160: 17476, v161: 17588, v162: 17671,
  v163: 17810, v164: 17922, v165: 18033, v166: 18144,
};

/** Narration-locked audio layer: voice.mp3 + ducking music + per-visual SFX. */
const AOV_VOICE = "projects/apple-vs-openai/voice.mp3";
const AOV_MUSIC = "music/bg.mp3";
import aovWords from "../../../public/projects/apple-vs-openai/voice.json";
const AOV_WORDS: { startMs: number; endMs: number }[] = aovWords as { startMs: number; endMs: number }[];
const AOV_SFX_EVENTS: { name: string; at: number; volume?: number }[] = [
  { name: "whoosh", at: 0, volume: 0.26 },
  { name: "ding", at: 1855, volume: 0.34 },
  { name: "whoosh", at: 3710, volume: 0.26 },
  { name: "whoosh", at: 7421, volume: 0.26 },
  { name: "whoosh", at: 11131, volume: 0.26 },
  { name: "whoosh", at: 14842, volume: 0.26 },
  { name: "whoosh", at: 18552, volume: 0.26 },
  { name: "paper", at: 19002, volume: 0.24 },
  { name: "whoosh", at: 22263, volume: 0.26 },
  { name: "whoosh", at: 25973, volume: 0.26 },
  { name: "whoosh", at: 29684, volume: 0.26 },
  { name: "riser", at: 29684, volume: 0.24 },
  { name: "whoosh", at: 34322, volume: 0.26 },
  { name: "whoosh", at: 38033, volume: 0.26 },
  { name: "ding", at: 39424, volume: 0.34 },
  { name: "whoosh", at: 40815, volume: 0.26 },
  { name: "whoosh", at: 44526, volume: 0.26 },
  { name: "whoosh", at: 48236, volume: 0.26 },
  { name: "whoosh", at: 51947, volume: 0.26 },
  { name: "chime", at: 53802, volume: 0.34 },
  { name: "whoosh", at: 55657, volume: 0.26 },
  { name: "whoosh", at: 59368, volume: 0.26 },
  { name: "whoosh", at: 63078, volume: 0.26 },
  { name: "whoosh", at: 66789, volume: 0.26 },
  { name: "whoosh", at: 71427, volume: 0.26 },
  { name: "whoosh", at: 75137, volume: 0.26 },
  { name: "whoosh", at: 77920, volume: 0.26 },
  { name: "whoosh", at: 81631, volume: 0.26 },
  { name: "whoosh", at: 84414, volume: 0.26 },
  { name: "whoosh", at: 88124, volume: 0.26 },
  { name: "whoosh", at: 91835, volume: 0.26 },
  { name: "whoosh", at: 95545, volume: 0.26 },
  { name: "whoosh", at: 98328, volume: 0.26 },
  { name: "riser", at: 98328, volume: 0.24 },
  { name: "whoosh", at: 102966, volume: 0.26 },
  { name: "whoosh", at: 106677, volume: 0.26 },
  { name: "whoosh", at: 110387, volume: 0.26 },
  { name: "ding", at: 112242, volume: 0.34 },
  { name: "whoosh", at: 114098, volume: 0.26 },
  { name: "whoosh", at: 116880, volume: 0.26 },
  { name: "whoosh", at: 120591, volume: 0.26 },
  { name: "whoosh", at: 125229, volume: 0.26 },
  { name: "whoosh", at: 128939, volume: 0.26 },
  { name: "whoosh", at: 132650, volume: 0.26 },
  { name: "whoosh", at: 135433, volume: 0.26 },
  { name: "whoosh", at: 139143, volume: 0.26 },
  { name: "whoosh", at: 142854, volume: 0.26 },
  { name: "whoosh", at: 146564, volume: 0.26 },
  { name: "whoosh", at: 149347, volume: 0.26 },
  { name: "clock", at: 149627, volume: 0.2 },
  { name: "impact", at: 151202, volume: 0.36 },
  { name: "whoosh", at: 153058, volume: 0.26 },
  { name: "paper", at: 153508, volume: 0.24 },
  { name: "whoosh", at: 156768, volume: 0.26 },
  { name: "whoosh", at: 159551, volume: 0.26 },
  { name: "whoosh", at: 164189, volume: 0.26 },
  { name: "whoosh", at: 168827, volume: 0.26 },
  { name: "whoosh", at: 171610, volume: 0.26 },
  { name: "chime", at: 173001, volume: 0.34 },
  { name: "whoosh", at: 174393, volume: 0.26 },
  { name: "paper", at: 174843, volume: 0.24 },
  { name: "whoosh", at: 178103, volume: 0.26 },
  { name: "whoosh", at: 181814, volume: 0.26 },
  { name: "whoosh", at: 184597, volume: 0.26 },
  { name: "whoosh", at: 187380, volume: 0.26 },
  { name: "whoosh", at: 191090, volume: 0.26 },
  { name: "whoosh", at: 194801, volume: 0.26 },
  { name: "whoosh", at: 198511, volume: 0.26 },
  { name: "whoosh", at: 202222, volume: 0.26 },
  { name: "whoosh", at: 205932, volume: 0.26 },
  { name: "ding", at: 207787, volume: 0.34 },
  { name: "whoosh", at: 209643, volume: 0.26 },
  { name: "whoosh", at: 213353, volume: 0.26 },
  { name: "paper", at: 213803, volume: 0.24 },
  { name: "riser", at: 213353, volume: 0.24 },
  { name: "impact", at: 215672, volume: 0.36 },
  { name: "whoosh", at: 217991, volume: 0.26 },
  { name: "whoosh", at: 221702, volume: 0.26 },
  { name: "whoosh", at: 225412, volume: 0.26 },
  { name: "whoosh", at: 228195, volume: 0.26 },
  { name: "whoosh", at: 232833, volume: 0.26 },
  { name: "whoosh", at: 236544, volume: 0.26 },
  { name: "whoosh", at: 240254, volume: 0.26 },
  { name: "whoosh", at: 243965, volume: 0.26 },
  { name: "whoosh", at: 247675, volume: 0.26 },
  { name: "whoosh", at: 251386, volume: 0.26 },
  { name: "ding", at: 253705, volume: 0.34 },
  { name: "whoosh", at: 256024, volume: 0.26 },
  { name: "whoosh", at: 259734, volume: 0.26 },
  { name: "whoosh", at: 262517, volume: 0.26 },
  { name: "paper", at: 262967, volume: 0.24 },
  { name: "whoosh", at: 266228, volume: 0.26 },
  { name: "whoosh", at: 270866, volume: 0.26 },
  { name: "ding", at: 273185, volume: 0.34 },
  { name: "whoosh", at: 275504, volume: 0.26 },
  { name: "clock", at: 275784, volume: 0.2 },
  { name: "whoosh", at: 278287, volume: 0.26 },
  { name: "whoosh", at: 282925, volume: 0.26 },
  { name: "whoosh", at: 286635, volume: 0.26 },
  { name: "ding", at: 288490, volume: 0.34 },
  { name: "whoosh", at: 290346, volume: 0.26 },
  { name: "paper", at: 290796, volume: 0.24 },
  { name: "clock", at: 290626, volume: 0.2 },
  { name: "whoosh", at: 294056, volume: 0.26 },
  { name: "whoosh", at: 296839, volume: 0.26 },
  { name: "whoosh", at: 300550, volume: 0.26 },
  { name: "ding", at: 302869, volume: 0.34 },
  { name: "riser", at: 300550, volume: 0.24 },
  { name: "whoosh", at: 305188, volume: 0.26 },
  { name: "whoosh", at: 308898, volume: 0.26 },
  { name: "ding", at: 311217, volume: 0.34 },
  { name: "whoosh", at: 313536, volume: 0.26 },
  { name: "whoosh", at: 317247, volume: 0.26 },
  { name: "whoosh", at: 320030, volume: 0.26 },
  { name: "whoosh", at: 322812, volume: 0.26 },
  { name: "whoosh", at: 325595, volume: 0.26 },
  { name: "paper", at: 326045, volume: 0.24 },
  { name: "impact", at: 327451, volume: 0.36 },
  { name: "whoosh", at: 329306, volume: 0.26 },
  { name: "whoosh", at: 333944, volume: 0.26 },
  { name: "whoosh", at: 337654, volume: 0.26 },
  { name: "whoosh", at: 341365, volume: 0.26 },
  { name: "whoosh", at: 344148, volume: 0.26 },
  { name: "whoosh", at: 347858, volume: 0.26 },
  { name: "whoosh", at: 351569, volume: 0.26 },
  { name: "whoosh", at: 355279, volume: 0.26 },
  { name: "whoosh", at: 358990, volume: 0.26 },
  { name: "whoosh", at: 361773, volume: 0.26 },
  { name: "whoosh", at: 365483, volume: 0.26 },
  { name: "whoosh", at: 369194, volume: 0.26 },
  { name: "ding", at: 371513, volume: 0.34 },
  { name: "whoosh", at: 373832, volume: 0.26 },
  { name: "chime", at: 375687, volume: 0.34 },
  { name: "whoosh", at: 377542, volume: 0.26 },
  { name: "ding", at: 379397, volume: 0.34 },
  { name: "whoosh", at: 381253, volume: 0.26 },
  { name: "whoosh", at: 384963, volume: 0.26 },
  { name: "whoosh", at: 388674, volume: 0.26 },
  { name: "whoosh", at: 392384, volume: 0.26 },
  { name: "whoosh", at: 396095, volume: 0.26 },
  { name: "whoosh", at: 398877, volume: 0.26 },
  { name: "whoosh", at: 401660, volume: 0.26 },
  { name: "riser", at: 401660, volume: 0.24 },
  { name: "whoosh", at: 406298, volume: 0.26 },
  { name: "whoosh", at: 409081, volume: 0.26 },
  { name: "whoosh", at: 412792, volume: 0.26 },
  { name: "ding", at: 414647, volume: 0.34 },
  { name: "chime", at: 414647, volume: 0.34 },
  { name: "whoosh", at: 416502, volume: 0.26 },
  { name: "whoosh", at: 420213, volume: 0.26 },
  { name: "paper", at: 420663, volume: 0.24 },
  { name: "whoosh", at: 423923, volume: 0.26 },
  { name: "impact", at: 426242, volume: 0.36 },
  { name: "whoosh", at: 428561, volume: 0.26 },
  { name: "whoosh", at: 432272, volume: 0.26 },
  { name: "whoosh", at: 435982, volume: 0.26 },
  { name: "whoosh", at: 439693, volume: 0.26 },
  { name: "whoosh", at: 442476, volume: 0.26 },
  { name: "paper", at: 442926, volume: 0.24 },
  { name: "whoosh", at: 446186, volume: 0.26 },
  { name: "paper", at: 446636, volume: 0.24 },
  { name: "whoosh", at: 449897, volume: 0.26 },
  { name: "whoosh", at: 452680, volume: 0.26 },
  { name: "clock", at: 452960, volume: 0.2 },
  { name: "impact", at: 454999, volume: 0.36 },
  { name: "whoosh", at: 457318, volume: 0.26 },
  { name: "whoosh", at: 460100, volume: 0.26 },
  { name: "whoosh", at: 464739, volume: 0.26 },
  { name: "whoosh", at: 468449, volume: 0.26 },
  { name: "chime", at: 470304, volume: 0.34 },
  { name: "whoosh", at: 472160, volume: 0.26 },
  { name: "ding", at: 474015, volume: 0.34 },
  { name: "whoosh", at: 475870, volume: 0.26 },
  { name: "whoosh", at: 479581, volume: 0.26 },
  { name: "whoosh", at: 483291, volume: 0.26 },
  { name: "ding", at: 484682, volume: 0.34 },
  { name: "whoosh", at: 486074, volume: 0.26 },
  { name: "whoosh", at: 488857, volume: 0.26 },
  { name: "whoosh", at: 492567, volume: 0.26 },
  { name: "ding", at: 494886, volume: 0.34 },
  { name: "riser", at: 492567, volume: 0.24 },
  { name: "impact", at: 494886, volume: 0.36 },
  { name: "whoosh", at: 497205, volume: 0.26 },
  { name: "whoosh", at: 501843, volume: 0.26 },
  { name: "paper", at: 502293, volume: 0.24 },
  { name: "whoosh", at: 505554, volume: 0.26 },
  { name: "whoosh", at: 509264, volume: 0.26 },
  { name: "whoosh", at: 512975, volume: 0.26 },
  { name: "clock", at: 513255, volume: 0.2 },
  { name: "whoosh", at: 516685, volume: 0.26 },
  { name: "whoosh", at: 520396, volume: 0.26 },
  { name: "whoosh", at: 524106, volume: 0.26 },
  { name: "ding", at: 525962, volume: 0.34 },
  { name: "whoosh", at: 527817, volume: 0.26 },
  { name: "paper", at: 528267, volume: 0.24 },
  { name: "whoosh", at: 531527, volume: 0.26 },
  { name: "chime", at: 533383, volume: 0.34 },
  { name: "whoosh", at: 535238, volume: 0.26 },
  { name: "whoosh", at: 538948, volume: 0.26 },
  { name: "whoosh", at: 542659, volume: 0.26 },
  { name: "whoosh", at: 546369, volume: 0.26 },
  { name: "whoosh", at: 550080, volume: 0.26 },
  { name: "whoosh", at: 553790, volume: 0.26 },
  { name: "whoosh", at: 557501, volume: 0.26 },
  { name: "whoosh", at: 561211, volume: 0.26 },
  { name: "whoosh", at: 563994, volume: 0.26 },
  { name: "riser", at: 563994, volume: 0.24 },
  { name: "impact", at: 566313, volume: 0.36 },
  { name: "whoosh", at: 568632, volume: 0.26 },
  { name: "whoosh", at: 572343, volume: 0.26 },
  { name: "whoosh", at: 576053, volume: 0.26 },
  { name: "whoosh", at: 578836, volume: 0.26 },
  { name: "whoosh", at: 582547, volume: 0.26 },
  { name: "whoosh", at: 586257, volume: 0.26 },
  { name: "ding", at: 587649, volume: 0.34 },
  { name: "whoosh", at: 589040, volume: 0.26 },
  { name: "paper", at: 589490, volume: 0.24 },
  { name: "riser", at: 589040, volume: 0.24 },
  { name: "impact", at: 591359, volume: 0.36 },
  { name: "whoosh", at: 593678, volume: 0.26 },
  { name: "whoosh", at: 597389, volume: 0.26 },
  { name: "ding", at: 599244, volume: 0.34 },
  { name: "clock", at: 597669, volume: 0.2 },
  { name: "whoosh", at: 601099, volume: 0.26 },
  { name: "paper", at: 601549, volume: 0.24 },
  { name: "whoosh", at: 604810, volume: 0.26 },
  { name: "clock", at: 605090, volume: 0.2 },
  { name: "impact", at: 606665, volume: 0.36 },
  { name: "chime", at: 606665, volume: 0.34 },
];

const AOV_SFX_LIB: Record<string, { file: string; volume: number; frames: number }> = {
  whoosh: { file: "Short whoose_1.mp3", volume: 0.3, frames: 36 },
  paper: { file: "Paper Flip 01.wav", volume: 0.28, frames: 45 },
  impact: { file: "Cinematic 02.wav", volume: 0.42, frames: 80 },
  ding: { file: "Ding Sound Effect.mp3", volume: 0.4, frames: 60 },
  clock: { file: "Clock Ticking Sound Effect(MP3_160K).mp3", volume: 0.22, frames: 90 },
  pop: { file: "pop-1.mp3", volume: 0.32, frames: 25 },
  click: { file: "click.wav", volume: 0.3, frames: 14 },
  riser: { file: "Riser-2.MP3", volume: 0.28, frames: 60 },
  whooshBig: { file: "Whoosh Big 01.wav", volume: 0.36, frames: 50 },
  chime: { file: "bells-positive-sound-SBA-300462621.mp3", volume: 0.4, frames: 60 },
};

export const AppleVsOpenAiAudio: React.FC<{ words?: { startMs: number; endMs: number }[] }> = ({ words = AOV_WORDS }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const duck = React.useMemo(() => {
    const speaking = new Float32Array(durationInFrames);
    for (const w of words) {
      const a = Math.round(((w.startMs - 150) / 1000) * fps);
      const b = Math.round(((w.endMs + 150) / 1000) * fps);
      for (let f = Math.max(0, a); f < Math.min(durationInFrames, b); f++) speaking[f] = 1;
    }
    const r = Math.round(fps / 4);
    const out = new Float32Array(durationInFrames);
    for (let f = 0; f < durationInFrames; f++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += speaking[Math.min(durationInFrames - 1, Math.max(0, f + k))];
      const d = sum / (2 * r + 1);
      out[f] = 0.1 + (0.05 - 0.1) * d;
    }
    return out;
  }, [words, durationInFrames, fps]);
  const fadeOut = (f: number) => Math.min(1, (durationInFrames - f) / fps);
  return (
    <>
      <Audio src={staticFile(AOV_VOICE)} volume={1} />
      <Audio src={staticFile(AOV_MUSIC)} loop volume={(f) => (duck[Math.min(f, durationInFrames - 1)] ?? 0.1) * fadeOut(f)} />
      {AOV_SFX_EVENTS.map((e, i) => {
        const cfg = AOV_SFX_LIB[e.name] ?? AOV_SFX_LIB.whoosh;
        return (
          <Sequence key={`aovsfx-${i}`} name={`sfx ${e.name}`} from={Math.max(0, Math.round((e.at / 1000) * fps))} durationInFrames={cfg.frames} layout="none">
            <Audio src={staticFile(`sfx/${cfg.file}`)} volume={(e.volume ?? cfg.volume) * 0.5} />
          </Sequence>
        );
      })}
    </>
  );
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const seg = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });
const o = { stroke: PB.ink, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

type SetKey = keyof typeof AO_SETS;
type Ctx = { f: number; sf: number; p: number };

type ShotProps = {
  set: SetKey;
  frames: number;
  zoom?: [number, number];
  origin?: string;
  pan?: [number, number];
  text?: string;
  textAt?: number;
  mid: (c: Ctx) => React.ReactNode;
  front?: (c: Ctx) => React.ReactNode;
};

const Shot: React.FC<ShotProps> = ({ set, frames, zoom = [1, 1.04], origin = "50% 60%", pan = [-14, 14], text, textAt = 50, mid, front }) => {
  const f = useCurrentFrame();
  const p = ease(interpolate(f, [0, frames - 1], [0, 1], clamp));
  const c: Ctx = { f, sf: stop15(f), p };
  const Set = AO_SETS[set];
  const fade = interpolate(f, [0, 12], [0, 1], clamp);
  const drift = interpolate(p, [0, 1], pan);
  const z = interpolate(p, [0, 1], zoom);
  const tIn = text ? seg(f, textAt, textAt + 10) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: AO.navy, opacity: fade, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: origin }}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          <Set drift={drift}>{mid(c)}</Set>
          {front?.(c)}
        </svg>
      </AbsoluteFill>
      {text && (
        <div
          style={{
            position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: PB_HAND_FONT,
            fontSize: 120, color: AO.yellow, WebkitTextStroke: `6px ${PB.ink}`, paintOrder: "stroke fill",
            opacity: tIn, transform: `translateY(${(1 - tIn) * 16}px)`,
          }}
        >
          {text}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────── shared bits ───────── */
const Mitten: React.FC<{ x: number; y: number }> = ({ x, y }) => <circle cx={x} cy={y} r={15} fill={PB.ink} />;
const Arm: React.FC<{ a: [number, number]; b: [number, number]; sag?: number }> = ({ a, b, sag = 40 }) => (
  <g>
    <path d={`M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + sag} ${b[0]},${b[1]}`} fill="none" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
    <Mitten x={b[0]} y={b[1]} />
  </g>
);
const shoulder = (x: number, y: number, s: number, dir: 1 | -1): [number, number] => [x + dir * 70 * s, y - 262 * s];

const Display: React.FC<{ text: string; glow?: number }> = ({ text, glow = 1 }) => (
  <g>
    <rect x={560} y={490} width={800} height={130} rx={12} fill="#0d1526" {...o} />
    <text x={960} y={590} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={110} letterSpacing={18} fill={AO.yellow} style={{ filter: `drop-shadow(0 0 ${10 * glow}px ${AO.yellow})` }}>
      {text}
    </text>
  </g>
);

const Panel: React.FC<{ i: number; lit: number; children?: React.ReactNode }> = ({ i, lit, children }) => (
  <g>
    <rect x={260 + i * 350} y={150} width={320} height={300} rx={10} fill={AO.yellow} opacity={0.9 * lit} style={{ filter: `drop-shadow(0 0 ${24 * lit}px ${AO.yellow})` }} />
    <g opacity={lit} transform={`translate(${420 + i * 350} 300)`}>{children}</g>
    <text x={290 + i * 350} y={190} fontFamily={PB_HAND_FONT} fontSize={40} fill={PB.ink}>{i + 1}</text>
  </g>
);

const Tokens: React.FC = () => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <ellipse key={i} cx={720 + i * 90 + random(`t${i}`) * 40} cy={940 + (i % 2) * 24} rx={20} ry={9} fill={AO.yellow} {...o} />
    ))}
    {[0, 1, 2].map((i) => (
      <rect key={i} x={800 + i * 120} y={1000 - i * 8} width={34} height={46} rx={4} fill="#fff" transform={`rotate(${-20 + i * 22} ${817 + i * 120} 1020)`} {...o} />
    ))}
  </g>
);

const Stamp: React.FC<{ x: number; y: number; label?: string }> = ({ x, y, label = "" }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={-150} width={40} height={90} rx={10} fill="#7a5233" {...o} />
    <rect x={-90} y={-62} width={180} height={50} rx={10} fill={AO.yellow} {...o} />
    <text y={-24} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={34} fill={PB.ink}>{label}</text>
  </g>
);

const Calendar: React.FC<{ x: number; y: number; label: string; s?: number; circle?: number }> = ({ x, y, label, s = 1, circle = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-90} width={220} height={180} rx={8} fill="#fffaf0" {...o} />
    <rect x={-110} y={-90} width={220} height={44} rx={8} fill={AO.green} {...o} />
    <text y={44} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={64} fill={PB.ink}>{label}</text>
    <ellipse cx={0} cy={30} rx={96} ry={44} fill="none" stroke={AO.yellow} strokeWidth={8} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - circle)} />
  </g>
);

const Cards: React.FC<{ x: number; y: number; color: string; fan: number; dir: 1 | -1 }> = ({ x, y, color, fan, dir }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-2, -1, 0, 1, 2].map((i) => (
      <rect key={i} x={-22} y={-70} width={44} height={66} rx={5} fill={color} transform={`rotate(${i * 16 * fan * dir} 0 0)`} {...o} />
    ))}
  </g>
);

const Gadget: React.FC<{ glow: number }> = ({ glow }) => (
  <g transform="translate(1470 300)" style={{ filter: `drop-shadow(0 0 ${14 + glow * 20}px ${AO.yellow})` }}>
    <rect x={-50} y={-90} width={100} height={180} rx={22} fill="#e8edf2" {...o} />
    <path d="M-14,-10 q14,-26 28,0 q-14,26 -28,0 M0,-10 q8,8 0,14" fill="none" stroke={AO.silverDark} strokeWidth={4} opacity={0.6} />
  </g>
);

const PodiumPair: React.FC<{ f: number; apple?: React.ReactNode; openai?: React.ReactNode; seedA?: number; props?: Record<string, unknown> }> = ({ f }) => {
  void f;
  return null;
};
void PodiumPair;

const S = 1.1;
const Apple: React.FC<{ x: number; y: number; s?: number; prop?: boolean; talking?: boolean; walk?: boolean }> = ({ x, y, s = S, talking, walk }) => <AOChar who="apple" x={x} y={y} scale={s} dir={1} seed={1} talking={talking} walk={walk} />;
const Open: React.FC<{ x: number; y: number; s?: number; talking?: boolean; walk?: boolean }> = ({ x, y, s = S, talking, walk }) => <AOChar who="openai" x={x} y={y} scale={s} dir={-1} seed={3} talking={talking} walk={walk} />;

/* ───────── Visuals ───────── */
const V01: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.04]} text="481" textAt={85}
    mid={({ f, sf }) => {
      const open = seg(f, 20, 40);
      const roll = seg(f, 35, 85);
      const val = String(Math.round(481 * roll)).padStart(3, "0");
      const [ax, ay] = shoulder(480, 640, S, 1);
      return (
        <>
          <Display text={val} glow={roll} />
          <Tokens />
          <Apple x={480} y={640} />
          <Arm a={[ax, ay]} b={[480 + 70 - open * 20, 640 - 150 - open * 70 + Math.sin(sf / 6) * 2]} />
          {/* folder flap + streaming digits */}
          <path d={`M${520},${470} l60,${-40 * open} h60 l10,40 Z`} fill={AO.silver} {...o} />
          {[0, 1, 2, 3, 4].map((i) => {
            const t = ((sf * 3 + i * 24) % 120) / 120;
            return <text key={i} x={560 + i * 40 + t * 200} y={470 - t * 300} fontFamily={PB_HAND_FONT} fontSize={34} fill={AO.yellow} opacity={open * (1 - t) * (roll < 1 ? 1 : 0)}>{(i * 7 + 3) % 10}</text>;
          })}
          <Open x={1440} y={640} />
        </>
      );
    }}
  />
);

const V02: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1.06, 1]} text="ALLEGED" textAt={40}
    mid={({ sf, f }) => {
      const jab = Math.sin(sf / 4) * 12;
      const [ax, ay] = shoulder(480, 640, S, 1);
      const [bx, by] = shoulder(1440, 640, S, -1);
      const t = (sf % 40) / 40;
      return (
        <>
          <Tokens />
          <Apple x={480} y={640} talking />
          <Open x={1440} y={640} talking />
          <Arm a={[ax, ay]} b={[800 + jab, 400]} sag={20} />
          <Arm a={[bx, by]} b={[1120 - jab, 400]} sag={20} />
          {[0, 1].map((k) => {
            const x = k === 0 ? 840 + t * 240 : 1080 - t * 240;
            return <path key={k} d={k === 0 ? "M0,0 h40 l-10,-14 m10,14 l-10,14" : "M0,0 h-40 l10,-14 m-10,14 l10,14"} transform={`translate(${x} ${330 + k * 30})`} fill="none" stroke={AO.yellow} strokeWidth={8} strokeLinecap="round" opacity={f > 20 ? 1 : 0} />;
          })}
        </>
      );
    }}
  />
);

const V03: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-40, 40]} text="2024" textAt={70}
    mid={({ f, sf }) => {
      const pump = Math.sin(sf / 3) * 10;
      const [ax, ay] = shoulder(560, 940, 1.1, 1);
      const [bx, by] = shoulder(1360, 940, 1.1, -1);
      const yr = Math.round(interpolate(f, [20, 70], [2027, 2024], clamp));
      return (
        <>
          <AOChar who="apple" x={560} y={940} scale={1.1} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={940} scale={1.1} dir={-1} seed={3} />
          <Arm a={[ax, ay]} b={[940, 700 + pump]} sag={30} />
          <Arm a={[bx, by]} b={[980, 700 + pump]} sag={30} />
          {/* calendar flip */}
          <rect x={1660} y={214} width={170} height={60} fill="#fff" />
          <text x={1745} y={262} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={48} fill={PB.ink}>{yr}</text>
          {/* props on the table */}
          <rect x={1180} y={730} width={80} height={50} fill="#dfe6ea" {...o} />
          <circle cx={1220} cy={755} r={9} fill="none" stroke={AO.silverDark} strokeWidth={3} />
          <rect x={700} y={745} width={40} height={35} rx={6} fill="#fff" {...o} />
          <rect x={780} y={745} width={40} height={35} rx={6} fill="#fff" {...o} />
        </>
      );
    }}
  />
);

const V04: VisualComponent = () => (
  <Shot
    set="courthouse" frames={120} zoom={[1, 1.1]} origin="50% 70%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const t = seg(f, 0, 119);
      const bob = Math.sin(sf / 3) * 6;
      return (
        <>
          <AOChar who="apple" x={interpolate(t, [0, 1], [420, 780])} y={interpolate(t, [0, 1], [1000, 840]) + bob} scale={interpolate(t, [0, 1], [1.05, 0.85])} dir={1} seed={1} walk />
          <AOChar who="openai" x={interpolate(t, [0, 1], [1500, 1140])} y={interpolate(t, [0, 1], [1000, 840]) + bob} scale={interpolate(t, [0, 1], [1.05, 0.85])} dir={-1} seed={3} walk />
          {[0, 1, 2, 3, 4].map((i) => {
            const k = ((sf * 2 + i * 70) % 400) / 400;
            return <rect key={i} x={300 + k * 1300} y={880 + (i % 3) * 40 - Math.sin(k * 6) * 20} width={40} height={28} fill="#fff" transform={`rotate(${k * 360} ${320 + k * 1300} 900)`} {...o} />;
          })}
        </>
      );
    }}
  />
);

const Seated: React.FC<{ who: "apple" | "openai"; x: number; dir: 1 | -1; up: number; seed: number }> = ({ who, x, dir, up, seed }) => (
  <AOChar who={who} x={x} y={800 - up * 8} scale={0.95} dir={dir} seed={seed} />
);

const V05: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.18]} origin="50% 45%" pan={[0, 0]} text="JULY 19" textAt={60}
    mid={({ f, sf }) => {
      const drop = seg(f, 10, 40);
      const tap = f > 75 ? Math.abs(Math.sin(sf / 3)) * 12 : 0;
      return (
        <>
          <Seated who="apple" x={450} dir={1} up={seg(f, 40, 55)} seed={1} />
          <Seated who="openai" x={1470} dir={-1} up={seg(f, 40, 55)} seed={3} />
          <Calendar x={960} y={interpolate(drop, [0, 1], [-100, 470])} label="19" s={1.3} circle={seg(f, 45, 75)} />
          <g transform={`translate(1130 ${470 - tap}) rotate(${-30 + tap})`}>
            <rect width={60} height={26} rx={6} fill="#8a5d3a" {...o} />
            <rect x={60} y={10} width={50} height={6} fill="#6b4423" />
          </g>
        </>
      );
    }}
  />
);

const V06: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.04]} origin="50% 80%" pan={[0, 0]} text="ALLEGATION" textAt={60}
    mid={({ f, sf }) => {
      const press = seg(f, 25, 45);
      const lift = seg(f, 60, 80);
      const h = 330 - (press - lift) * 80;
      const [ax, ay] = shoulder(600, 930, 1.0, 1);
      const [bx, by] = shoulder(1320, 930, 1.0, -1);
      return (
        <>
          <AOChar who="apple" x={600} y={930} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1320} y={930} scale={1} dir={-1} seed={3} />
          <Arm a={[ax, ay]} b={[ax + 20, ay - 150 + Math.sin(sf / 8) * 3]} sag={0} />
          <Arm a={[bx, by]} b={[bx - 20, by - 150 + Math.sin(sf / 8) * 3]} sag={0} />
          <rect x={800} y={760} width={320} height={30} fill="#fff6e0" {...o} />
          <text x={960} y={784} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={30} fill={AO.yellow} stroke={PB.ink} strokeWidth={1.5} opacity={f > 45 ? 1 : 0}>ALLEGATION</text>
          <Stamp x={960} y={h + 340 - 340 + 450} label="" />
        </>
      );
    }}
  />
);

const V07: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.12]} origin="68% 45%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const sway = Math.sin(f / 7) * 14 * (1 - seg(f, 20, 100));
      const shrug = Math.sin(sf / 10) * 4;
      const [ax, ay] = shoulder(450, 930, 1, 1);
      const [bx, by] = shoulder(1470, 930, 1, -1);
      return (
        <>
          <rect x={720} y={420} width={480} height={300} fill="#6b4423" {...o} />
          <g transform={`rotate(${sway} 1320 330)`}>
            <path d="M1260,330 H1380" stroke="#c9a54a" strokeWidth={7} strokeLinecap="round" />
          </g>
          <AOChar who="apple" x={450} y={930} scale={1} dir={1} seed={1} talking />
          <AOChar who="openai" x={1470} y={930} scale={1} dir={-1} seed={3} talking />
          <Arm a={[ax, ay]} b={[ax + 40, ay - 90 + shrug]} sag={10} />
          <Arm a={[bx, by]} b={[bx - 40, by - 90 + shrug]} sag={10} />
          {Array.from({ length: 14 }).map((_, i) => {
            const k = ((sf * 2 + i * 37) % 300) / 300;
            return <circle key={i} cx={140 + random(`d${i}`) * 300 + k * 260} cy={200 + k * 500} r={3} fill="#fff6c8" opacity={0.7} />;
          })}
        </>
      );
    }}
  />
);

const V08: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} pan={[0, -90]} zoom={[1, 1.03]} text="NO VERDICT" textAt={55}
    mid={({ f, sf }) => {
      const toss = seg(f, 30, 70);
      const curtain = seg(f, 30, 90);
      return (
        <>
          <Tokens />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          {/* crumpled paper */}
          <circle cx={interpolate(toss, [0, 1], [560, 100])} cy={interpolate(toss, [0, 1], [420, 720]) - Math.sin(toss * Math.PI) * 140} r={22} fill="#fff" {...o} />
          {/* curtain slides off the wall */}
          <rect x={200 + curtain * 1500} y={130} width={1520} height={340} fill="#7a1f2b" {...o} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${260 + curtain * 1500 + i * 250},130 V470`} stroke="rgba(0,0,0,0.25)" strokeWidth={6} />)}
          <path d={`M${1500},200 Q1520,${400 + Math.sin(sf / 8) * 6} 1450,640`} fill="none" stroke={AO.yellow} strokeWidth={5} opacity={1 - curtain} />
        </>
      );
    }}
  />
);

const V09: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={150} pan={[40, -40]} zoom={[1, 1.04]} text="4 ROUNDS" textAt={90}
    mid={({ f }) => {
      const l = (i: number) => seg(f, 30 + i * 28, 42 + i * 28);
      return (
        <>
          <Display text="" />
          <Panel i={0} lit={l(0)}>
            <rect x={-50} y={-30} width={100} height={70} fill="#fff" {...o} />
            <path d="M-40,70 l10,-10 M-10,80 l10,-10 M20,70 l10,-10" {...o} />
          </Panel>
          <Panel i={1} lit={l(1)}>
            <path d="M-60,-40 H60 V30 H10 L-20,60 V30 H-60 Z" fill="#fff" {...o} />
          </Panel>
          <Panel i={2} lit={l(2)}>
            <rect x={-50} y={-40} width={90} height={36} rx={6} fill="#8a5d3a" {...o} />
            <rect x={-8} y={-4} width={14} height={70} fill="#6b4423" {...o} />
          </Panel>
          <Apple x={300} y={1010} s={0.7} />
          <Open x={1620} y={1010} s={0.7} />
        </>
      );
    }}
  />
);

const V10: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.1]} origin="50% 80%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const run = Math.sin(sf / 2) * 10;
      const t = seg(f, 0, 119);
      const [ax, ay] = shoulder(700, 980, 1, 1);
      const [bx, by] = shoulder(1220, 980, 1, -1);
      return (
        <>
          <Panel i={3} lit={1}><Gadget glow={0.5 + 0.5 * Math.sin(f / 8)} /></Panel>
          {[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 20},${940 + i * 40} H${1720 - i * 20}`} stroke="#fff" strokeWidth={4} strokeDasharray="30 20" opacity={0.7} />)}
          <Tokens />
          <AOChar who="apple" x={700 + t * 40} y={980 + run} scale={1} dir={1} seed={1} walk />
          <AOChar who="openai" x={1220 - t * 40} y={980 - run} scale={1} dir={-1} seed={3} walk />
          <Arm a={[ax + t * 40, ay]} b={[ax + 60 + t * 40, ay + 60 + run * 2]} sag={10} />
          <Arm a={[bx - t * 40, by]} b={[bx - 60 - t * 40, by + 60 - run * 2]} sag={10} />
        </>
      );
    }}
  />
);

const V11: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={90} zoom={[1, 1.04]} origin="50% 70%" pan={[0, 0]} text="DEC 8" textAt={40}
    mid={({ f, sf }) => {
      const fan = seg(f, 10, 35);
      const peek = f > 35 ? 1 : 0;
      const [ax, ay] = shoulder(480, 640, S, 1);
      const [bx, by] = shoulder(1440, 640, S, -1);
      return (
        <>
          <Display text="" />
          <Tokens />
          <AOChar who="apple" x={480} y={640} scale={S} dir={1} seed={1} propKind={undefined} />
          <AOChar who="openai" x={1440} y={640} scale={S} dir={-1} seed={3} propKind={undefined} />
          <Arm a={[ax, ay]} b={[ax + 70, ay - 60]} sag={10} />
          <Cards x={ax + 70} y={ay - 60} color={AO.silver} fan={fan} dir={1} />
          <Arm a={[bx, by]} b={[bx - 70, by - 60]} sag={10} />
          <Cards x={bx - 70} y={by - 60} color={AO.green} fan={fan} dir={-1} />
          <path d="M440,-30" opacity={peek} />
          <Calendar x={960} y={420 + Math.sin(sf / 8) * 8 + seg(f, 0, 30, -250, 0)} label="8" s={0.9} />
        </>
      );
    }}
  />
);

const V12: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1.04, 1]} origin="50% 40%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const down = seg(f, 10, 45);
      const up = seg(f, 65, 110);
      const y = interpolate(down - up, [0, 1], [-250, 260]);
      const [ax, ay] = shoulder(480, 640, S, 1);
      const [bx, by] = shoulder(1440, 640, S, -1);
      const shrug = Math.sin(sf / 10) * 5 * seg(f, 60, 80);
      return (
        <>
          <Display text="" />
          <Tokens />
          <AOChar who="apple" x={480} y={640} scale={S} dir={1} seed={1} propKind={undefined} />
          <AOChar who="openai" x={1440} y={640} scale={S} dir={-1} seed={3} propKind={undefined} />
          <Arm a={[ax, ay]} b={[ax + 70, ay - 60 - shrug]} sag={10} />
          <Cards x={ax + 70} y={ay - 60 - shrug} color={AO.silver} fan={1} dir={1} />
          <Arm a={[bx, by]} b={[bx - 70, by - 60 - shrug]} sag={10} />
          <Cards x={bx - 70} y={by - 60 - shrug} color={AO.green} fan={1} dir={-1} />
          <Stamp x={960} y={y} />
        </>
      );
    }}
  />
);

/* ───────── shared bits for 13–24 ───────── */
const SepiaBorder: React.FC<{ amt: number }> = ({ amt }) => (
  <>
    <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#8a6a3a" strokeWidth={60} opacity={0.5 * amt} />
    <rect x={0} y={0} width={1920} height={1080} fill="#2a1d0f" opacity={0.08 * amt} style={{ mixBlendMode: "multiply" }} />
    {Array.from({ length: 40 }).map((_, i) => (
      <circle key={i} cx={(i * 211) % 1920} cy={(i * 131) % 1080} r={1.2} fill="#fff" opacity={0.05 * amt} />
    ))}
  </>
);

const Bubble: React.FC<{ x: number; y: number; color: string; s?: number }> = ({ x, y, color, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={48} fill={color} {...o} />
    <path d="M-20,40 l-18,30 l32,-16 Z" fill={color} {...o} />
    <circle cx={-26} cy={0} r={6} fill={PB.ink} />
    <circle cx={0} cy={0} r={6} fill={PB.ink} />
    <circle cx={26} cy={0} r={6} fill={PB.ink} />
  </g>
);

const Phone: React.FC<{ x: number; y: number; check: number; rot?: number }> = ({ x, y, check, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-46} y={-86} width={92} height={172} rx={20} fill="#1d2430" {...o} />
    <rect x={-36} y={-74} width={72} height={148} rx={8} fill="#eaf1f6" />
    <path d="M-20,0 l16,18 l28,-36" fill="none" stroke={AO.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={check} />
  </g>
);

const Key: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle cx={-34} cy={0} r={20} fill="none" stroke={AO.silverDark} strokeWidth={8} />
    <rect x={-16} y={-6} width={60} height={12} fill={AO.silverDark} />
    <rect x={30} y={6} width={10} height={14} fill={AO.silverDark} />
    <rect x={14} y={6} width={10} height={14} fill={AO.silverDark} />
    <rect x={30} y={-26} width={54} height={20} rx={4} fill="#fff" {...o} />
  </g>
);

const Sketch: React.FC<{ x: number; y: number; reveal: number }> = ({ x, y, reveal }) => (
  <g transform={`translate(${x} ${y})`} opacity={reveal}>
    <rect x={-160} y={-18} width={320} height={210} fill="#fdf8ea" {...o} />
    <g transform="translate(0 92)" style={{ filter: `drop-shadow(0 0 ${10 + reveal * 14}px ${AO.yellow})` }}>
      <rect x={-50} y={-90} width={100} height={180} rx={22} fill="#e8edf2" {...o} />
      <path d="M-14,-10 q14,-26 28,0 q-14,26 -28,0" fill="none" stroke={AO.silverDark} strokeWidth={4} opacity={0.6} />
    </g>
  </g>
);

const NameTag: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={-16} width={140} height={32} rx={4} fill="#c9a54a" {...o} style={{ filter: `drop-shadow(0 0 ${6 * glow}px #fff6c8)` }} />
    <text y={8} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={22} fill={PB.ink}>TIM COOK</text>
  </g>
);

/* ───────── Visuals 13–24 ───────── */
const V13: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.04]} origin="50% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const lower = seg(f, 10, 45);
      const glow = seg(f, 50, 110);
      const [ax, ay] = shoulder(480, 640, S, 1);
      const [bx, by] = shoulder(1440, 640, S, -1);
      return (
        <>
          <Display text="" glow={glow} />
          <Tokens />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          <Arm a={[ax, ay]} b={[ax + 70, ay - 60 + lower * 80]} sag={10} />
          <Cards x={ax + 70} y={ay - 60 + lower * 80} color={AO.silver} fan={1 - lower * 0.6} dir={1} />
          <Arm a={[bx, by]} b={[bx - 70, by - 60 + lower * 80]} sag={10} />
          <Cards x={bx - 70} y={by - 60 + lower * 80} color={AO.green} fan={1 - lower * 0.6} dir={-1} />
        </>
      );
    }}
  />
);

const V14: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.22]} origin="78% 40%" pan={[0, 0]}
    mid={({ f }) => {
      const shrink = seg(f, 10, 45);
      const swell = seg(f, 30, 100);
      const [ax, ay] = shoulder(480, 640, S, 1);
      const [bx, by] = shoulder(1440, 640, S, -1);
      return (
        <>
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          <Arm a={[ax, ay]} b={[ax + 40, ay - 170 - shrink * 20]} sag={0} />
          <Arm a={[bx, by]} b={[bx - 40, by - 170 - shrink * 20]} sag={0} />
          <rect x={interpolate(shrink, [0, 1], [700, 1800])} y={850} width={interpolate(shrink, [0, 1], [240, 40])} height={interpolate(shrink, [0, 1], [70, 10])} fill="#fff" {...o} opacity={1 - shrink * 0.6} />
          <g transform={`translate(${1470 + (1 - swell) * 0} 300) scale(${1 + swell * 1.4})`} style={{ filter: `drop-shadow(0 0 ${20 + swell * 30}px ${AO.yellow})` }}>
            <rect x={-50} y={-90} width={100} height={180} rx={22} fill="#e8edf2" {...o} />
            <path d="M-14,-10 q14,-26 28,0 q-14,26 -28,0" fill="none" stroke={AO.silverDark} strokeWidth={4} opacity={0.6} />
          </g>
        </>
      );
    }}
  />
);

const V15: VisualComponent = () => (
  <Shot
    set="chapterCard" frames={120} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]} text="PARTNERS" textAt={20}
    mid={({ f }) => {
      const grow = seg(f, 55, 100);
      return (
        <>
          <rect x={960 - grow * 420} y={660} width={grow * 420} height={6} fill={AO.silver} />
          <rect x={960} y={660} width={grow * 420} height={6} fill={AO.green} />
          {Array.from({ length: 8 }).map((_, i) => {
            const t = ((f * 1.5 + i * 40) % 320) / 320;
            return <circle key={i} cx={300 + i * 180} cy={900 - t * 700} r={3} fill={AO.yellow} opacity={0.5 * (1 - t)} />;
          })}
        </>
      );
    }}
  />
);

const V16: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-60, 10]} text="JUNE 10" textAt={70}
    mid={({ f }) => {
      const flip = seg(f, 10, 40);
      const circle = seg(f, 45, 85);
      const point = seg(f, 55, 75);
      const [ax, ay] = shoulder(1500, 940, 1.05, -1);
      return (
        <>
          <AOChar who="apple" x={1500} y={940} scale={1.05} dir={-1} seed={1} />
          <Arm a={[ax, ay]} b={[ax - 60 - point * 10, ay - 80 - point * 60]} sag={-10} />
          <Calendar x={1745} y={interpolate(flip, [0, 1], [270, 270])} label="10" s={0.95} circle={circle} />
          <rect x={700} y={745} width={40} height={35} rx={6} fill="#fff" {...o} />
          <rect x={780} y={745} width={40} height={35} rx={6} fill="#fff" {...o} />
          <rect x={1180} y={730} width={80} height={50} fill="#dfe6ea" {...o} />
        </>
      );
    }}
  />
);

const V17: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const toss = seg(f, 15, 55);
      const pulse = 0.6 + 0.4 * Math.sin(f / 5);
      const [ax, ay] = shoulder(560, 940, 1.05, 1);
      const [bx, by] = shoulder(1360, 940, 1.05, -1);
      return (
        <>
          <AOChar who="apple" x={560} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={-1} seed={3} />
          <Arm a={[ax, ay]} b={[ax + 40, ay - 80]} sag={10} />
          <Arm a={[bx, by]} b={[bx - 40, by - 80]} sag={10} />
          <Bubble x={interpolate(toss, [0, 1], [700, 1240])} y={700 - Math.sin(toss * Math.PI) * 100} color={toss < 1 ? AO.silver : AO.green} s={0.7} />
          <circle cx={960} cy={790} r={18 + pulse * 4} fill="none" stroke={AO.yellow} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${8 * pulse}px ${AO.yellow})` }} />
        </>
      );
    }}
  />
);

const V18: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} zoom={[1, 1.14]} origin="38% 70%" pan={[0, 0]} text="TIM COOK" textAt={70}
    mid={({ f }) => {
      const check = seg(f, 50, 80);
      const tap = Math.sin(seg(f, 20, 90) * Math.PI * 4) * 6;
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={1} seed={1} />
          <Phone x={760} y={760} check={check} rot={tap} />
          <NameTag x={1120} y={800} glow={0.5 + 0.5 * Math.sin(f / 6)} />
        </>
      );
    }}
  />
);

const V19: VisualComponent = () => (
  <Shot
    set="boardroom" frames={150} pan={[20, -10]} text="DRAMATIZATION" textAt={100}
    mid={({ f }) => {
      const sit = seg(f, 0, 20);
      const sepia = seg(f, 25, 55);
      const shrug = seg(f, 60, 100);
      const [bx, by] = shoulder(600, 940, 1.05, 1);
      return (
        <>
          <AOChar who="openai" x={1360} y={940 - (1 - sit) * 40} scale={1.05} dir={-1} seed={3} />
          <AOChar who="apple" x={600} y={940} scale={1.05} dir={1} seed={1} />
          <Arm a={[bx, by]} b={[bx + 60, by - 20 - shrug * 30]} sag={30} />
          <Bubble x={720} y={720 - shrug * 30} color={AO.silver} s={0.6} />
          <SepiaBorder amt={sepia} />
        </>
      );
    }}
  />
);

const V20: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-10, 10]}
    mid={({ f }) => {
      const tap = seg(f, 10, 25);
      const check = seg(f, 25, 45);
      const slide = seg(f, 50, 90);
      return (
        <>
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={-1} seed={3} />
          <AOChar who="apple" x={600} y={940} scale={1.05} dir={1} seed={1} />
          <path d="M-14,-10 q14,-26 28,0" transform={`translate(${1220} ${760 - tap * 10}) scale(1.6)`} fill="none" stroke={AO.green} strokeWidth={5} opacity={check} />
          <Bubble x={interpolate(slide, [0, 1], [700, 1050])} y={740} color={AO.silver} s={0.6} />
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V21: VisualComponent = () => (
  <Shot
    set="boardroom" frames={90} zoom={[1, 1.1]} origin="50% 70%" pan={[0, 0]}
    mid={({ f }) => {
      const hand = seg(f, 10, 45);
      const turn = seg(f, 50, 80);
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1300} y={940} scale={1.05} dir={-1} seed={3} />
          <Key x={interpolate(hand, [0, 1], [780, 1140])} y={760} rot={turn * 40} />
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V22: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const spread = seg(f, 10, 35);
      const raise = seg(f, 20, 60);
      const [bx, by] = shoulder(600, 940, 1.05, 1);
      return (
        <>
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={-1} seed={3} />
          <AOChar who="apple" x={600} y={940} scale={1.05} dir={1} seed={1} />
          <Arm a={[bx, by]} b={[bx + 70, by - 160 - raise * 60]} sag={-10} />
          <Phone x={bx + 70} y={by - 230 - raise * 60} check={0} rot={interpolate(raise, [0, 1], [-20, 20])} />
          <g opacity={spread}>
            <circle cx={1200} cy={780} r={6} fill={PB.ink} />
            <circle cx={1260} cy={780} r={6} fill={PB.ink} />
          </g>
        </>
      );
    }}
  />
);

const V23: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} zoom={[1, 1.16]} origin="40% 70%" pan={[0, 0]}
    mid={({ f }) => {
      const unroll = seg(f, 10, 45);
      const sepiaOut = 1 - seg(f, 60, 110);
      return (
        <>
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={-1} seed={3} />
          <AOChar who="apple" x={600} y={940} scale={1.05} dir={1} seed={1} />
          <Sketch x={960} y={760} reveal={unroll} />
          <SepiaBorder amt={sepiaOut} />
        </>
      );
    }}
  />
);

const V24: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} zoom={[1.14, 1]} origin="78% 40%" pan={[0, 0]} text="ILLUSTRATIVE" textAt={55}
    mid={({ f }) => {
      const slide = seg(f, 10, 40);
      const qmark = Math.sin(seg(f, 45, 100) * Math.PI * 2) * 0.5 + 0.5;
      return (
        <>
          <rect x={1540} y={160} width={260} height={320} rx={8} fill="#6b4a2a" {...o} />
          <g transform={`translate(${1670} ${interpolate(slide, [0, 1], [-160, 320])}) scale(0.7)`} opacity={slide}>
            <rect x={-110} y={-90} width={220} height={180} fill="#fdf8ea" {...o} />
            <circle cx={-50} cy={0} r={14} fill="none" stroke={PB.ink} strokeWidth={3} />
            <circle cx={50} cy={0} r={14} fill="none" stroke={PB.ink} strokeWidth={3} />
            <path d="M-80,40 H80" stroke={PB.ink} strokeWidth={3} />
          </g>
          <text x={1670} y={140} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={60} fill={AO.yellow} opacity={qmark * seg(f, 40, 50)}>?</text>
          <AOChar who="apple" x={620} y={940} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1240} y={940} scale={1} dir={-1} seed={3} />
        </>
      );
    }}
  />
);

/* ───────── shared bits for 25–36 ───────── */
const Whiteboard: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <rect x={x} y={y} width={w} height={h} fill="#fff" {...o} />
);

const Blocks: React.FC<{ x: number; y: number; n: number; incoming: number }> = ({ x, y, n, incoming }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }).map((_, i) => (
      <rect key={i} x={-28} y={-i * 42} width={56} height={38} rx={6} fill={AO.silver} {...o} />
    ))}
    <rect x={-28} y={interpolate(incoming, [0, 1], [-260, -n * 42])} width={56} height={38} rx={6} fill={AO.green} opacity={incoming} {...o} style={{ filter: `drop-shadow(0 0 ${10 * incoming}px ${AO.green})` }} />
  </g>
);

const PhoneFrame: React.FC<{ x: number; y: number; press: number; ripple: number }> = ({ x, y, press, ripple }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={-170} width={180} height={340} rx={30} fill={AO.silver} {...o} />
    <circle cx={0} cy={0} r={46} fill="#1d2430" {...o} />
    <circle cx={0} cy={0} r={18} fill={AO.green} opacity={press} style={{ filter: `drop-shadow(0 0 ${14 * press}px ${AO.green})` }} />
    <circle cx={0} cy={0} r={46 + ripple * 70} fill="none" stroke={AO.green} strokeWidth={4} opacity={(1 - ripple) * 0.8} />
  </g>
);

const SplitPanels: React.FC<{ children: [React.ReactNode, React.ReactNode] }> = ({ children }) => (
  <>
    <clipPath id="aoLeftPanel"><rect x={0} y={0} width={950} height={1080} /></clipPath>
    <clipPath id="aoRightPanel"><rect x={970} y={0} width={950} height={1080} /></clipPath>
    <g clipPath="url(#aoLeftPanel)">
      <rect x={0} y={0} width={960} height={1080} fill={AO.silver} opacity={0.12} />
      {children[0]}
    </g>
    <g clipPath="url(#aoRightPanel)">
      <rect x={960} y={0} width={960} height={1080} fill={AO.green} opacity={0.12} />
      {children[1]}
    </g>
    <rect x={956} y={0} width={8} height={1080} fill={PB.ink} />
  </>
);

const Thread: React.FC<{ reveal: number }> = ({ reveal }) => (
  <path d={`M1180,760 Q1400,${700 - reveal * 60} ${1180 + reveal * 650},${760 - reveal * 420}`} fill="none" stroke={AO.silver} strokeWidth={5} strokeDasharray={900} strokeDashoffset={900 * (1 - reveal)} />
);

const ClayShelf: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 420} y={800} width={900} height={24} fill="#c9b48a" {...o} />
    {[0, 1, 2, 3, 4].map((i) => {
      const w = 90 - i * 10;
      const h = 150 - i * 16;
      return <rect key={i} x={x - 400 + i * 180} y={800 - h} width={w} height={h} rx={14} fill="#e9e3d2" {...o} />;
    })}
  </g>
);

const NewsSheet: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(1200 ${y})`}>
    <rect x={-100} y={-70} width={200} height={140} fill="#fdfaf0" {...o} />
    <path d="M-80,-40 H80 M-80,-16 H80 M-80,8 H40 M-80,32 H80" stroke="#999" strokeWidth={4} />
  </g>
);

const PriceTag: React.FC<{ y: number; label: string; pulse: number }> = ({ y, label, pulse }) => (
  <g transform={`translate(960 ${y})`} style={{ filter: `drop-shadow(0 0 ${10 + pulse * 14}px ${AO.yellow})` }}>
    <path d="M-150,-50 L80,-50 L150,0 L80,50 L-150,50 Z" fill={AO.yellow} {...o} />
    <circle cx={-110} cy={0} r={10} fill="#fff" {...o} />
    <text x={-10} y={14} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={54} fill={PB.ink}>{label}</text>
  </g>
);

/* ───────── Visuals 25–36 ───────── */
const V25: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-20, 20]} text="SHORTCUT" textAt={75}
    mid={({ f }) => {
      const draw = seg(f, 15, 55);
      const [ax, ay] = shoulder(760, 940, 1.05, 1);
      return (
        <>
          <AOChar who="apple" x={760} y={940} scale={1.05} dir={1} seed={1} />
          <Arm a={[ax, ay]} b={[ax + 60, ay - 100]} sag={0} />
          <Whiteboard x={1180} y={200} w={520} h={340} />
          <path d="M1220,520 Q1360,260 1500,480 Q1580,380 1660,460" fill="none" stroke="#aab" strokeWidth={4} opacity={0.6} />
          <path d={`M1220,500 L${interpolate(draw, [0, 1], [1220, 1660])},${interpolate(draw, [0, 1], [500, 260])}`} fill="none" stroke={AO.silver} strokeWidth={8} strokeLinecap="round" />
          <circle cx={1660} cy={260} r={10} fill={AO.yellow} opacity={seg(f, 50, 60)} />
          <g opacity={seg(f, 70, 90)} transform="translate(900 850)">
            <path d="M-10,-20 v20 m-10,0 h20" stroke={PB.ink} strokeWidth={8} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V26: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-40, 30]}
    mid={({ f }) => {
      const incoming = seg(f, 40, 75);
      const clap = seg(f, 80, 100);
      const [ax, ay] = shoulder(500, 940, 1.05, 1);
      return (
        <>
          <AOChar who="apple" x={500} y={940} scale={1.05} dir={1} seed={1} />
          <Blocks x={950} y={790} n={3} incoming={incoming} />
          <Arm a={[ax, ay]} b={[ax + 260, ay + 40 + Math.sin(clap * 10) * 6]} sag={20} />
        </>
      );
    }}
  />
);

const V27: VisualComponent = () => (
  <Shot
    set="boardroom" frames={90} zoom={[1, 1.1]} origin="62% 60%" pan={[0, 0]}
    mid={({ f }) => {
      const press = seg(f, 15, 45);
      const ripple = seg(f, 45, 85);
      const [bx, by] = shoulder(1360, 940, 1.05, -1);
      return (
        <>
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={-1} seed={3} />
          <PhoneFrame x={1360} y={680} press={press} ripple={ripple} />
          <Arm a={[bx, by]} b={[1360, 690]} sag={-10} />
        </>
      );
    }}
  />
);

const V28: VisualComponent = () => (
  <Shot
    set="boardroom" frames={150} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]}
    mid={({ f }) => (
      <SplitPanels>
        {[
          <g key="l">
            <AOChar who="apple" x={480} y={940} scale={1.05} dir={1} seed={1} />
            <Phone x={620} y={740} check={0} rot={Math.sin(f / 10) * 4} />
          </g>,
          <g key="r">
            <AOChar who="openai" x={1420} y={940} scale={1.05} dir={-1} seed={3} />
            <circle cx={1300} cy={740} r={30} fill={AO.green} style={{ filter: `drop-shadow(0 0 14px ${AO.green})` }} transform={`rotate(${f * 1.2} 1300 740)`} />
          </g>,
        ]}
      </SplitPanels>
    )}
  />
);

const V29: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} zoom={[1, 1.04]} text="TANG TAN" textAt={75}
    mid={({ f }) => {
      const reveal = seg(f, 20, 70);
      const notice = seg(f, 75, 95);
      return (
        <>
          <AOChar who="designExec" x={1300} y={900} scale={1.05} dir={-1} seed={5} />
          <Thread reveal={reveal} />
          <g transform={`translate(1300 ${860 + Math.sin(f / 6) * notice * 6})`}>
            <path d="M0,0 l-10,-16" stroke={PB.ink} strokeWidth={3} opacity={notice} />
          </g>
        </>
      );
    }}
  />
);

const V30: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} pan={[60, -60]}
    mid={({ f }) => {
      const t = seg(f, 0, 110);
      const star = seg(f, 95, 115);
      return (
        <>
          <ClayShelf x={960} />
          <AOChar who="designExec" x={interpolate(t, [0, 1], [500, 1300])} y={900} scale={1.05} dir={1} seed={5} walk />
          <g opacity={star} transform={`translate(${interpolate(t, [0, 1], [500, 1300]) + 60} 700)`}>
            <path d="M0,-18 L5,-4 L20,-4 L8,5 L12,20 L0,10 L-12,20 L-8,5 L-20,-4 L-5,-4 Z" fill={AO.yellow} {...o} />
          </g>
        </>
      );
    }}
  />
);

const V31: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} zoom={[1, 1.1]} origin="50% 60%" pan={[0, 0]} text="DEC 2023" textAt={70}
    mid={({ f }) => {
      const glow = seg(f, 20, 60);
      const flip = seg(f, 40, 80);
      return (
        <>
          <rect x={700} y={700} width={100} height={110} rx={16} fill="#e9e3d2" opacity={0.7 + 0.3 * glow} {...o} style={{ filter: `drop-shadow(0 0 ${10 * glow}px #fff)` }} />
          <circle cx={1150} cy={755} r={60} fill="#e9e3d2" opacity={0.7 + 0.3 * glow} {...o} style={{ filter: `drop-shadow(0 0 ${10 * glow}px #fff)` }} />
          <AOChar who="designExec" x={960} y={940} scale={1.1} dir={1} seed={5} />
          <Calendar x={1700} y={300} label="DEC" s={0.9} circle={flip} />
        </>
      );
    }}
  />
);

const V32: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} pan={[-30, 30]} text="FEB 2024" textAt={70}
    mid={({ f }) => {
      const newsDrop = seg(f, 10, 35);
      const place = seg(f, 40, 65);
      const calIn = seg(f, 70, 100);
      return (
        <>
          <rect x={1500} y={800} width={160} height={120} fill="#c9a876" {...o} />
          <NewsSheet y={interpolate(newsDrop, [0, 1], [-100, 300])} />
          <AOChar who="designExec" x={1350} y={940} scale={1.05} dir={1} seed={5} />
          <rect x={900} y={880 - place * 60} width={70} height={70} rx={10} fill="#e9e3d2" opacity={place} {...o} />
          <Calendar x={interpolate(calIn, [0, 1], [2100, 1700])} y={360} label="FEB" s={0.85} circle={calIn} />
        </>
      );
    }}
  />
);

const V33: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={120} pan={[-20, 20]} text="IO" textAt={70}
    mid={({ f }) => {
      const flutter = seg(f, 20, 55);
      return (
        <>
          <AOChar who="designExecGreen" x={600} y={940} scale={1.05} dir={1} seed={5} />
          <AOChar who="designer" x={1300} y={940} scale={1.05} dir={-1} seed={7} />
          <rect x={1140} y={680} width={240} height={30} fill="#fdf8ea" opacity={seg(f, 15, 45)} {...o} transform={`rotate(${interpolate(seg(f, 15, 45), [0, 1], [-30, 0])} 1140 695)`} />
          <rect x={790} y={interpolate(flutter, [0, 1], [500, 640])} width={44} height={44} rx={6} fill="#fff6c8" {...o} transform={`rotate(${interpolate(flutter, [0, 1], [0, 20])} 812 660)`} />
        </>
      );
    }}
  />
);

const V34: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={150} zoom={[1, 1.12]} origin="50% 60%" pan={[0, 0]} text="JONY IVE" textAt={95}
    mid={({ f }) => {
      const lift = seg(f, 15, 50);
      const glow = 0.5 + 0.5 * Math.sin(f / 7);
      const flip = seg(f, 70, 110);
      return (
        <>
          <AOChar who="designer" x={960} y={940} scale={1.1} dir={1} seed={7} />
          <g transform={`translate(1060 ${760 - lift * 60}) rotate(${interpolate(lift, [0, 1], [10, -6])})`} style={{ filter: `drop-shadow(0 0 ${10 * lift}px ${AO.yellow})` }}>
            <rect x={-110} y={-20} width={220} height={40} fill="#fdf8ea" {...o} />
          </g>
          <NameTag x={500} y={790} glow={glow} />
          <Calendar x={1660} y={300} label="21" s={0.75} circle={flip} />
        </>
      );
    }}
  />
);

const V35: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-20, 20]} text="ALL-STOCK" textAt={70}
    mid={({ f }) => {
      const shake = Math.sin(seg(f, 10, 60) * Math.PI * 6) * 6;
      const floatOut = seg(f, 55, 95);
      const bow = seg(f, 90, 115);
      const [ax, ay] = shoulder(560, 940, 1.05, 1);
      return (
        <>
          <AOChar who="openai" x={560} y={940} scale={1.05} dir={1} seed={3} />
          <AOChar who="designer" x={1360} y={940} scale={1.05} dir={-1} seed={7} />
          <Arm a={[ax, ay]} b={[ax + 260, ay + 40 + shake]} sag={10} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={860 + i * 10} y={780 - i * 6} width={70} height={46} rx={4} fill={AO.green} opacity={0.9} {...o} />
          ))}
          <rect x={interpolate(floatOut, [0, 1], [900, 1200])} y={760} width={70} height={46} rx={4} fill={AO.green} opacity={0.9} {...o} />
          <g opacity={bow}>
            <circle cx={1360} cy={990} r={4} fill={PB.ink} />
          </g>
        </>
      );
    }}
  />
);

const V36: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} zoom={[1, 1.1]} origin="50% 50%" pan={[0, 0]} text="$6.5B" textAt={60}
    mid={({ f }) => {
      const drop = seg(f, 10, 35);
      const pulse = 0.5 + 0.5 * Math.sin(f / 5);
      const unroll = seg(f, 70, 110);
      return (
        <>
          <AOChar who="openai" x={560} y={940} scale={1.05} dir={1} seed={3} />
          <AOChar who="designer" x={1360} y={940} scale={1.05} dir={-1} seed={7} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={860 + i * 10} y={790 - i * 6} width={70} height={46} rx={4} fill={AO.green} opacity={0.9} {...o} />
          ))}
          <PriceTag y={interpolate(drop, [0, 1], [-100, 460])} label="$6.5B" pulse={pulse} />
          <rect x={1060} y={interpolate(unroll, [0, 1], [700, 760])} width={interpolate(unroll, [0, 1], [0, 220])} height={30} fill="#fdf8ea" opacity={unroll} {...o} />
        </>
      );
    }}
  />
);

/* ───────── shared bits for 37–48 ───────── */
const AppGrid: React.FC<{ x: number; y: number; reveal: number }> = ({ x, y, reveal }) => (
  <g transform={`translate(${x} ${y})`} opacity={reveal}>
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={(i % 3) * 56} y={Math.floor(i / 3) * 56} width={44} height={44} rx={10} fill={AO.green} opacity={0.8} style={{ filter: `drop-shadow(0 0 ${6 * reveal}px ${AO.green})` }} />
    ))}
  </g>
);

const BalanceScale: React.FC<{ x: number; y: number; roll: number }> = ({ x, y, roll }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0,-70 V0" stroke="#c9a54a" strokeWidth={6} />
    <path d={`M-90,${interpolate(roll, [-1, 1], [-10, 10])} H90`} stroke="#c9a54a" strokeWidth={6} strokeLinecap="round" />
    <path d={`M-90,${interpolate(roll, [-1, 1], [-10, 10])} l-16,40 h32 Z`} fill="#c9a54a" {...o} />
    <path d={`M90,${interpolate(roll, [-1, 1], [-10, 10])} l-16,40 h32 Z`} fill="#c9a54a" {...o} />
    <circle cx={-90} cy={interpolate(roll, [-1, 1], [30, 70])} r={18} fill={AO.green} {...o} />
  </g>
);

const FadeFrame: React.FC<{ fade: number; x: number; y: number }> = ({ fade, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={-60} width={180} height={120} fill="#fdf8ea" {...o} />
    <g style={{ filter: `grayscale(${fade})` }} opacity={1 - fade * 0.3}>
      <circle cx={-30} cy={0} r={10} fill={AO.silver} />
      <circle cx={30} cy={0} r={10} fill={AO.green} />
      <path d="M-20,0 H20" stroke={PB.ink} strokeWidth={4} />
    </g>
  </g>
);

const Cart: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-40,-30 H40 L30,10 H-30 Z" fill="none" stroke={PB.ink} strokeWidth={5} />
    <circle cx={-20} cy={22} r={10} fill={PB.ink} />
    <circle cx={20} cy={22} r={10} fill={PB.ink} />
  </g>
);

const Scroll: React.FC<{ len: number; stamps: number }> = ({ len, stamps }) => (
  <g>
    <rect x={840} y={160} width={240} height={len} fill="#fdf8ea" {...o} />
    {[0, 1, 2, 3].map((i) => {
      const s = seg(stamps, i * 0.22, i * 0.22 + 0.18);
      return (
        <g key={i} opacity={s} transform={`translate(${960} ${260 + i * 150}) scale(${0.6 + s * 0.4})`}>
          <circle r={34} fill={i === 0 ? AO.green : i === 1 ? AO.silver : AO.yellow} {...o} />
        </g>
      );
    })}
  </g>
);

const BadgeConveyor: React.FC<{ f: number; count: number; color: string; flagI?: number }> = ({ f, count, color, flagI }) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const k = ((f * 3 + i * 70) % 1700) / 1700;
      const turn = k > 0.78;
      return (
        <g key={i} transform={`translate(${160 + k * 1600} 865)`}>
          <rect x={-20} y={-14} width={40} height={28} rx={4} fill={turn ? AO.green : color} {...o} />
          {flagI !== undefined && i % flagI === 0 && (
            <circle cx={0} cy={-26} r={7} fill={AO.yellow} opacity={0.5 + 0.5 * Math.sin(f / 4)} />
          )}
        </g>
      );
    })}
  </g>
);

/* ───────── Visuals 37–48 ───────── */
const V37: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[-20, 40]} text="2026" textAt={70}
    mid={({ f }) => {
      const unroll = seg(f, 10, 45);
      const grid = seg(f, 45, 85);
      const yr = Math.round(interpolate(f, [55, 90], [2024, 2026], clamp));
      return (
        <>
          <AOChar who="designer" x={1360} y={940} scale={1.05} dir={-1} seed={7} />
          <AOChar who="openai" x={560} y={940} scale={1.05} dir={1} seed={3} />
          <rect x={1160} y={150} width={interpolate(unroll, [0, 1], [0, 420])} height={280} fill="#fdf8ea" opacity={unroll} {...o} />
          <AppGrid x={1200} y={190} reveal={grid} />
          <text x={1745} y={260} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={44} fill={PB.ink}>{yr}</text>
        </>
      );
    }}
  />
);

const V38: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} zoom={[1, 1.12]} origin="50% 65%" pan={[0, 0]}
    mid={({ f }) => {
      const roll = Math.sin(seg(f, 15, 90) * Math.PI * 2) * 0.6;
      return (
        <>
          <AOChar who="apple" x={960} y={940} scale={1.05} dir={1} seed={1} />
          <BalanceScale x={960} y={700} roll={roll} />
          <circle cx={1050} cy={interpolate(seg(f, 10, 50), [0, 1], [760, 720])} r={16} fill="#8a4ab0" {...o} />
          <circle cx={1120} cy={interpolate(seg(f, 20, 60), [0, 1], [760, 720])} r={16} fill="#e08a2a" {...o} />
        </>
      );
    }}
  />
);

const V39: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} zoom={[1, 1.1]} origin="50% 55%" pan={[0, -10]}
    mid={({ f }) => {
      const fade = seg(f, 10, 80);
      const step = seg(f, 20, 90);
      return (
        <>
          <FadeFrame x={1500} y={240} fade={fade} />
          <AOChar who="apple" x={interpolate(step, [0, 1], [700, 560])} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={interpolate(step, [0, 1], [1220, 1360])} y={940} scale={1.05} dir={-1} seed={3} />
        </>
      );
    }}
  />
);

const V40: VisualComponent = () => (
  <Shot
    set="boardroom" frames={120} pan={[0, 60]}
    mid={({ f }) => {
      const lift = seg(f, 10, 40);
      const roll = seg(f, 55, 105);
      return (
        <>
          <PhoneFrame x={1360} y={680} press={1 - lift} ripple={0} />
          <circle cx={1360} cy={interpolate(lift, [0, 1], [680, 820])} r={18} fill={AO.green} opacity={lift} style={{ filter: `drop-shadow(0 0 10px ${AO.green})` }} />
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={1} seed={3} />
          <Cart x={interpolate(roll, [0, 1], [1360, 1880])} y={960} />
        </>
      );
    }}
  />
);

const V41: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={90} zoom={[1, 1.14]} origin="50% 60%" pan={[0, 0]}
    mid={({ f }) => {
      const bright = seg(f, 10, 50);
      return (
        <>
          <ClayShelf x={960} />
          <ellipse cx={960} cy={700} rx={260} ry={400} fill={AO.green} opacity={0.12 * bright} />
          <AOChar who="designer" x={960} y={940} scale={1.1} dir={1} seed={7} />
        </>
      );
    }}
  />
);

const V42: VisualComponent = () => (
  <Shot
    set="courthouse" frames={120} zoom={[1, 1.12]} origin="50% 65%" pan={[0, 0]} text="JULY 10" textAt={70}
    mid={({ f }) => {
      const t = seg(f, 0, 70);
      const glow = seg(f, 70, 100);
      return (
        <>
          <AOChar who="apple" x={interpolate(t, [0, 1], [420, 820])} y={interpolate(t, [0, 1], [1000, 860])} scale={interpolate(t, [0, 1], [1.05, 0.9])} dir={1} seed={1} walk />
          <rect x={790} y={interpolate(t, [0, 1], [900, 800])} width={60} height={60} fill={AO.silver} opacity={t} {...o} />
          <Calendar x={1050} y={780} label="10" s={0.9} circle={glow} />
          <rect x={1460} y={260} width={160} height={440} fill={AO.yellow} opacity={0.2 * glow} />
        </>
      );
    }}
  />
);

const V43: VisualComponent = () => (
  <Shot
    set="courthouse" frames={120} zoom={[1, 1.06]} origin="50% 30%" pan={[0, 0]}
    mid={({ f }) => {
      const len = seg(f, 10, 50) * 700;
      const stamps = seg(f, 40, 110);
      return (
        <>
          <AOChar who="apple" x={960} y={200} scale={0.9} dir={1} seed={1} />
          <Scroll len={len} stamps={stamps} />
        </>
      );
    }}
  />
);

const V44: VisualComponent = () => (
  <Shot
    set="courtroom" frames={90} zoom={[1, 1.1]} origin="60% 50%" pan={[0, 0]} text="EDWARD DAVILA" textAt={55}
    mid={({ f }) => {
      const tap = seg(f, 20, 40);
      const glow = 0.5 + 0.5 * Math.sin(f / 6);
      return (
        <>
          <AOChar who="engineer" x={1360} y={940} scale={1} dir={-1} seed={9} />
          <AOChar who="judge" x={960} y={700} scale={0.9} dir={1} seed={11} />
          <g transform={`translate(1000 ${660 - tap * 10}) rotate(${-tap * 20})`}>
            <rect width={46} height={22} rx={5} fill="#8a5d3a" {...o} />
          </g>
          <NameTag x={1150} y={760} glow={glow} />
        </>
      );
    }}
  />
);

const V45: VisualComponent = () => (
  <Shot
    set="officeHallway" frames={150} pan={[80, -20]} text="400+" textAt={95}
    mid={({ f }) => {
      const widen = seg(f, 10, 40);
      return (
        <>
          <AOChar who="apple" x={300} y={940} scale={1} dir={1} seed={1} />
          <BadgeConveyor f={f} count={10} color={AO.silver} />
          <g opacity={widen}>
            <circle cx={340} cy={790} r={10} fill="#fff" {...o} />
          </g>
        </>
      );
    }}
  />
);

const V46: VisualComponent = () => (
  <Shot
    set="officeHallway" frames={150} pan={[80, -20]}
    mid={({ f }) => {
      const point = seg(f, 15, 45);
      return (
        <>
          <AOChar who="apple" x={300} y={940} scale={1} dir={1} seed={1} />
          <BadgeConveyor f={f} count={10} color={AO.green} flagI={3} />
          <g transform={`translate(${420 + point * 40} 770) rotate(${-point * 20})`}>
            <path d="M0,0 h50" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V47: VisualComponent = () => (
  <Shot
    set="boardroom" frames={90} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]}
    mid={({ f }) => {
      const crack = seg(f, 10, 70);
      const qmark = Math.sin(f / 6) * 0.5 + 0.5;
      return (
        <SplitPanels>
          {[
            <g key="l">
              <AOChar who="apple" x={480} y={940} scale={0.95} dir={1} seed={1} />
              <AOChar who="openai" x={700} y={940} scale={0.95} dir={-1} seed={3} />
            </g>,
            <g key="r">
              <AOChar who="apple" x={1220} y={940} scale={0.95} dir={-1} seed={1} />
              <AOChar who="openai" x={1440} y={940} scale={0.95} dir={1} seed={3} />
            </g>,
          ]}
          <g>
            <path d={`M960,0 l${-6 - crack * 6},200 l${8 + crack * 6},220 l${-6 - crack * 6},200 l${8 + crack * 6},240 l${-6 - crack * 6},220 V1080`} fill="none" stroke={PB.ink} strokeWidth={6} />
            <text x={960} y={120} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={40} fill={AO.yellow} opacity={qmark}>?</text>
          </g>
        </SplitPanels>
      );
    }}
  />
);

const V48: VisualComponent = () => (
  <Shot
    set="chapterCard" frames={90} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]} text="ROUND ONE" textAt={20}
    mid={({ f }) => {
      const draw = seg(f, 5, 35);
      return (
        <>
          <g transform="translate(960 650)" opacity={draw}>
            <rect x={-70} y={-54} width={140} height={108} rx={14} fill="none" stroke={AO.silver} strokeWidth={5} style={{ filter: `drop-shadow(0 0 10px ${AO.silver})` }} />
          </g>
          <rect x={960 - seg(f, 55, 85) * 420} y={760} width={seg(f, 55, 85) * 420} height={6} fill={AO.yellow} />
          <rect x={960} y={760} width={seg(f, 55, 85) * 420} height={6} fill={AO.yellow} />
        </>
      );
    }}
  />
);

/* ───────── shared bits for 49–60 ───────── */
const TabDoc: React.FC<{ x: number; y: number; squared: number }> = ({ x, y, squared }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-120} y={-150} width={240} height={300} fill="#fdf8ea" opacity={squared} {...o} />
    <rect x={100} y={-60} width={40} height={30} rx={6} fill={AO.yellow} opacity={squared} {...o} />
  </g>
);

const Magnifier: React.FC<{ x: number; y: number; swing: number }> = ({ x, y, swing }) => (
  <g transform={`translate(${x + (1 - swing) * 260} ${y}) scale(${1 + swing * 0.6})`} opacity={swing}>
    <circle cx={0} cy={0} r={70} fill="rgba(255,255,255,0.1)" stroke={PB.ink} strokeWidth={6} />
    <path d="M50,50 L95,95" stroke={PB.ink} strokeWidth={10} strokeLinecap="round" />
  </g>
);

const DayTiles: React.FC<{ reveal: number; n: number }> = ({ reveal, n }) => (
  <g transform="translate(1660 220)">
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(reveal, i / n, i / n + 0.5 / n);
      return (
        <rect key={i} x={i * 40} y={0} width={32} height={32} rx={6} fill={i === n - 1 ? AO.yellow : "#fdf8ea"} opacity={s} {...o} />
      );
    })}
  </g>
);

const Laptop: React.FC<{ x: number; y: number; w: number; h: number; thick?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, thick, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={10} fill={thick ? "#8a929c" : "#c7ccd3"} {...o} />
    <rect x={-w / 2 + 10} y={-h + 10} width={w - 20} height={h - 22} rx={4} fill="#0f1420" />
    {children}
    <rect x={-w / 2 - 14} y={0} width={w + 28} height={14} rx={6} fill={thick ? "#717986" : "#aeb4bd"} {...o} />
  </g>
);

const TransferWindow: React.FC<{ progress: number }> = ({ progress }) => (
  <g transform="translate(0 -4)">
    <rect x={-70} y={-40} width={140} height={80} rx={8} fill="#1d2430" stroke={AO.silver} strokeWidth={2} />
    <rect x={-50} y={-10} width={30} height={20} rx={3} fill={AO.silver} />
    <rect x={20} y={-10} width={30} height={20} rx={3} fill={AO.green} />
    <path d="M-18,0 H18" stroke={AO.yellow} strokeWidth={4} />
    <path d="M10,-6 L18,0 L10,6" fill="none" stroke={AO.yellow} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={-50} y={20} width={100} height={8} rx={4} fill="#333" />
    <rect x={-50} y={20} width={100 * progress} height={8} rx={4} fill={AO.green} />
  </g>
);

const GhostScreen: React.FC<{ reveal: number }> = ({ reveal }) => (
  <g opacity={reveal}>
    <path d="M-20,-30 H20 M-20,-14 H10 M-20,2 H20 M-20,18 H5" stroke={AO.silver} strokeWidth={3} opacity={0.7} />
  </g>
);

const PageFlood: React.FC<{ pour: number }> = ({ pour }) => (
  <g>
    {Array.from({ length: 14 }).map((_, i) => {
      const s = seg(pour, (i % 7) / 10, (i % 7) / 10 + 0.4);
      const x = -40 + (i % 7) * 14;
      const y = interpolate(s, [0, 1], [-20, 40 + Math.floor(i / 7) * 18]);
      return <rect key={i} x={x} y={y} width={28} height={16} fill="#fdf8ea" opacity={s} {...o} transform={`rotate(${(i * 37) % 20 - 10} ${x + 14} ${y + 8})`} />;
    })}
  </g>
);

const EnvelopeCascade: React.FC<{ pour: number }> = ({ pour }) => (
  <g>
    <path d="M-60,-120 h120 l-20,30 h-80 Z" fill="#dfe3e8" {...o} opacity={0.9} />
    <path d={`M-60,-90 l30,60 h-30 Z M60,-90 l-30,60 h30 Z`} fill="none" />
    {Array.from({ length: 8 }).map((_, i) => {
      const s = seg(pour, i / 10, i / 10 + 0.3);
      return (
        <rect key={i} x={-14} y={interpolate(s, [0, 1], [-80, 70])} width={28} height={20} rx={3} fill="#fff6c8" opacity={1 - s * 0.6} {...o} transform={`rotate(${(i * 23) % 16 - 8} 0 0)`} />
      );
    })}
  </g>
);

const HoloSketches: React.FC<{ rise: number }> = ({ rise }) => (
  <g opacity={rise} transform={`translate(0 ${interpolate(rise, [0, 1], [30, -20])})`}>
    <rect x={-70} y={-120} width={60} height={110} rx={16} fill="none" stroke={AO.silver} strokeWidth={3} strokeDasharray="8 6" />
    <circle cx={50} cy={-70} r={34} fill="none" stroke={AO.silver} strokeWidth={3} strokeDasharray="8 6" />
    <rect x={-10} y={-40} width={44} height={28} rx={6} fill={AO.yellow} opacity={0.5} {...o} />
  </g>
);

const SpreadSheet: React.FC<{ unroll: number; scroll: number }> = ({ unroll, scroll }) => (
  <g opacity={unroll} transform={`translate(0 ${interpolate(unroll, [0, 1], [-60, 0])})`}>
    <rect x={-120} y={-130} width={240} height={260} fill="#fdf8ea" {...o} />
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M-110,${-110 + i * 38} H110`} stroke="#c9c2a6" strokeWidth={3} />
    ))}
    <circle cx={70} cy={interpolate(scroll, [0, 1], [-90, 90])} r={10} fill={AO.yellow} {...o} style={{ filter: `drop-shadow(0 0 6px ${AO.yellow})` }} />
    <path d={`M-70,${interpolate(scroll, [0, 1], [-70, 70])} l6,-10 l6,10 l6,-10 l6,10`} stroke={AO.yellow} strokeWidth={3} fill="none" />
  </g>
);

const SearchWatch: React.FC<{ type: number }> = ({ type }) => (
  <g opacity={type}>
    <rect x={-90} y={60} width={180} height={34} rx={8} fill="#fff" {...o} />
    <circle cx={60} cy={-20} r={42} fill="none" stroke={AO.silver} strokeWidth={5} />
    <rect x={48} y={-70} width={24} height={14} rx={4} fill="none" stroke={AO.silver} strokeWidth={5} />
    <circle cx={16} cy={2} r={16} fill={AO.yellow} opacity={0.4} />
    <text x={16} y={10} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={22} fill={PB.ink}>?</text>
  </g>
);

const Drive: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-50} y={-30} width={100} height={60} rx={10} fill="#d7dbe0" opacity={0.9 + 0.1 * glow} {...o} style={{ filter: `drop-shadow(0 0 ${10 * glow}px ${AO.silver})` }} />
    <circle cx={0} cy={0} r={8} fill={AO.green} opacity={glow} />
  </g>
);

const FileDrag: React.FC<{ progress: number }> = ({ progress }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const s = seg(progress, i * 0.2, i * 0.2 + 0.6);
      const x = interpolate(s, [0, 1], [-20 + i * 10, 260]);
      const y = interpolate(s, [0, 1], [-20, 40]);
      return <rect key={i} x={x} y={y} width={30} height={22} rx={4} fill="#fdf8ea" opacity={1 - s * 0.2} {...o} />;
    })}
  </g>
);

/* ───────── shared bits for 61–72 ───────── */
const Squiggle: React.FC<{ x: number; y: number; reveal: number }> = ({ x, y, reveal }) => (
  <path
    d={`M${x},${y} l10,-18 l10,16 l10,-18 l10,16 l10,-18`}
    fill="none" stroke={AO.yellow} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
    opacity={reveal} strokeDasharray={120} strokeDashoffset={120 * (1 - reveal)}
  />
);

const WitnessStand: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-50} y={-70} width={100} height={140} fill="#6b4423" {...o} />
    <rect x={-56} y={-82} width={112} height={20} fill="#8a5d3a" {...o} />
  </g>
);

const DottedBubble: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={120} ry={66} fill="none" stroke={color} strokeWidth={5} strokeDasharray="10 10" />
  </g>
);

const Magnet: React.FC<{ x: number; y: number; sparks: number }> = ({ x, y, sparks }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-20,-30 V10 Q-20,30 0,30 Q20,30 20,10 V-30" fill="none" stroke={AO.green} strokeWidth={10} strokeLinecap="round" />
    <rect x={-28} y={-40} width={16} height={16} fill={AO.green} {...o} />
    <rect x={12} y={-40} width={16} height={16} fill={AO.green} {...o} />
    {Array.from({ length: 5 }).map((_, i) => {
      const s = seg(sparks, i * 0.15, i * 0.15 + 0.5);
      return <circle key={i} cx={interpolate(s, [0, 1], [40 + i * 10, 0])} cy={interpolate(s, [0, 1], [60 + i * 6, 10])} r={4} fill="#fff" opacity={1 - s * 0.3} />;
    })}
  </g>
);

const Portfolio: React.FC<{ x: number; y: number; open: number }> = ({ x, y, open }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={-16} width={140} height={32 + open * 20} rx={6} fill="#6b4a2e" {...o} />
    {open > 0.5 && <rect x={-50} y={-6 - open * 10} width={100} height={16} fill="#fdf8ea" opacity={seg(open, 0.5, 1)} {...o} />}
  </g>
);

const Lineup: React.FC<{ reveal: number }> = ({ reveal }) => (
  <g transform="translate(1180 760)">
    {[0, 1, 2].map((i) => {
      const s = seg(reveal, i * 0.3, i * 0.3 + 0.4);
      return (
        <g key={i} opacity={s} transform={`translate(${i * 90} ${(1 - s) * 40})`}>
          {i < 2 ? (
            <rect x={-20} y={-30} width={40} height={60} rx={10} fill="#e8edf2" {...o} />
          ) : (
            <rect x={-30} y={-18} width={60} height={36} fill="#fdf8ea" {...o} transform="rotate(-4)" />
          )}
        </g>
      );
    })}
  </g>
);

const RetailBox: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: `drop-shadow(0 0 ${8 * glow}px ${AO.yellow})` }}>
    <rect x={-56} y={-70} width={112} height={140} rx={8} fill="#fdf8ea" {...o} />
    <rect x={-56} y={-70} width={112} height={28} fill={AO.green} opacity={0.5} />
    <rect x={30} y={-66} width={18} height={30} fill={AO.yellow} {...o} />
  </g>
);

const LockFolder: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-40} y={-30} width={80} height={60} rx={6} fill="#fdf8ea" {...o} />
    <circle cx={0} cy={0} r={12} fill="none" stroke={PB.ink} strokeWidth={4} />
    <rect x={-6} y={0} width={12} height={14} fill={PB.ink} />
  </g>
);

const YearBadges: React.FC<{ n: number; reveal: number }> = ({ n, reveal }) => (
  <g transform="translate(900 300)">
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(reveal, i / n, i / n + 0.5 / n);
      const bounce = Math.max(0, 1 - s) * 20;
      return (
        <circle key={i} cx={(i % 4) * 90} cy={Math.floor(i / 4) * 90 - bounce} r={32} fill={AO.silver} opacity={s} {...o} />
      );
    })}
  </g>
);

const PinBadge: React.FC<{ x: number; y: number; green: number }> = ({ x, y, green }) => (
  <circle cx={x} cy={y} r={9} fill={green > 0.5 ? AO.green : AO.silver} {...o} />
);

const ShieldCrack: React.FC<{ x: number; y: number; crack: number }> = ({ x, y, crack }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0,-40 L34,-24 V10 Q34,40 0,56 Q-34,40 -34,10 V-24 Z" fill="#1d2430" stroke={AO.silver} strokeWidth={3} />
    <path d="M0,-30 Q6,10 -14,30" fill="none" stroke={AO.green} strokeWidth={3} opacity={crack} />
    <path d={`M${-14 + crack * 40},30 l${20 - crack * 10},10`} fill="none" stroke={AO.yellow} strokeWidth={3} opacity={crack} strokeDasharray="6 4" />
  </g>
);

const DocStack: React.FC<{ n: number; reveal: number; label: string }> = ({ n, reveal, label }) => (
  <g transform="translate(1180 820)">
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(reveal, i / n, i / n + 1.5 / n);
      return <rect key={i} x={-50} y={-i * 5 - s * 4} width={100} height={36} rx={4} fill="#fdf8ea" opacity={s} {...o} />;
    })}
    <text x={0} y={-n * 5 - 50} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={44} fill={AO.yellow} opacity={seg(reveal, 0.8, 1)}>{label}</text>
  </g>
);

const SinglePage: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <rect x={x - 30} y={y - 20} width={60} height={40} rx={4} fill="#fdf8ea" {...o} />
);

const StickyNote: React.FC<{ x: number; y: number; icon: "lifebuoy" | "blank" }> = ({ x, y, icon }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-30} y={-30} width={60} height={60} fill="#fff6c8" {...o} />
    {icon === "lifebuoy" && (
      <>
        <circle cx={0} cy={0} r={16} fill="none" stroke={PB.ink} strokeWidth={4} />
        <circle cx={0} cy={0} r={6} fill="none" stroke={PB.ink} strokeWidth={3} />
      </>
    )}
  </g>
);

const NumberList: React.FC<{ slide: number }> = ({ slide }) => (
  <g transform={`translate(${interpolate(slide, [0, 1], [2200, 1500])} 400)`} opacity={slide}>
    <rect x={-160} y={-160} width={320} height={320} fill="#fdf8ea" {...o} />
    <rect x={-120} y={-120} width={240} height={50} rx={6} fill={AO.yellow} opacity={0.5} {...o} />
  </g>
);

/* ───────── Visuals 61–72 ───────── */
const V61: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.1]} origin="60% 50%" pan={[0, 0]}
    mid={({ f }) => {
      const squiggle = seg(f, 20, 55);
      const [ax, ay] = shoulder(480, 940, 1, 1);
      return (
        <>
          <WitnessStand x={1360} y={900} />
          <AOChar who="candidate" x={1360} y={900} scale={0.95} dir={-1} seed={13} talking />
          <AOChar who="apple" x={480} y={940} scale={1} dir={1} seed={1} />
          <rect x={1280} y={840} width={30} height={24} fill="#fdf8ea" {...o} />
          <Squiggle x={1300} y={700} reveal={squiggle} />
          <Arm a={[ax, ay]} b={[ax + 80, ay - 110]} sag={-10} />
        </>
      );
    }}
  />
);

const V62: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1.1, 1]} origin="40% 40%" pan={[0, 0]} text="ALLEGED" textAt={60}
    mid={({ f }) => {
      const drift2 = seg(f, 20, 60);
      const shrug = seg(f, 65, 90);
      return (
        <>
          <AOChar who="apple" x={480} y={940} scale={1} dir={1} seed={1} />
          <DottedBubble x={interpolate(drift2, [0, 1], [700, 1180])} y={interpolate(drift2, [0, 1], [720, 440])} color={AO.silver} />
          <g opacity={shrug} transform="translate(480 860)">
            <path d="M-20,0 l-10,-10 M20,0 l10,-10" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V63: VisualComponent = () => (
  <Shot
    set="interviewRoom" frames={120} zoom={[1, 1.08]} origin="50% 60%" pan={[0, 0]}
    mid={({ f }) => {
      const sparks = seg(f, 20, 80);
      return (
        <>
          <AOChar who="openai" x={1280} y={900} scale={0.95} dir={-1} seed={3} />
          <AOChar who="candidate" x={680} y={900} scale={0.95} dir={1} seed={13} />
          <Portfolio x={680} y={800} open={0} />
          <Magnet x={960} y={720} sparks={sparks} />
        </>
      );
    }}
  />
);

const V64: VisualComponent = () => (
  <Shot
    set="interviewRoom" frames={150} pan={[40, -20]} text="ALLEGED" textAt={100}
    mid={({ f }) => {
      const open = seg(f, 15, 45);
      const lineup = seg(f, 40, 100);
      return (
        <>
          <AOChar who="openai" x={1280} y={900} scale={0.95} dir={-1} seed={3} talking />
          <AOChar who="candidate" x={680} y={900} scale={0.95} dir={1} seed={13} />
          <Portfolio x={680} y={800} open={open} />
          <Lineup reveal={lineup} />
        </>
      );
    }}
  />
);

const V65: VisualComponent = () => (
  <Shot
    set="interviewRoom" frames={120} zoom={[1, 1.1]} origin="40% 55%" pan={[0, 0]} text="PUBLIC" textAt={75}
    mid={({ f }) => {
      const glow = 0.5 + 0.5 * Math.sin(f / 6);
      const nod = seg(f, 50, 90);
      return (
        <>
          <AOChar who="openai" x={1280} y={900} scale={0.95} dir={-1} seed={3} />
          <AOChar who="candidate" x={680} y={900} scale={0.95} dir={1} seed={13} />
          <RetailBox x={700} y={760} glow={glow} />
          <path d="M1160,620 l60,40 l80,-40" fill="none" stroke="#999" strokeWidth={4} opacity={0.6} />
          <g opacity={nod} transform="translate(1280 820)">
            <path d="M-10,0 q10,10 20,0" stroke={PB.ink} strokeWidth={4} fill="none" />
          </g>
        </>
      );
    }}
  />
);

const V66: VisualComponent = () => (
  <Shot
    set="interviewRoom" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const stop = seg(f, 15, 40);
      const slide = seg(f, 45, 75);
      const [ax, ay] = shoulder(680, 900, 0.95, 1);
      return (
        <>
          <AOChar who="designExecGreen" x={680} y={900} scale={0.95} dir={1} seed={5} />
          <AOChar who="candidate" x={1280} y={900} scale={0.95} dir={-1} seed={13} />
          <Arm a={[ax, ay]} b={[ax + 60, ay - 140]} sag={-10} />
          <LockFolder x={interpolate(stop, [0, 1], [900, 980])} y={620} />
          <Portfolio x={interpolate(slide, [0, 1], [1280, 1340])} y={800} open={0} />
        </>
      );
    }}
  />
);

const V67: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={120} zoom={[1, 1.04]} origin="50% 55%" pan={[0, 0]} text="CHANG LIU" textAt={75}
    mid={({ f }) => {
      const reveal = seg(f, 20, 90);
      return (
        <>
          <AOChar who="engineer" x={960} y={940} scale={1.05} dir={1} seed={9} />
          <rect x={700} y={400} width={420} height={260} fill="#fdf8ea" opacity={seg(f, 10, 30)} {...o} />
          <YearBadges n={8} reveal={reveal} />
        </>
      );
    }}
  />
);

const V68: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={120} pan={[60, -40]} text="JAN 2026" textAt={75}
    mid={({ f }) => {
      const t = seg(f, 0, 100);
      const green = seg(f, 70, 95);
      return (
        <>
          <rect x={300} y={780} width={160} height={120} fill="#c9a876" {...o} />
          <AOChar who="engineer" x={interpolate(t, [0, 1], [500, 1500])} y={940} scale={1.05} dir={1} seed={9} walk />
          <PinBadge x={interpolate(t, [0, 1], [500, 1500]) - 20} y={810} green={green} />
          <Calendar x={1300} y={300} label="JAN" s={0.8} circle={seg(f, 20, 60)} />
        </>
      );
    }}
  />
);

const V69: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={120} zoom={[1, 1.1]} origin="55% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const crack = seg(f, 25, 85);
      return (
        <>
          <AOChar who="engineer" x={960} y={940} scale={1.05} dir={1} seed={9} />
          <ShieldCrack x={1100} y={740} crack={crack} />
        </>
      );
    }}
  />
);

const V70: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={150} zoom={[1, 1.08]} origin="55% 55%" pan={[0, 0]} text="37" textAt={100}
    mid={({ f }) => {
      const reveal = seg(f, 20, 110);
      return (
        <>
          <AOChar who="engineer" x={960} y={940} scale={1.05} dir={1} seed={9} />
          <path d="M1100,620 L1180,800" stroke={AO.silver} strokeWidth={5} strokeDasharray={240} strokeDashoffset={240 * (1 - seg(f, 10, 50))} opacity={0.6} />
          <DocStack n={20} reveal={reveal} label="37" />
        </>
      );
    }}
  />
);

const V71: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={120} pan={[-30, 30]}
    mid={({ f }) => {
      const point = seg(f, 15, 45);
      const single = seg(f, 50, 85);
      const [bx, by] = shoulder(620, 940, 1.05, 1);
      return (
        <>
          <AOChar who="engineer" x={960} y={940} scale={1.05} dir={1} seed={9} />
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={-1} seed={1} />
          <Arm a={[bx, by]} b={[bx + 140, by - 140 + point * 20]} sag={-10} />
          <DottedBubble x={760} y={700} color={AO.silver} />
          <SinglePage x={interpolate(single, [0, 1], [1180, 1180])} y={interpolate(single, [0, 1], [820, 760])} />
        </>
      );
    }}
  />
);

const V72: VisualComponent = () => (
  <Shot
    set="hardwareWorkshop" frames={90} pan={[-40, 40]} text="THE NUMBERS" textAt={55}
    mid={({ f }) => {
      const thumbsUp = seg(f, 10, 35);
      const slide = seg(f, 40, 80);
      const [bx, by] = shoulder(620, 940, 1.05, 1);
      return (
        <>
          <AOChar who="engineer" x={960} y={940} scale={1.05} dir={1} seed={9} />
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={-1} seed={1} />
          <StickyNote x={800} y={760} icon="lifebuoy" />
          <Arm a={[bx, by]} b={[bx + 40, by - 20 + thumbsUp * 4]} sag={10} />
          <NumberList slide={slide} />
        </>
      );
    }}
  />
);

/* ───────── Visuals 49–60 ───────── */
const V49: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.08]} origin="35% 60%" pan={[0, 0]} text="NOV 30" textAt={75}
    mid={({ f }) => {
      const squared = seg(f, 15, 45);
      const flip = seg(f, 55, 95);
      return (
        <>
          <AOChar who="apple" x={400} y={940} scale={1} dir={1} seed={1} />
          <TabDoc x={420} y={780} squared={squared} />
          <Calendar x={720} y={620} label="30" s={0.8} circle={flip} />
        </>
      );
    }}
  />
);

const V50: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} pan={[0, 40]} text="JAN 2024" textAt={75}
    mid={({ f }) => {
      const swing = seg(f, 15, 55);
      return (
        <>
          <AOChar who="designExec" x={1300} y={940} scale={1.05} dir={-1} seed={5} />
          <Magnifier x={1600} y={320} swing={swing} />
          <Calendar x={1700} y={330} label="31" s={0.65} circle={swing} />
        </>
      );
    }}
  />
);

const V51: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} pan={[-20, 20]} text="2 WEEKS" textAt={75}
    mid={({ f }) => {
      const reveal = seg(f, 15, 70);
      return (
        <>
          <rect x={1500} y={800} width={160} height={120} fill="#c9a876" {...o} />
          <AOChar who="designExec" x={1350} y={940} scale={1.05} dir={1} seed={5} />
          <DayTiles reveal={reveal} n={9} />
        </>
      );
    }}
  />
);

const V52: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={90} zoom={[1, 1.1]} origin="55% 55%" pan={[0, 0]} text="MIGRATION ASSISTANT" textAt={55}
    mid={({ f }) => {
      const prog = seg(f, 15, 70);
      return (
        <>
          <AOChar who="designExec" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick>
            <TransferWindow progress={prog} />
          </Laptop>
          <Laptop x={1150} y={800} w={190} h={140} />
        </>
      );
    }}
  />
);

const V53: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} pan={[-30, 30]}
    mid={({ f }) => {
      const beam = seg(f, 15, 60);
      const ghost = seg(f, 35, 90);
      return (
        <>
          <AOChar who="designExec" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140}>
            <GhostScreen reveal={ghost} />
          </Laptop>
          <path d="M870,760 Q1000,700 1070,760" stroke={AO.silver} strokeWidth={4} strokeDasharray={200} strokeDashoffset={200 * (1 - beam)} opacity={0.8} />
        </>
      );
    }}
  />
);

const V54: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} zoom={[1, 1.1]} origin="68% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const pour = seg(f, 10, 90);
      return (
        <>
          <AOChar who="designExec" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140} />
          <g transform="translate(1150 790)"><PageFlood pour={pour} /></g>
        </>
      );
    }}
  />
);

const V55: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} pan={[0, 30]}
    mid={({ f }) => {
      const pour = seg(f, 15, 85);
      return (
        <>
          <AOChar who="designExec" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140} />
          <g transform="translate(760 800)"><EnvelopeCascade pour={pour} /></g>
        </>
      );
    }}
  />
);

const V56: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const rise = seg(f, 15, 70);
      return (
        <>
          <AOChar who="designExec" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140} />
          <g transform="translate(1150 740)"><HoloSketches rise={rise} /></g>
        </>
      );
    }}
  />
);

const V57: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} zoom={[1, 1.1]} origin="68% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const unroll = seg(f, 10, 45);
      const scroll = seg(f, 45, 100);
      return (
        <>
          <AOChar who="designExec" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140} />
          <g transform="translate(1150 790)"><SpreadSheet unroll={unroll} scroll={scroll} /></g>
        </>
      );
    }}
  />
);

const V58: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} zoom={[1, 1.1]} origin="68% 55%" pan={[0, 0]} text="OCT 2024" textAt={75}
    mid={({ f }) => {
      const type = seg(f, 15, 55);
      const calIn = seg(f, 60, 95);
      return (
        <>
          <AOChar who="designExecGreen" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140}>
            <SearchWatch type={type} />
          </Laptop>
          <Calendar x={interpolate(calIn, [0, 1], [1700, 1560]) } y={330} label="24" s={0.6} circle={calIn} />
        </>
      );
    }}
  />
);

const V59: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} pan={[0, 30]}
    mid={({ f }) => {
      const drag = seg(f, 15, 80);
      const glow = seg(f, 60, 85);
      return (
        <>
          <AOChar who="designExecGreen" x={900} y={940} scale={1} dir={1} seed={5} />
          <Laptop x={760} y={800} w={220} h={160} thick />
          <Laptop x={1150} y={800} w={190} h={140} />
          <Drive x={1420} y={830} glow={glow} />
          <g transform="translate(1150 800)"><FileDrag progress={drag} /></g>
        </>
      );
    }}
  />
);

const V60: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]} text="MAY 2025" textAt={70}
    mid={({ f }) => {
      const lift = seg(f, 15, 55);
      const shake = seg(f, 20, 70);
      return (
        <SplitPanels>
          {[
            <g key="l">
              <AOChar who="designExecGreen" x={480} y={940} scale={0.95} dir={1} seed={5} />
              <Laptop x={330} y={800} w={190} h={140} thick />
              <Drive x={560} y={interpolate(lift, [0, 1], [860, 800])} glow={lift} />
            </g>,
            <g key="r">
              <AOChar who="designExecGreen" x={1440} y={940} scale={0.95} dir={-1} seed={5} />
              <g transform={`translate(1360 ${820 - shake * 20}) rotate(${-shake * 10})`}>
                <circle r={20} fill="#fdf8ea" {...o} />
                <path d="M-8,-4 l16,8 M-8,4 l16,-8" stroke={PB.ink} strokeWidth={4} strokeLinecap="round" />
              </g>
            </g>,
          ]}
          <Calendar x={960} y={160} label="MAY" s={0.6} circle={seg(f, 10, 40)} />
        </SplitPanels>
      );
    }}
  />
);

/* ───────── shared bits for 73–84 ───────── */
const Checklist: React.FC<{ n: number; reveal: number }> = ({ n, reveal }) => (
  <g transform="translate(700 700)">
    <rect x={-120} y={-80} width={240} height={200} fill="#fdf8ea" {...o} />
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(reveal, i / n, i / n + 1.4 / n);
      const col = i % 8;
      const row = Math.floor(i / 8);
      return (
        <g key={i} opacity={s} transform={`translate(${-96 + col * 26} ${-56 + row * 26})`}>
          <rect x={-8} y={-8} width={16} height={16} fill="none" stroke={PB.ink} strokeWidth={2.5} />
          <path d="M-5,0 l4,4 l6,-8" fill="none" stroke={AO.green} strokeWidth={2.5} opacity={s} />
        </g>
      );
    })}
  </g>
);

const Iceberg: React.FC<{ sweep: number }> = ({ sweep }) => (
  <g>
    <rect x={-200} y={720} width={2320} height={320} fill="#0d2a44" opacity={0.85} />
    <g opacity={0.5 + 0.5 * sweep} style={{ filter: `drop-shadow(0 0 ${20 + sweep * 30}px ${AO.yellow})` }}>
      <polygon points="700,560 1220,720 480,820 300,760" fill="#dce8f0" opacity={0.95} {...o} />
    </g>
    <polygon points="900,720 1060,760 940,920 760,860" fill={AO.yellow} opacity={0.12 + 0.3 * sweep} />
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={960} cy={740 + i * 60} rx={60 + i * 140 * sweep} ry={14} fill="none" stroke="#bcd8ea" strokeWidth={3} opacity={0.3 * sweep} />
    ))}
  </g>
);

const ClockSpin: React.FC<{ turns: number }> = ({ turns }) => (
  <g transform="translate(1560 300)">
    <circle r={60} fill="#fdf8ea" {...o} />
    <path d="M0,0 V-42" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${turns * 1080})`} />
    <path d="M0,0 V-26" stroke={PB.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${turns * 360 * 12})`} />
  </g>
);

const RailGate: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform="translate(960 300)">
    <rect x={-10} y={0} width={20} height={70} fill="#8a5d3a" {...o} />
    <g transform={`rotate(${tilt * 55})`}>
      <rect x={-10} y={-14} width={360} height={24} fill={AO.yellow} {...o} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={10 + i * 60} y={-14} width={20} height={24} fill={PB.ink} />)}
    </g>
  </g>
);

const EvidenceBags: React.FC<{ n: number; tag: number }> = ({ n, tag }) => (
  <g transform="translate(300 760)">
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(tag, i / n, i / n + 1.2 / n);
      return (
        <g key={i} transform={`translate(${i * 100} 0)`} opacity={0.9}>
          <rect x={-26} y={-30} width={52} height={60} rx={6} fill="#eef5f8" opacity={0.6} {...o} />
          <rect x={-10} y={-40} width={20} height={14} fill={AO.yellow} opacity={s} />
        </g>
      );
    })}
  </g>
);

const SignHand: React.FC<{ write: number }> = ({ write }) => (
  <g transform="translate(960 640)">
    <rect x={-200} y={-60} width={400} height={120} fill="#fdf8ea" {...o} />
    <path d="M-140,0 H120" stroke={PB.ink} strokeWidth={4} strokeDasharray={260} strokeDashoffset={260 * (1 - write)} />
    <rect x={150} y={60} width={26} height={26} fill="none" stroke={PB.ink} strokeWidth={3} />
    <circle cx={200} cy={-20} r={10} fill="#8a5d3a" {...o} />
  </g>
);

const SilhouetteDot: React.FC<{ flicker: number }> = ({ flicker }) => (
  <g transform="translate(1560 400)" opacity={0.3 + 0.3 * Math.sin(flicker * 20)}>
    <circle r={50} fill="none" stroke={AO.silver} strokeWidth={3} strokeDasharray="6 8" />
    <circle cx={0} cy={-18} r={14} fill="none" stroke={AO.silver} strokeWidth={3} strokeDasharray="4 6" />
  </g>
);

/* ───────── shared bits for 85–96 ───────── */
const CalendarFlip: React.FC<{ x: number; y: number; n: number; flip: number }> = ({ x, y, n, flip }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(flip, i / n, i / n + 0.8 / n);
      return (
        <g key={i} opacity={1 - Math.abs(s - 0.5) * 0.3} transform={`scale(1 ${Math.cos(s * Math.PI)})`}>
          <rect x={-40} y={-30} width={80} height={60} fill="#fdf8ea" {...o} />
        </g>
      );
    })}
  </g>
);

const PaperPlanes: React.FC<{ count: number; launch: number }> = ({ count, launch }) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const start = (i * 3) % 90;
      const s = seg(launch, start / 90, start / 90 + 0.5);
      if (s <= 0) return null;
      const x = interpolate(s, [0, 1], [0, 500 + (i % 7) * 40]);
      const y = interpolate(s, [0, 1], [0, -120 - (i % 5) * 60]);
      return (
        <g key={i} opacity={s} transform={`translate(${x} ${y}) rotate(${-20 + (i % 9) * 4})`}>
          <path d="M0,0 L34,8 L0,16 L8,8 Z" fill="#fdf8ea" {...o} style={{ filter: `drop-shadow(0 0 4px ${AO.yellow})` }} />
        </g>
      );
    })}
  </g>
);

const VeiledGadget: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-44} y={-90} width={88} height={180} rx={24} fill={AO.yellow} opacity={0.25 + 0.25 * glow} style={{ filter: `drop-shadow(0 0 ${14 * glow}px ${AO.yellow})` }} />
    <path d="M-50,-96 Q0,-120 50,-96 L50,30 Q0,54 -50,30 Z" fill="#dfe3e8" opacity={0.85} {...o} />
    <rect x={10} y={-80} width={24} height={16} rx={4} fill="none" stroke={PB.ink} strokeWidth={3} />
    <circle cx={22} cy={-72} r={5} fill={PB.ink} />
  </g>
);

const MailIcon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-30} y={-20} width={60} height={40} rx={4} fill="#fdf8ea" {...o} />
    <path d="M-30,-20 L0,4 L30,-20" fill="none" stroke={PB.ink} strokeWidth={3} />
    <circle cx={0} cy={-34} r={11} fill="none" stroke={PB.ink} strokeWidth={3} />
  </g>
);

const UnrolledPlans: React.FC<{ x: number; y: number; reveal: number }> = ({ x, y, reveal }) => (
  <g transform={`translate(${x} ${y})`} opacity={reveal}>
    <rect x={interpolate(reveal, [0, 1], [-20, -220])} y={-120} width={interpolate(reveal, [0, 1], [40, 440])} height={200} fill="#fdf8ea" {...o} />
    <rect x={-80} y={-70} width={160} height={120} rx={28} fill="none" stroke={AO.silverDark} strokeWidth={3} strokeDasharray="8 6" opacity={seg(reveal, 0.5, 1)} />
  </g>
);

const MagGlassSweep: React.FC<{ x: number; y: number; sweep: number }> = ({ x, y, sweep }) => (
  <g transform={`translate(${interpolate(sweep, [0, 1], [x - 160, x + 160])} ${y}) scale(1.1)`}>
    <circle cx={0} cy={0} r={74} fill="rgba(255,255,255,0.12)" stroke={PB.ink} strokeWidth={6} />
    <path d="M52,52 L98,98" stroke={PB.ink} strokeWidth={10} strokeLinecap="round" />
  </g>
);

const DustPuff: React.FC<{ puff: number }> = ({ puff }) => (
  <g opacity={1 - puff} transform={`translate(0 ${-puff * 20})`}>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-30 + i * 30} cy={0} r={10 + puff * 10} fill="#e9e3d2" opacity={0.5} />
    ))}
  </g>
);

const TabFan: React.FC<{ n: number; flip: number; glow4: number }> = ({ n, flip, glow4 }) => (
  <g transform="translate(960 760)">
    {Array.from({ length: n }).map((_, i) => {
      const s = seg(flip, i / n, i / n + 0.6 / n);
      const lit = i < 4 ? glow4 : 0;
      return (
        <rect key={i} x={-200 + i * 32} y={-10 - s * 30} width={20} height={70} rx={4} fill={lit > 0 ? AO.green : "#fdf8ea"} opacity={0.4 + 0.6 * s} {...o} style={lit ? { filter: `drop-shadow(0 0 ${8 * lit}px ${AO.green})` } : undefined} />
      );
    })}
  </g>
);

const TabGroup: React.FC<{ from: number; count: number; glow: number; iconAt: number }> = ({ from, count, glow, iconAt }) => (
  <g transform="translate(560 720)">
    {Array.from({ length: count }).map((_, i) => (
      <rect key={i} x={from + i * 32} y={-30 * glow} width={20} height={70} rx={4} fill={AO.green} opacity={0.5 + 0.5 * glow} {...o} style={{ filter: `drop-shadow(0 0 ${8 * glow}px ${AO.green})` }} />
    ))}
    <circle cx={from + iconAt} cy={-70 * glow} r={18} fill="#fdf8ea" opacity={glow} {...o} />
  </g>
);

const Sparkles: React.FC<{ x: number; y: number; rise: number }> = ({ x, y, rise }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={i * 16 - 24} cy={interpolate(rise, [0, 1], [10, -40 - i * 8])} r={4} fill={AO.green} opacity={1 - rise * 0.3} />
    ))}
  </g>
);

const FactoryShadowHand: React.FC<{ fall: number }> = ({ fall }) => (
  <g opacity={fall} transform={`translate(${interpolate(fall, [0, 1], [-200, 300])} 200)`}>
    <path d="M0,0 L220,40 L240,180 L120,420 L60,420 L140,180 Z" fill={AO.silver} opacity={0.3} />
  </g>
);

const CrateLift: React.FC<{ x: number; y: number; lift: number }> = ({ x, y, lift }) => (
  <g transform={`translate(${x} ${interpolate(lift, [0, 1], [y, y - 140])})`}>
    <rect x={-40} y={-30} width={80} height={60} fill="#c9a86a" {...o} />
    <path d="M-40,-10 H40 M-40,10 H40" stroke="#8a6a40" strokeWidth={3} />
    <circle cx={0} cy={0} r={16} fill="none" stroke={AO.green} strokeWidth={4} opacity={0.7} />
  </g>
);

const DotList: React.FC<{ n: number; write: number }> = ({ n, write }) => (
  <g transform="translate(400 700)">
    <rect x={-70} y={-60} width={140} height={160} fill="#fdf8ea" {...o} />
    {Array.from({ length: n }).map((_, i) => (
      <circle key={i} cx={-40 + (i % 4) * 26} cy={-30 + Math.floor(i / 4) * 26} r={8} fill={PB.ink} opacity={seg(write, i / n, i / n + 0.6 / n)} />
    ))}
  </g>
);

/* ───────── Visuals 73–84 ───────── */
const V73: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.06]} origin="35% 45%" pan={[0, 0]} text="104" textAt={80}
    mid={({ f }) => {
      const roll = seg(f, 15, 55);
      const checklist = seg(f, 55, 105);
      const val = String(Math.round(104 * roll)).padStart(3, "0");
      return (
        <>
          <Display text={val} glow={roll} />
          <Tokens />
          <Apple x={480} y={640} />
          <Checklist n={32} reveal={checklist} />
          <Calendar x={1600} y={300} label="AUG" s={0.6} circle={0} />
        </>
      );
    }}
  />
);

const V74: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={150} zoom={[1, 1.08]} origin="50% 60%" pan={[0, 10]} text="481" textAt={110}
    mid={({ f }) => {
      const sweep = seg(f, 20, 110);
      const [ax, ay] = shoulder(400, 760, 1, 1);
      return (
        <>
          <Iceberg sweep={sweep} />
          <AOChar who="apple" x={400} y={760} scale={0.9} dir={1} seed={1} />
          <Arm a={[ax, ay]} b={[ax + 120, ay - 40 + sweep * 220]} sag={-10} />
        </>
      );
    }}
  />
);

const V75: VisualComponent = () => (
  <Shot
    set="courtroom" frames={150} zoom={[1, 1.1]} origin="50% 45%" pan={[0, 0]} text="5" textAt={100}
    mid={({ f }) => {
      const tap = f > 30 ? Math.abs(Math.sin(stop15(f) / 3)) * 10 : 0;
      const glow = seg(f, 35, 110);
      return (
        <>
          <AOChar who="judge" x={960} y={760} scale={0.95} dir={1} seed={11} />
          <g transform={`translate(1070 ${700 - tap}) rotate(${-20 + tap})`}>
            <rect width={56} height={24} rx={6} fill="#8a5d3a" {...o} />
          </g>
          {[0, 1, 2, 3, 4].map((i) => {
            const s = seg(glow, i / 5, i / 5 + 0.9 / 5);
            return (
              <g key={i} transform={`translate(${650 + i * 150} 900)`} opacity={0.4 + 0.6 * s}>
                <circle r={26} fill={i === 0 ? AO.green : i === 2 ? AO.silver : "#fdf8ea"} {...o} style={{ filter: `drop-shadow(0 0 ${8 * s}px ${AO.yellow})` }} />
              </g>
            );
          })}
        </>
      );
    }}
  />
);

const V76: VisualComponent = () => (
  <Shot
    set="courtroom" frames={90} zoom={[1, 1.08]} origin="50% 45%" pan={[0, 0]} text="OCT 14" textAt={60}
    mid={({ f }) => {
      const spin = seg(f, 5, 35);
      const drop = seg(f, 30, 60);
      return (
        <>
          <AOChar who="apple" x={560} y={940} scale={0.95} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={940} scale={0.95} dir={-1} seed={3} />
          <ClockSpin turns={spin} />
          <Calendar x={960} y={interpolate(drop, [0, 1], [-100, 420])} label="14" s={0.8} circle={seg(f, 55, 85)} />
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M${300 + i * 260},${150 + (i % 2) * 40} q10,20 -6,34`} stroke="#c9a54a" strokeWidth={3} fill="none" opacity={0.4} />
          ))}
        </>
      );
    }}
  />
);

const V77: VisualComponent = () => (
  <Shot
    set="courtroom" frames={150} zoom={[1, 1.12]} origin="50% 50%" pan={[0, 0]}
    mid={({ f }) => {
      const tilt = seg(f, 15, 70);
      const lean = seg(f, 10, 40);
      return (
        <>
          <AOChar who="judge" x={960} y={760} scale={0.95} dir={1} seed={11} />
          <AOChar who="apple" x={450} y={940} scale={0.95} dir={1} seed={1} />
          <AOChar who="openai" x={1470} y={940} scale={0.95} dir={-1} seed={3} />
          <RailGate tilt={tilt} />
          <g opacity={lean} transform={`translate(0 ${-lean * 10})`} />
        </>
      );
    }}
  />
);

const V78: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const lower = seg(f, 15, 60);
      const close = seg(f, 55, 85);
      const [ax, ay] = shoulder(1360, 930, 1, -1);
      return (
        <>
          <AOChar who="openai" x={1360} y={930} scale={1} dir={-1} seed={3} />
          <AOChar who="apple" x={600} y={930} scale={1} dir={1} seed={1} />
          <rect x={1140} y={780} width={160} height={90} fill="#6b4423" {...o} opacity={1 - close * 0.2} />
          <g opacity={1 - close} transform={`translate(1220 ${780 - lower * 60})`}>
            <rect x={-40} y={-16} width={80} height={32} rx={6} fill={AO.green} opacity={0.7} {...o} />
          </g>
          <Arm a={[ax, ay]} b={[ax - 60, ay - 40]} sag={10} />
        </>
      );
    }}
  />
);

const V79: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} pan={[40, -40]} text="14" textAt={75}
    mid={({ f }) => {
      const tag = seg(f, 10, 90);
      return (
        <>
          <EvidenceBags n={8} tag={tag} />
          <AOChar who="openai" x={1400} y={900} scale={0.95} dir={-1} seed={3} />
          <AOChar who="judge" x={1700} y={760} scale={0.85} dir={-1} seed={11} />
        </>
      );
    }}
  />
);

const V80: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.14]} origin="50% 55%" pan={[0, 0]} text="OCT 16" textAt={75}
    mid={({ f }) => {
      const write = seg(f, 10, 70);
      const drop = seg(f, 55, 90);
      return (
        <>
          <SignHand write={write} />
          <Calendar x={1400} y={interpolate(drop, [0, 1], [-100, 480])} label="16" s={0.7} circle={seg(f, 65, 95)} />
        </>
      );
    }}
  />
);

const V81: VisualComponent = () => (
  <Shot
    set="courtroom" frames={90} zoom={[1, 1.1]} origin="50% 55%" pan={[0, 0]} text="NO FINDING" textAt={55}
    mid={({ f }) => {
      const tap = seg(f, 10, 35);
      const shake = seg(f, 20, 50);
      const [ax, ay] = shoulder(560, 940, 1, 1);
      return (
        <>
          <rect x={800} y={780} width={320} height={200} fill="#fdf8ea" {...o} />
          <rect x={1060} y={790} width={20} height={20} fill="none" stroke={PB.ink} strokeWidth={2.5} />
          <AOChar who="apple" x={560} y={940} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={940} scale={1} dir={-1} seed={3} />
          <Arm a={[ax, ay]} b={[ax + 160 - tap * 10, ay - 140]} sag={-10} />
          <g opacity={shake} transform="translate(1300 860)">
            <path d="M-16,0 H16" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V82: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} pan={[-60, 60]} zoom={[1, 1.03]} origin="50% 55%"
    mid={({ f }) => {
      const sweep = seg(f, 15, 90);
      return (
        <>
          <path d="M480,640 q60,-30 0,-70 q-60,-40 0,-80" fill="none" stroke="#fff" strokeWidth={4} opacity={0.3} />
          <polygon points="480,0 640,0 1000,1080 320,1080" fill={`rgba(245,200,75,${0.12 + 0.1 * Math.sin(sweep * Math.PI)})`} transform={`translate(${interpolate(sweep, [0, 1], [0, 960])} 0)`} />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          <rect x={1370} y={580} width={40} height={56} rx={5} fill="#fff" transform="rotate(8 1390 608)" {...o} />
        </>
      );
    }}
  />
);

const V83: VisualComponent = () => (
  <Shot
    set="chapterCard" frames={150} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]} text="ROUND TWO" textAt={20}
    mid={({ f }) => {
      const pulse = 0.6 + 0.4 * Math.sin(f / 5);
      const back = seg(f, 60, 120);
      return (
        <>
          <ellipse cx={960} cy={560} rx={140} ry={90} fill="none" stroke={AO.green} strokeWidth={6} opacity={0.5 * pulse} style={{ filter: `drop-shadow(0 0 ${14 * pulse}px ${AO.green})` }} />
          <ClockSpin turns={-back * 0.15} />
        </>
      );
    }}
  />
);

const V84: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const slide = seg(f, 10, 60);
      const brow = seg(f, 55, 80);
      const flicker = f / 30;
      const [ax, ay] = shoulder(1360, 930, 1, -1);
      return (
        <>
          <SilhouetteDot flicker={flicker} />
          <AOChar who="openai" x={1360} y={930} scale={1} dir={-1} seed={3} />
          <AOChar who="apple" x={600} y={930} scale={1} dir={1} seed={1} />
          <g opacity={0.9} transform={`translate(${interpolate(slide, [0, 1], [1260, 720])} 820)`}>
            <rect x={-40} y={-16} width={80} height={32} rx={6} fill={AO.green} {...o} style={{ filter: `drop-shadow(0 0 10px ${AO.green})` }} />
          </g>
          <g opacity={brow} transform="translate(600 820)">
            <path d="M-14,-6 q14,-10 28,0" stroke={PB.ink} strokeWidth={4} fill="none" />
          </g>
          <Arm a={[ax, ay]} b={[ax - 100, ay - 20]} sag={10} />
        </>
      );
    }}
  />
);

/* ───────── Visuals 85–96 ───────── */
const V85: VisualComponent = () => (
  <Shot
    set="streetCrosswalk" frames={150} zoom={[1, 1.06]} pan={[-60, 60]} text="6 MONTHS" textAt={110}
    mid={({ f }) => {
      const go = seg(f, 10, 65);
      const back = seg(f, 85, 140);
      const flip = seg(f, 15, 70);
      const x = go < 1 ? interpolate(go, [0, 1], [260, 1500]) : interpolate(back, [0, 1], [1500, 260]);
      return (
        <>
          <AOChar who="courier" x={x} y={940} scale={1} dir={go < 1 ? 1 : -1} seed={9} walk />
          <CalendarFlip x={960} y={220} n={6} flip={flip} />
        </>
      );
    }}
  />
);

const V86: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={120} zoom={[1, 1.08]} origin="70% 55%" pan={[0, 0]} text="100+" textAt={75}
    mid={({ f }) => {
      const launch = seg(f, 10, 100);
      return (
        <>
          <AOChar who="courier" x={960} y={930} scale={0.95} dir={1} seed={9} />
          <PaperPlanes count={26} launch={launch} />
        </>
      );
    }}
  />
);

const V87: VisualComponent = () => (
  <Shot
    set="homeOfficeDesk" frames={90} zoom={[1, 1.1]} origin="70% 50%" pan={[0, 0]}
    mid={({ f }) => {
      const glow = seg(f, 10, 60);
      const glide = seg(f, 30, 80);
      return (
        <>
          <AOChar who="courier" x={960} y={930} scale={0.95} dir={1} seed={9} />
          <VeiledGadget x={1360} y={520} glow={glow} />
          {[0, 1].map((i) => {
            const s = seg(glide, i * 0.3, i * 0.3 + 0.6);
            return (
              <g key={i} opacity={s} transform={`translate(${interpolate(s, [0, 1], [1360, 1620 + i * 60])} ${interpolate(s, [0, 1], [520, 650])})`}>
                <path d="M0,0 L30,7 L0,14 L7,7 Z" fill="#fdf8ea" {...o} />
              </g>
            );
          })}
          <MailIcon x={1700} y={700} />
        </>
      );
    }}
  />
);

const V88: VisualComponent = () => (
  <Shot
    set="boardroom" frames={90} pan={[-20, 20]}
    mid={({ f }) => {
      const reveal = seg(f, 10, 60);
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1} dir={1} seed={1} />
          <AOChar who="courier" x={1300} y={940} scale={1} dir={-1} seed={9} />
          <UnrolledPlans x={1000} y={760} reveal={reveal} />
        </>
      );
    }}
  />
);

const V89: VisualComponent = () => (
  <Shot
    set="boardroom" frames={90} zoom={[1, 1.1]} origin="50% 55%" pan={[0, 0]} text="NO EVIDENCE" textAt={55}
    mid={({ f }) => {
      const sweep = seg(f, 10, 65);
      const qmark = seg(f, 25, 55);
      return (
        <>
          <AOChar who="apple" x={960} y={940} scale={1} dir={1} seed={1} />
          <MagGlassSweep x={960} y={780} sweep={sweep} />
          <text x={960} y={700} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={40} fill={AO.silver} opacity={qmark * (1 - seg(f, 55, 75))}>?</text>
        </>
      );
    }}
  />
);

const V90: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.1]} origin="70% 55%" pan={[0, 0]} text="NOV 27" textAt={75}
    mid={({ f }) => {
      const press = seg(f, 10, 45);
      const puff = seg(f, 40, 70);
      const drop = seg(f, 55, 90);
      return (
        <>
          <AOChar who="openai" x={1400} y={940} scale={1} dir={-1} seed={3} />
          <g transform={`translate(1240 ${820 - press * 10})`}>
            <rect x={-70} y={-24} width={140} height={48} rx={6} fill={AO.greenDark} {...o} />
            <DustPuff puff={puff} />
          </g>
          <Calendar x={1550} y={interpolate(drop, [0, 1], [-100, 640])} label="27" s={0.7} circle={seg(f, 70, 100)} />
        </>
      );
    }}
  />
);

const V91: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.12]} origin="50% 50%" pan={[0, 0]} text="12" textAt={75}
    mid={({ f }) => {
      const flip = seg(f, 10, 45);
      const glow4 = seg(f, 45, 85);
      return (
        <>
          <AOChar who="openai" x={960} y={940} scale={1} dir={1} seed={3} />
          <TabFan n={12} flip={flip} glow4={glow4} />
        </>
      );
    }}
  />
);

const V92: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const g5 = seg(f, 10, 45);
      const g3 = seg(f, 45, 80);
      return (
        <>
          <AOChar who="engineer" x={560} y={940} scale={1} dir={1} seed={5} />
          <AOChar who="designExecGreen" x={1360} y={940} scale={1} dir={-1} seed={6} />
          <TabGroup from={-200} count={5} glow={g5} iconAt={64} />
          <TabGroup from={120} count={3} glow={g3} iconAt={32} />
        </>
      );
    }}
  />
);

const V93: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.1]} origin="50% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const point = seg(f, 10, 45);
      const rise = seg(f, 30, 70);
      return (
        <>
          <AOChar who="openai" x={1400} y={940} scale={1} dir={-1} seed={3} />
          <AOChar who="apple" x={560} y={940} scale={1} dir={1} seed={1} />
          <Sparkles x={700} y={840} rise={rise} />
          <g opacity={point} transform="translate(900 820) rotate(-20)">
            <path d="M0,0 H200" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V94: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={90} zoom={[1, 1.06]} pan={[0, 0]}
    mid={({ f }) => {
      const fall = seg(f, 10, 60);
      return (
        <>
          <AOChar who="factoryManager" x={960} y={900} scale={1} dir={1} seed={20} />
          <FactoryShadowHand fall={fall} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={300 + i * 400} y={800} width={70} height={56} rx={6} fill={i % 2 ? AO.green : AO.silver} opacity={0.7 - fall * 0.15 * (i % 2)} {...o} />
          ))}
        </>
      );
    }}
  />
);

const V95: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={120} pan={[-20, 20]} text="ONE REPORT" textAt={75}
    mid={({ f }) => {
      const hand = seg(f, 20, 55);
      return (
        <>
          <AOChar who="factoryManager" x={1360} y={900} scale={1} dir={1} seed={20} />
          <AOChar who="buyer" x={660} y={900} scale={1} dir={-1} seed={21} />
          <NewsSheet y={interpolate(hand, [0, 1], [500, 640])} />
        </>
      );
    }}
  />
);

const V96: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={120} pan={[20, -20]}
    mid={({ f }) => {
      const write = seg(f, 10, 55);
      const lift = seg(f, 50, 90);
      return (
        <>
          <AOChar who="factoryManager" x={1360} y={900} scale={1} dir={1} seed={20} />
          <AOChar who="buyer" x={660} y={900} scale={1} dir={-1} seed={21} />
          <DotList n={12} write={write} />
          <CrateLift x={1100} y={830} lift={lift} />
        </>
      );
    }}
  />
);

/* ───────── shared bits for 97–108 ───────── */
const LongList: React.FC<{ x: number; y: number; unroll: number; rows?: number }> = ({ x, y, unroll, rows = 14 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-60} y={-30} width={120} height={30} rx={8} fill="#fdf8ea" {...o} />
    <g transform={`scale(1 ${Math.max(0.02, unroll)})`} style={{ transformOrigin: "0px 0px" }}>
      <rect x={-60} y={0} width={120} height={rows * 26} fill="#fffaf0" {...o} />
      {Array.from({ length: rows }).map((_, i) => (
        <circle key={i} cx={-30} cy={16 + i * 26} r={5} fill="none" stroke={PB.ink} strokeWidth={2} opacity={0.7} />
      ))}
      {Array.from({ length: rows }).map((_, i) => (
        <path key={i} d={`M-8,${16 + i * 26} H44`} stroke={PB.ink} strokeWidth={2} opacity={0.3} />
      ))}
    </g>
  </g>
);

const ThoughtBubble: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-60 - i * 24} cy={60 + i * 22} r={6 + i * 4} fill="#fff" {...o} />
    ))}
    <ellipse cx={0} cy={0} rx={170} ry={95} fill="#fff" {...o} />
    {/* box stack */}
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={-90 + (i % 3) * 60} y={-30 - Math.floor(i / 3) * 52} width={54} height={46} fill="#c9a86a" {...o} />
    ))}
    {/* coin stream */}
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={60 + i * 26} cy={30 + Math.sin(i) * 8} r={10} fill={AO.yellow} {...o} />
    ))}
  </g>
);

const QuestionScribble: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <text x={x} y={y - (1 - amt) * 20} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={64} fill={PB.ink} opacity={amt}>
    ?
  </text>
);

const GearIcon: React.FC<{ x: number; y: number; amt: number; rot: number }> = ({ x, y, amt, rot }) => (
  <g transform={`translate(${x} ${y - amt * 30}) rotate(${rot})`} opacity={amt}>
    <circle r={26} fill="none" stroke={PB.ink} strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={-5} y={-38} width={10} height={16} rx={3} fill={PB.ink} transform={`rotate(${i * 60})`} />
    ))}
    <circle r={8} fill={PB.ink} />
  </g>
);

const FramedFactoryPic: React.FC<{ x: number; y: number; fade: number }> = ({ x, y, fade }) => (
  <g transform={`translate(${x} ${y})`} opacity={fade}>
    <rect x={-120} y={-80} width={240} height={160} fill="#d9c9a8" {...o} />
    <rect x={-100} y={-60} width={200} height={120} fill="#8a6a3a" opacity={0.35} />
    <rect x={-70} y={-30} width={50} height={60} fill="#6b6a64" {...o} />
    <path d="M-70,-30 L-45,-55 L-20,-30" fill="none" stroke={PB.ink} strokeWidth={4} />
    <rect x={10} y={-10} width={60} height={40} fill="#9aa0a8" {...o} />
  </g>
);

const SilverQuestion: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <text x={x} y={y - amt * 30} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={72} fill={AO.silver} opacity={amt}>
    ?
  </text>
);

const SubscribeButton: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: `drop-shadow(0 0 ${26 * glow}px ${AO.yellow})` }}>
    <rect x={-170} y={-60} width={340} height={120} rx={60} fill={AO.yellow} {...o} />
    <text y={20} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={52} fill={PB.ink}>SUBSCRIBE</text>
  </g>
);

const BellIcon: React.FC<{ x: number; y: number; swing: number }> = ({ x, y, swing }) => (
  <g transform={`translate(${x} ${y}) rotate(${swing * 14})`}>
    <path d="M-26,20 Q-30,-16 0,-26 Q30,-16 26,20 Z" fill={AO.yellow} {...o} />
    <circle cx={0} cy={28} r={7} fill={AO.yellow} {...o} />
    <path d={`M40,-30 q12,-14 26,-10 M-40,-30 q-12,-14 -26,-10`} stroke={AO.yellow} strokeWidth={5} fill="none" opacity={Math.abs(swing)} />
  </g>
);

const TurningPanel: React.FC<{ turn: number }> = ({ turn }) => {
  const sx = Math.abs(Math.cos(turn * Math.PI));
  return (
    <g transform={`translate(${260 + 3 * 350 + 160} 300) scale(${Math.max(0.04, sx)} 1)`}>
      <rect x={-160} y={-150} width={320} height={300} rx={10} fill={turn > 0.5 ? AO.yellow : AO.silver} {...o} />
    </g>
  );
};

const PuffCloud: React.FC<{ x: number; y: number; pulse: number }> = ({ x, y, pulse }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + pulse * 0.06})`}>
    <ellipse rx={120} ry={60} fill="#fff" {...o} />
    <ellipse cx={-70} cy={16} rx={70} ry={44} fill="#fff" {...o} />
    <ellipse cx={70} cy={16} rx={70} ry={44} fill="#fff" {...o} />
    <circle cy={4} r={16} fill="none" stroke={PB.ink} strokeWidth={3} />
    <path d="M-22,30 q22,18 44,0" fill="none" stroke={PB.ink} strokeWidth={3} />
  </g>
);

const ChatBubble: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y}) scale(${0.4 + amt * 0.6})`} opacity={amt}>
    <rect x={-40} y={-30} width={80} height={54} rx={16} fill="#bfe6c9" {...o} />
    <path d="M-14,24 L-22,44 L4,26" fill="#bfe6c9" {...o} />
    <circle cx={-18} cy={-3} r={4} fill={PB.ink} />
    <circle cx={0} cy={-3} r={4} fill={PB.ink} />
    <circle cx={18} cy={-3} r={4} fill={PB.ink} />
  </g>
);

const SyncLoop: React.FC<{ x: number; y: number; spin: number; files: number }> = ({ x, y, spin, files }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1].map((i) => (
      <path
        key={i}
        d={i === 0 ? "M-150,0 A150,60 0 0 1 150,0" : "M150,0 A150,60 0 0 1 -150,0"}
        fill="none"
        stroke={AO.green}
        strokeWidth={6}
        strokeDasharray="18 14"
        markerEnd="url(#aoSyncArrow)"
        opacity={0.9}
      />
    ))}
    <defs>
      <marker id="aoSyncArrow" markerWidth="10" markerHeight="10" refX="6" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill={AO.green} />
      </marker>
    </defs>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = spin * Math.PI * 2 + (i * Math.PI) / 3;
      return (
        <rect
          key={i}
          x={Math.cos(a) * 150 - 12}
          y={Math.sin(a) * 60 - 15}
          width={24}
          height={30}
          rx={3}
          fill="#fffaf0"
          opacity={files}
          {...o}
        />
      );
    })}
  </g>
);

/* ───────── shots 97–108 ───────── */
const V97: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={120} text="DRAMATIZATION" textAt={40}
    mid={({ f }) => {
      const place = seg(f, 5, 30);
      const sepia = seg(f, 30, 55);
      const step = seg(f, 55, 95);
      return (
        <>
          <AOChar who="factoryManager" x={1360} y={900} scale={1} dir={1} seed={20} />
          <AOChar who="buyer" x={interpolate(step, [0, 1], [560, 700])} y={900} scale={1} dir={-1} seed={21} />
          <g transform={`translate(1140 ${interpolate(place, [0, 1], [830, 900])})`}>
            <rect x={-40} y={-30} width={80} height={60} fill="#c9a86a" {...o} />
            <path d="M-16,-6 q10,-14 20,0 q10,-14 20,0" fill="none" stroke={AO.green} strokeWidth={4} opacity={place} />
          </g>
          <Arm a={shoulder(interpolate(step, [0, 1], [560, 700]), 900, 1, -1)} b={[interpolate(step, [0, 1], [640, 790]), 660]} sag={30} />
          <SepiaBorder amt={sepia} />
        </>
      );
    }}
  />
);

const V98: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={120} zoom={[1, 1.06]} origin="40% 60%"
    mid={({ f }) => {
      const unroll = seg(f, 10, 70);
      const tilt = seg(f, 60, 90);
      return (
        <>
          <AOChar who="buyer" x={700} y={900} scale={1} dir={-1} seed={21} />
          <AOChar who="factoryManager" x={1380} y={900} scale={1} dir={1} seed={20} />
          <LongList x={820} y={640} unroll={unroll} />
          <Arm a={shoulder(700, 900, 1, -1)} b={[800, 640]} sag={20} />
          <g transform={`translate(1380 560) rotate(${tilt * 10 - tilt * 5})`}>
            <circle r={0.1} fill="none" />
          </g>
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V99: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={90} pan={[30, -30]}
    mid={({ f }) => {
      const why = seg(f, 8, 30);
      const gear = seg(f, 40, 70);
      const drift = seg(f, 55, 85);
      return (
        <>
          <AOChar who="factoryManager" x={1380} y={900} scale={1} dir={1} seed={20} />
          <AOChar who="buyer" x={700} y={900} scale={1} dir={-1} seed={21} />
          <Arm a={shoulder(1380, 900, 1, 1)} b={[1300, 700 - why * 40]} sag={10} />
          <Arm a={shoulder(1380, 900, 1, -1)} b={[1460, 700 - why * 40]} sag={10} />
          <QuestionScribble x={1380} y={500} amt={why} />
          <GearIcon x={700 + drift * 40} y={520} amt={gear} rot={gear * 90} />
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V100: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={120} zoom={[1, 1.06]} origin="35% 40%"
    mid={({ f }) => {
      const bubble = seg(f, 25, 60);
      return (
        <>
          <AOChar who="factoryManager" x={1380} y={900} scale={1} dir={1} seed={20} />
          <AOChar who="buyer" x={700} y={900} scale={1} dir={-1} seed={21} />
          <ThoughtBubble x={700} y={400} amt={bubble} />
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V101: VisualComponent = () => (
  <Shot
    set="factoryHall" frames={120} zoom={[1, 0.97]}
    mid={({ f }) => {
      const sepia = 1 - seg(f, 55, 100);
      const worry = seg(f, 40, 90);
      return (
        <>
          <AOChar who="factoryManager" x={1380} y={900} scale={1} dir={1} seed={20} />
          <AOChar who="buyer" x={700} y={900} scale={1} dir={-1} seed={21} />
          <ThoughtBubble x={700} y={400} amt={sepia} />
          {/* manager looks down at clipboard: draw worry brows overlay */}
          <g opacity={worry} transform="translate(1380 620)">
            <path d="M-26,-8 l20,8 M26,-8 l-20,8" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
          <SepiaBorder amt={sepia} />
        </>
      );
    }}
  />
);

const V102: VisualComponent = () => (
  <Shot
    set="courtroom" frames={150} text="NOT PROVEN" textAt={90}
    mid={({ f }) => {
      const fadePic = 1 - seg(f, 10, 70);
      const q = seg(f, 60, 90);
      const palm = seg(f, 50, 80);
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1300} y={940} scale={1.05} dir={-1} seed={3} />
          <FramedFactoryPic x={960} y={300} fade={fadePic} />
          <SilverQuestion x={960} y={300} amt={q} />
          <Arm a={shoulder(620, 940, 1.05, 1)} b={[760, 700 - palm * 40]} sag={20} />
        </>
      );
    }}
  />
);

const V103: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.05]} origin="50% 40%"
    mid={({ f }) => {
      const btn = seg(f, 10, 40);
      const point = seg(f, 45, 75);
      const wave = Math.sin(stop15(f) * 0.8) * seg(f, 80, 95);
      return (
        <>
          <AOChar who="apple" x={480} y={640} scale={0.95} dir={1} seed={1} />
          <AOChar who="openai" x={1440} y={640} scale={0.95} dir={-1} seed={3} />
          <SubscribeButton x={960} y={330} glow={btn} />
          <Arm a={shoulder(480, 640, 0.95, 1)} b={[820, 380 - point * 30]} sag={30} />
          <Arm a={shoulder(1440, 640, 0.95, -1)} b={[1100, 380 - point * 30]} sag={30} />
          <g transform={`translate(${480 - 90} ${640 - 330}) rotate(${wave * 20})`}>
            <path d="M0,0 q-14,-26 -28,0" fill="none" stroke={PB.ink} strokeWidth={5} />
          </g>
        </>
      );
    }}
  />
);

const V104: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.04]} text="TWIST" textAt={80}
    mid={({ f }) => {
      const swing = Math.sin(stop15(f) * 0.6) * seg(f, 5, 25);
      const turn = seg(f, 35, 95);
      return (
        <>
          <AOChar who="apple" x={480} y={640} scale={0.95} dir={1} seed={1} />
          <AOChar who="openai" x={1440} y={640} scale={0.95} dir={-1} seed={3} />
          <BellIcon x={960} y={110} swing={swing} />
          <TurningPanel turn={turn} />
        </>
      );
    }}
  />
);

const V105: VisualComponent = () => (
  <Shot
    set="clutteredOffice" frames={120} pan={[-20, 20]}
    mid={({ f }) => {
      const sweep = seg(f, 20, 60);
      const flutter = seg(f, 40, 80);
      return (
        <>
          <AOChar who="apple" x={700} y={900} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1420} y={900} scale={1} dir={-1} seed={3} />
          <Arm a={shoulder(1420, 900, 1, -1)} b={[1100 - sweep * 200, 720]} sag={50} />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={500 + i * 120}
              y={640 - flutter * (30 + i * 14)}
              width={46}
              height={34}
              fill="#fffaf0"
              opacity={flutter}
              transform={`rotate(${flutter * (i % 2 ? 24 : -18)} ${523 + i * 120} 657)`}
              {...o}
            />
          ))}
        </>
      );
    }}
  />
);

const V106: VisualComponent = () => (
  <Shot
    set="clutteredOffice" frames={120} zoom={[1, 1.05]} origin="45% 45%"
    mid={({ f }) => {
      const slide = seg(f, 20, 60);
      const pulse = seg(f, 55, 75);
      return (
        <>
          <AOChar who="apple" x={560} y={900} scale={1} dir={1} seed={1} />
          <AOChar who="engineer" x={1300} y={900} scale={1} dir={-1} seed={5} />
          <PuffCloud x={960} y={360} pulse={pulse} />
          <rect
            x={interpolate(slide, [0, 1], [1150, 940])}
            y={interpolate(slide, [0, 1], [640, 400])}
            width={90}
            height={64}
            rx={8}
            fill={AO.silver}
            opacity={1 - slide * 0.35}
            style={{ filter: `drop-shadow(0 0 ${10 + pulse * 14}px ${AO.yellow})` }}
            {...o}
          />
          <Arm a={shoulder(560, 900, 1, 1)} b={[800, 560]} sag={30} />
        </>
      );
    }}
  />
);

const V107: VisualComponent = () => (
  <Shot
    set="clutteredOffice" frames={120} pan={[24, -24]}
    mid={({ f }) => {
      const bob = seg(f, 15, 45);
      const nod = seg(f, 60, 85);
      const t = (stop15(f) % 60) / 60;
      const bx = interpolate(t, [0, 0.5, 1], [1180, 880, 1180]);
      return (
        <>
          <AOChar who="apple" x={560} y={900} scale={1} dir={1} seed={1} />
          <AOChar who="engineer" x={1300} y={900} scale={1} dir={-1} seed={5} />
          {/* work laptop on desk */}
          <rect x={820} y={610} width={150} height={90} rx={8} fill="#dfe3e8" {...o} />
          {/* personal phone in engineer hand */}
          <rect x={1150} y={600} width={44} height={78} rx={8} fill="#2a2f38" {...o} />
          <ChatBubble x={bx} y={560 - bob * 20} amt={bob} />
          <g opacity={nod} transform="translate(560 630)">
            <path d="M-24,0 q24,22 48,0" fill="none" stroke={PB.ink} strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V108: VisualComponent = () => (
  <Shot
    set="clutteredOffice" frames={120} zoom={[1, 1.06]} origin="50% 55%"
    mid={({ f }) => {
      const spin = f / 50;
      const files = seg(f, 15, 40);
      const surprise = seg(f, 40, 70);
      return (
        <>
          <AOChar who="engineer" x={960} y={940} scale={1} dir={1} seed={5} />
          {/* laptop left, phone right */}
          <rect x={640} y={640} width={170} height={100} rx={8} fill="#dfe3e8" {...o} />
          <rect x={1120} y={640} width={56} height={96} rx={10} fill="#2a2f38" {...o} />
          <SyncLoop x={960} y={560} spin={spin} files={files} />
          <Arm a={shoulder(960, 940, 1, 1)} b={[880, 660 - surprise * 30]} sag={20} />
          <Arm a={shoulder(960, 940, 1, -1)} b={[1040, 660 - surprise * 30]} sag={20} />
        </>
      );
    }}
  />
);

/* ───────── V109–V120 helpers ───────── */
const LongContract: React.FC<{ x: number; y: number; len: number }> = ({ x, y, len }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={0} width={180} height={len} fill="#fdf8ea" {...o} />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M-64,${30 + i * 34} h128`} stroke="#b9b2a2" strokeWidth={3} opacity={i * 34 < len - 30 ? 1 : 0} />
    ))}
    <rect x={-90} y={len - 14} width={180} height={18} rx={9} fill="#d9c9a3" {...o} />
  </g>
);

const RopeTug: React.FC<{ pull: number }> = ({ pull }) => (
  <g>
    <rect x={520} y={620} width={150} height={110} fill="#fdf8ea" transform="rotate(-6 595 675)" {...o} />
    <path
      d={`M650,690 Q${850 + pull * 60},820 ${1180 - pull * 30},890`}
      fill="none" stroke="#8a6a3a" strokeWidth={6} strokeDasharray="14 8"
    />
    <circle cx={1180 - pull * 30} cy={890} r={12} fill="none" stroke="#8a6a3a" strokeWidth={5} />
  </g>
);

const DoorArrow: React.FC = () => (
  <g>
    <rect x={1560} y={430} width={170} height={430} fill="#d8d2c0" {...o} />
    <rect x={1570} y={440} width={150} height={410} fill="#f6f1e2" {...o} />
    <path d="M1600,380 h90 m0,0 l-22,-18 m22,18 l-22,18" stroke={AO.green} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

const Decoys: React.FC<{ x: number; y: number; t: number; amt: number }> = ({ x, y, t, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[0, 1, 2].map((i) => {
      const a = t * 2 + i * 2.1;
      return (
        <g key={i} transform={`translate(${Math.sin(a) * 60} ${-40 - i * 46 + Math.cos(a * 1.3) * 12}) rotate(${a * 30})`}>
          {i % 2 === 0 ? (
            <path d="M0,-16 L5,-5 L16,-5 L7,2 L10,13 L0,6 L-10,13 L-7,2 L-16,-5 L-5,-5 Z" fill={AO.yellow} {...o} />
          ) : (
            <circle r={14} fill={AO.yellow} {...o} />
          )}
        </g>
      );
    })}
  </g>
);

const GlassPane: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    <rect x={-150} y={-120} width={300} height={240} rx={10} fill="rgba(220,235,245,0.35)" stroke="#bcd0dd" strokeWidth={6} />
    <path d="M-110,-90 L-30,80 M-60,-100 L20,70" stroke="#ffffff" strokeWidth={8} opacity={0.5} />
  </g>
);

const PlacardRow: React.FC<{ lit: number }> = ({ lit }) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => {
      const on = seg(lit, i * 0.18, i * 0.18 + 0.15);
      return (
        <g key={i} transform={`translate(${430 + i * 130} 800)`}>
          <path d="M-46,0 L-36,-54 H36 L46,0 Z" fill={on ? AO.yellow : "#e8dfc8"} {...o} style={on ? { filter: `drop-shadow(0 0 10px ${AO.yellow})` } : undefined} />
          <path d="M-20,-34 H20 M-20,-20 H10" stroke={PB.ink} strokeWidth={3} opacity={0.5 * on} />
        </g>
      );
    })}
    {/* empty slot */}
    <g transform="translate(1080 800)">
      <path d="M-46,0 L-36,-54 H36 L46,0 Z" fill="none" stroke={PB.ink} strokeWidth={4} strokeDasharray="8 8" />
    </g>
  </g>
);

const SpotlightChair: React.FC<{ spot: number }> = ({ spot }) => (
  <g transform="translate(1560 700)" opacity={spot}>
    <path d="M-120,-460 L-70,-60 H70 L120,-460 Z" fill={AO.yellow} opacity={0.12} />
    <rect x={-60} y={-120} width={120} height={26} rx={6} fill="#7a5233" {...o} />
    <rect x={-60} y={-190} width={24} height={80} rx={6} fill="#7a5233" {...o} />
    <rect x={36} y={-190} width={24} height={80} rx={6} fill="#7a5233" {...o} />
    {/* dotted person outline */}
    <g stroke={AO.silver} strokeWidth={4} strokeDasharray="7 8" fill="none">
      <circle cx={0} cy={-260} r={30} />
      <path d="M0,-230 V-160 M-34,-200 H34 M0,-160 L-26,-100 M0,-160 L26,-100" />
    </g>
  </g>
);

const BlankNameTags: React.FC<{ x: number; y: number; pop: number }> = ({ x, y, pop }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3].map((i) => {
      const s = seg(pop, i * 0.2, i * 0.2 + 0.18);
      return (
        <g key={i} transform={`translate(${(i - 1.5) * 110} ${-i * 36 - s * 30}) scale(${s})`} opacity={s}>
          <rect x={-40} y={-24} width={80} height={48} rx={8} fill="#fff6d8" {...o} />
          <circle cx={0} cy={-6} r={9} fill="none" stroke={PB.ink} strokeWidth={3} strokeDasharray="4 4" />
          <path d="M-12,14 q12,-12 24,0" fill="none" stroke={PB.ink} strokeWidth={3} strokeDasharray="4 4" />
        </g>
      );
    })}
  </g>
);

const LitNameTag: React.FC<{ x: number; y: number; on: number }> = ({ x, y, on }) => (
  <g transform={`translate(${x} ${y})`} opacity={on}>
    <rect x={-64} y={-30} width={128} height={60} rx={10} fill={AO.yellow} {...o} style={{ filter: `drop-shadow(0 0 14px ${AO.yellow})` }} />
    <text y={12} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={30} fill={PB.ink}>TAN</text>
  </g>
);

const EmptySilhouette: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={PB.ink} strokeWidth={5} strokeDasharray="8 8" fill="none" opacity={0.7}>
    <circle cx={0} cy={-300} r={46} />
    <path d="M0,-254 V-110 M-52,-220 H52 M0,-110 L-38,0 M0,-110 L38,0" />
  </g>
);

const NewsletterPage: React.FC<{ x: number; y: number; rise: number }> = ({ x, y, rise }) => (
  <g transform={`translate(${x} ${y - rise * 180}) rotate(${-6 + rise * 10})`} opacity={Math.min(1, rise * 1.6)}>
    <rect x={-90} y={-120} width={180} height={230} fill="#fdf8ea" {...o} />
    <rect x={-90} y={-120} width={180} height={44} fill={AO.green} {...o} />
    <path d="M-66,-50 H66 M-66,-26 H40 M-66,-2 H58 M-66,22 H30 M-66,46 H52" stroke="#b9b2a2" strokeWidth={3} />
  </g>
);

const HoleDocBubble: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-70 - i * 22} cy={70 + i * 20} r={6 + i * 4} fill="#fff" {...o} />
    ))}
    <ellipse cx={0} cy={0} rx={170} ry={110} fill="#fff" {...o} />
    <rect x={-90} y={-70} width={180} height={140} fill="#fdf8ea" {...o} />
    <path d="M-66,-44 H66 M-66,-20 H40 M-66,28 H58" stroke="#b9b2a2" strokeWidth={3} />
    {/* person-shaped hole on the middle line */}
    <g transform="translate(0 4)">
      <circle cx={0} cy={-8} r={9} fill="#fff" stroke={PB.ink} strokeWidth={3} strokeDasharray="4 4" />
      <path d="M-12,14 q12,-12 24,0" fill="#fff" stroke={PB.ink} strokeWidth={3} strokeDasharray="4 4" />
    </g>
  </g>
);

const ClinkCoins: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    <path d="M0,0 C-2,-10 -12,-12 -14,-2 C-15,6 -6,10 0,16 C6,10 15,6 14,-2 C12,-12 2,-10 0,0 Z" fill="#e0657a" {...o} />
    {[0, 1, 2].map((i) => {
      const d = seg(amt, 0.3 + i * 0.15, 0.55 + i * 0.15);
      return <circle key={i} cx={20 + d * (140 + i * 26)} cy={-10 - i * 22 - d * 30} r={11} fill={AO.yellow} {...o} />;
    })}
    {/* gadget sketch the coins drift toward */}
    <g transform="translate(230 -70)" opacity={seg(amt, 0.5, 0.8)}>
      <rect x={-34} y={-50} width={68} height={100} rx={14} fill="none" stroke={AO.green} strokeWidth={5} strokeDasharray="10 8" />
      <path d="M-12,-6 q12,-18 24,0 q-12,18 -24,0" fill="none" stroke={AO.green} strokeWidth={4} />
    </g>
  </g>
);

/* ───────── Visuals 109–120 ───────── */
const V109: VisualComponent = () => (
  <Shot
    set="clutteredOffice" frames={90} zoom={[1, 1.06]} origin="45% 50%"
    mid={({ f }) => {
      const unroll = seg(f, 8, 40);
      const tilt = seg(f, 30, 60);
      const gesture = seg(f, 45, 70);
      return (
        <>
          <AOChar who="designExecGreen" x={1240} y={920} scale={1} dir={-1} seed={3} />
          <LongContract x={1000} y={480} len={40 + unroll * 420} />
          <g transform={`translate(760 560)`}>
            <BalanceScale x={0} y={0} roll={tilt * 0.9} />
          </g>
          <Arm a={shoulder(1240, 920, 1, -1)} b={[1080 - gesture * 30, 620]} sag={30} />
        </>
      );
    }}
  />
);

const V110: VisualComponent = () => (
  <Shot
    set="clutteredOffice" frames={90} zoom={[1, 1.05]}
    mid={({ f }) => {
      const lean = seg(f, 15, 55);
      const taut = seg(f, 55, 75);
      return (
        <>
          <DoorArrow />
          <RopeTug pull={taut} />
          <g transform={`translate(${1180 + lean * 60 - taut * 30} 920) rotate(${lean * 6})`}>
            <AOChar who="engineer" x={0} y={0} scale={1} dir={1} seed={5} />
          </g>
          <Arm a={[1240 + lean * 60, 660]} b={[1400 + lean * 80, 640]} sag={10} />
        </>
      );
    }}
  />
);

const V111: VisualComponent = () => (
  <Shot
    set="courtroom" frames={150} pan={[18, -18]}
    mid={({ f }) => {
      const wave = seg(f, 10, 40);
      const pane = seg(f, 45, 75);
      const point = seg(f, 85, 110);
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1300} y={940} scale={1.05} dir={-1} seed={3} />
          <Decoys x={1150} y={560} t={stop15(f) * 0.12} amt={wave} />
          <GlassPane x={900} y={560} amt={pane} />
          <Arm a={shoulder(1300, 940, 1.05, -1)} b={[1150, 600]} sag={30} />
          <Arm a={shoulder(620, 940, 1.05, 1)} b={[790, 640]} sag={20} />
          <g opacity={point}>
            <Arm a={shoulder(620, 940, 1.05, 1)} b={[760, 860]} sag={40} />
            <rect x={560} y={860} width={130} height={90} rx={8} fill={AO.silver} {...o} />
          </g>
        </>
      );
    }}
  />
);

const V112: VisualComponent = () => (
  <Shot
    set="courtroom" frames={90} zoom={[1, 1.05]} origin="50% 35%"
    mid={({ f }) => {
      const look = seg(f, 15, 35);
      const shrug = seg(f, 40, 60);
      const q = seg(f, 45, 85);
      return (
        <>
          <g transform={`translate(620 940) rotate(${-look * 4})`}><AOChar who="apple" x={0} y={0} scale={1.05} dir={1} seed={1} /></g>
          <g transform={`translate(1300 940) rotate(${look * 4})`}><AOChar who="openai" x={0} y={0} scale={1.05} dir={-1} seed={3} /></g>
          <Arm a={shoulder(620, 940, 1.05, 1)} b={[740, 760 - shrug * 30]} sag={shrug * 60} />
          <Arm a={shoulder(1300, 940, 1.05, -1)} b={[1180, 760 - shrug * 30]} sag={shrug * 60} />
          {/* dusty light forming a faint question mark */}
          <g opacity={q * 0.5}>
            {Array.from({ length: 14 }).map((_, i) => {
              const a = (i / 14) * Math.PI * 1.5 - Math.PI * 0.75;
              return <circle key={i} cx={960 + Math.cos(a) * 60} cy={330 + Math.sin(a) * 60} r={4} fill={AO.yellow} />;
            })}
            <circle cx={960} cy={440} r={5} fill={AO.yellow} />
          </g>
        </>
      );
    }}
  />
);

const V113: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} pan={[30, -30]} zoom={[1, 1.04]}
    mid={({ f }) => {
      const lit = seg(f, 10, 60);
      const spot = seg(f, 65, 95);
      const tilt = seg(f, 90, 110);
      return (
        <>
          <AOChar who="apple" x={300} y={940} scale={1} dir={1} seed={1} />
          <PlacardRow lit={lit} />
          <SpotlightChair spot={spot} />
          <g opacity={tilt} transform="translate(370 620)">
            <path d="M-22,0 q22,18 44,0" fill="none" stroke={PB.ink} strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V114: VisualComponent = () => (
  <Shot
    set="chapterCard" frames={120} zoom={[1, 1.03]} pan={[0, 0]} text="MISSING NAME" textAt={55}
    mid={({ f }) => {
      const draw = seg(f, 8, 50);
      const pulse = seg(f, 50, 70);
      return (
        <g transform="translate(960 480)">
          <rect x={-180} y={-160} width={360} height={320} fill="none" stroke={AO.silver} strokeWidth={6} strokeDasharray={1400} strokeDashoffset={1400 * (1 - draw)} />
          <g stroke="#f2ead8" strokeWidth={5} strokeDasharray="8 9" fill="none" opacity={draw}>
            <circle cx={0} cy={-40} r={44} />
            <path d="M0,4 V110 M-50,40 H50 M0,110 L-36,150 M0,110 L36,150" />
          </g>
          <circle cx={0} cy={-40} r={44 + pulse * 10} fill="none" stroke={AO.yellow} strokeWidth={3} opacity={(1 - pulse) * 0.6} />
        </g>
      );
    }}
  />
);

const V115: VisualComponent = () => (
  <Shot
    set="designStudio" frames={120} zoom={[1, 1.03]} pan={[0, 0]} text="2019" textAt={60}
    mid={({ f }) => {
      const drop = seg(f, 10, 35);
      const wave = Math.sin(stop15(f) * 0.7) * seg(f, 25, 45);
      const line = seg(f, 45, 85);
      const ring = seg(f, 80, 100);
      return (
        <SplitPanels>
          {[
            <g key="l">
              <rect x={0} y={0} width={950} height={1080} fill={AO.silver} opacity={0.08} />
              <AOChar who="designer" x={480} y={900} scale={1} dir={1} seed={2} pinColor={AO.silver} />
              <g transform={`translate(700 ${300 + (1 - drop) * -160})`} opacity={drop}>
                <Calendar x={0} y={0} label="2019" s={0.7} circle={drop} />
              </g>
              <g transform={`translate(${560} ${640}) rotate(${wave * 24})`}>
                <Arm a={[0, 0]} b={[60, -80]} sag={10} />
              </g>
            </g>,
            <g key="r">
              <rect x={970} y={0} width={950} height={1080} fill={AO.green} opacity={0.1} />
              <AOChar who="designer" x={1440} y={900} scale={1} dir={-1} seed={4} />
              <path d="M1200,520 H1720" stroke={AO.green} strokeWidth={8} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - line)} style={{ filter: `drop-shadow(0 0 12px ${AO.green})` }} />
              <circle cx={1460} cy={520} r={30 + ring * 90} fill="none" stroke={AO.green} strokeWidth={4} opacity={(1 - ring) * 0.7} />
            </g>,
          ]}
        </SplitPanels>
      );
    }}
  />
);

const V116: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.05]} origin="50% 60%" text="40 PAGES" textAt={70}
    mid={({ f }) => {
      const riffle = seg(f, 8, 50);
      const tags = seg(f, 40, 90);
      const stop = seg(f, 90, 105);
      return (
        <>
          <AOChar who="apple" x={560} y={940} scale={1.05} dir={1} seed={1} />
          {/* thick complaint on table */}
          <g transform="translate(960 830)">
            <rect x={-160} y={-70} width={320} height={90} rx={8} fill={AO.silver} {...o} />
            {Array.from({ length: 8 }).map((_, i) => {
              const fl = seg(riffle, i * 0.1, i * 0.1 + 0.14);
              return (
                <rect key={i} x={-150} y={-78 - i * 6} width={300} height={10} fill="#fdf8ea" {...o}
                  transform={`rotate(${-fl * 24} -150 ${-78 - i * 6})`} opacity={1 - stop * 0.4} />
              );
            })}
          </g>
          <BlankNameTags x={960} y={560} pop={tags} />
          <Arm a={shoulder(560, 940, 1.05, 1)} b={[880 - stop * 120, 700 + stop * 40]} sag={30} />
          <g opacity={stop} transform="translate(700 640)">
            <circle r={16} fill={PB.ink} />
          </g>
        </>
      );
    }}
  />
);

const V117: VisualComponent = () => (
  <Shot
    set="courtroom" frames={150} pan={[-20, 26]} zoom={[1, 1.04]}
    mid={({ f }) => {
      const tag = seg(f, 15, 45);
      const point = seg(f, 50, 75);
      const reveal = seg(f, 80, 105);
      return (
        <>
          <AOChar who="apple" x={520} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="designExecGreen" x={980} y={940} scale={1.05} dir={-1} seed={3} />
          <LitNameTag x={980} y={640} on={tag} />
          <Arm a={shoulder(520, 940, 1.05, 1)} b={[820 + point * 90, 700 - point * 40]} sag={30} />
          <g opacity={reveal}>
            <EmptySilhouette x={1420} y={940} s={1} />
            <rect x={1340} y={830} width={130} height={20} rx={8} fill="#7a5233" {...o} />
          </g>
        </>
      );
    }}
  />
);

const V118: VisualComponent = () => (
  <Shot
    set="writersStudy" frames={120} zoom={[1, 1.05]} origin="50% 55%" text="JULY" textAt={70}
    mid={({ f }) => {
      const driftTag = seg(f, 8, 55);
      const type = Math.sin(stop15(f) * 1.2) * seg(f, 10, 25);
      const rise = seg(f, 45, 95);
      return (
        <>
          <AOChar who="writer" x={700} y={940} scale={1} dir={1} seed={6} />
          {/* unread dotted name tag drifting out the window */}
          <g transform={`translate(${1060 + driftTag * 480} ${640 - driftTag * 300}) rotate(${driftTag * 30})`} opacity={1 - driftTag * 0.85}>
            <rect x={-44} y={-26} width={88} height={52} rx={8} fill="none" stroke={PB.ink} strokeWidth={4} strokeDasharray="7 7" />
            <circle cx={0} cy={-6} r={8} fill="none" stroke={PB.ink} strokeWidth={3} strokeDasharray="4 4" />
          </g>
          {/* typing arms */}
          <Arm a={shoulder(700, 940, 1, 1)} b={[840, 780 + type * 8]} sag={20} />
          <Arm a={shoulder(700, 940, 1, -1)} b={[780, 790 - type * 8]} sag={20} />
          <NewsletterPage x={890} y={640} rise={rise} />
        </>
      );
    }}
  />
);

const V119: VisualComponent = () => (
  <Shot
    set="writersStudy" frames={120} zoom={[1, 1.06]} origin="45% 40%"
    mid={({ f }) => {
      const bubble = seg(f, 12, 45);
      const tap = Math.sin(stop15(f) * 0.9) * seg(f, 40, 60);
      const nod = seg(f, 70, 95);
      return (
        <>
          <AOChar who="writer" x={700} y={940} scale={1} dir={1} seed={6} />
          <HoleDocBubble x={1050} y={420} amt={bubble} />
          {/* pencil tap on chin */}
          <g transform={`translate(${770 + tap * 4} ${640 - tap * 6})`}>
            <rect x={-4} y={-40} width={8} height={48} rx={3} fill={AO.yellow} {...o} />
            <path d="M-4,8 L0,18 L4,8 Z" fill={PB.ink} />
          </g>
          <g opacity={nod} transform="translate(700 640)">
            <path d="M-22,0 q22,18 44,0" fill="none" stroke={PB.ink} strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V120: VisualComponent = () => (
  <Shot
    set="cafe" frames={120} zoom={[1, 1.05]} origin="50% 70%" text="INVESTOR" textAt={75}
    mid={({ f }) => {
      const clink = seg(f, 15, 40);
      const heart = seg(f, 40, 70);
      return (
        <>
          <AOChar who="designer" x={640} y={930} scale={1} dir={1} seed={2} />
          <AOChar who="investor" x={1280} y={930} scale={1} dir={-1} seed={7} />
          {/* cups raised to clink */}
          <g transform={`translate(${800 + clink * 130} ${760 - clink * 30}) rotate(${clink * 12})`}>
            <rect x={-20} y={-26} width={40} height={44} rx={8} fill="#fff" {...o} />
          </g>
          <g transform={`translate(${1120 - clink * 130} ${760 - clink * 30}) rotate(${-clink * 12})`}>
            <rect x={-20} y={-26} width={40} height={44} rx={8} fill="#fff" {...o} />
          </g>
          <ClinkCoins x={960} y={680} amt={heart} />
        </>
      );
    }}
  />
);

/* ───────── V121–V132 helpers ───────── */
const ReadingLens: React.FC<{ x: number; y: number; amt: number; zoomed?: React.ReactNode }> = ({ x, y, amt, zoomed }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {zoomed}
    <circle r={120} fill="rgba(220,235,245,0.18)" stroke={PB.ink} strokeWidth={9} />
    <path d="M86,86 L150,150" stroke={PB.ink} strokeWidth={14} strokeLinecap="round" />
  </g>
);

const CupsSketch: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-56} y={-30} width={40} height={46} rx={8} fill="none" stroke={PB.ink} strokeWidth={4} />
    <rect x={16} y={-30} width={40} height={46} rx={8} fill="none" stroke={PB.ink} strokeWidth={4} />
    <path d="M-16,-42 q16,-14 32,0" fill="none" stroke={PB.ink} strokeWidth={3} strokeDasharray="5 5" />
  </g>
);

const ThoughtCloud: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-60 - i * 20} cy={54 + i * 18} r={5 + i * 3.5} fill="#fff" {...o} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => {
      const px = [-40, 0, 44, 20, -20][i];
      const py = [0, -18, 2, 20, 18][i];
      return <circle key={i} cx={px} cy={py} r={34 - (i % 2) * 6} fill="#fff" {...o} />;
    })}
  </g>
);

const BlankPaperCheck: React.FC<{ x: number; y: number; hover: number }> = ({ x, y, hover }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-120} y={-80} width={240} height={160} rx={6} fill="#fdf8ea" {...o} />
    <path d="M-90,-44 H60 M-90,-18 H40 M-90,8 H50" stroke="#b9b2a2" strokeWidth={3} />
    <rect x={72} y={40} width={30} height={30} rx={4} fill="none" stroke={PB.ink} strokeWidth={4} />
    <g transform={`translate(${60 - hover * 10} ${-110 - hover * 26}) rotate(${-14 + hover * 10})`} opacity={1 - hover * 0.85}>
      <rect x={-5} y={-34} width={10} height={52} rx={4} fill={AO.yellow} {...o} />
      <path d="M-5,18 L0,30 L5,18 Z" fill={PB.ink} />
    </g>
  </g>
);

const EmptyBubble: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    <ellipse rx={110} ry={64} fill="#fff" {...o} />
    <path d="M-30,58 L-46,92 L-2,64 Z" fill="#fff" {...o} />
  </g>
);

const OrgLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; draw: number }> = ({ x1, y1, x2, y2, draw }) => {
  const my = y1 - 120;
  const d = `M${x1},${y1} V${my} H${x2} V${y2}`;
  return (
    <g>
      <path d={d} fill="none" stroke={AO.silverDark} strokeWidth={5} strokeDasharray={1200} strokeDashoffset={1200 * (1 - draw)} />
      <g transform={`translate(${x2} ${y2 - 70})`} opacity={draw}>
        <rect x={-56} y={-26} width={112} height={52} rx={8} fill="#fff6d8" {...o} />
        <path d="M-32,-6 H32 M-32,8 H12" stroke={PB.ink} strokeWidth={3} opacity={0.5} />
      </g>
    </g>
  );
};

const GoldBaton: React.FC<{ x: number; y: number; rot: number; glow?: number }> = ({ x, y, rot, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow > 0 && <circle r={46} fill={AO.yellow} opacity={0.25 * glow} />}
    <rect x={-64} y={-11} width={128} height={22} rx={11} fill={AO.yellow} {...o} />
    <circle cx={-64} r={13} fill="#d9a92e" {...o} />
    <circle cx={64} r={13} fill="#d9a92e" {...o} />
  </g>
);

const TwoChairs: React.FC<{ swap: number }> = ({ swap }) => {
  const lerp = (a: number, b: number) => a + (b - a) * swap;
  return (
    <g>
      {/* tall head chair */}
      <g transform="translate(760 780)">
        <rect x={-56} y={-180} width={112} height={26} rx={8} fill="#7a5233" {...o} />
        <rect x={-56} y={-280} width={22} height={120} rx={6} fill="#7a5233" {...o} />
        <rect x={34} y={-280} width={22} height={120} rx={6} fill="#7a5233" {...o} />
      </g>
      {/* shorter chair */}
      <g transform="translate(1160 800)">
        <rect x={-56} y={-130} width={112} height={26} rx={8} fill="#7a5233" {...o} />
        <rect x={-56} y={-200} width={22} height={86} rx={6} fill="#7a5233" {...o} />
        <rect x={34} y={-200} width={22} height={86} rx={6} fill="#7a5233" {...o} />
      </g>
      {/* swapping nameplates */}
      <g transform={`translate(${lerp(700, 1100)} 872)`} opacity={0.95}>
        <rect x={-60} y={-16} width={120} height={32} rx={6} fill="#caa64b" {...o} />
        <path d="M-38,-2 H38 M-38,8 H16" stroke={PB.ink} strokeWidth={3} opacity={0.6} />
      </g>
      <g transform={`translate(${lerp(1100, 700)} 872)`} opacity={0.95}>
        <rect x={-60} y={-16} width={120} height={32} rx={6} fill="#caa64b" {...o} />
        <path d="M-38,-2 H38 M-38,8 H16" stroke={PB.ink} strokeWidth={3} opacity={0.6} />
      </g>
    </g>
  );
};

const CurvedArrow: React.FC<{ glow: number }> = ({ glow }) => (
  <g transform="translate(960 540)">
    <path d="M-140,-160 C-40,-240 40,-240 140,-160" fill="none" stroke={AO.yellow} strokeWidth={8} strokeLinecap="round"
      opacity={0.5 + glow * 0.5} style={glow > 0.1 ? { filter: `drop-shadow(0 0 ${10 * glow}px ${AO.yellow})` } : undefined} />
    <path d="M140,-160 l-26,-4 l10,24 Z" fill={AO.yellow} opacity={0.5 + glow * 0.5} />
  </g>
);

const PopThought: React.FC<{ x: number; y: number; grow: number }> = ({ x, y, grow }) => {
  const pop = seg(grow, 0.8, 1);
  const s = Math.min(1, grow * 1.4) * (1 - pop * 0.9);
  const fade = 1 - pop;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={fade}>
      <ellipse rx={130} ry={80} fill="#fff" {...o} />
      <path d="M-70,10 V-30 H0 M0,-10 V-44 H70" fill="none" stroke={PB.ink} strokeWidth={4} />
      <g stroke="#c0392b" strokeWidth={6} strokeLinecap="round">
        <path d="M-24,26 L24,58 M24,26 L-24,58" />
      </g>
      <circle cx={0} cy={42} r={14} fill="none" stroke={PB.ink} strokeWidth={3} strokeDasharray="4 4" />
      {pop > 0 && (
        <g opacity={pop}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * (120 + pop * 60)} cy={Math.sin(a) * (70 + pop * 40)} r={5} fill="#d8d2c0" />;
          })}
        </g>
      )}
    </g>
  );
};

const ScoreboardOutline: React.FC<{ x: number; y: number; draw: number; lit: number }> = ({ x, y, draw, lit }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-260} y={-150} width={520} height={300} rx={18} fill="none" stroke={AO.yellow} strokeWidth={7}
      strokeDasharray={1700} strokeDashoffset={1700 * (1 - draw)} style={{ filter: `drop-shadow(0 0 12px ${AO.yellow})` }} />
    {[0, 1, 2, 3].map((i) => {
      const on = seg(lit, i * 0.2, i * 0.2 + 0.18);
      return (
        <rect key={i} x={-236 + i * 122} y={-126} width={108} height={252} rx={10}
          fill={on ? "rgba(245,200,75,0.22)" : "rgba(245,200,75,0.05)"} stroke={AO.yellow} strokeWidth={3} opacity={0.4 + on * 0.6} />
      );
    })}
  </g>
);

const CardFanFlip: React.FC<{ x: number; y: number; color: string; flip: number }> = ({ x, y, color, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${1 - flip * 0.96} 1) rotate(${flip * 90})`}>
    {[-2, -1, 0, 1, 2].map((i) => (
      <rect key={i} x={-34} y={-90} width={68} height={104} rx={8} fill={flip > 0.5 ? "#26365c" : color} {...o}
        transform={`rotate(${i * 13})`} />
    ))}
  </g>
);

const FootTrail: React.FC<{ x: number; y: number; run: number }> = ({ x, y, run }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 7 }).map((_, i) => {
      const s = seg(run, i * 0.12, i * 0.12 + 0.12);
      return (
        <g key={i} transform={`translate(${-180 + i * 52} ${-i * 26}) rotate(-24)`} opacity={s}>
          <ellipse rx={12} ry={20} fill={AO.yellow} {...o} />
        </g>
      );
    })}
    <g transform={`translate(200 -190) scale(${seg(run, 0.8, 1)})`}>
      <rect x={-52} y={-40} width={104} height={80} rx={8} fill={AO.silver} {...o} />
      <rect x={-52} y={-40} width={104} height={22} rx={8} fill={AO.silverDark} {...o} />
    </g>
  </g>
);

const OrbitItems: React.FC<{ x: number; y: number; t: number; amt: number }> = ({ x, y, t, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[
      (rr: number, a: number) => (
        <g key="cal" transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.45})`}>
          <rect x={-26} y={-30} width={52} height={60} rx={6} fill="#fdf8ea" {...o} />
          <rect x={-26} y={-30} width={52} height={14} fill={AO.silver} {...o} />
          <circle cx={0} cy={8} r={10} fill="none" stroke={AO.yellow} strokeWidth={4} />
        </g>
      ),
      (rr: number, a: number) => (
        <g key="lap" transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.45})`}>
          <rect x={-36} y={-26} width={72} height={48} rx={6} fill="none" stroke={AO.silver} strokeWidth={5} />
          <rect x={-46} y={24} width={92} height={8} rx={4} fill={AO.silver} {...o} />
        </g>
      ),
      (rr: number, a: number) => (
        <g key="clk" transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.45})`}>
          <circle r={26} fill="#fdf8ea" {...o} />
          <path d="M0,0 V-16 M0,0 L10,4" stroke={PB.ink} strokeWidth={4} strokeLinecap="round" />
        </g>
      ),
      (rr: number, a: number) => (
        <g key="mag" transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.45})`}>
          <circle r={18} fill="rgba(220,235,245,0.4)" stroke={PB.ink} strokeWidth={5} />
          <path d="M13,13 L30,30" stroke={PB.ink} strokeWidth={7} strokeLinecap="round" />
        </g>
      ),
    ].map((render, i) => render(190 + i * 8, stop15(t) * 0.06 + (i * Math.PI) / 2))}
  </g>
);

/* ───────── Visuals 121–132 ───────── */
const V121: VisualComponent = () => (
  <Shot
    set="writersStudy" frames={90} zoom={[1, 1.06]} origin="60% 40%" text="OPINION" textAt={55}
    mid={({ f }) => {
      const raise = seg(f, 10, 35);
      const cloud = seg(f, 45, 70);
      const nod = seg(f, 70, 85);
      return (
        <>
          <AOChar who="writer" x={620} y={940} scale={1} dir={1} seed={6} />
          {/* pinned sketch of two cups clinking on corkboard */}
          <g transform="translate(1180 420)"><CupsSketch s={1} /></g>
          <ReadingLens x={1180} y={420} amt={raise}
            zoomed={<g opacity={raise} transform="scale(1.6)"><CupsSketch s={1} /></g>} />
          <Arm a={shoulder(620, 940, 1, 1)} b={[1030, 560]} sag={20} />
          <ThoughtCloud x={620} y={520} amt={cloud} />
          <g opacity={nod} transform="translate(620 640)">
            <path d="M-20,0 q20,16 40,0" fill="none" stroke={PB.ink} strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V122: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.06]} origin="45% 45%"
    mid={({ f }) => {
      const hover = seg(f, 20, 60);
      const bubble = seg(f, 40, 70);
      const hands = seg(f, 15, 40);
      return (
        <>
          <AOChar who="apple" x={560} y={940} scale={1.05} dir={1} seed={1} />
          <BlankPaperCheck x={1000} y={760} hover={hover} />
          <EmptyBubble x={1300} y={480} amt={bubble} />
          {/* hands clasped behind back */}
          <g opacity={hands}>
            <path d="M540,780 q-50,30 -10,70 M580,780 q50,30 10,70" fill="none" stroke={PB.ink} strokeWidth={9} strokeLinecap="round" />
            <circle cx={560} cy={856} r={14} fill={PB.ink} />
          </g>
          {/* flat pressed mouth */}
          <g opacity={hands} transform="translate(560 668)">
            <path d="M-16,0 H16" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V123: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.06]} origin="50% 60%" text="NO ANSWER" textAt={70}
    mid={({ f }) => {
      const slide = seg(f, 10, 50);
      const q = seg(f, 55, 85);
      const shrug = seg(f, 85, 105);
      return (
        <>
          <AOChar who="apple" x={560} y={940} scale={1.05} dir={1} seed={1} />
          <rect x={880} y={700} width={240} height={160} rx={6} fill="#fdf8ea" {...o} />
          {/* magnifier sliding over pure white space */}
          <g transform={`translate(${900 + slide * 180} 780)`}>
            <circle r={70} fill="rgba(220,235,245,0.25)" stroke={PB.ink} strokeWidth={8} />
            <path d="M50,50 L96,96" stroke={PB.ink} strokeWidth={11} strokeLinecap="round" />
          </g>
          {/* tiny silver question mark curls up and fades */}
          <g transform={`translate(1000 ${640 - q * 60}) scale(${0.7 + q * 0.4})`} opacity={q > 0 ? 1 - q : 0}>
            <text y={0} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={56} fill={AO.silver}>?</text>
          </g>
          <Arm a={shoulder(560, 940, 1.05, 1)} b={[700 + shrug * 10, 740 - shrug * 40]} sag={shrug * 60} />
          <Arm a={shoulder(560, 940, 1.05, -1)} b={[440, 740 - shrug * 40]} sag={shrug * 60} />
        </>
      );
    }}
  />
);

const V124: VisualComponent = () => (
  <Shot
    set="designStudio" frames={90} zoom={[1, 1.04]} text="TERNUS" textAt={55}
    mid={({ f }) => {
      const hand = seg(f, 10, 35);
      const draw = seg(f, 40, 75);
      const nod = seg(f, 78, 88);
      return (
        <>
          <AOChar who="designExec" x={640} y={920} scale={1} dir={1} seed={3} />
          <AOChar who="apple" x={1260} y={920} scale={1.05} dir={-1} seed={1} />
          {/* rolled sketch handed upward */}
          <g transform={`translate(${780 + hand * 300} ${800 - hand * 140}) rotate(${-20 + hand * 20})`}>
            <rect x={-12} y={-52} width={24} height={104} rx={10} fill="#f1e7cf" {...o} />
          </g>
          <Arm a={shoulder(640, 920, 1, 1)} b={[790 + hand * 300, 830 - hand * 140]} sag={20} />
          <OrgLine x1={640} y1={560} x2={1260} y2={430} draw={draw} />
          <g opacity={nod} transform="translate(950 330)">
            <path d="M-60,0 q60,26 120,0" fill="none" stroke={PB.ink} strokeWidth={4} strokeDasharray="6 6" />
          </g>
        </>
      );
    }}
  />
);

const V125: VisualComponent = () => (
  <Shot
    set="boardroom" frames={150} zoom={[1, 1.06]} origin="50% 55%" text="SEP 1" textAt={85}
    mid={({ f }) => {
      const pass = seg(f, 20, 70);
      const flip = seg(f, 90, 130);
      const bx = 800 + pass * 320;
      return (
        <>
          <AOChar who="ceo" x={640} y={930} scale={1.05} dir={1} seed={8} />
          <AOChar who="apple" x={1290} y={930} scale={1.05} dir={-1} seed={1} />
          {/* baton passed hand to hand */}
          <GoldBaton x={bx} y={700} rot={pass * 12} glow={seg(f, 45, 65)} />
          <Arm a={shoulder(640, 930, 1.05, 1)} b={[bx - 60 + pass * 30, 720]} sag={20} />
          <Arm a={shoulder(1290, 930, 1.05, -1)} b={[bx + 40, 730]} sag={20} />
          <g transform="translate(1620 330)">
            <Calendar x={0} y={0} label={flip > 0.5 ? "SEP 1" : "AUG 31"} s={0.72} circle={flip} />
          </g>
        </>
      );
    }}
  />
);

const V126: VisualComponent = () => (
  <Shot
    set="boardroom" frames={90} pan={[16, -16]} text="2026" textAt={60}
    mid={({ f }) => {
      const sit = seg(f, 12, 50);
      const swap = seg(f, 50, 80);
      return (
        <>
          <TwoChairs swap={swap} />
          {/* gray-haired moves to shorter chair */}
          <g transform={`translate(${900 + sit * 260} ${930 - sit * 60})`}>
            <AOChar who="ceo" x={0} y={0} scale={1} dir={1} seed={8} />
          </g>
          {/* dark-haired takes tall chair */}
          <g transform={`translate(${700 - sit * 0} ${930 - sit * 70})`}>
            <AOChar who="apple" x={0} y={0} scale={1.02} dir={1} seed={1} />
          </g>
          {/* folders set down */}
          <g opacity={sit} transform="translate(700 880)">
            <rect x={-52} y={-36} width={104} height={72} rx={8} fill={AO.silver} {...o} />
          </g>
          <g opacity={sit} transform="translate(1170 892)">
            <rect x={-46} y={-30} width={92} height={60} rx={8} fill="#6b4a2e" {...o} />
          </g>
        </>
      );
    }}
  />
);

const V127: VisualComponent = () => (
  <Shot
    set="designStudio" frames={150} zoom={[1, 1.03]} pan={[0, 0]}
    mid={({ f }) => {
      const hand = seg(f, 10, 40);
      const hold = seg(f, 80, 110);
      return (
        <SplitPanels>
          {[
            <g key="l">
              <rect x={0} y={0} width={950} height={1080} fill={AO.silver} opacity={0.08} />
              <AOChar who="designExec" x={420} y={920} scale={1} dir={1} seed={3} />
              <AOChar who="apple" x={700} y={920} scale={1.02} dir={-1} seed={1} />
              <g transform={`translate(${500 + hand * 120} ${800 - hand * 120}) rotate(${-18 + hand * 18})`}>
                <rect x={-11} y={-46} width={22} height={92} rx={9} fill="#f1e7cf" {...o} />
              </g>
              <Arm a={shoulder(420, 920, 1, 1)} b={[510 + hand * 120, 830 - hand * 120]} sag={18} />
            </g>,
            <g key="r">
              <rect x={970} y={0} width={950} height={1080} fill="#7a5233" opacity={0.28} />
              <AOChar who="designExecGreen" x={1440} y={940} scale={1} dir={-1} seed={3} />
              <AOChar who="apple" x={1160} y={940} scale={1.02} dir={1} seed={1} />
              {/* thick complaint held up */}
              <g transform={`translate(1300 ${780 - hold * 60}) rotate(${-hold * 8})`} opacity={hold}>
                <rect x={-70} y={-56} width={140} height={112} rx={10} fill={AO.silver} {...o} />
                <rect x={-70} y={-56} width={140} height={26} rx={10} fill={AO.silverDark} {...o} />
                <path d="M-44,-10 H44 M-44,10 H20" stroke={PB.ink} strokeWidth={3} opacity={0.5} />
              </g>
              <Arm a={shoulder(1160, 940, 1.02, 1)} b={[1290, 800 - hold * 60]} sag={24} />
              {/* serious flat mouth on green side */}
              <g opacity={hold} transform="translate(1440 668)">
                <path d="M-14,0 H14" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
              </g>
            </g>,
          ]}
        </SplitPanels>
      );
    }}
    front={({ f }) => <CurvedArrow glow={seg(f, 45, 75)} />}
  />
);

const V128: VisualComponent = () => (
  <Shot
    set="courtroom" frames={120} zoom={[1, 1.05]}
    mid={({ f }) => {
      const grow = seg(f, 15, 100);
      const shrug = seg(f, 70, 95);
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1300} y={940} scale={1.05} dir={-1} seed={3} />
          <PopThought x={960} y={420} grow={grow} />
          <Arm a={shoulder(620, 940, 1.05, 1)} b={[760, 760 - shrug * 30]} sag={shrug * 60} />
          <Arm a={shoulder(1300, 940, 1.05, -1)} b={[1160, 760 - shrug * 30]} sag={shrug * 60} />
          {/* flat neutral mouths */}
          <g opacity={shrug}>
            <path d="M606,668 H634" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
            <path d="M1286,668 H1314" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
          </g>
        </>
      );
    }}
  />
);

const V129: VisualComponent = () => (
  <Shot
    set="chapterCard" frames={120} zoom={[1, 1.03]} pan={[0, 0]} text="THE SCOREBOARD" textAt={60}
    mid={({ f }) => {
      const draw = seg(f, 8, 55);
      const lit = seg(f, 50, 95);
      return <ScoreboardOutline x={960} y={470} draw={draw} lit={lit} />;
    }}
  />
);

const V130: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.05]} origin="50% 40%" text="DEC 8" textAt={70}
    mid={({ f }) => {
      const show = seg(f, 10, 40);
      const flip = seg(f, 45, 75);
      const flip2 = seg(f, 55, 85);
      const cal = seg(f, 85, 110);
      return (
        <>
          <AOChar who="apple" x={560} y={930} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={930} scale={1.05} dir={-1} seed={3} />
          {/* podiums */}
          <ellipse cx={560} cy={960} rx={130} ry={26} fill={AO.silver} {...o} />
          <ellipse cx={1360} cy={960} rx={130} ry={26} fill={AO.green} {...o} />
          <CardFanFlip x={470} y={700} color={AO.silver} flip={flip} />
          <CardFanFlip x={1450} y={700} color={AO.green} flip={flip2} />
          <g transform="translate(960 300)">
            <Calendar x={0} y={0} label={cal > 0.4 ? "DEC" : "NOV"} s={0.8} circle={cal} />
          </g>
          <g opacity={show} />
        </>
      );
    }}
  />
);

const V131: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.05]} origin="38% 30%" text="ROUND ONE" textAt={70}
    mid={({ f }) => {
      const brighten = seg(f, 10, 40);
      const run = seg(f, 30, 90);
      return (
        <>
          <AOChar who="apple" x={560} y={930} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={930} scale={1.05} dir={-1} seed={3} />
          <ellipse cx={560} cy={960} rx={130} ry={26} fill={AO.silver} {...o} />
          <ellipse cx={1360} cy={960} rx={130} ry={26} fill={AO.green} {...o} />
          {/* first panel brightens with folder + footprints */}
          <g transform="translate(560 320)">
            <rect x={-110} y={-130} width={220} height={260} rx={12}
              fill={`rgba(245,200,75,${0.08 + brighten * 0.2})`} stroke={AO.yellow} strokeWidth={4}
              style={brighten > 0.4 ? { filter: `drop-shadow(0 0 14px ${AO.yellow})` } : undefined} />
            <FootTrail x={0} y={60} run={run} />
          </g>
          {/* little brass scale stays level */}
          <g transform="translate(960 880)">
            <BalanceScale x={0} y={0} roll={0} />
          </g>
          {/* both look up */}
          <g transform="translate(560 668)"><path d="M-10,0 q10,-12 20,0" fill="none" stroke={PB.ink} strokeWidth={4} /></g>
          <g transform="translate(1360 668)"><path d="M-10,0 q10,-12 20,0" fill="none" stroke={PB.ink} strokeWidth={4} /></g>
        </>
      );
    }}
  />
);

const V132: VisualComponent = () => (
  <Shot
    set="scoreboard" frames={120} zoom={[1, 1.06]} origin="40% 50%"
    mid={({ f }) => {
      const open = seg(f, 12, 40);
      const orbit = seg(f, 35, 60);
      return (
        <>
          <AOChar who="apple" x={960} y={930} scale={1.1} dir={1} seed={1} />
          <ellipse cx={960} cy={962} rx={140} ry={28} fill={AO.silver} {...o} />
          {/* folder opening */}
          <g transform={`translate(1050 800) rotate(${-open * 20})`} opacity={open}>
            <rect x={-60} y={-46} width={120} height={92} rx={10} fill={AO.silver} {...o} />
            <rect x={-60} y={-46} width={120} height={26} rx={10} fill={AO.silverDark} {...o} />
          </g>
          <Arm a={shoulder(960, 930, 1.1, 1)} b={[1050, 820]} sag={24} />
          <OrbitItems x={960} y={470} t={f} amt={orbit} />
          {/* soft silver pulse */}
          <circle cx={960} cy={470} r={230} fill="none" stroke={AO.silver} strokeWidth={3}
            opacity={orbit * (0.3 + 0.2 * Math.sin(stop15(f) * 0.5))} />
          {/* composed chin-high look */}
          <g transform="translate(960 664)"><path d="M-12,4 q12,-10 24,0" fill="none" stroke={PB.ink} strokeWidth={4} /></g>
        </>
      );
    }}
  />
);

/* ───────── V133–V144 helpers ───────── */
const CourtGavel: React.FC = () => (
  <g transform="rotate(-28)">
    <rect x={-54} y={-18} width={88} height={36} rx={7} fill="#8a5d3a" {...o} />
    <rect x={22} y={-5} width={100} height={12} rx={6} fill="#6b4423" {...o} />
    <path d="M-44,-24 V24 M24,-24 V24" stroke="#c9a54a" strokeWidth={7} />
  </g>
);

const SupplierFactory: React.FC = () => (
  <g>
    <path d="M-70,52 V-20 L-20,8 V-20 L30,8 V-20 L70,2 V52 Z" fill="#d9c9a3" {...o} />
    <rect x={34} y={-66} width={24} height={66} fill="#8a6a40" {...o} />
    <path d="M-48,52 V20 H-18 V52 M2,30 H20 M2,12 H20" fill="none" stroke={PB.ink} strokeWidth={5} />
    <circle cx={-60} cy={-50} r={17} fill="none" stroke={AO.green} strokeWidth={6} strokeDasharray="7 5" />
  </g>
);

const SpeechMark: React.FC = () => (
  <g>
    <path d="M-64,-44 H64 V30 H12 L-24,62 V30 H-64 Z" fill="#fdf8ea" {...o} />
    {[-28, 0, 28].map((x) => <circle key={x} cx={x} cy={-6} r={7} fill={AO.green} />)}
  </g>
);

const SealedJar: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    <rect x={-48} y={-62} width={96} height={118} rx={20} fill="rgba(220,235,245,0.5)" stroke={AO.silverDark} strokeWidth={6} />
    <rect x={-54} y={-78} width={108} height={26} rx={8} fill={AO.silver} {...o} />
    <path d="M-36,-34 H36 M-36,34 H36" stroke="#fff" strokeWidth={5} opacity={0.55} />
    <rect x={-34} y={-10} width={68} height={42} rx={5} fill="#fffaf0" {...o} />
    <path d="M-20,10 H20" stroke="#b9b2a2" strokeWidth={4} />
  </g>
);

const ClaimCard: React.FC<{ x: number; y: number; reveal: number; kind: "return" | "cloud" | "factory" }> = ({ x, y, reveal, kind }) => (
  <g transform={`translate(${x} ${y}) rotate(${(1 - reveal) * 14})`} opacity={reveal}>
    <rect x={-62} y={-82} width={124} height={164} rx={10} fill={AO.green} {...o} />
    <rect x={-50} y={-70} width={100} height={140} rx={7} fill="#f4f0df" {...o} />
    {kind === "return" && (
      <g>
        <rect x={-25} y={-40} width={50} height={88} fill="#d8d2c0" {...o} />
        <path d="M40,-30 H-2 V-52 M-2,-52 L-20,-34 M-2,-52 L16,-34" fill="none" stroke={AO.green} strokeWidth={7} strokeLinecap="round" />
      </g>
    )}
    {kind === "cloud" && (
      <path d="M-42,24 Q-58,-8 -28,-18 Q-20,-52 12,-38 Q44,-44 46,-12 Q64,12 38,26 Z" fill="#dfe8ec" stroke={AO.silverDark} strokeWidth={6} />
    )}
    {kind === "factory" && <g transform="translate(0 4) scale(0.65)"><SupplierFactory /></g>}
  </g>
);

const ProcessItem: React.FC<{ x: number; y: number; reveal: number; kind: "gavel" | "agreement" | "pencil" }> = ({ x, y, reveal, kind }) => (
  <g transform={`translate(${x} ${y})`} opacity={reveal}>
    {kind === "gavel" && <g transform="scale(0.65)"><CourtGavel /></g>}
    {kind === "agreement" && (
      <g>
        <rect x={-48} y={-64} width={96} height={126} fill="#fdf8ea" {...o} />
        <path d="M-32,-38 H32 M-32,-16 H24 M-32,6 H28" stroke="#b9b2a2" strokeWidth={4} />
        <path d="M-24,38 Q0,18 26,40" fill="none" stroke={AO.green} strokeWidth={4} />
        <rect x={18} y={-78} width={50} height={34} rx={4} fill={AO.yellow} {...o} />
      </g>
    )}
    {kind === "pencil" && (
      <g transform="rotate(-32)">
        <rect x={-12} y={-78} width={24} height={130} fill={AO.yellow} {...o} />
        <path d="M-12,52 L0,82 L12,52 Z" fill="#d9c9a3" {...o} />
        <rect x={-12} y={-92} width={24} height={24} rx={6} fill="#e7a5a0" {...o} />
      </g>
    )}
  </g>
);

const ProcessScale: React.FC<{ x: number; y: number; tilt: number; icon: "gear" | "book" }> = ({ x, y, tilt, icon }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0,-100 V10 M-46,16 H46" stroke="#b6954e" strokeWidth={8} strokeLinecap="round" />
    <g transform={`rotate(${tilt} 0 -90)`}>
      <path d="M-100,-90 H100" stroke="#c9a54a" strokeWidth={8} strokeLinecap="round" />
      <path d="M-100,-90 V-30 M100,-90 V-30" stroke="#b6954e" strokeWidth={4} />
      <path d="M-138,-30 Q-100,16 -62,-30 Z M62,-30 Q100,16 138,-30 Z" fill="#c9a54a" {...o} />
    </g>
    <circle cy={-92} r={10} fill={AO.yellow} {...o} />
    <g transform="translate(0 42)">
      <rect x={-40} y={-26} width={80} height={52} rx={9} fill="#fdf8ea" {...o} />
      {icon === "gear" ? (
        <g>
          <circle r={14} fill="none" stroke={PB.ink} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <path key={i} d="M0,-23 V23" stroke={PB.ink} strokeWidth={4} transform={`rotate(${i * 45})`} />)}
        </g>
      ) : (
        <path d="M0,16 V-14 Q-18,-26 -32,-14 V16 Q-16,6 0,16 Q16,6 32,16 V-14 Q18,-26 0,-14" fill="none" stroke={PB.ink} strokeWidth={4} />
      )}
    </g>
  </g>
);

const TinyCalendar: React.FC<{ x?: number; y?: number; label: string; s?: number }> = ({ x = 0, y = 0, label, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-44} width={100} height={88} rx={8} fill="#fffaf0" {...o} />
    <rect x={-50} y={-44} width={100} height={24} rx={8} fill={AO.yellow} {...o} />
    <text y={20} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={label.length > 4 ? 24 : 38} fill={PB.ink}>{label}</text>
  </g>
);

const RoadMilestone: React.FC<{ x: number; y: number; glow: number; s?: number; children?: React.ReactNode }> = ({ x, y, glow, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70,0 V-112 Q-70,-158 0,-158 Q70,-158 70,-112 V0 Z" fill="#aaa99c" {...o} style={glow > 0 ? { filter: `drop-shadow(0 0 ${18 * glow}px ${AO.yellow})` } : undefined} />
    <path d="M-48,-12 H48" stroke="#85857b" strokeWidth={5} opacity={0.6} />
    <g opacity={glow}>{children}</g>
  </g>
);

const ExpertMark: React.FC = () => (
  <g>
    <path d="M-58,-52 H-18 M-44,-52 V-8 L-76,50 Q-82,66 -60,66 H2 Q22,66 12,48 L-24,-8 V-52" fill="#e8f0eb" stroke={PB.ink} strokeWidth={5} />
    <path d="M-58,28 H2" stroke={AO.green} strokeWidth={8} />
    <circle cx={50} cy={-10} r={34} fill="rgba(220,235,245,0.35)" stroke={PB.ink} strokeWidth={6} />
    <path d="M74,14 L102,42" stroke={PB.ink} strokeWidth={9} strokeLinecap="round" />
    <g transform="translate(38 68) scale(0.42)"><CourtGavel /></g>
  </g>
);

const ConferenceMark: React.FC = () => (
  <g>
    <TinyCalendar x={-38} y={-12} label="JUN 24" s={0.8} />
    <g transform="translate(54 20) scale(0.65)"><SpeechMark /></g>
  </g>
);

const RoadTable: React.FC<{ paperX: number; pulse: number }> = ({ paperX, pulse }) => (
  <g>
    {/* two chairs */}
    <path d="M610,710 V920 M690,710 V920 M600,790 H700 M1230,710 V920 M1310,710 V920 M1220,790 H1320" stroke="#6b4a2e" strokeWidth={14} />
    <ellipse cx={960} cy={850} rx={330} ry={66} fill="#a88458" {...o} />
    <path d="M800,870 V1010 M1120,870 V1010" stroke="#6b4a2e" strokeWidth={12} />
    {/* unsigned settlement sheet */}
    <g transform={`translate(${paperX} 794) rotate(${(paperX - 960) * 0.018})`}>
      <rect x={-76} y={-50} width={152} height={100} fill="#fdf8ea" {...o} />
      <path d="M-54,-24 H54 M-54,-4 H40 M-54,16 H46 M-54,36 H20" stroke="#b9b2a2" strokeWidth={3} />
    </g>
    {[770, 1150].map((x) => (
      <g key={x} transform={`translate(${x} 790)`}>
        <rect x={-24} y={-30} width={48} height={54} rx={9} fill="#fffaf0" {...o} />
        <path d="M24,-16 q26,8 0,28" fill="none" stroke={PB.ink} strokeWidth={4} />
      </g>
    ))}
    <RoadMilestone x={1540} y={650} glow={pulse} s={0.72}><TinyCalendar y={-82} label="JUN 1" s={0.8} /></RoadMilestone>
  </g>
);

/* ───────── Visuals 133–144 ───────── */
const V133: VisualComponent = () => (
  <Shot set="scoreboard" frames={90} zoom={[1, 1.04]} origin="76% 62%" text="UNTESTED" textAt={52}
    mid={({ f, sf }) => {
      const jar = seg(f, 20, 60);
      const denial = seg(f, 8, 25);
      const shake = Math.sin(sf / 3) * 3 * (1 - seg(f, 32, 52));
      return (
        <>
          <Panel i={0} lit={1}><rect x={-45} y={-58} width={90} height={116} fill="#fdf8ea" {...o} /><path d="M-26,-24 H26 M-26,0 H20 M-26,24 H26" stroke={AO.silverDark} strokeWidth={5} /></Panel>
          <Tokens />
          <g transform={`translate(1440 640) rotate(${shake} 0 -260)`}><AOChar who="openai" x={0} y={0} scale={1} dir={-1} seed={3} /></g>
          <g opacity={denial}>
            <Arm a={shoulder(1440, 640, 1, 1)} b={[1320, 500]} sag={-30} />
            <Arm a={shoulder(1440, 640, 1, -1)} b={[1560, 500]} sag={-30} />
          </g>
          <SealedJar x={1590} y={interpolate(jar, [0, 1], [250, 580])} amt={jar} />
          <ellipse cx={1590} cy={646} rx={74} ry={13} fill={AO.yellow} opacity={0.12 * jar} />
        </>
      );
    }}
  />
);

const V134: VisualComponent = () => (
  <Shot set="scoreboard" frames={90} zoom={[1, 1.04]} origin="62% 56%" text="ROUND TWO" textAt={54}
    mid={({ f }) => {
      const panel = seg(f, 12, 42);
      const fan = seg(f, 18, 45);
      const flip = seg(f, 38, 68);
      const nod = seg(f, 65, 82);
      return (
        <>
          <Panel i={0} lit={1}><rect x={-45} y={-58} width={90} height={116} fill="#fdf8ea" {...o} /></Panel>
          <Panel i={1} lit={panel}><SpeechMark /></Panel>
          <Tokens />
          <AOChar who="openai" x={1440} y={640} scale={1} dir={-1} seed={3} propKind={undefined} />
          <Cards x={1320} y={560} color={AO.green} fan={fan} dir={-1} />
          <Arm a={shoulder(1440, 640, 1, -1)} b={[1320, 560]} sag={20} />
          <g transform={`translate(1090 610) scale(${Math.max(0.06, Math.abs(Math.cos(flip * Math.PI)))} 1)`}>
            <rect x={-72} y={-94} width={144} height={188} rx={12} fill={flip > 0.5 ? "#f4f0df" : AO.green} {...o} />
            {flip > 0.5 && <g transform="translate(0 8) scale(0.72)"><SupplierFactory /></g>}
          </g>
          <g opacity={nod} transform="translate(1440 368)"><path d="M-18,0 q18,14 36,0" fill="none" stroke={PB.ink} strokeWidth={4} /></g>
        </>
      );
    }}
  />
);

const V135: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.03]} origin="62% 62%" pan={[-24, 24]}
    mid={({ f, sf }) => {
      const cards = [seg(f, 12, 36), seg(f, 38, 62), seg(f, 64, 88)];
      const shake = Math.sin(sf / 4) * 2.5 * seg(f, 60, 82);
      return (
        <>
          <Panel i={1} lit={1}><SpeechMark /></Panel>
          <Tokens />
          <g transform={`translate(480 640) rotate(${shake} 0 -260)`}><AOChar who="apple" x={0} y={0} scale={1} dir={1} seed={1} propKind={undefined} /></g>
          <AOChar who="openai" x={1440} y={640} scale={1} dir={-1} seed={3} propKind={undefined} />
          {/* silver-gray folded arms */}
          <Arm a={shoulder(480, 640, 1, 1)} b={[420, 520]} sag={-12} />
          <Arm a={shoulder(480, 640, 1, -1)} b={[540, 520]} sag={-12} />
          {(["return", "cloud", "factory"] as const).map((kind, i) => (
            <ClaimCard key={kind} kind={kind} reveal={cards[i]} x={1160 + i * 190} y={interpolate(cards[i], [0, 1], [440, 710])} />
          ))}
          <Arm a={shoulder(1440, 640, 1, -1)} b={[interpolate(f, [12, 88], [1420, 1190], clamp), 610]} sag={20} />
        </>
      );
    }}
  />
);

const V136: VisualComponent = () => (
  <Shot set="scoreboard" frames={150} zoom={[1, 1.04]} origin="62% 30%" text="ROUND THREE" textAt={105}
    mid={({ f }) => {
      const shrug = seg(f, 12, 42);
      const panel = seg(f, 62, 96);
      const look = seg(f, 92, 116);
      return (
        <>
          <Panel i={2} lit={panel}><g transform="scale(0.85)"><CourtGavel /></g></Panel>
          <Tokens />
          <AOChar who="apple" x={480} y={640} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1440} y={640} scale={1} dir={-1} seed={3} />
          <g opacity={shrug}>
            <Arm a={shoulder(480, 640, 1, 1)} b={[600, 500 - shrug * 30]} sag={shrug * 60} />
            <Arm a={shoulder(480, 640, 1, -1)} b={[360, 500 - shrug * 30]} sag={shrug * 60} />
            <Arm a={shoulder(1440, 640, 1, 1)} b={[1560, 500 - shrug * 30]} sag={shrug * 60} />
            <Arm a={shoulder(1440, 640, 1, -1)} b={[1320, 500 - shrug * 30]} sag={shrug * 60} />
          </g>
          <g transform="translate(960 830) scale(1.25)"><BalanceScale x={0} y={0} roll={0} /></g>
          <g opacity={look} stroke={PB.ink} strokeWidth={4} fill="none">
            <path d="M450,326 q14,-12 28,0 M490,326 q14,-12 28,0 M1410,326 q14,-12 28,0 M1450,326 q14,-12 28,0" />
          </g>
        </>
      );
    }}
  />
);

const V137: VisualComponent = () => (
  <Shot set="scoreboard" frames={150} zoom={[1, 1.03]} origin="30% 60%" pan={[-28, 28]}
    mid={({ f }) => {
      const items = [seg(f, 12, 40), seg(f, 44, 72), seg(f, 76, 104)];
      const handX = interpolate(f, [38, 70, 102, 136], [340, 480, 620, 480], clamp);
      const handY = interpolate(f, [38, 54, 70, 86, 102, 118, 136], [650, 590, 650, 590, 650, 590, 650], clamp);
      return (
        <>
          <Panel i={2} lit={1}><g transform="scale(0.85)"><CourtGavel /></g></Panel>
          <Tokens />
          <AOChar who="apple" x={480} y={640} scale={1} dir={1} seed={1} />
          {(["gavel", "agreement", "pencil"] as const).map((kind, i) => (
            <ProcessItem key={kind} kind={kind} reveal={items[i]} x={340 + i * 140} y={interpolate(items[i], [0, 1], [300, 690])} />
          ))}
          <Arm a={shoulder(480, 640, 1, 1)} b={[handX, handY]} sag={18} />
          <g transform={`translate(480 368)`}><path d="M-18,0 q18,14 36,0" fill="none" stroke={PB.ink} strokeWidth={4} /></g>
        </>
      );
    }}
  />
);

const V138: VisualComponent = () => (
  <Shot set="courtroom" frames={120} zoom={[1, 1.04]} origin="70% 68%" pan={[0, 0]}
    mid={({ f }) => {
      const fold = seg(f, 38, 58);
      const tuck = seg(f, 58, 80);
      const drop = seg(f, 66, 96);
      const flag = seg(f, 94, 112);
      const paperX = interpolate(f, [10, 38, 80], [1320, 1240, 1360], clamp);
      const paperY = interpolate(f, [10, 38, 80], [760, 550, 650], clamp);
      return (
        <>
          <AOChar who="openai" x={1400} y={930} scale={1.05} dir={-1} seed={3} propKind={undefined} />
          {/* tray and water pitcher */}
          <path d="M1200,760 H1510 L1480,820 H1230 Z" fill="#8a5d3a" {...o} />
          <path d="M1600,650 V760 H1690 V650 Q1645,610 1600,650 Z" fill="rgba(220,235,245,0.5)" stroke={AO.silverDark} strokeWidth={5} />
          <path d="M1690,672 q60,12 0,58" fill="none" stroke={AO.silverDark} strokeWidth={6} />
          {/* single motion paper: lift, fold, then tuck away */}
          <g transform={`translate(${paperX} ${paperY}) scale(${1 - fold * 0.52} 1)`} opacity={1 - tuck}>
            <rect x={-62} y={-42} width={124} height={84} fill="#fdf8ea" {...o} />
            <path d="M0,-42 V42 M-44,-18 H44 M-44,4 H30" stroke="#b9b2a2" strokeWidth={3} opacity={1 - fold * 0.5} />
          </g>
          {/* thick counterclaim folder drops into the emptied tray */}
          <g transform={`translate(1350 ${interpolate(drop, [0, 1], [520, 742])})`} opacity={drop}>
            <rect x={-94} y={-54} width={188} height={108} rx={10} fill={AO.greenDark} {...o} />
            <rect x={-94} y={-54} width={188} height={28} rx={10} fill={AO.green} {...o} />
            <path d="M-60,-4 H60 M-60,18 H38" stroke="#d9c9a3" strokeWidth={4} opacity={0.65} />
            <g transform={`translate(72 -70) scale(1 ${flag})`}>
              <path d="M0,0 V-80" stroke={PB.ink} strokeWidth={5} />
              <path d="M4,-78 H66 V-38 H4 Z" fill={AO.green} {...o} />
            </g>
          </g>
          <Arm a={shoulder(1400, 930, 1.05, -1)} b={[paperX + 40, paperY]} sag={20} />
          <g transform="translate(1400 654)"><path d="M-18,0 H18" stroke={PB.ink} strokeWidth={5} /></g>
        </>
      );
    }}
  />
);

const V139: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.04]} origin="50% 72%" text="ON PROCESS" textAt={72}
    mid={({ f }) => {
      const tip = seg(f, 18, 66);
      const reaction = seg(f, 58, 88);
      return (
        <>
          <Panel i={2} lit={1}><g transform="scale(0.85)"><CourtGavel /></g></Panel>
          <Tokens />
          <AOChar who="apple" x={520} y={640} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1400} y={640} scale={1} dir={-1} seed={3} />
          <g transform="translate(800 830) scale(0.9)"><ProcessScale x={0} y={0} tilt={-12 * tip} icon="gear" /></g>
          <g transform="translate(1120 830) scale(0.9)"><ProcessScale x={0} y={0} tilt={0} icon="book" /></g>
          <g opacity={reaction}>
            <path d="M502,368 q18,12 36,0" fill="none" stroke={PB.ink} strokeWidth={4} />
            <path d="M1370,326 q18,-18 36,-4" fill="none" stroke={PB.ink} strokeWidth={5} />
          </g>
        </>
      );
    }}
  />
);

const V140: VisualComponent = () => (
  <Shot set="road" frames={120} zoom={[1, 1.06]} origin="60% 62%" pan={[-18, 18]} text="30 DAYS" textAt={74}
    mid={({ f }) => {
      const walk = seg(f, 0, 110);
      const glow = seg(f, 12, 42);
      const tick = seg(f, 20, 106);
      return (
        <>
          <RoadMilestone x={1370} y={850} glow={glow}>
            <TinyCalendar y={-94} label="30" s={0.66} />
            {Array.from({ length: 30 }).map((_, i) => (
              <circle key={i} cx={-49 + (i % 15) * 7} cy={-42 + Math.floor(i / 15) * 12} r={2.8} fill={AO.yellow} opacity={seg(tick, i / 30, i / 30 + 0.08)} />
            ))}
          </RoadMilestone>
          <AOChar who="apple" x={620 + walk * 180} y={950 - walk * 50} scale={1 - walk * 0.06} dir={1} seed={1} walk />
          <AOChar who="openai" x={1020 + walk * 180} y={950 - walk * 50} scale={1 - walk * 0.06} dir={1} seed={3} walk />
        </>
      );
    }}
  />
);

const V141: VisualComponent = () => (
  <Shot set="road" frames={120} zoom={[1, 1.04]} origin="66% 58%" pan={[20, -20]} text="JUNE 10" textAt={72}
    mid={({ f }) => {
      const drop = seg(f, 8, 38);
      const walk = seg(f, 24, 112);
      const next = seg(f, 44, 80);
      return (
        <>
          <RoadMilestone x={1180} y={850} glow={1}><TinyCalendar y={-92} label="30" s={0.62} /></RoadMilestone>
          <RoadMilestone x={1510} y={690} glow={next} s={0.74}>
            <TinyCalendar x={-18} y={-92} label="JUN 10" s={0.62} />
            <g transform="translate(28 -40) scale(0.3)"><CourtGavel /></g>
          </RoadMilestone>
          <AOChar who="apple" x={560 + walk * 250} y={950 - walk * 60} scale={1 - walk * 0.05} dir={1} seed={1} walk />
          <AOChar who="openai" x={990 + walk * 180} y={950 - walk * 60} scale={1 - walk * 0.05} dir={1} seed={3} walk propKind={undefined} />
          {/* amended complaint left on the first milestone */}
          <g transform={`translate(1180 ${interpolate(drop, [0, 1], [540, 680])}) rotate(${(1 - drop) * -12})`}>
            <rect x={-70} y={-42} width={140} height={84} rx={8} fill={AO.greenDark} {...o} />
            <rect x={-70} y={-42} width={140} height={24} rx={8} fill={AO.green} {...o} />
            <path d="M-44,0 H44 M-44,20 H28" stroke="#d9c9a3" strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V142: VisualComponent = () => (
  <Shot set="road" frames={120} zoom={[1, 1.04]} origin="62% 56%" pan={[24, -18]} text="JUNE 24" textAt={72}
    mid={({ f }) => {
      const walk = seg(f, 0, 108);
      const next = seg(f, 46, 82);
      return (
        <>
          <RoadMilestone x={1100} y={850} glow={1}><g transform="translate(0 -84) scale(0.65)"><ExpertMark /></g></RoadMilestone>
          <RoadMilestone x={1510} y={690} glow={next} s={0.74}><g transform="translate(0 -82) scale(0.7)"><ConferenceMark /></g></RoadMilestone>
          <AOChar who="apple" x={600 + walk * 430} y={950 - walk * 65} scale={1 - walk * 0.06} dir={1} seed={1} walk />
          <AOChar who="openai" x={930 + walk * 400} y={950 - walk * 65} scale={1 - walk * 0.06} dir={1} seed={3} walk />
        </>
      );
    }}
  />
);

const V143: VisualComponent = () => (
  <Shot set="trialCourthouse" frames={120} zoom={[1, 1.04]} origin="50% 56%" pan={[0, 0]} text="JULY 19" textAt={74}
    mid={({ f }) => {
      const open = seg(f, 15, 66);
      const calendar = seg(f, 48, 100);
      return (
        <>
          {/* warm light spilling through the opening doors */}
          <polygon points="870,780 1050,780 1390,920 530,920" fill={AO.yellow} opacity={0.28 * open} />
          <rect x={862} y={442} width={196} height={336} fill={AO.yellow} opacity={0.34 * open} />
          <g transform={`translate(850 430) scale(${1 - open * 0.88} 1)`}>
            <rect width={220} height={360} fill="#6b4a2e" {...o} />
            <rect x={22} y={24} width={176} height={138} fill="#7d5938" {...o} />
            <rect x={22} y={188} width={176} height={140} fill="#7d5938" {...o} />
            <circle cx={186} cy={180} r={10} fill="#c9a54a" {...o} />
          </g>
          <AOChar who="apple" x={560} y={930} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1360} y={930} scale={1.05} dir={-1} seed={3} />
          <Calendar x={960} y={interpolate(calendar, [0, 1], [180, 520])} label="19" s={0.85} circle={calendar} />
          <g stroke={PB.ink} strokeWidth={5}>
            <path d="M542,654 H578 M1342,654 H1378" />
          </g>
        </>
      );
    }}
  />
);

const V144: VisualComponent = () => (
  <Shot set="road" frames={120} zoom={[1, 1.04]} origin="50% 72%" pan={[-12, 12]} text="JUNE 1" textAt={72}
    mid={({ f }) => {
      const paperX = interpolate(f, [12, 42, 72, 102], [860, 1060, 860, 960], clamp);
      const pulse = Math.sin(seg(f, 44, 82) * Math.PI);
      const thoughtful = seg(f, 30, 60);
      return (
        <>
          <RoadTable paperX={paperX} pulse={pulse} />
          <AOChar who="apple" x={650} y={900} scale={0.95} dir={1} seed={1} />
          <AOChar who="openai" x={1270} y={900} scale={0.95} dir={-1} seed={3} />
          <Arm a={shoulder(650, 900, 0.95, 1)} b={[paperX - 60, 790]} sag={20} />
          <Arm a={shoulder(1270, 900, 0.95, -1)} b={[paperX + 60, 790]} sag={20} />
          <g opacity={thoughtful} fill="none" stroke={PB.ink} strokeWidth={4}>
            <path d="M624,620 q16,-12 32,0 M1244,620 q16,-12 32,0" />
          </g>
        </>
      );
    }}
  />
);

/* ───────── V145–V156 helpers ───────── */
const DottedHandshake: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt} stroke={AO.yellow} strokeWidth={5} strokeDasharray="9 8" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-90,10 L-40,-30 H-10 L0,-20 L10,-30 H40 L90,10" />
    <path d="M-30,-8 L0,14 L30,-8" />
    <path d="M-58,26 L-30,-2 M58,26 L30,-2" />
    <circle cx={0} cy={0} r={10} />
  </g>
);

const GadgetOutline: React.FC<{ x: number; y: number; draw: number }> = ({ x, y, draw }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-120} y={-200} width={240} height={400} rx={46} fill="none" stroke={AO.yellow} strokeWidth={7}
      strokeDasharray={1400} strokeDashoffset={1400 * (1 - draw)} style={{ filter: `drop-shadow(0 0 ${12 * draw}px ${AO.yellow})` }} />
    <path d="M-34,-10 q34,-60 68,0 q-34,60 -68,0" fill="none" stroke={AO.yellow} strokeWidth={5} opacity={draw * 0.7} />
  </g>
);

const RaceLines: React.FC<{ y: number; amt: number }> = ({ y, amt }) => (
  <g>
    <path d={`M120,${y} H${120 + amt * 720}`} stroke={AO.silver} strokeWidth={7} strokeLinecap="round" />
    <path d={`M1800,${y} H${1800 - amt * 720}`} stroke={AO.green} strokeWidth={7} strokeLinecap="round" />
    {amt >= 0.99 && <circle cx={960} cy={y} r={10} fill={AO.yellow} {...o} />}
  </g>
);

const PhoneDoorGlow: React.FC<{ x: number; y: number; lit: number; open?: number }> = ({ x, y, lit, open = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-114} y={-180} width={228} height={360} rx={20} fill="#2a3550" style={{ filter: `drop-shadow(0 0 ${22 * lit}px ${AO.yellow})` }} opacity={1 - open} />
    <rect x={-114} y={-180} width={228} height={360} rx={20} fill={AO.yellow} opacity={0.22 * lit} />
    {/* glowing app tiles + message bubbles when open */}
    {open > 0 && (
      <g opacity={open}>
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={-80 + (i % 3) * 60} y={-140 + Math.floor(i / 3) * 70} width={44} height={44} rx={10}
            fill={i % 2 ? AO.green : AO.silver} style={{ filter: `drop-shadow(0 0 8px ${AO.yellow})` }} />
        ))}
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${-40 + i * 90} ${60 + i * 40})`}>
            <rect x={-26} y={-16} width={52} height={30} rx={12} fill="#fff" opacity={0.9} {...o} />
            <path d="M-8,14 L-14,28 L6,16" fill="#fff" {...o} />
          </g>
        ))}
      </g>
    )}
    {/* brass lock */}
    <circle cx={84} cy={0} r={13} fill="#c9a54a" {...o} />
    <rect x={80} y={0} width={8} height={16} fill="#8a6a2a" />
  </g>
);

const CalendarRibbon: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 6 }).map((_, i) => {
      const k = ((t + i * 0.18) % 1.2) / 1.2;
      return (
        <g key={i} transform={`translate(${-520 + k * 900} ${-60 - Math.sin(k * Math.PI) * 40}) rotate(${(k - 0.5) * 26})`} opacity={1 - Math.abs(k - 0.5) * 1.2}>
          <rect x={-28} y={-22} width={56} height={44} rx={5} fill="#fffaf0" {...o} />
          <rect x={-28} y={-22} width={56} height={12} rx={5} fill={AO.yellow} {...o} />
        </g>
      );
    })}
  </g>
);

const NewDoorPlanks: React.FC<{ x: number; y: number; built: number; glow: number }> = ({ x, y, built, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-130} y={-200} width={260} height={400} rx={40} fill="none" stroke={AO.green} strokeWidth={7}
      style={glow > 0 ? { filter: `drop-shadow(0 0 ${18 * glow}px ${AO.green})` } : undefined} />
    {[0, 1, 2, 3].map((i) => {
      const s = seg(built, i * 0.22, i * 0.22 + 0.2);
      return (
        <rect key={i} x={-104} y={-160 + i * 80} width={208} height={64} rx={8} fill="#c9a876" opacity={s}
          transform={`rotate(${(1 - s) * (i % 2 ? 10 : -10)} 0 ${-128 + i * 80})`} {...o} />
      );
    })}
    <circle cx={96} cy={10} r={12} fill={AO.green} opacity={glow} {...o} />
  </g>
);

const DrapedPedestal: React.FC<{ x: number; y: number; lift: number }> = ({ x, y, lift }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={0} width={180} height={120} fill="#7d848e" {...o} />
    {/* speaker revealed as the cloth lifts */}
    <g opacity={lift} transform={`translate(0 ${-34 - lift * 26})`}>
      <rect x={-44} y={-70} width={88} height={140} rx={40} fill="#e8edf2" {...o} style={{ filter: `drop-shadow(0 0 ${12 * lift}px ${AO.green})` }} />
      <circle cx={0} cy={-40} r={20} fill="none" stroke={AO.green} strokeWidth={6} opacity={0.4 + lift * 0.6} />
      <circle cx={0} cy={20} r={26} fill="none" stroke={AO.silverDark} strokeWidth={5} />
    </g>
    {/* velvet cloth, corner peeling */}
    <path d={`M-100,-6 Q-60,-40 -20,-34 Q${20 + lift * 30},${-40 - lift * 50} ${60 + lift * 40},${-20 - lift * 80} L100,-6 Z`}
      fill="#5a2740" {...o} opacity={1 - lift * 0.85} />
  </g>
);

const EmptyStoreShelf: React.FC<{ x: number; y: number; swing: number }> = ({ x, y, swing }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-140} y={0} width={280} height={16} fill="#8a5d3a" {...o} />
    <path d="M-120,16 V40 M120,16 V40" stroke={PB.ink} strokeWidth={6} />
    <g transform={`translate(70 -26) rotate(${swing * 10})`}>
      <path d="M0,0 V-16" stroke={PB.ink} strokeWidth={3} />
      <rect x={-22} y={-52} width={44} height={38} rx={6} fill={AO.yellow} {...o} />
      <circle cx={-12} cy={-42} r={4} fill="#fff" {...o} />
    </g>
  </g>
);

const RocketSpeaker: React.FC<{ x: number; y: number; puff: number }> = ({ x, y, puff }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-40} y={-60} width={80} height={120} rx={36} fill="#e8edf2" {...o} />
    <circle cx={0} cy={-30} r={16} fill="none" stroke={AO.green} strokeWidth={5} />
    <circle cx={0} cy={16} r={22} fill="none" stroke={AO.silverDark} strokeWidth={4} />
    {/* tiny green rocket engine */}
    <g transform="translate(56 30)">
      <path d="M0,-20 L16,16 H-16 Z" fill={AO.green} {...o} />
      <rect x={-10} y={16} width={20} height={12} fill={AO.greenDark} {...o} />
      <path d={`M0,${28 + puff * 6} q-8,${14 + puff * 8} 4,${24 + puff * 10}`} fill="none" stroke={AO.yellow} strokeWidth={5} opacity={puff} strokeLinecap="round" />
    </g>
  </g>
);

const BigLever: React.FC<{ x: number; y: number; pull: number }> = ({ x, y, pull }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-50} y={-20} width={100} height={40} rx={10} fill="#6b4a2e" {...o} />
    <g transform={`rotate(${-35 + pull * 70} 0 -20)`}>
      <rect x={-8} y={-150} width={16} height={140} rx={8} fill="#8a5d3a" {...o} />
      <circle cx={0} cy={-150} r={22} fill={AO.yellow} {...o} />
    </g>
  </g>
);

const StopwatchIcon: React.FC<{ slow: number }> = ({ slow }) => (
  <g>
    <circle cx={0} cy={10} r={64} fill="#0d1526" stroke={AO.green} strokeWidth={7} />
    <rect x={-10} y={-70} width={20} height={18} rx={5} fill={AO.green} {...o} />
    <g transform={`rotate(${interpolate(slow, [0, 1], [240, 20])} 0 10)`}>
      <path d="M0,10 V-38" stroke={AO.yellow} strokeWidth={7} strokeLinecap="round" />
    </g>
    <circle cx={0} cy={10} r={8} fill={AO.yellow} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d="M0,-44 V-54" stroke={AO.green} strokeWidth={5} transform={`rotate(${i * 90} 0 10)`} />
    ))}
  </g>
);

const GadgetCrowdBubble: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[0, 1].map((i) => (
      <circle key={i} cx={-70 - i * 20} cy={56 + i * 18} r={5 + i * 3} fill="#fff" {...o} />
    ))}
    <ellipse cx={0} cy={0} rx={190} ry={100} fill="#fff" {...o} />
    {/* stream of tiny generic gadgets */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i} transform={`translate(${-130 + i * 52} ${-20 + Math.sin(i * 1.4) * 26}) rotate(${Math.sin(i * 2.2) * 14})`}>
        <rect x={-16} y={-26} width={32} height={52} rx={8} fill={i % 2 ? AO.silver : AO.green} opacity={0.85} {...o} />
      </g>
    ))}
    <path d="M-150,44 q150,30 300,-6" fill="none" stroke="#b9b2a2" strokeWidth={3} strokeDasharray="8 8" />
  </g>
);

const RibbonGadget: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-34} y={-56} width={68} height={112} rx={16} fill={AO.green} {...o} />
    <rect x={-24} y={-44} width={48} height={76} rx={8} fill="#f4f0df" {...o} />
    <path d="M-34,-6 H34 M0,-56 V56" stroke={AO.yellow} strokeWidth={7} />
    <path d="M0,-56 q-14,-18 -26,-6 q12,10 26,6 q14,-18 26,-6 q-12,10 -26,6" fill={AO.yellow} {...o} />
  </g>
);

const GavelThought: React.FC<{ x: number; y: number; amt: number }> = ({ x, y, amt }) => (
  <g transform={`translate(${x} ${y})`} opacity={amt}>
    {[0, 1].map((i) => (
      <circle key={i} cx={-56 - i * 18} cy={44 + i * 16} r={5 + i * 3} fill="#fff" {...o} />
    ))}
    <ellipse rx={86} ry={58} fill="#fff" {...o} />
    <g transform="scale(0.5) translate(-10 6)"><CourtGavel /></g>
  </g>
);

/* ───────── Visuals 145–156 ───────── */
const V145: VisualComponent = () => (
  <Shot set="road" frames={120} zoom={[1, 1.04]} origin="50% 66%" pan={[0, 0]} text="POSSIBLE" textAt={70}
    mid={({ f, sf }) => {
      const hs = seg(f, 30, 70);
      const glance = seg(f, 55, 80);
      return (
        <>
          {/* roadside table */}
          <ellipse cx={960} cy={850} rx={300} ry={60} fill="#a88458" {...o} />
          <path d="M810,868 V1000 M1110,868 V1000" stroke="#6b4a2e" strokeWidth={12} />
          <rect x={900} y={790} width={120} height={80} fill="#fdf8ea" {...o} />
          {[790, 1130].map((x) => (
            <g key={x} transform={`translate(${x} 800)`}>
              <rect x={-20} y={-24} width={40} height={46} rx={8} fill="#fffaf0" {...o} />
              <path d="M20,-10 q20,8 0,24" fill="none" stroke={PB.ink} strokeWidth={4} />
            </g>
          ))}
          <DottedHandshake x={960} y={660 + Math.sin(sf / 6) * 5} amt={hs * 0.9} />
          <AOChar who="apple" x={620} y={920} scale={1} dir={1} seed={1} />
          <AOChar who="openai" x={1300} y={920} scale={1} dir={-1} seed={3} />
          <g opacity={glance} fill="none" stroke={PB.ink} strokeWidth={4}>
            <path d="M596,620 q14,-12 28,0 M1276,620 q14,-12 28,0" />
          </g>
        </>
      );
    }}
  />
);

const V146: VisualComponent = () => (
  <Shot set="chapterCard" frames={120} zoom={[1, 1.03]} origin="50% 50%" pan={[0, 0]} text="ROUND FOUR" textAt={55}
    mid={({ f }) => {
      const draw = seg(f, 8, 55);
      const race = seg(f, 60, 105);
      return (
        <>
          <GadgetOutline x={960} y={500} draw={draw} />
          <RaceLines y={800} amt={race} />
        </>
      );
    }}
  />
);

const V147: VisualComponent = () => (
  <Shot set="phoneDoor" frames={120} zoom={[1, 1.06]} origin="50% 60%" pan={[0, 0]}
    mid={({ f }) => {
      const turn = seg(f, 20, 50);
      const lit = seg(f, 45, 75);
      const sweep = seg(f, 75, 100);
      const [ax, ay] = shoulder(700, 880, 1, 1);
      return (
        <>
          <PhoneDoorGlow x={960} y={520} lit={lit} />
          <AOChar who="apple" x={700} y={880} scale={1} dir={1} seed={1} />
          {/* key turning in the brass lock */}
          <g transform={`translate(${880 + turn * 20} ${560}) rotate(${turn * 70})`}>
            <circle cx={-16} cy={0} r={11} fill="none" stroke={AO.silver} strokeWidth={6} />
            <rect x={-6} y={-4} width={34} height={8} fill={AO.silver} />
          </g>
          <Arm a={[ax, ay]} b={[ax + 130, ay + 60 - turn * 40]} sag={20} />
          <g opacity={sweep}>
            <Arm a={[ax, ay]} b={[ax + 190, ay + 20]} sag={-20} />
          </g>
        </>
      );
    }}
  />
);

const V148: VisualComponent = () => (
  <Shot set="phoneDoor" frames={120} zoom={[1.08, 1]} origin="50% 55%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const open = seg(f, 8, 40);
      const pour = seg(f, 35, 100);
      return (
        <>
          <PhoneDoorGlow x={960} y={520} lit={1} open={open} />
          <CalendarRibbon x={960} y={180} t={f / 90} />
          {/* drifting app tiles + bubbles over the path */}
          {Array.from({ length: 8 }).map((_, i) => {
            const s = seg(pour, i * 0.09, i * 0.09 + 0.55);
            return (
              <rect key={i} x={interpolate(s, [0, 1], [940 + (i % 2) * 40, 700 + i * 90])}
                y={interpolate(s, [0, 1], [480, 880]) + Math.sin(sf / 6 + i) * 6}
                width={40} height={40} rx={9} fill={i % 2 ? AO.green : AO.silver} opacity={s * 0.85} {...o} />
            );
          })}
          <AOChar who="apple" x={1240} y={880} scale={1} dir={-1} seed={1} />
        </>
      );
    }}
  />
);

const V149: VisualComponent = () => (
  <Shot set="phoneDoor" frames={120} pan={[-40, 30]} zoom={[1, 1.04]}
    mid={({ f, sf }) => {
      const built = seg(f, 10, 70);
      const glow = seg(f, 65, 90);
      const stare = seg(f, 70, 95);
      const [bx, by] = shoulder(1440, 880, 1, -1);
      return (
        <>
          <PhoneDoorGlow x={520} y={520} lit={1} />
          <NewDoorPlanks x={1440} y={520} built={built} glow={glow} />
          <AOChar who="openai" x={1440} y={880} scale={1} dir={-1} seed={3} propKind={undefined} />
          {/* hammer tap */}
          <g transform={`translate(${bx - 40 + Math.sin(sf / 2) * 6 * built} ${by + 40}) rotate(${-30 + Math.sin(sf / 2) * 20 * built})`}>
            <rect x={-8} y={-46} width={16} height={60} rx={6} fill="#8a5d3a" {...o} />
            <rect x={-22} y={-58} width={44} height={22} rx={6} fill="#55544e" {...o} />
          </g>
          <AOChar who="apple" x={760} y={880} scale={1} dir={1} seed={1} />
          <g opacity={stare} fill="none" stroke={PB.ink} strokeWidth={4}>
            <path d="M736,622 q14,-14 28,0 M776,622 q14,-14 28,0" />
          </g>
        </>
      );
    }}
  />
);

const V150: VisualComponent = () => (
  <Shot set="phoneDoor" frames={120} zoom={[1, 1.14]} origin="68% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const tryKey = seg(f, 15, 50);
      const fail = seg(f, 50, 70);
      const shrug = seg(f, 75, 100);
      const [ax, ay] = shoulder(1300, 880, 1, 1);
      return (
        <>
          <PhoneDoorGlow x={520} y={520} lit={1} />
          {/* finished green door with round green lock */}
          <g transform="translate(1440 520)">
            <rect x={-130} y={-200} width={260} height={400} rx={40} fill="none" stroke={AO.green} strokeWidth={7} style={{ filter: `drop-shadow(0 0 14px ${AO.green})` }} />
            <rect x={-104} y={-160} width={208} height={320} rx={24} fill="#e8f0e6" {...o} />
            <circle cx={96} cy={10} r={18} fill={AO.green} {...o} />
          </g>
          <AOChar who="apple" x={1300} y={880} scale={1} dir={1} seed={1} />
          {/* silver key that won't fit, jiggling */}
          <g transform={`translate(${interpolate(tryKey, [0, 1], [1380, 1450]) + (fail > 0 ? Math.sin(f * 2.4) * 5 : 0)} ${540}) rotate(${-10 + tryKey * 20})`}>
            <circle cx={-16} cy={0} r={11} fill="none" stroke={AO.silver} strokeWidth={6} />
            <rect x={-6} y={-4} width={34} height={8} fill={AO.silver} />
          </g>
          <Arm a={[ax, ay]} b={[interpolate(tryKey, [0, 1], [ax + 90, 1430]), ay + 40 - tryKey * 30 + shrug * 60]} sag={20} />
          <g transform={`translate(1360 ${420 - shrug * 20})`} opacity={fail * (1 - seg(f, 90, 110))}>
            <text y={0} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={56} fill={AO.silver}>?</text>
          </g>
        </>
      );
    }}
  />
);

const V151: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.06]} origin="62% 60%" pan={[0, 0]} text="NOT YET" textAt={70}
    mid={({ f, sf }) => {
      const gesture = seg(f, 15, 45);
      const news = seg(f, 45, 85);
      const [bx, by] = shoulder(1250, 640, 1, -1);
      return (
        <>
          <Panel i={3} lit={1}><Gadget glow={0.6} /></Panel>
          <Tokens />
          <DrapedPedestal x={1420} y={760} lift={0} />
          <EmptyStoreShelf x={1640} y={430} swing={Math.sin(sf / 6)} />
          <AOChar who="openai" x={1250} y={640} scale={1} dir={-1} seed={3} />
          <Arm a={[bx, by]} b={[bx - 80, by + 60 + gesture * 20]} sag={20} />
          <g transform={`translate(${interpolate(news, [0, 1], [-140, 980])} ${340 + Math.sin(sf / 7) * 8}) rotate(${-6 + news * 6})`}>
            <rect x={-90} y={-60} width={180} height={120} fill="#fdfaf0" {...o} />
            <path d="M-70,-30 H70 M-70,-8 H70 M-70,14 H30 M-70,36 H70" stroke="#999" strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V152: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.05]} origin="50% 62%" pan={[0, 0]}
    mid={({ f }) => {
      const lift = seg(f, 25, 70);
      const point = seg(f, 70, 95);
      const [ax, ay] = shoulder(480, 640, 1, 1);
      return (
        <>
          <Panel i={3} lit={1}><Gadget glow={0.6} /></Panel>
          <Tokens />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          <DrapedPedestal x={960} y={760} lift={lift} />
          <Arm a={[ax, ay]} b={[interpolate(point, [0, 1], [ax + 60, 880]), ay + 40]} sag={10} />
          {/* squint on apple side */}
          <g opacity={point} stroke={PB.ink} strokeWidth={4}>
            <path d="M456,378 h20 M486,378 h20" />
          </g>
        </>
      );
    }}
  />
);

const V153: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} pan={[-30, 30]} zoom={[1, 1.03]} text="ALLEGED" textAt={60}
    mid={({ f, sf }) => {
      const drift = seg(f, 20, 70);
      const stern = seg(f, 30, 55);
      const shake = Math.sin(sf / 3) * 3 * seg(f, 60, 85);
      return (
        <>
          <Panel i={3} lit={1}><Gadget glow={0.6} /></Panel>
          <Tokens />
          <Apple x={480} y={640} />
          <g transform={`translate(1440 640) rotate(${shake} 0 -260)`}><AOChar who="openai" x={0} y={0} scale={1} dir={-1} seed={3} /></g>
          <RocketSpeaker x={960} y={740} puff={seg(f, 65, 95)} />
          {/* silver sparkles drifting from apple folder to the rocket */}
          {Array.from({ length: 6 }).map((_, i) => {
            const s = seg(drift, i * 0.12, i * 0.12 + 0.5);
            return (
              <circle key={i} cx={interpolate(s, [0, 1], [560 + i * 12, 1000])}
                cy={interpolate(s, [0, 1], [430, 720]) + Math.sin(sf / 3 + i * 2) * 8}
                r={5} fill={AO.silver} opacity={s} style={{ filter: `drop-shadow(0 0 6px ${AO.yellow})` }} />
            );
          })}
          <g opacity={stern} stroke={PB.ink} strokeWidth={4}>
            <path d="M450,330 l26,10 M510,330 l-26,10" />
          </g>
          <Arm a={shoulder(480, 640, 1, 1)} b={[620, 500]} sag={10} />
        </>
      );
    }}
  />
);

const V154: VisualComponent = () => (
  <Shot set="scoreboard" frames={90} zoom={[1, 1.05]} origin="62% 40%" pan={[0, 0]} text="DRAMATIZATION" textAt={40}
    mid={({ f }) => {
      const pull = seg(f, 15, 60);
      const sepia = seg(f, 45, 85);
      const [ax, ay] = shoulder(560, 640, 1, 1);
      return (
        <>
          <Panel i={3} lit={1}><StopwatchIcon slow={pull} /></Panel>
          <Tokens />
          <AOChar who="apple" x={560} y={640} scale={1} dir={1} seed={1} />
          <Open x={1440} y={640} />
          <BigLever x={300} y={900} pull={pull} />
          <Arm a={[ax, ay]} b={[interpolate(pull, [0, 1], [ax - 40, 300]), interpolate(pull, [0, 1], [ay + 60, 790])]} sag={10} />
          {/* green side unhappy point */}
          <Arm a={shoulder(1440, 640, 1, -1)} b={[1260, 420]} sag={10} />
          <g transform="translate(1440 700)"><path d="M-16,8 q16,-12 32,0" fill="none" stroke={PB.ink} strokeWidth={5} /></g>
          <SepiaBorder amt={sepia} />
        </>
      );
    }}
  />
);

const V155: VisualComponent = () => (
  <Shot set="rooftop" frames={150} pan={[-24, 24]} zoom={[1, 1.04]}
    mid={({ f }) => {
      const unroll = seg(f, 15, 45);
      const gesture = seg(f, 35, 65);
      const bubble = seg(f, 55, 85);
      const [ax, ay] = shoulder(640, 760, 0.95, 1);
      return (
        <>
          <AOChar who="hwLeadSilver" x={640} y={760} scale={0.95} dir={1} seed={5} propKind={undefined} />
          <AOChar who="hwLeadGreen" x={1280} y={760} scale={0.95} dir={-1} seed={7} />
          {/* partially unrolled blueprint */}
          <g transform={`translate(730 720) rotate(${-10 + unroll * 10})`}>
            <rect x={-14} y={-60} width={28 + unroll * 150} height={90} rx={10} fill="#e8f1f6" {...o} />
            <path d={`M0,-40 h${unroll * 120} M0,-14 h${unroll * 90} M0,12 h${unroll * 130}`} stroke="#7d9ab8" strokeWidth={3} />
          </g>
          <Arm a={[ax, ay]} b={[ax + 90 + gesture * 60, ay + 20 - gesture * 60]} sag={20} />
          <GadgetCrowdBubble x={700} y={360} amt={bubble} />
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V156: VisualComponent = () => (
  <Shot set="rooftop" frames={120} zoom={[1, 1.05]} origin="62% 60%" pan={[0, 0]}
    mid={({ f }) => {
      const lift = seg(f, 15, 45);
      const brow = seg(f, 45, 65);
      const think = seg(f, 65, 95);
      const [bx, by] = shoulder(1280, 760, 0.95, -1);
      const [ax, ay] = shoulder(640, 760, 0.95, 1);
      return (
        <>
          <AOChar who="hwLeadSilver" x={640} y={760} scale={0.95} dir={1} seed={5} propKind={undefined} />
          <AOChar who="hwLeadGreen" x={1280} y={760} scale={0.95} dir={-1} seed={7} />
          <Arm a={[bx, by]} b={[bx - 60, by - 60 - lift * 60]} sag={10} />
          <g transform={`translate(${bx - 70} ${by - 140 - lift * 60}) rotate(${lift * 8})`}>
            <RibbonGadget x={0} y={0} />
          </g>
          {/* raised eyebrow + chin tap */}
          <g opacity={brow} stroke={PB.ink} strokeWidth={4}>
            <path d="M616,478 q14,-14 28,-2" />
          </g>
          <Arm a={[ax, ay]} b={[ax + 40, ay + 60]} sag={-10} />
          <GavelThought x={640} y={380} amt={think} />
          <SepiaBorder amt={1} />
          {/* tiny delivery truck crossing the sky */}
          <g transform={`translate(${interpolate(f, [0, 119], [2050, -160], clamp)} 200)`}>
            <rect x={-60} y={-26} width={90} height={52} rx={6} fill="#e8dfc8" {...o} />
            <rect x={30} y={-10} width={34} height={36} rx={5} fill="#c9b48a" {...o} />
            <circle cx={-30} cy={30} r={10} fill={PB.ink} />
            <circle cx={40} cy={30} r={10} fill={PB.ink} />
          </g>
        </>
      );
    }}
  />
);

/* ───────── V157–V166 helpers ───────── */
const SkyGavel: React.FC<{ x: number; y: number; descend: number }> = ({ x, y, descend }) => (
  <g transform={`translate(${x} ${interpolate(descend, [0, 1], [y - 260, y])}) rotate(${-14 + descend * 8})`} opacity={descend}>
    <circle r={90} fill={AO.yellow} opacity={0.18 * descend} />
    <g transform="scale(1.5)"><CourtGavel /></g>
  </g>
);

const Hourglass: React.FC<{ x: number; y: number; t: number; dim?: number }> = ({ x, y, t, dim = 0 }) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - dim}>
    <path d="M-26,-52 H26 M-26,52 H26" stroke={PB.ink} strokeWidth={7} strokeLinecap="round" />
    <path d="M-22,-48 Q-22,-18 0,-12 Q22,-18 22,-48" fill="#e8e0cd" {...o} />
    <path d="M-22,48 Q-22,20 0,14 Q22,20 22,48" fill="#e8e0cd" {...o} />
    <path d="M0,-12 V10" stroke={AO.yellow} strokeWidth={4} strokeLinecap="round" />
    <path d="M-16,-42 Q-12,-22 0,-16 Q12,-22 16,-42 Z" fill={AO.yellow} opacity={1 - t} {...o} />
    <path d={`M${-16 + t * 6},44 H${16 - t * 6} L0,${16 + t * 8} Z`} fill={AO.yellow} {...o} />
  </g>
);

const EmptyTrophy: React.FC<{ x: number; y: number; s?: number; dim?: number }> = ({ x, y, s = 1, dim = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - dim}>
    <path d="M-46,-60 H46 V-8 Q46,30 0,34 Q-46,30 -46,-8 Z" fill={AO.yellow} {...o} style={{ filter: `drop-shadow(0 0 ${14 - dim * 14}px ${AO.yellow})` }} />
    <path d="M-46,-48 Q-82,-44 -70,-14 Q-60,4 -44,-2 M46,-48 Q82,-44 70,-14 Q60,4 44,-2" fill="none" stroke={PB.ink} strokeWidth={6} />
    <path d="M0,34 V52 M-22,60 H22" stroke={PB.ink} strokeWidth={8} />
    <rect x={-32} y={56} width={64} height={14} rx={4} fill="#8a6a40" {...o} />
  </g>
);

const QuestionBeams: React.FC<{ sweep: number; x?: number; y?: number; dim?: number }> = ({ sweep, x = 960, y = 240, dim = 0 }) => (
  <g opacity={(0.55 + 0.45 * Math.sin(sweep * Math.PI)) * (1 - dim)}>
    <polygon points={`${x - 620},40 ${x - 120},-140 ${x - 40},${y} ${x - 150},${y + 40}`} fill={AO.yellow} opacity={0.18} />
    <polygon points={`${x + 620},40 ${x + 120},-140 ${x + 40},${y} ${x + 150},${y + 40}`} fill={AO.yellow} opacity={0.18} />
    <text x={x} y={y + 20} textAnchor="middle" fontFamily={PB_HAND_FONT} fontSize={110} fill={AO.yellow} opacity={0.9} style={{ filter: `drop-shadow(0 0 16px ${AO.yellow})` }}>?</text>
  </g>
);

const TrapBubble: React.FC<{ x: number; y: number; wobble: number; color?: string }> = ({ x, y, wobble, color = AO.green }) => (
  <g transform={`translate(${x} ${y}) rotate(${wobble * 5})`}>
    <ellipse rx={120} ry={84} fill="#fff" {...o} />
    <path d="M-28,78 L-44,112 L4,84 Z" fill="#fff" {...o} />
    {/* box-on-stick trap */}
    <g transform="translate(0 8)">
      <path d="M-52,10 L30,44" stroke="#8a5d3a" strokeWidth={6} strokeLinecap="round" />
      <path d="M-46,10 L-8,-34 L40,-6 L6,40 Z" fill="#c9a86a" {...o} />
      <path d="M30,44 q26,20 -4,34" fill="none" stroke="#6b4a2e" strokeWidth={4} />
      <circle cx={-52} cy={8} r={7} fill={color} />
    </g>
  </g>
);

const FileStackBubble: React.FC<{ x: number; y: number; wobble: number }> = ({ x, y, wobble }) => (
  <g transform={`translate(${x} ${y}) rotate(${-wobble * 5})`}>
    <ellipse rx={120} ry={84} fill="#fff" {...o} />
    <path d="M28,78 L44,112 L-4,84 Z" fill="#fff" {...o} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-46 + i * 6} y={-10 - i * 14} width={92} height={60} rx={6} fill={i === 3 ? AO.silver : "#fdf8ea"} {...o}
        style={i === 3 ? { filter: `drop-shadow(0 0 10px ${AO.silver})` } : undefined} />
    ))}
  </g>
);

const RecapGrid: React.FC<{ lit: number[] }> = ({ lit }) => (
  <g transform="translate(560 300)">
    {([0, 1, 2, 3] as const).map((i) => (
      <g key={i} transform={`translate(${i * 220} 0)`}>
        <rect x={-90} y={-100} width={180} height={200} rx={14}
          fill={lit[i] ? `rgba(245,200,75,${0.08 + lit[i] * 0.14})` : "rgba(255,255,255,0.05)"}
          stroke={lit[i] ? AO.yellow : "rgba(255,255,255,0.25)"} strokeWidth={4}
          style={lit[i] > 0.4 ? { filter: `drop-shadow(0 0 ${12 * lit[i]}px ${AO.yellow})` } : undefined} />
        {i === 0 && lit[i] > 0 && (
          <g opacity={lit[i]}>
            <rect x={-36} y={-30} width={72} height={48} rx={6} fill="none" stroke={AO.silver} strokeWidth={5} />
            <path d="M10,40 H44 L34,30 M44,40 L34,50" fill="none" stroke={AO.yellow} strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        {i === 1 && lit[i] > 0 && (
          <g opacity={lit[i]}>
            <rect x={-30} y={-46} width={60} height={96} fill="#d8d2c0" {...o} />
            <path d="M44,-20 H10 V-42 M10,-42 L-8,-24 M10,-42 L28,-24" fill="none" stroke={AO.green} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
        {i === 2 && lit[i] > 0 && (
          <g opacity={lit[i]}>
            <path d="M-40,40 V-10 L-10,4 V-10 L20,4 V-10 L40,-2 V40 Z" fill="#d9c9a3" {...o} />
            <path d="M-64,-44 L60,10 L64,52 L20,86 L0,86 L34,40 Z" fill={AO.silver} opacity={0.35} />
          </g>
        )}
        {i === 3 && lit[i] > 0 && (
          <g opacity={lit[i]} stroke="#f2ead8" strokeWidth={5} strokeDasharray="7 8" fill="none">
            <rect x={-56} y={-70} width={112} height={140} rx={8} strokeDasharray="none" />
            <circle cx={0} cy={-18} r={20} />
            <path d="M0,2 V40 M-24,14 H24" />
          </g>
        )}
      </g>
    ))}
  </g>
);

const DomedGadget: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-110} y={40} width={220} height={90} rx={12} fill="#7d848e" {...o} />
    <g style={{ filter: `drop-shadow(0 0 ${18 + glow * 14}px ${AO.yellow})` }}>
      <rect x={-46} y={-90} width={92} height={150} rx={22} fill="#e8edf2" {...o} />
      <path d="M-14,-24 q14,-26 28,0 q-14,26 -28,0" fill="none" stroke={AO.silverDark} strokeWidth={4} opacity={0.7} />
    </g>
    <path d="M-84,60 V-50 A84,84 0 0 1 84,-50 V60 Z" fill="rgba(210,230,245,0.28)" stroke="#bcd0dd" strokeWidth={5} />
    <path d="M-60,-20 A60,60 0 0 1 -20,-64" fill="none" stroke="#fff" strokeWidth={5} opacity={0.5} />
  </g>
);

/* ───────── Visuals 157–166 ───────── */
const V157: VisualComponent = () => (
  <Shot set="rooftop" frames={120} zoom={[1, 1.05]} origin="50% 30%" pan={[0, -14]}
    mid={({ f }) => {
      const descend = seg(f, 15, 50);
      const truckX = descend >= 1 ? 960 : interpolate(f, [0, 50], [2050, 960], clamp);
      return (
        <>
          <AOChar who="hwLeadSilver" x={640} y={760} scale={0.95} dir={1} seed={5} propKind={undefined} />
          <AOChar who="hwLeadGreen" x={1280} y={760} scale={0.95} dir={-1} seed={7} />
          {/* truck slows and stops before the gavel */}
          <g transform={`translate(${truckX} 220)`}>
            <rect x={-60} y={-26} width={90} height={52} rx={6} fill="#e8dfc8" {...o} />
            <rect x={30} y={-10} width={34} height={36} rx={5} fill="#c9b48a" {...o} />
            <circle cx={-30} cy={30} r={10} fill={PB.ink} />
            <circle cx={40} cy={30} r={10} fill={PB.ink} />
          </g>
          <SkyGavel x={1160} y={200} descend={descend} />
          {/* silver points up knowingly */}
          <Arm a={shoulder(640, 760, 0.95, 1)} b={[820 + descend * 140, 560 - descend * 120]} sag={20} />
          {/* boxed gadget sits back on the table */}
          <g transform="translate(960 800)">
            <RibbonGadget x={0} y={0} />
          </g>
          <SepiaBorder amt={1} />
        </>
      );
    }}
  />
);

const V158: VisualComponent = () => (
  <Shot set="rooftop" frames={90} zoom={[1, 0.97]} origin="50% 55%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const sip = seg(f, 10, 40);
      const sepia = 1 - seg(f, 40, 85);
      const cloudX = interpolate(f, [0, 89], [0, 260], clamp);
      return (
        <>
          <AOChar who="hwLeadSilver" x={640} y={760} scale={0.95} dir={1} seed={5} propKind={undefined} />
          <AOChar who="hwLeadGreen" x={1280} y={760} scale={0.95} dir={-1} seed={7} />
          {/* cups lifted to sip */}
          <g transform={`translate(${720 + sip * 30} ${800 - sip * 90 + Math.sin(sf / 5) * 3}) rotate(${-sip * 14})`}>
            <rect x={-18} y={-22} width={36} height={42} rx={8} fill="#fffaf0" {...o} />
          </g>
          <g transform={`translate(${1200 - sip * 30} ${800 - sip * 90 + Math.sin(sf / 5 + 2) * 3}) rotate(${sip * 14})`}>
            <rect x={-18} y={-22} width={36} height={42} rx={8} fill="#fffaf0" {...o} />
          </g>
          <Hourglass x={960} y={800} t={seg(f, 10, 85)} />
          {/* drifting cloud */}
          <ellipse cx={300 + cloudX} cy={140} rx={120} ry={34} fill="#fff" opacity={0.8} />
          <ellipse cx={380 + cloudX} cy={120} rx={90} ry={30} fill="#fff" opacity={0.8} />
          <SepiaBorder amt={sepia} />
        </>
      );
    }}
  />
);

const V159: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.05]} origin="62% 40%" pan={[0, 0]} text="OPEN" textAt={70}
    mid={({ sf }) => {
      const pulse = 0.5 + 0.5 * Math.sin(sf / 6);
      const jarDrift = (sf % 90) / 90;
      return (
        <>
          <Panel i={3} lit={1}>
            <EmptyStoreShelf x={0} y={30} swing={Math.sin(sf / 8)} />
            <rect x={-40} y={-64} width={80} height={50} rx={8} fill="none" stroke={AO.yellow} strokeWidth={4}
              strokeDasharray="8 6" opacity={0.4 + 0.3 * pulse} style={{ filter: `drop-shadow(0 0 ${6 * pulse}px ${AO.yellow})` }} />
          </Panel>
          <Tokens />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          {/* level brass scale between podiums */}
          <g transform="translate(960 880)"><BalanceScale x={0} y={0} roll={0} /></g>
          {/* sealed jar drifting by, staying sealed */}
          <g transform={`translate(${200 + jarDrift * 1500} ${300 + Math.sin(jarDrift * Math.PI * 2) * 30})`} opacity={Math.sin(jarDrift * Math.PI)}>
            <SealedJar x={0} y={0} amt={1} />
          </g>
        </>
      );
    }}
  />
);

const V160: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.05]} origin="50% 55%" pan={[0, 0]}
    mid={({ f }) => {
      const hug = seg(f, 10, 40);
      const sweep = seg(f, 40, 100);
      return (
        <>
          <Tokens />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          {/* folders hugged to chests */}
          <g transform={`translate(${480 + hug * 20} ${480 - hug * 10}) rotate(${-6 * hug})`}>
            <rect x={-52} y={-40} width={104} height={80} rx={8} fill={AO.silver} {...o} />
          </g>
          <g transform={`translate(${1440 - hug * 20} ${480 - hug * 10}) rotate(${6 * hug})`}>
            <rect x={-52} y={-40} width={104} height={80} rx={8} fill={AO.green} {...o} />
          </g>
          <EmptyTrophy x={960} y={820} />
          <rect x={850} y={900} width={220} height={16} fill="#7d848e" {...o} />
          <QuestionBeams sweep={sweep} />
        </>
      );
    }}
  />
);

const V161: VisualComponent = () => (
  <Shot set="scoreboard" frames={90} zoom={[1, 1.06]} origin="40% 60%" pan={[0, 0]} text="NOBODY YET" textAt={50}
    mid={({ f }) => {
      const spool = seg(f, 10, 60);
      const glance = seg(f, 60, 80);
      return (
        <>
          <Tokens />
          <Apple x={560} y={640} />
          <EmptyTrophy x={960} y={820} s={0.9} />
          {/* looping ribbon of files + footprints around the podium */}
          <g opacity={spool}>
            <path d={`M620,500 Q${620 + spool * 380},${380} ${560 + spool * 300},700 Q${560 + spool * 120},860 560,760`}
              fill="none" stroke={AO.silver} strokeWidth={5} strokeDasharray={700} strokeDashoffset={700 * (1 - spool)}
              style={{ filter: `drop-shadow(0 0 8px ${AO.silver})` }} />
            {Array.from({ length: 6 }).map((_, i) => {
              const s = seg(spool, i * 0.14, i * 0.14 + 0.3);
              return (
                <rect key={i} x={interpolate(s, [0, 1], [600 + i * 40, 560 + i * 80])}
                  y={interpolate(s, [0, 1], [480, 720])} width={34} height={26} rx={3} fill="#fdf8ea"
                  opacity={s} transform={`rotate(${i * 24 - 30} ${617 + i * 40} 500)`} {...o} />
              );
            })}
          </g>
          <g opacity={glance} transform="translate(560 372)">
            <path d="M-16,0 q16,14 32,0" fill="none" stroke={PB.ink} strokeWidth={4} />
          </g>
        </>
      );
    }}
  />
);

const V162: VisualComponent = () => (
  <Shot set="courtroom" frames={150} zoom={[1, 1.06]} origin="55% 40%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const lift = seg(f, 10, 45);
      const wobble = Math.sin(sf / 4) * seg(f, 45, 65);
      const cal = seg(f, 70, 120);
      const [bx, by] = shoulder(1360, 940, 1, -1);
      return (
        <>
          <AOChar who="openai" x={1360} y={940} scale={1.05} dir={-1} seed={3} />
          <AOChar who="judge" x={960} y={760} scale={0.95} dir={1} seed={11} />
          <Arm a={[bx, by]} b={[bx - 60, by - 100 - lift * 60]} sag={10} />
          <TrapBubble x={1120} y={520 - lift * 40} wobble={wobble} />
          {/* judge raises the calendar steady above the bench */}
          <Calendar x={960} y={interpolate(cal, [0, 1], [860, 320])} label="2027" s={1.05} circle={cal}
          />
          <Arm a={shoulder(960, 760, 0.95, -1)} b={[900, interpolate(cal, [0, 1], [820, 420])]} sag={-20} />
        </>
      );
    }}
  />
);

const V163: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.04]} origin="42% 40%" pan={[0, 0]} text="RECAP" textAt={60}
    mid={({ f }) => {
      const l1 = seg(f, 15, 45);
      const l2 = seg(f, 45, 75);
      const nod = seg(f, 80, 100);
      return (
        <>
          <Tokens />
          <RecapGrid lit={[l1, l2, 0, 0]} />
          <Apple x={480} y={700} />
          <Open x={1440} y={700} />
          <g opacity={nod} fill="none" stroke={PB.ink} strokeWidth={4}>
            <path d="M462,404 q18,16 36,0 M1422,404 q18,16 36,0" />
          </g>
        </>
      );
    }}
  />
);

const V164: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1, 1.05]} origin="42% 40%" pan={[0, 0]} text="481" textAt={85}
    mid={({ f }) => {
      const l3 = seg(f, 10, 40);
      const l4 = seg(f, 35, 65);
      const roll = seg(f, 70, 105);
      const val = String(Math.round(481 * roll)).padStart(3, "0");
      return (
        <>
          <Display text={val} glow={roll} />
          <RecapGrid lit={[1, 1, l3, l4]} />
          <Apple x={480} y={700} />
          <Arm a={shoulder(480, 700, 1, 1)} b={[620, 560 - roll * 20]} sag={10} />
        </>
      );
    }}
  />
);

const V165: VisualComponent = () => (
  <Shot set="courtroom" frames={120} zoom={[1, 1.06]} origin="50% 45%" pan={[0, 0]}
    mid={({ f, sf }) => {
      const rise = seg(f, 15, 55);
      const wobble = Math.sin(sf / 5) * (1 - seg(f, 55, 75));
      const [ax, ay] = shoulder(620, 940, 1, 1);
      const [bx, by] = shoulder(1300, 940, 1, -1);
      return (
        <>
          <AOChar who="apple" x={620} y={940} scale={1.05} dir={1} seed={1} />
          <AOChar who="openai" x={1300} y={940} scale={1.05} dir={-1} seed={3} />
          <Arm a={[ax, ay]} b={[ax + 60, ay - 120 - rise * 40]} sag={10} />
          <Arm a={[bx, by]} b={[bx - 60, by - 120 - rise * 40]} sag={10} />
          <FileStackBubble x={760} y={560 - rise * 40} wobble={wobble} />
          <TrapBubble x={1160} y={560 - rise * 40} wobble={wobble} />
          {/* level scale on the empty bench */}
          <g transform="translate(960 470) scale(0.85)"><BalanceScale x={0} y={0} roll={0} /></g>
        </>
      );
    }}
  />
);

const V166: VisualComponent = () => (
  <Shot set="scoreboard" frames={120} zoom={[1.04, 1]} origin="50% 55%" pan={[0, 0]} text="JULY 2027" textAt={70}
    mid={({ f }) => {
      const reach = seg(f, 15, 55);
      const cal = seg(f, 55, 85);
      const dim = seg(f, 85, 118);
      const fadeOut = 1 - seg(f, 104, 120);
      return (
        <>
          <Panel i={0} lit={1 - dim}><rect x={-45} y={-58} width={90} height={116} fill="#fdf8ea" {...o} /></Panel>
          <Panel i={1} lit={1 - dim}><SpeechMark /></Panel>
          <Panel i={2} lit={1 - dim}><g transform="scale(0.85)"><CourtGavel /></g></Panel>
          <Panel i={3} lit={1 - dim}><Gadget glow={0.6 * (1 - dim)} /></Panel>
          <Tokens />
          <Apple x={480} y={640} />
          <Open x={1440} y={640} />
          <DomedGadget x={960} y={700} glow={0.7 * (1 - dim)} />
          {/* both reach toward the dome, stopping short */}
          <Arm a={shoulder(480, 640, 1, 1)} b={[interpolate(reach, [0, 1], [620, 830]), interpolate(reach, [0, 1], [420, 560])]} sag={10} />
          <Arm a={shoulder(1440, 640, 1, -1)} b={[interpolate(reach, [0, 1], [1300, 1090]), interpolate(reach, [0, 1], [420, 560])]} sag={10} />
          <Calendar x={1660} y={260} label={cal > 0.5 ? "JUL" : "DEC"} s={0.7} circle={cal} />
          {/* spotlights dim + clean fade to black */}
          <rect x={0} y={0} width={1920} height={1080} fill="#0d1526" opacity={dim * 0.75} />
          <rect x={0} y={0} width={1920} height={1080} fill="#05070d" opacity={1 - fadeOut} />
        </>
      );
    }}
  />
);

export const appleVsOpenAiVisuals: Record<string, VisualComponent> = {
  v01: V01, v02: V02, v03: V03, v04: V04, v05: V05, v06: V06,
  v07: V07, v08: V08, v09: V09, v10: V10, v11: V11, v12: V12,
  v13: V13, v14: V14, v15: V15, v16: V16, v17: V17, v18: V18,
  v19: V19, v20: V20, v21: V21, v22: V22, v23: V23, v24: V24,
  v25: V25, v26: V26, v27: V27, v28: V28, v29: V29, v30: V30,
  v31: V31, v32: V32, v33: V33, v34: V34, v35: V35, v36: V36,
  v37: V37, v38: V38, v39: V39, v40: V40, v41: V41, v42: V42,
  v43: V43, v44: V44, v45: V45, v46: V46, v47: V47, v48: V48,
  v49: V49, v50: V50, v51: V51, v52: V52, v53: V53, v54: V54,
  v55: V55, v56: V56, v57: V57, v58: V58, v59: V59, v60: V60,
  v61: V61, v62: V62, v63: V63, v64: V64, v65: V65, v66: V66,
  v67: V67, v68: V68, v69: V69, v70: V70, v71: V71, v72: V72,
  v73: V73, v74: V74, v75: V75, v76: V76, v77: V77, v78: V78,
  v79: V79, v80: V80, v81: V81, v82: V82, v83: V83, v84: V84,
  v85: V85, v86: V86, v87: V87, v88: V88, v89: V89, v90: V90,
  v91: V91, v92: V92, v93: V93, v94: V94, v95: V95, v96: V96,
  v97: V97, v98: V98, v99: V99, v100: V100, v101: V101, v102: V102,
  v103: V103, v104: V104, v105: V105, v106: V106, v107: V107, v108: V108,
  v109: V109, v110: V110, v111: V111, v112: V112, v113: V113, v114: V114,
  v115: V115, v116: V116, v117: V117, v118: V118, v119: V119, v120: V120,
  v121: V121, v122: V122, v123: V123, v124: V124, v125: V125, v126: V126,
  v127: V127, v128: V128, v129: V129, v130: V130, v131: V131, v132: V132,
  v133: V133, v134: V134, v135: V135, v136: V136, v137: V137, v138: V138,
  v139: V139, v140: V140, v141: V141, v142: V142, v143: V143, v144: V144,
  v145: V145, v146: V146, v147: V147, v148: V148, v149: V149, v150: V150,
  v151: V151, v152: V152, v153: V153, v154: V154, v155: V155, v156: V156,
  v157: V157, v158: V158, v159: V159, v160: V160, v161: V161, v162: V162,
  v163: V163, v164: V164, v165: V165, v166: V166,
};

/** Reel: narration-locked timeline. Each visual sits at its script second (AOV_STARTS) and runs
 *  (scriptDur + 12) frames so the 12-frame tail crossfades into the next visual. */
const AOV_IDS = Object.keys(appleVsOpenAiVisuals);
export const AOV_REEL_FRAMES = AOV_IDS.reduce((m, id) => Math.max(m, (AOV_STARTS[id] ?? 0) + (AOV_FRAMES[id] ?? 120)), 0);

export const AppleVsOpenAiReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: AO.navy }}>
    {AOV_IDS.map((id, i) => {
      const Scene = appleVsOpenAiVisuals[id] as React.FC;
      return (
        <Sequence key={id} from={AOV_STARTS[id] ?? 0} durationInFrames={AOV_FRAMES[id] ?? 120} style={{ zIndex: i }}>
          <Scene />
        </Sequence>
      );
    })}
    <AppleVsOpenAiAudio />
  </AbsoluteFill>
);
