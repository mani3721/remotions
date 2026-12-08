"""
Build src/scenes.json from public/voice.json + the storyboard below.

Each scene is defined by a word-index range [first, last] into voice.json, so
start/end always land on real word timestamps. A scene's on-screen length runs
from its first word to the next scene's first word (pauses stay with the scene).

The storyboard is processed in 2-minute chunks, each chunk is validated, then all
chunks are merged into one JSON array.

Run:  python3 scripts/storyboard.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORDS = json.loads((ROOT / "public/voice.json").read_text())
CHUNK_MS = 120_000
MIN_GAP_MS = 2000  # max one sound effect per 2 seconds

# Library contents (must match src/library)
TEMPLATES = {"TalkScene", "BigText", "Compare", "ListScene", "BigNumber"}
BACKGROUNDS = {"Office", "NightCity", "Street", "Gradient"}
MOODS = {"normal", "dark", "warm"}
POSES = {"idle", "talk", "point", "walk", "sit", "shrug", "celebrate"}
CAMERAS = {"pushIn", "pullOut", "pan", "whipPan", "punchIn", "shake", "tilt", "rackFocus"}
SFX = {"whoosh", "pop", "impact", "click", "riser", "ding"}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def at(i):
    """Start time (ms) of word i."""
    return WORDS[i]["startMs"]


# (beat, first, last, template, background, mood, pose, camera, emphasis, props)
STORYBOARD = [
    ("hook", 0, 7, "BigText", "NightCity", "dark", "point", "shake", ["brain", "tricking"],
     {"headline": "Your brain is tricking you"}),
    ("hook", 8, 16, "TalkScene", "NightCity", "dark", "shrug", "pushIn", ["scary", "realize"],
     {"headline": "...and you don't notice"}),
    ("study", 17, 26, "TalkScene", "Office", "warm", "sit", "pullOut", ["exam"], {}),
    ("study", 27, 38, "TalkScene", "Office", "warm", "idle", "rackFocus", ["phone"],
     {"headline": "*checks phone*"}),
    ("rewards", 39, 44, "BigText", "Gradient", "normal", "shrug", "punchIn", ["why", "rewards"],
     {"headline": "Why? Easy rewards"}),
    ("rewards", 45, 51, "ListScene", "Gradient", "normal", "point", "pan", ["notification"],
     {"title": "EASY HITS", "items": [{"text": "Notifications", "at": at(46)},
                                       {"text": "Endless scroll", "at": at(48)},
                                       {"text": "Funny videos", "at": at(50)}]}),
    ("rewards", 52, 58, "BigText", "Gradient", "warm", "celebrate", "punchIn", ["dopamine"],
     {"headline": "+1 dopamine"}),
    ("contrast", 59, 62, "TalkScene", "Office", "dark", "sit", "tilt", ["difficult"],
     {"headline": "Studying = hard"}),
    ("contrast", 63, 67, "Compare", "Office", "dark", "shrug", "pullOut", ["longer"],
     {"left": {"title": "PHONE", "subtitle": "instant reward", "at": at(63)},
      "right": {"title": "STUDY", "subtitle": "reward takes longer", "at": at(66)}}),
    ("truth", 68, 73, "BigText", "NightCity", "dark", "point", "shake", ["crazy"],
     {"headline": "Here's the crazy part"}),
    ("truth", 74, 79, "TalkScene", "NightCity", "dark", "talk", "pan", ["successful"],
     {"headline": "It's NOT trying to make you successful"}),
    ("truth", 80, 87, "ListScene", "NightCity", "dark", "point", "tilt", ["energy", "discomfort"],
     {"title": "YOUR BRAIN WANTS TO", "items": [{"text": "Save energy", "at": at(83)},
                                                 {"text": "Avoid discomfort", "at": at(86)}]}),
    ("numbers", 88, 93, "BigNumber", "Gradient", "warm", "celebrate", "punchIn", ["50"],
     {"value": 50, "label": "VIDEOS", "sub": "feels easy", "at": at(91), "subAt": at(93)}),
    ("numbers", 94, 98, "Compare", "Gradient", "warm", "shrug", "whipPan", ["five"],
     {"left": {"title": "50 VIDEOS", "subtitle": "easy", "at": at(94)},
      "right": {"title": "5 PAGES", "subtitle": "hard", "at": at(97)}}),
    ("fightback", 99, 103, "BigText", "Street", "warm", "celebrate", "punchIn", ["fight"],
     {"headline": "But you can fight back"}),
    ("fightback", 104, 112, "ListScene", "Street", "warm", "point", "pan", ["phone", "timer"],
     {"title": "THE PLAN", "items": [{"text": "Phone away", "at": at(104)},
                                      {"text": "10-minute timer", "at": at(108)}]}),
    ("fightback", 113, 118, "ListScene", "Street", "normal", "walk", "rackFocus", ["one", "small"],
     {"title": "THE PLAN", "items": [{"text": "Phone away", "at": at(113)},
                                      {"text": "10-minute timer", "at": at(113)},
                                      {"text": "One small task", "at": at(116)}]}),
    ("fightback", 119, 124, "Compare", "Street", "warm", "talk", "pullOut", ["motivation", "momentum"],
     {"left": {"title": "MOTIVATION", "subtitle": "don't wait", "at": at(122)},
      "right": {"title": "MOMENTUM", "subtitle": "build it", "at": at(124)}}),
    ("outro", 125, 132, "BigText", "Office", "warm", "point", "pushIn", ["control", "controls"],
     {"headline": "Control your brain before it controls you"}),
]


def build_scene(row, idx):
    beat, a, b, template, bg, mood, pose, camera, emph, props = row
    words = WORDS[a:b + 1]
    return {
        "beat": beat,
        "start": words[0]["startMs"],
        "end": words[-1]["endMs"],
        "text": "".join(w["text"] for w in words).strip(),
        "template": template,
        "background": bg,
        "mood": mood,
        "pose": pose,
        "camera": camera,
        "emphasisWords": emph,
        "sfx": [],
        "props": props,
        "_range": (a, b),
        "_idx": idx,
    }


def first_emphasis_ms(scene):
    a, b = scene["_range"]
    targets = {norm(e) for e in scene["emphasisWords"]}
    for w in WORDS[a:b + 1]:
        if norm(w["text"]) in targets:
            return w["startMs"]
    return None


RISER_LEAD_MS = 1500


def assign_sfx(scenes):
    """Collect candidate effects, accept them in priority order, and reject any that
    falls within 2s of an accepted one. A riser+ding counts as one effect spanning
    [ding - 1.5s, ding]. Result: scene.sfx = [{name, at}] with absolute ms."""
    cands = []  # (priority, scene, [(name, at)])
    for i, s in enumerate(scenes):
        # Shake impacts and number risers are rarer, so they win over transition whooshes.
        if s["camera"] == "shake":
            cands.append((0, s, [("impact", s["start"] + 100)]))
        if s["template"] == "BigNumber":
            ding = s["props"]["at"]
            cands.append((1, s, [("riser", ding - RISER_LEAD_MS), ("ding", ding)]))
        if i > 0 and scenes[i - 1]["beat"] != s["beat"]:
            cands.append((2, s, [("whoosh", s["start"])]))
        t = first_emphasis_ms(s)
        if t is not None:
            cands.append((3, s, [("pop", t)]))
        if s["template"] == "ListScene":
            cands += [(4, s, [("click", it["at"])]) for it in s["props"]["items"]]

    accepted = []  # (lo, hi)
    for _, s, events in sorted(cands, key=lambda c: (c[0], c[2][0][1])):
        lo, hi = events[0][1], events[-1][1]
        if all(lo - h >= MIN_GAP_MS or l - hi >= MIN_GAP_MS for l, h in accepted):
            accepted.append((lo, hi))
            s["sfx"] += [{"name": n, "at": t} for n, t in events]
    for s in scenes:
        s["sfx"].sort(key=lambda e: e["at"])


def validate(chunk, prev_end):
    errors = []
    for s in chunk:
        tag = f"scene {s['_idx']} ({s['text'][:30]}...)"
        for key, allowed in [("template", TEMPLATES), ("background", BACKGROUNDS), ("mood", MOODS),
                             ("pose", POSES), ("camera", CAMERAS)]:
            if s[key] not in allowed:
                errors.append(f"{tag}: unknown {key} {s[key]}")
        if s["start"] < prev_end:
            errors.append(f"{tag}: overlaps previous scene")
        prev_end = s["end"]
    return errors


def main():
    scenes = [build_scene(r, i) for i, r in enumerate(STORYBOARD)]
    total_ms = WORDS[-1]["endMs"]

    merged, prev_end = [], 0
    n_chunks = total_ms // CHUNK_MS + 1
    for c in range(n_chunks):
        lo, hi = c * CHUNK_MS, (c + 1) * CHUNK_MS
        chunk = [s for s in scenes if lo <= s["start"] < hi]
        errs = validate(chunk, prev_end)
        if errs:
            raise SystemExit("\n".join(errs))
        if chunk:
            prev_end = chunk[-1]["end"]
        merged += chunk
        print(f"chunk {c}: {len(chunk)} scenes ({lo / 1000:.0f}s-{hi / 1000:.0f}s)")

    # Coverage + rule checks across the merged list
    assert [s["_range"][0] for s in merged][0] == 0
    for p, n in zip(merged, merged[1:]):
        assert n["_range"][0] == p["_range"][1] + 1, f"gap in words before scene {n['_idx']}"
        assert p["camera"] != n["camera"], f"camera repeats at scene {n['_idx']}"
        assert p["pose"] != n["pose"], f"pose repeats at scene {n['_idx']}"
    assert merged[-1]["_range"][1] == len(WORDS) - 1, "script not fully covered"

    assign_sfx(merged)
    for i, s in enumerate(merged):
        nxt = merged[i + 1]["start"] if i + 1 < len(merged) else s["end"] + 300
        print(f"{i:2} {s['start'] / 1000:6.2f}s len {(nxt - s['start']) / 1000:4.2f}s "
              f"{s['beat']:9} {s['template']:9} {s['background']:9} {s['camera']:9} "
              f"{[(e['name'], round(e['at'] / 1000, 2)) for e in s['sfx']]}")
        del s["_range"], s["_idx"]

    out = ROOT / "src/scenes.json"
    out.write_text(json.dumps(merged, indent=2) + "\n")
    json.loads(out.read_text())  # round-trip check
    print(f"wrote {out} ({len(merged)} scenes)")


if __name__ == "__main__":
    main()
