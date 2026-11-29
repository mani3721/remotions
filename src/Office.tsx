const FRAME = "#2b2233";
export const FLOOR_Y = 720;

export const WindowFrame: React.FC = () => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    {[0, 630, 1270, 1880].map((x) => (
      <rect key={x} x={x} y={0} width={40} height={620} fill={FRAME} />
    ))}
    <rect x={0} y={0} width={1920} height={36} fill={FRAME} />
    <rect x={0} y={290} width={1920} height={22} fill={FRAME} />
    <rect x={0} y={590} width={1920} height={40} fill={FRAME} />
  </svg>
);

// Wall + floor, drawn behind the characters
export const OfficeRoom: React.FC = () => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect x={0} y={630} width={1920} height={FLOOR_Y - 630} fill="#3b2a24" />
    <rect x={0} y={FLOOR_Y} width={1920} height={1080 - FLOOR_Y} fill="#2e201b" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const y = FLOOR_Y + 12 + i * i * 8 + i * 22;
      return (
        <line key={i} x1={0} x2={1920} y1={y} y2={y} stroke="#46322a" strokeWidth={2} />
      );
    })}
    {/* warm light spill on the floor */}
    <rect x={0} y={FLOOR_Y} width={1920} height={6} fill="#ffb877" opacity={0.25} />
  </svg>
);

const Chair: React.FC<{ x: number }> = ({ x }) => (
  <g fill="#1c1418" stroke="#1c1418" strokeLinecap="round">
    <rect x={x - 55} y={790} width={110} height={18} rx={8} />
    <rect x={x - 62} y={660} width={18} height={140} rx={8} />
    <line x1={x} y1={808} x2={x} y2={870} strokeWidth={10} />
    <line x1={x - 45} y1={885} x2={x + 45} y2={885} strokeWidth={8} />
  </g>
);

export const Chairs: React.FC = () => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <Chair x={330} />
    <Chair x={760} />
  </svg>
);

export const Desk: React.FC = () => (
  <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    {/* desk */}
    <rect x={380} y={760} width={620} height={22} rx={4} fill="#1f1512" />
    <rect x={380} y={760} width={620} height={3} fill="#ffb877" opacity={0.4} />
    <rect x={400} y={782} width={14} height={150} fill="#1f1512" />
    <rect x={966} y={782} width={14} height={150} fill="#1f1512" />
    {/* laptop (screen faces the seated character on the left) */}
    <rect x={420} y={750} width={130} height={10} rx={3} fill="#3a3340" />
    <line x1={548} y1={756} x2={575} y2={672} stroke="#3a3340" strokeWidth={10} strokeLinecap="round" />
    <line x1={541} y1={750} x2={566} y2={676} stroke="#9fd4ff" strokeWidth={3} opacity={0.6} />
    {/* mug */}
    <rect x={640} y={728} width={26} height={32} rx={4} fill="#f4f1ec" />
    <path d="M666 736 q14 6 0 16" stroke="#f4f1ec" strokeWidth={5} fill="none" />
    {/* boxes */}
    <rect x={820} y={720} width={70} height={40} fill="#8a6a4a" />
    <rect x={895} y={735} width={50} height={25} fill="#6f553c" />
    <rect x={835} y={692} width={44} height={28} fill="#a07d57" />
  </svg>
);
