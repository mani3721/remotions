import { createTikTokStyleCaptions } from "@remotion/captions";
import { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene, Word } from "../library/types";
import { FONT, GOLD, norm } from "../library/util";

/** Word-by-word captions; words listed in their scene's emphasisWords bounce-pop in gold. */
export const Captions: React.FC<{ words: Word[]; scenes: Scene[] }> = ({ words, scenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;

  const pages = useMemo(
    () => createTikTokStyleCaptions({ captions: words, combineTokensWithinMilliseconds: 0 }).pages,
    [words],
  );
  const isEmphasis = useMemo(() => {
    return (text: string, t: number) => {
      const s = scenes.find((sc) => t >= sc.start && t <= sc.end);
      return !!s && s.emphasisWords.map(norm).includes(norm(text));
    };
  }, [scenes]);

  // Group words into short lines of up to 4 words, broken at sentence ends
  const lines = useMemo(() => {
    const out: (typeof pages)[number]["tokens"][] = [];
    let cur: (typeof pages)[number]["tokens"] = [];
    for (const p of pages) {
      for (const tk of p.tokens) {
        cur.push(tk);
        if (cur.length >= 4 || /[.?!,]$/.test(tk.text.trim())) {
          out.push(cur);
          cur = [];
        }
      }
    }
    if (cur.length) out.push(cur);
    return out;
  }, [pages]);

  const line = lines.find((l, i) => {
    const next = lines[i + 1];
    return ms >= l[0].fromMs && ms < (next ? Math.min(next[0].fromMs, l[l.length - 1].toMs + 600) : l[l.length - 1].toMs + 600);
  });
  if (!line) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 70, pointerEvents: "none" }}>
      <div style={{ display: "flex", gap: 22, fontFamily: FONT, fontWeight: 900, fontSize: 76, textTransform: "uppercase" }}>
        {line.map((tk) => {
          if (ms < tk.fromMs) return null;
          const local = frame - Math.round((tk.fromMs / 1000) * fps);
          const hot = isEmphasis(tk.text, tk.fromMs);
          const s = spring({
            frame: local,
            fps,
            config: hot ? { damping: 7, stiffness: 260 } : { damping: 16, stiffness: 220 },
          });
          const settle = hot ? Math.min(1.25, 0.4 + s * 0.8) : 0.85 + s * 0.15;
          return (
            <span
              key={tk.fromMs}
              style={{
                display: "inline-block",
                margin: hot ? "0 18px" : 0,
                color: hot ? GOLD : "#fff",
                transform: `translateY(${(1 - s) * (hot ? 30 : 12)}px) scale(${settle})`,
                WebkitTextStroke: "3px #1a1020",
                paintOrder: "stroke fill",
                textShadow: hot ? "0 0 28px rgba(255,170,60,0.8), 0 6px 0 #1a1020" : "0 6px 0 #1a1020",
              }}
            >
              {tk.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
