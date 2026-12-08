import React from "react";
import { staticFile } from "remotion";
import { PB } from "../../characters/PaperBillionChar";
import { AO } from "./cast";

/** Apple vs OpenAI sets. 1920x1080, 4px ink outlines. Floor line at y≈900. Parallax: back 0.9x, mid 1.0x. */
const o = { stroke: PB.ink, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
export type SetProps = { drift: number; children?: React.ReactNode };

const Plane: React.FC<{ drift: number; k: number; children: React.ReactNode }> = ({ drift, k, children }) => (
  <g transform={`translate(${drift * k} 0)`}>{children}</g>
);

/* ───────── SCOREBOARD STAGE ───────── */
// Official marks from Apple's site navigation and the OpenAI brand kit.
const podiumLogos = [
  { name: "Apple", file: "apple.svg", x: 480, size: 68 },
  // The official Blossom SVG includes padding; compensate without altering the asset.
  { name: "OpenAI", file: "openai-blossom.svg", x: 1440, size: 110 },
] as const;

export const ScoreboardStageSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1200} fill={AO.navy} />
      {/* spotlight beams */}
      <polygon points="400,-40 560,-40 900,900 160,900" fill="rgba(245,200,75,0.14)" />
      <polygon points="1360,-40 1520,-40 1760,900 1020,900" fill="rgba(245,200,75,0.14)" />
      {/* four-panel scoreboard wall */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={260 + i * 350} y={150} width={320} height={300} rx={10} fill={i % 2 ? AO.green : AO.silver} {...o} />
      ))}
      {/* string lights */}
      <path d="M-20,90 Q480,190 960,90 T1940,90" fill="none" stroke={PB.ink} strokeWidth={3} />
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={i} cx={40 + i * 120} cy={118 + Math.sin(i * 0.9) * 26} r={10} fill={AO.yellow} {...o} />
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#101b33" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* podiums */}
      <g>
        <path d="M300,900 L330,640 H630 L660,900 Z" fill={AO.silver} {...o} />
        <rect x={330} y={640} width={300} height={24} fill="rgba(255,255,255,0.3)" />
        <path d="M1260,900 L1290,640 H1590 L1620,900 Z" fill={AO.green} {...o} />
        <rect x={1290} y={640} width={300} height={24} fill="rgba(255,255,255,0.3)" />
        {podiumLogos.map(({ name, file, x, size }) => (
          <g key={name} transform={`translate(${x} 770)`}>
            <rect x={-60} y={-60} width={120} height={120} rx={18} fill="#fdf8ea" {...o} />
            <image
              aria-label={`${name} logo`}
              href={staticFile(`projects/apple-vs-openai/brand/${file}`)}
              x={-size / 2} y={-size / 2} width={size} height={size}
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        ))}
      </g>
      {children}
    </Plane>
  </>
);

/* ───────── COURTHOUSE EXTERIOR ───────── */
export const CourthouseExteriorSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <defs>
        <linearGradient id="aoDusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b4a8a" />
          <stop offset="1" stopColor="#e8c9b0" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={1000} fill="url(#aoDusk)" />
      {/* building */}
      <polygon points="460,330 960,160 1460,330" fill="#d8cbb0" {...o} />
      <rect x={480} y={330} width={960} height={90} fill="#c9bb9d" {...o} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={520 + i * 190} y={420} width={70} height={380} fill="#e6dcc3" {...o} />
      ))}
      <rect x={440} y={800} width={1040} height={30} fill="#9aa0a8" {...o} />
      <rect x={400} y={830} width={1120} height={30} fill="#8a909a" {...o} />
      <rect x={360} y={860} width={1200} height={40} fill="#7a808a" {...o} />
      {/* flag */}
      <rect x={955} y={40} width={8} height={130} fill={PB.ink} />
      <path d="M963,46 H1050 V92 H963 Z" fill={AO.navy} {...o} />
      <rect x={-200} y={900} width={2320} height={300} fill="#5c6270" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* lamp post */}
      <rect x={196} y={480} width={12} height={420} fill="#3a3f48" {...o} />
      <rect x={176} y={440} width={52} height={50} rx={8} fill={AO.yellow} {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── PARTNERSHIP BOARDROOM ───────── */
export const PartnershipBoardroomSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f7ecd4" />
      {/* window wall */}
      <rect x={140} y={90} width={900} height={520} fill="#cfe6f5" {...o} />
      <path d="M440,90 V610 M740,90 V610 M140,350 H1040" stroke={PB.ink} strokeWidth={4} />
      {/* whiteboard */}
      <rect x={1160} y={150} width={420} height={280} fill="#ffffff" {...o} />
      <path d="M1200,220 H1500 M1200,280 H1440 M1200,340 H1380" stroke="#8aa6c8" strokeWidth={6} strokeLinecap="round" />
      {/* wall calendar */}
      <rect x={1660} y={170} width={170} height={200} fill="#ffffff" {...o} />
      <rect x={1660} y={170} width={170} height={44} fill={AO.green} {...o} />
      <path d="M1680,250 H1810 M1680,290 H1810 M1680,330 H1810" stroke="#c8c8c8" strokeWidth={4} />
      <rect x={-200} y={900} width={2320} height={300} fill="#d9c7a0" />
    </Plane>
    <Plane drift={drift} k={1}>
      {children}
      {/* glass table (in front of characters' legs) */}
      <rect x={380} y={780} width={1160} height={34} rx={10} fill="rgba(190,225,245,0.75)" {...o} />
      <path d="M520,814 V930 M1400,814 V930" stroke={PB.ink} strokeWidth={6} />
    </Plane>
  </>
);

/* ───────── COURTROOM ───────── */
export const CourtroomSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f1e4c8" />
      <rect x={-200} y={-60} width={2320} height={120} fill="#7a5233" />
      <rect x={-200} y={380} width={2320} height={520} fill="#8a5d3a" opacity={0.35} />
      {/* window light */}
      <rect x={120} y={140} width={300} height={380} fill="#fff1c0" {...o} />
      <polygon points="120,520 420,520 760,900 40,900" fill="rgba(255,236,170,0.28)" />
      {/* clock */}
      <circle cx={1700} cy={200} r={64} fill="#fff" {...o} />
      <path d="M1700,200 V158 M1700,200 L1730,214" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
      {/* judge bench */}
      <rect x={720} y={420} width={480} height={300} fill="#6b4423" {...o} />
      <rect x={700} y={400} width={520} height={34} fill="#8a5d3a" {...o} />
      {/* scales */}
      <path d="M1320,420 V320 M1260,330 H1380" stroke="#c9a54a" strokeWidth={7} strokeLinecap="round" />
      <path d="M1260,330 L1240,380 H1280 Z M1380,330 L1360,380 H1400 Z" fill="#c9a54a" {...o} />
      {/* gavel */}
      <rect x={1130} y={380} width={46} height={24} rx={5} fill="#c9a54a" {...o} />
      <rect x={-200} y={900} width={2320} height={300} fill="#6e4a2f" />
    </Plane>
    <Plane drift={drift} k={1}>
      {children}
      {/* counsel tables */}
      <rect x={220} y={770} width={460} height={34} fill="#8a5d3a" {...o} />
      <rect x={1240} y={770} width={460} height={34} fill="#8a5d3a" {...o} />
      <path d="M260,804 V920 M640,804 V920 M1280,804 V920 M1660,804 V920" stroke={PB.ink} strokeWidth={6} />
    </Plane>
  </>
);

/* ───────── DARK CHAPTER CARD ───────── */
export const ChapterCardSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1200} fill={AO.navy} />
      {/* paper grain */}
      {Array.from({ length: 60 }).map((_, i) => (
        <circle key={i} cx={(i * 173) % 1920} cy={(i * 97) % 1080} r={1.4} fill="#ffffff" opacity={0.04} />
      ))}
      {/* faint background sketches */}
      <g opacity={0.14} stroke="#2a3a66" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x={220} y={300} width={140} height={260} rx={24} />
        <path d="M1480,620 q40,-70 90,0 M1620,620 q40,-70 90,0" />
        <polygon points="1540,760 1700,680 1860,760" />
      </g>
      {/* thin frame */}
      <rect x={70} y={60} width={1780} height={960} fill="none" stroke={AO.silver} strokeWidth={3} opacity={0.6} />
    </Plane>
    <Plane drift={drift} k={1}>{children}</Plane>
  </>
);

/* ───────── DESIGN STUDIO ───────── */
export const DesignStudioSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f6f3ea" />
      {/* glass partitions */}
      <rect x={120} y={120} width={620} height={520} fill="#eef5f8" opacity={0.5} {...o} />
      {/* pinned sketch wall with chalk tally */}
      <rect x={820} y={120} width={600} height={340} fill="#fffef8" {...o} />
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={840 + (i % 12) * 46} y={i < 12 ? 150 : 190} width={4} height={30} fill="#555" />
      ))}
      {/* pegboard of tools */}
      <rect x={1480} y={140} width={320} height={360} fill="#e3ddcf" {...o} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={1520 + (i % 3) * 110} cy={190 + Math.floor(i / 3) * 140} r={6} fill="#999" />
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#d8d2c2" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* workbench */}
      <rect x={260} y={780} width={700} height={40} fill="#c9b48a" {...o} />
      <path d="M300,820 V930 M900,820 V930" stroke={PB.ink} strokeWidth={6} />
      {/* drafting table */}
      <rect x={1160} y={760} width={420} height={36} fill="#e3d6b0" {...o} />
      <rect x={1180} y={700} width={220} height={70} fill="#fffef8" {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── HARDWARE WORKSHOP ───────── */
export const HardwareWorkshopSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#8a4a38" />
      {/* brick texture */}
      {Array.from({ length: 10 }).map((_, r) =>
        Array.from({ length: 18 }).map((_, c) => (
          <rect key={`${r}-${c}`} x={-180 + c * 120 + (r % 2 ? 60 : 0)} y={-40 + r * 70} width={110} height={60} fill="none" stroke="#6b3828" strokeWidth={2} opacity={0.5} />
        ))
      )}
      {/* string lights */}
      <path d="M-20,120 Q480,220 960,120 T1940,120" fill="none" stroke={PB.ink} strokeWidth={3} />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={40 + i * 140} cy={150 + Math.sin(i * 0.9) * 26} r={9} fill={AO.yellow} {...o} />
      ))}
      {/* whiteboard with gadget sketch */}
      <rect x={1260} y={200} width={420} height={300} fill="#fff" {...o} />
      <rect x={1400} y={260} width={140} height={180} rx={26} fill="none" stroke="#889" strokeWidth={5} />
      {/* doorway */}
      <rect x={1760} y={260} width={160} height={440} fill="#3a2418" {...o} />
      <rect x={-200} y={900} width={2320} height={300} fill="#6b3828" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* workbench */}
      <rect x={220} y={790} width={620} height={38} fill="#8a6a40" {...o} />
      <path d="M260,828 V930 M800,828 V930" stroke={PB.ink} strokeWidth={6} />
      <rect x={300} y={750} width={60} height={40} fill="#444" {...o} />
      <circle cx={420} cy={770} r={14} fill="#355" {...o} />
      {/* drafting table */}
      <rect x={960} y={770} width={360} height={36} fill="#e3d6b0" {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── OFFICE HALLWAY ───────── */
export const OfficeHallwaySet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={1160} height={1200} fill="#f2ece0" />
      <rect x={960} y={-60} width={1160} height={1200} fill="#e4f3ec" />
      {/* cubicles */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={120 + i * 220} y={200} width={160} height={200} fill="#fff" opacity={0.6} {...o} />
      ))}
      {/* windows */}
      <rect x={140} y={90} width={700} height={70} fill="#dff0f8" {...o} />
      {/* potted plants */}
      <circle cx={1700} cy={300} r={46} fill="#2f7a4a" opacity={0.7} />
      <rect x={1680} y={330} width={40} height={40} fill="#8a5d3a" {...o} />
      {/* glowing doorway */}
      <rect x={1760} y={120} width={160} height={700} fill="#bdf2d4" opacity={0.6} {...o} style={{ filter: "drop-shadow(0 0 30px #7ee6a8)" }} />
      <rect x={-200} y={900} width={2320} height={300} fill="#d9d2c0" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* conveyor strip */}
      <rect x={120} y={840} width={1700} height={50} fill="#9aa0a8" {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── HOME OFFICE DESK (night) ───────── */
export const HomeOfficeDeskSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#101a33" />
      {/* night window */}
      <rect x={1380} y={90} width={420} height={520} fill="#0a1226" {...o} />
      <circle cx={1700} cy={180} r={44} fill="#f2ecd8" opacity={0.85} />
      <path d="M1700,136 A44,44 0 0,0 1700,224 A34,44 0 0,1 1700,136 Z" fill="#0a1226" opacity={0.85} />
      {Array.from({ length: 18 }).map((_, i) => (
        <circle key={i} cx={1400 + (i * 53) % 380} cy={120 + (i * 97) % 440} r={2} fill="#fff" opacity={0.5} />
      ))}
      {/* bookshelf */}
      <rect x={160} y={120} width={360} height={420} fill="#2a2032" {...o} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={180} y={150 + i * 100} width={320} height={16} fill="#1d1628" />
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#0b142a" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* desk surface */}
      <rect x={260} y={800} width={1400} height={44} fill="#5a3f2a" {...o} />
      <path d="M320,844 V960 M1820,844 V960" stroke={PB.ink} strokeWidth={6} />
      {/* lamp glow pool */}
      <ellipse cx={900} cy={790} rx={520} ry={160} fill="#f5c84b" opacity={0.1} />
      {/* small plant + sticky notes */}
      <circle cx={1580} cy={750} r={30} fill="#2f7a4a" opacity={0.8} />
      <rect x={1565} y={776} width={30} height={26} fill="#8a5d3a" {...o} />
      <rect x={340} y={740} width={36} height={36} fill="#fff6c8" {...o} transform="rotate(-6 358 758)" />
      <rect x={390} y={730} width={36} height={36} fill="#fff6c8" {...o} transform="rotate(5 408 748)" />
      {children}
    </Plane>
  </>
);

/* ───────── INTERVIEW ROOM ───────── */
export const InterviewRoomSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f3efd8" />
      {/* window */}
      <rect x={1440} y={120} width={380} height={460} fill="#eaf5ea" {...o} />
      {/* framed abstract picture */}
      <rect x={220} y={160} width={220} height={160} fill="#fff" {...o} />
      <path d="M250,290 L330,200 L410,270" fill="none" stroke="#9ab08a" strokeWidth={6} />
      {/* whiteboard */}
      <rect x={760} y={140} width={420} height={260} fill="#fff" {...o} />
      <path d="M800,200 H1080 M800,250 H980" stroke="#8aa88a" strokeWidth={5} strokeDasharray="14 10" opacity={0.7} />
      {/* potted plant */}
      <circle cx={1700} cy={720} r={40} fill="#3f8a5a" opacity={0.8} />
      <rect x={1678} y={752} width={44} height={44} fill="#8a5d3a" {...o} />
      <rect x={-200} y={900} width={2320} height={300} fill="#d8d6bd" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* round table */}
      <ellipse cx={960} cy={860} rx={360} ry={70} fill="#c9b48a" {...o} />
      <rect x={880} y={700} width={80} height={60} fill="#dfe6ea" {...o} />
      <circle cx={700} cy={800} r={30} fill="#eaf1f6" opacity={0.8} {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── STREET CROSSWALK ───────── */
export const StreetCrosswalkSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <defs>
        <linearGradient id="aoStreetSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6f5" />
          <stop offset="1" stopColor="#f3efd8" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={700} fill="url(#aoStreetSky)" />
      {/* city skyline + clock tower */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={-120 + i * 340} y={300 - (i % 3) * 40} width={160} height={260 + (i % 3) * 40} fill="#d9d4c4" opacity={0.5} {...o} />
      ))}
      <rect x={880} y={160} width={60} height={220} fill="#cfc7ad" {...o} />
      <circle cx={910} cy={150} r={34} fill="#fff" {...o} />
      {/* silver-gray office building (left) */}
      <rect x={60} y={200} width={560} height={500} fill="#dfe3e8" {...o} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={100 + (i % 4) * 130} y={240 + Math.floor(i / 4) * 130} width={90} height={90} fill="#bcc3cc" opacity={0.7} />
      ))}
      <circle cx={340} cy={700} r={30} fill="none" stroke={AO.silver} strokeWidth={5} />
      {/* green office building (right) */}
      <rect x={1300} y={200} width={560} height={500} fill="#e2f0e6" {...o} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={1340 + (i % 4) * 130} y={240 + Math.floor(i / 4) * 130} width={90} height={90} fill="#aed6bc" opacity={0.7} />
      ))}
      <path d="M1600,680 q20,-40 40,0 q20,-40 40,0" fill="none" stroke={AO.green} strokeWidth={5} />
      <rect x={-200} y={900} width={2320} height={300} fill="#f3efd8" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* sidewalk + crosswalk */}
      <rect x={-200} y={820} width={2320} height={260} fill="#e9e3d2" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={700 + i * 56} y={860} width={34} height={150} fill="#fff" opacity={0.8} />
      ))}
      {/* lamp post */}
      <rect x={1840} y={560} width={12} height={330} fill="#3a3f48" {...o} />
      <rect x={1818} y={520} width={56} height={50} rx={8} fill={AO.yellow} {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── FACTORY HALL ───────── */
export const FactoryHallSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#6b6a64" />
      {/* high windows */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={40 + i * 320} y={100} width={220} height={140} fill="#dfeef2" opacity={0.5} {...o} />
      ))}
      {/* hanging lamps */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${260 + i * 480} 160)`}>
          <path d="M0,-40 V0" stroke={PB.ink} strokeWidth={3} />
          <ellipse cx={0} cy={14} rx={36} ry={16} fill={AO.yellow} opacity={0.7} {...o} />
        </g>
      ))}
      {/* chimney sketch */}
      <rect x={1740} y={60} width={60} height={200} fill="#5a5952" {...o} />
      {/* catwalk + machines */}
      <rect x={120} y={360} width={1680} height={30} fill="#45443f" {...o} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={220 + i * 480} cy={430} r={46} fill="none" stroke="#9aa0a8" strokeWidth={8} opacity={0.6} />
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#55544e" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* conveyor belt */}
      <rect x={160} y={800} width={1600} height={60} fill="#3a3a38" {...o} />
      <rect x={160} y={800} width={1600} height={12} fill="#55544e" />
      {children}
    </Plane>
  </>
);

/* ───────── CLUTTERED OPEN-PLAN OFFICE ───────── */
export const ClutteredOfficeSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f0ead8" />
      {/* back wall: lockers + window + clock */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={80 + i * 90} y={120} width={70} height={180} fill="#cfd4da" {...o} />
      ))}
      <rect x={1240} y={100} width={560} height={420} fill="#eaf5fb" {...o} />
      <circle cx={960} cy={150} r={56} fill="#fff" {...o} />
      <path d="M960,150 L960,112 M960,150 L992,162" stroke={PB.ink} strokeWidth={5} strokeLinecap="round" />
      <rect x={-200} y={900} width={2320} height={300} fill="#d8d2c0" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* rows of desks with lamps + laptops */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${240 + i * 560} ${700 + (i % 2) * 40})`}>
          <rect x={-160} y={0} width={320} height={30} fill="#c9b48a" {...o} />
          <rect x={-40} y={-70} width={130} height={60} rx={6} fill="#dfe3e8" {...o} />
          <circle cx={-110} cy={-50} r={14} fill={AO.silver} {...o} />
          <rect x={-114} y={-36} width={8} height={36} fill={AO.silver} {...o} />
          {/* paper piles */}
          <rect x={60} y={-26} width={70} height={26} fill="#fff" {...o} transform={`rotate(${i % 2 ? 4 : -5} 95 -13)`} />
          <rect x={70} y={-34} width={70} height={26} fill="#fffaf0" {...o} transform={`rotate(${i % 2 ? -3 : 6} 105 -21)`} />
        </g>
      ))}
      {/* tangled cable */}
      <path d="M300,900 q60,-40 120,0 t120,0 q40,-30 80,0" fill="none" stroke={PB.ink} strokeWidth={5} />
      {/* spilled coffee mug */}
      <g transform="translate(1500 880) rotate(80)">
        <rect x={-18} y={-26} width={36} height={52} rx={6} fill="#b55a3a" {...o} />
      </g>
      <ellipse cx={1540} cy={896} rx={40} ry={10} fill="#5a3a22" opacity={0.5} />
      {children}
    </Plane>
  </>
);

/* ───────── WRITER'S STUDY ───────── */
export const WritersStudySet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f2e2c4" />
      {/* bookshelves */}
      <rect x={80} y={100} width={420} height={560} fill="#c9a877" {...o} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={100} y={150 + r * 130} width={380} height={16} fill="#a8825a" />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={112 + i * 52} y={100 + r * 130} width={38} height={54 - (i % 3) * 8} fill={i % 3 === 0 ? "#b5543f" : i % 3 === 1 ? "#5a7a4a" : "#4a6a8a"} opacity={0.85} />
          ))}
        </g>
      ))}
      {/* window with summer sun */}
      <rect x={1360} y={120} width={420} height={380} fill="#ffe9a8" {...o} />
      <path d="M1570,120 V500 M1360,310 H1780" stroke={PB.ink} strokeWidth={5} />
      <circle cx={1660} cy={220} r={44} fill={AO.yellow} opacity={0.85} />
      {/* corkboard with clippings */}
      <rect x={560} y={120} width={600} height={380} fill="#d9b98a" {...o} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${620 + (i % 3) * 180} ${170 + Math.floor(i / 3) * 160}) rotate(${(i % 2 ? 4 : -5)})`}>
          <rect x={-60} y={-40} width={120} height={90} fill="#fdf6e0" {...o} />
          <path d="M-44,-16 H44 M-44,4 H24 M-44,24 H34" stroke="#9a9284" strokeWidth={3} />
        </g>
      ))}
      {/* wall calendar with circled summer page */}
      <rect x={1240} y={540} width={180} height={170} fill="#fffaf0" {...o} />
      <rect x={1240} y={540} width={180} height={40} fill={AO.yellow} {...o} />
      <ellipse cx={1330} cy={640} rx={52} ry={30} fill="none" stroke={AO.yellow} strokeWidth={6} />
      {/* floor lamp */}
      <path d="M1860,560 V900" stroke={PB.ink} strokeWidth={6} />
      <path d="M1816,560 h88 l-16,-64 h-56 Z" fill={AO.yellow} opacity={0.85} {...o} />
      <rect x={-200} y={900} width={2320} height={300} fill="#e0cba4" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* desk with laptop, mug, notepads */}
      <ellipse cx={960} cy={920} rx={620} ry={60} fill="#d8bb90" {...o} />
      <rect x={780} y={690} width={220} height={120} rx={8} fill="#dfe3e8" {...o} />
      <rect x={790} y={700} width={200} height={90} rx={4} fill="#fdf9ee" {...o} />
      <path d="M810,724 h160 M810,748 h120 M810,772 h140" stroke="#b9b2a2" strokeWidth={3} />
      <rect x={1060} y={720} width={46} height={54} rx={8} fill="#b55a3a" {...o} />
      <path d="M1106,734 q22,8 0,26" fill="none" stroke={PB.ink} strokeWidth={4} />
      <path d="M1076,700 q6,-14 0,-26 M1090,700 q6,-14 0,-26" stroke="#c9c2b2" strokeWidth={3} fill="none" opacity={0.7} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={560 + i * 90} y={740 - i * 6} width={80} height={26} fill="#fff6d8" transform={`rotate(${-6 + i * 5} ${600 + i * 90} 753)`} {...o} />
      ))}
      {children}
    </Plane>
  </>
);

/* ───────── SUNNY CAFÉ ───────── */
export const CafeSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.9}>
      <rect x={-200} y={-60} width={2320} height={1000} fill="#f6e7d2" />
      {/* paned window wall with leafy tree */}
      <rect x={180} y={110} width={760} height={480} fill="#dff0dc" {...o} />
      <path d="M560,110 V590 M180,350 H940" stroke={PB.ink} strokeWidth={6} />
      <circle cx={760} cy={240} r={90} fill="#5e9a52" opacity={0.6} />
      <circle cx={680} cy={300} r={60} fill="#4c8443" opacity={0.5} />
      <rect x={744} y={320} width={26} height={150} fill="#6b4a2e" />
      {/* chalkboard sign */}
      <g transform="translate(1160 200)">
        <rect x={-110} y={-110} width={220} height={200} rx={10} fill="#2c3330" {...o} />
        <path d="M-70,-60 q30,-24 70,0 M-70,-16 h140 M-70,24 h90" stroke="#e8e4d2" strokeWidth={5} fill="none" opacity={0.8} strokeLinecap="round" />
        <circle cx={60} cy={60} r={16} fill="none" stroke="#e8e4d2" strokeWidth={4} />
      </g>
      {/* counter + espresso machine */}
      <rect x={1420} y={460} width={420} height={260} fill="#c99a6b" {...o} />
      <rect x={1520} y={330} width={200} height={130} rx={12} fill="#8d939b" {...o} />
      <circle cx={1560} cy={370} r={12} fill="#fdf6e0" {...o} />
      <path d="M1620,380 v40 h-30" stroke={PB.ink} strokeWidth={5} fill="none" />
      {/* hanging plants */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${1440 + i * 320} 130)`}>
          <path d="M0,-50 V0" stroke={PB.ink} strokeWidth={3} />
          <circle cx={0} cy={16} r={26} fill="#3f8a5a" opacity={0.8} />
          <path d="M-20,30 q-8,30 4,44 M20,30 q8,30 -4,44" stroke="#3f8a5a" strokeWidth={4} fill="none" />
        </g>
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#e3c9a8" />
    </Plane>
    <Plane drift={drift} k={1}>
      {/* round marble table + two cups + pastries */}
      <ellipse cx={960} cy={900} rx={340} ry={66} fill="#efe9df" {...o} />
      <path d="M760,880 q60,-18 120,0 M1020,900 q70,-16 130,2" stroke="#c9c2b6" strokeWidth={3} fill="none" opacity={0.7} />
      <rect x={820} y={780} width={52} height={56} rx={10} fill="#fff" {...o} />
      <rect x={1060} y={780} width={52} height={56} rx={10} fill="#fff" {...o} />
      <path d="M872,794 q20,10 0,26 M1112,794 q20,10 0,26" fill="none" stroke={PB.ink} strokeWidth={4} />
      <ellipse cx={960} cy={830} rx={70} ry={16} fill="#fff" {...o} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={930 + i * 30} cy={818 - (i % 2) * 6} rx={16} ry={10} fill="#d9a55f" {...o} />
      ))}
      {children}
    </Plane>
  </>
);

/* ───────── WINDING ROAD AT SUNRISE ───────── */
export const WindingRoadSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.82}>
      <defs>
        <linearGradient id="aoRoadSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efb89f" />
          <stop offset="1" stopColor="#f7e5c4" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={1060} fill="url(#aoRoadSky)" />
      <circle cx={1510} cy={190} r={92} fill={AO.yellow} opacity={0.34} />
      <path d="M-200,520 Q120,250 470,500 Q790,210 1130,510 Q1500,270 2120,520 V940 H-200 Z" fill="#9da184" opacity={0.62} {...o} />
      <path d="M-200,650 Q240,410 660,650 Q1100,390 1500,640 Q1780,470 2120,630 V940 H-200 Z" fill="#7f896b" opacity={0.7} {...o} />
      {/* distant courthouse and generic flag */}
      <g transform="translate(930 330) scale(0.62)">
        <polygon points="-250,90 0,-60 250,90" fill="#d8cbb0" {...o} />
        <rect x={-220} y={90} width={440} height={230} fill="#c9bb9d" {...o} />
        {[-150, -50, 50, 150].map((x) => <rect key={x} x={x - 22} y={110} width={44} height={210} fill="#e6dcc3" {...o} />)}
        <rect x={-260} y={320} width={520} height={34} fill="#8a909a" {...o} />
        <path d="M0,-60 V-180 M4,-172 H90 V-124 H4" fill={AO.silver} stroke={PB.ink} strokeWidth={6} />
      </g>
      <path d="M-200,720 Q300,620 730,730 Q1210,590 2120,720 V1080 H-200 Z" fill="#b8b494" {...o} />
    </Plane>
    <Plane drift={drift} k={0.94}>
      {/* winding dirt road */}
      <path d="M890,500 C1040,590 680,640 790,730 C900,820 550,900 360,1080 H1660 C1370,900 1170,830 1080,740 C990,650 1190,590 1010,500 Z" fill="#d7bd91" {...o} />
      <path d="M947,520 C1060,610 790,660 900,742 C1010,830 790,922 690,1060" fill="none" stroke="#b99b70" strokeWidth={8} strokeDasharray="28 24" opacity={0.65} />
      {Array.from({ length: 28 }).map((_, i) => (
        <ellipse key={i} cx={460 + (i * 137) % 1020} cy={720 + (i * 83) % 330} rx={5 + (i % 3) * 3} ry={3 + (i % 2) * 2} fill="#8e836e" opacity={0.55} />
      ))}
      {/* blank roadside milestones */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${1370 + i * 105},${680 - i * 58} v-54 q0,-24 24,-24 q24,0 24,24 v54 Z`} fill="#aaa99c" opacity={0.8} {...o} />
      ))}
      {/* wooden signpost */}
      <path d="M280,610 V920" stroke="#6b4a2e" strokeWidth={18} />
      <path d="M180,640 H390 L430,680 L390,720 H180 Z" fill="#b08a58" {...o} />
      <path d="M220,680 H350 M330,660 L360,680 L330,700" fill="none" stroke={PB.ink} strokeWidth={6} />
    </Plane>
    <Plane drift={drift} k={1}>{children}</Plane>
  </>
);

/* ───────── TRIAL COURTHOUSE AT SUNRISE ───────── */
export const TrialCourthouseSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.84}>
      <defs>
        <linearGradient id="aoTrialSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eeb49d" />
          <stop offset="1" stopColor="#f8e6c8" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={1100} fill="url(#aoTrialSky)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-60 + i * 180} y={360 - (i % 4) * 42} width={130} height={310 + (i % 4) * 42} fill="#777d7d" opacity={0.24} />
      ))}
      <circle cx={1560} cy={160} r={86} fill={AO.yellow} opacity={0.35} />
      {/* grand stone building */}
      <polygon points="390,330 960,120 1530,330" fill="#d8cbb0" {...o} />
      <rect x={430} y={330} width={1060} height={500} fill="#c9bb9d" {...o} />
      <rect x={400} y={330} width={1120} height={62} fill="#e0d3b8" {...o} />
      {[520, 700, 1220, 1400].map((x) => (
        <g key={x}>
          <rect x={x - 42} y={400} width={84} height={390} fill="#e6dcc3" {...o} />
          <path d={`M${x - 22},420 V770 M${x},420 V770 M${x + 22},420 V770`} stroke="#b8aa8e" strokeWidth={4} opacity={0.6} />
        </g>
      ))}
      {/* doorway behind the animated door */}
      <rect x={850} y={430} width={220} height={360} fill="#332a25" {...o} />
      {/* nine o'clock */}
      <circle cx={960} cy={275} r={70} fill="#fffaf0" {...o} />
      <path d="M960,275 V225 M960,275 H910" stroke={PB.ink} strokeWidth={7} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
        <circle key={i} cx={960 + Math.sin(i * Math.PI / 6) * 54} cy={275 - Math.cos(i * Math.PI / 6) * 54} r={3} fill={PB.ink} />
      ))}
      {/* generic silver and green flags */}
      <path d="M430,330 V170 M436,180 H540 V236 H436" fill={AO.silver} stroke={PB.ink} strokeWidth={5} />
      <path d="M1490,330 V170 M1496,180 H1600 V236 H1496" fill={AO.green} stroke={PB.ink} strokeWidth={5} />
      <rect x={-200} y={900} width={2320} height={260} fill="#7f8587" />
    </Plane>
    <Plane drift={drift} k={0.96}>
      {/* broad stone steps and brass rails */}
      <rect x={350} y={790} width={1220} height={42} fill="#aaa59a" {...o} />
      <rect x={300} y={832} width={1320} height={42} fill="#97938b" {...o} />
      <rect x={250} y={874} width={1420} height={46} fill="#878581" {...o} />
      <path d="M400,770 V920 M400,790 L650,900 M1520,770 V920 M1520,790 L1270,900" fill="none" stroke="#b6954e" strokeWidth={10} />
      <rect x={160} y={500} width={14} height={400} fill="#3a3f48" {...o} />
      <rect x={138} y={458} width={58} height={54} rx={8} fill={AO.yellow} {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── PHONE-SHAPED DOOR LANE ───────── */
export const PhoneDoorLaneSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.85}>
      <defs>
        <linearGradient id="aoDoorSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe4f2" />
          <stop offset="1" stopColor="#f3ead2" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={1000} fill="url(#aoDoorSky)" />
      {/* rolling hills + distant houses */}
      <path d="M-200,560 Q200,420 560,540 Q960,400 1360,550 Q1720,440 2120,560 V940 H-200 Z" fill="#a9b98a" opacity={0.6} {...o} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${300 + i * 620} 500)`}>
          <rect x={-60} y={0} width={120} height={90} fill="#e8dfc8" {...o} />
          <polygon points="-70,0 0,-50 70,0" fill="#c98a5a" {...o} />
        </g>
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#cfc4a8" />
    </Plane>
    <Plane drift={drift} k={0.94}>
      {/* cobblestone lane */}
      <path d="M760,1080 Q860,900 900,760 L1020,760 Q1060,900 1160,1080 Z" fill="#d8cfb4" {...o} />
      {Array.from({ length: 20 }).map((_, i) => (
        <ellipse key={i} cx={800 + (i % 5) * 70 + Math.floor(i / 5) * 20} cy={1020 - Math.floor(i / 5) * 80} rx={18} ry={10} fill="#c3b99c" {...o} />
      ))}
      {/* doormat + flower pots */}
      <rect x={880} y={900} width={160} height={40} rx={8} fill="#b08a58" {...o} />
      {[830, 1090].map((x) => (
        <g key={x} transform={`translate(${x} 880)`}>
          <path d="M-20,0 H20 L14,40 H-14 Z" fill="#b55a3a" {...o} />
          <circle cx={0} cy={-12} r={16} fill="#3f8a5a" {...o} />
          <circle cx={-8} cy={-18} r={7} fill={AO.yellow} {...o} />
        </g>
      ))}
      {/* giant phone-shaped door */}
      <rect x={820} y={300} width={280} height={480} rx={40} fill={AO.silver} {...o} />
      <rect x={846} y={336} width={228} height={360} rx={20} fill="#1d2430" {...o} />
      <circle cx={960} cy={736} r={14} fill={AO.silverDark} {...o} />
      {children}
    </Plane>
  </>
);

/* ───────── SUNNY ROOFTOP TERRACE ───────── */
export const RooftopTerraceSet: React.FC<SetProps> = ({ drift, children }) => (
  <>
    <Plane drift={drift} k={0.85}>
      <defs>
        <linearGradient id="aoRoofSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe0f2" />
          <stop offset="1" stopColor="#f6e0c0" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-60} width={2320} height={800} fill="url(#aoRoofSky)" />
      {/* skyline of simple rectangular towers */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={-80 + i * 300} y={300 - (i % 3) * 70} width={190} height={440 + (i % 3) * 70} fill="#c9b39a" opacity={0.55} {...o} />
      ))}
      <rect x={-200} y={900} width={2320} height={300} fill="#e8d0ac" />
    </Plane>
    <Plane drift={drift} k={0.96}>
      {/* glass railing */}
      <rect x={0} y={560} width={1920} height={120} fill="rgba(210,230,240,0.35)" stroke={AO.silverDark} strokeWidth={5} />
      <path d="M0,560 H1920" stroke={AO.silverDark} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={i * 384 - 4} y={556} width={8} height={130} fill={AO.silverDark} />
      ))}
      {/* potted plant */}
      <g transform="translate(1730 660)">
        <path d="M-36,0 H36 L26,70 H-26 Z" fill="#b55a3a" {...o} />
        <circle cx={0} cy={-30} r={40} fill="#3f8a5a" {...o} />
        <circle cx={-22} cy={-14} r={20} fill="#4c9a5f" opacity={0.8} />
      </g>
      {/* cushioned chairs + round table with two cups */}
      <g transform="translate(640 820)">
        <rect x={-80} y={-40} width={160} height={90} rx={18} fill="#e8b98a" {...o} />
        <rect x={-80} y={-120} width={30} height={90} rx={12} fill="#d9a570" {...o} />
      </g>
      <g transform="translate(1280 820)">
        <rect x={-80} y={-40} width={160} height={90} rx={18} fill="#e8b98a" {...o} />
        <rect x={50} y={-120} width={30} height={90} rx={12} fill="#d9a570" {...o} />
      </g>
      <ellipse cx={960} cy={800} rx={140} ry={36} fill="#f2ead8" {...o} />
      <path d="M900,820 V920 M1020,820 V920" stroke={PB.ink} strokeWidth={8} />
      {[900, 1020].map((x) => (
        <g key={x} transform={`translate(${x} 770)`}>
          <rect x={-18} y={-24} width={36} height={44} rx={8} fill="#fff" {...o} />
          <path d="M18,-10 q16,6 0,20" fill="none" stroke={PB.ink} strokeWidth={4} />
        </g>
      ))}
      {children}
    </Plane>
  </>
);

export const AO_SETS = {
  scoreboard: ScoreboardStageSet,
  courthouse: CourthouseExteriorSet,
  boardroom: PartnershipBoardroomSet,
  courtroom: CourtroomSet,
  chapterCard: ChapterCardSet,
  designStudio: DesignStudioSet,
  hardwareWorkshop: HardwareWorkshopSet,
  officeHallway: OfficeHallwaySet,
  homeOfficeDesk: HomeOfficeDeskSet,
  interviewRoom: InterviewRoomSet,
  streetCrosswalk: StreetCrosswalkSet,
  factoryHall: FactoryHallSet,
  clutteredOffice: ClutteredOfficeSet,
  writersStudy: WritersStudySet,
  cafe: CafeSet,
  road: WindingRoadSet,
  trialCourthouse: TrialCourthouseSet,
  phoneDoor: PhoneDoorLaneSet,
  rooftop: RooftopTerraceSet,
} as const;
