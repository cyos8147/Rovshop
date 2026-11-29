"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useImageSize } from "@/components/ImageCropper";
import {
  addSkinFromScreenshotAction,
  deleteSkinsAction,
  fixSkinAction,
  saveSkinHashesAction,
  setSkinImageAction,
} from "@/lib/actions/skins";
import { normalizeSkinName } from "@/lib/skin-name";
import { ROV_HERO_NAMES } from "@/lib/rov-heroes";
import {
  badgeHash,
  cardHash,
  cleanName,
  evoLevel,
  detectCards,
  hashDistance,
  heroStripCanvas,
  nameScore,
  nameSimilarity,
  nameStripCanvas,
  readNames,
  type Rect,
} from "@/lib/screenshot-split";
import { X } from "lucide-react";

type SplitSkin = { id: string; name: string; hasImage: boolean };
// A skin that already has a picture: a new screenshot is compared with it, and
// when the pictures match, its name and hero are corrected from the screenshot.
export type LibrarySkin = { id: string; name: string; heroName: string; imageUrl: string | null; imageHash: string | null };

const NEW = "__new__";

// The name already saved is kept when a new reading is only a misread of it:
// look-alike letters (Fel / Fei), punctuation, or an incomplete reading that is
// part of the saved name ("Rockstar" for "Rockstar: Idol").
function keepsSavedName(saved: string, read: string, readUnsure: boolean) {
  if (!saved || !read) return false;
  return (
    normalizeSkinName(saved) === normalizeSkinName(read) ||
    nameSimilarity(saved, read) === 1 ||
    (readUnsure && !VERSIONED.test(saved) && nameScore(saved, read) >= 0.95)
  );
}
// The name a saved skin should have, given the name read from its card (which shows
// only the base name; the level is on the badge, cardEvo, "" when unreadable).
function nameForSavedSkin(saved: string, read: string, readUnsure: boolean, cardEvo: string) {
  const evo = saved.match(/^(.*?)\s+(EVO(?:\s+(?:I|II|III|IV|V))?)(?:\s+\(\d+\))?$/i);
  const numbered = saved.match(/^(.*?)\s+\(\d+\)$/);
  const base = evo ? evo[1] : numbered ? numbered[1] : saved;
  const level = evo ? evo[2].toUpperCase().replace(/\s+/g, " ") : "";
  if (!read || keepsSavedName(base, read, readUnsure)) {
    // Same skin name: only a level read from the badge can change it.
    return cardEvo && (level || numbered) && cardEvo !== level ? `${base} ${cardEvo}` : saved;
  }
  return [read, cardEvo || level].filter(Boolean).join(" ");
}

// "… EVO IV", "… EVO", "… (2)": one level of a skin, never a fuller form of a reading.
const VERSIONED = /\s+(EVO(\s+(I|II|III|IV|V))?|\(\d+\))(\s+\(\d+\))?$/i;
const MAX_FILES = 30;

type Row = {
  imageIndex: number;
  card: Rect;
  preview: string;
  read: string;
  // "" = skip, NEW = create a skin named newName, otherwise an existing skin id
  skinId: string;
  hash: string;
  // Set when the card's picture is the picture of a skin already in the library.
  libId: string | null;
  newName: string;
  include: boolean;
  // Index of an earlier card (over all the pictures) that is the same skin.
  duplicateOf: number | null;
  duplicateKind: "picture" | "name" | null;
  // One of several levels/versions of the same skin (same name, different picture).
  variantOf: number | null;
  // The name may be incomplete (part of it could not be read clearly).
  unsure: boolean;
  // EVO level read from the badge ("EVO IV"), "" when unknown or not an EVO card.
  evo: string;
  status: "idle" | "saving" | "ok" | "error";
  note?: string;
};

// Admin tool: pick one or several screenshots that show grids of skin cards.
// The cards are found automatically and the name under each card is read. A
// card whose name matches an existing skin of the hero gets its picture; any
// other card becomes a NEW skin with the name that was read. Without a fixed
// hero, each screenshot's hero name is read from its header and the hero is
// created if needed. A skin keeps one picture only: nothing is overwritten and
// the same picture or name is never used twice.
export function AutoSplitter({
  heroName: fixedHeroName,
  skins,
  refUrl = null,
  heroNames = [],
  library = [],
}: {
  heroName?: string;
  skins: SplitSkin[];
  refUrl?: string | null;
  library?: LibrarySkin[];
  // Heroes that already exist, to correct and suggest hero names.
  heroNames?: string[];
}) {
  const router = useRouter();
  const chooserRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const refSize = useImageSize(refUrl);

  const [phase, setPhase] = useState<"idle" | "working" | "review" | "saving" | "done">("idle");
  const [progress, setProgress] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [heroInputs, setHeroInputs] = useState<string[]>([]);
  const [imageNotes, setImageNotes] = useState<{ guessed: boolean; other: string; route: string }[]>([]);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const libById = new Map(library.map((l) => [l.id, l]));
  const heroFor = (imageIndex: number) =>
    (imageNotes[imageIndex]?.route || (fixedHeroName ?? heroInputs[imageIndex]) || "").trim();
  // Every skin we know of (the hero's own list, and the whole library with its hero).
  const skinById = new Map<string, { id: string; name: string; hasImage: boolean }>([
    ...skins.map((s) => [s.id, s] as const),
    ...library.map((l) => [l.id, { id: l.id, name: l.name, hasImage: Boolean(l.imageUrl) }] as const),
  ]);
  // Leftover skins (not in the pictures) are deleted on save unless the admin keeps them.
  const [keepIds, setKeepIds] = useState<Set<string>>(new Set());
  // Set the moment saving starts, so a second tap does nothing.
  const savingRef = useRef(false);
  const existingNames = new Set(skins.map((s) => normalizeSkinName(s.name)));

  const reset = () => {
    for (const img of imagesRef.current) if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
    imagesRef.current = [];
    setRows([]);
    setHeroInputs([]);
    setImageNotes([]);
    setKeepIds(new Set());
    setPhase("idle");
    setProgress("");
  };

  // Close the review: after saving it simply goes away (the success message stays);
  // before saving, it asks first because the readings would be lost.
  const close = () => {
    if (phase === "review" && !window.confirm("ปิดโดยไม่บันทึก? รายการที่อ่านได้จะหายไป")) return;
    if (phase === "review") setMessage(null);
    reset();
    requestAnimationFrame(() => boxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const onPick = async (picked: File[]) => {
    const files = picked.slice(0, MAX_FILES);
    setMessage(null);
    setPhase("working");
    try {
      // 1. Open every picture and find its cards.
      const loaded: { img: HTMLImageElement; cards: Rect[]; gridTop: number | null }[] = [];
      const noCards: number[] = [];
      for (let f = 0; f < files.length; f++) {
        setProgress(`กำลังหาการ์ดสกินในภาพ ${f + 1}/${files.length}`);
        await new Promise((resolve) => setTimeout(resolve, 20));
        const img = new Image();
        img.src = URL.createObjectURL(files[f]);
        try {
          await img.decode();
        } catch {
          noCards.push(f + 1);
          continue;
        }
        const { cards, gridTop } = detectCards(img, img.naturalWidth, img.naturalHeight);
        if (cards.length === 0) {
          URL.revokeObjectURL(img.src);
          noCards.push(f + 1);
          continue;
        }
        loaded.push({ img, cards, gridTop });
      }
      imagesRef.current = loaded.map((l) => l.img);
      if (loaded.length === 0) {
        reset();
        setMessage({ kind: "error", text: "ไม่พบการ์ดสกินในภาพ ลองใช้ \"ตัดเอง\" ด้านล่างแทน" });
        return;
      }

      // 2. Read all the names in one OCR run (hero name first, then the cards).
      const strips: HTMLCanvasElement[] = [];
      const plan = loaded.map(({ img, cards, gridTop }) => {
        const heroStrip = heroStripCanvas(img, img.naturalWidth, img.naturalHeight, gridTop);
        const heroAt = heroStrip ? strips.push(heroStrip) - 1 : -1;
        const cardAt = cards.map((card) => strips.push(nameStripCanvas(img, card)) - 1);
        return { heroAt, cardAt };
      });
      let reads: string[] = strips.map(() => "");
      const unsureReads: boolean[] = [];
      let readFailed = false;
      try {
        setProgress("กำลังโหลดตัวอ่านชื่อ (ครั้งแรกอาจใช้เวลาสักครู่)");
        const singleLine = strips.map((_, k) => plan.some((p) => p.heroAt === k));
        let started = false;
        reads = await readNames(
          strips,
          (done, total) => {
            started = true;
            setProgress(`กำลังอ่านชื่อ ${done}/${total}`);
          },
          singleLine,
          unsureReads,
          (load) => {
            if (!started) setProgress(`กำลังโหลดตัวอ่านชื่อ ${Math.round(load * 100)}% (ครั้งแรกอาจใช้เวลาสักครู่)`);
          }
        );
      } catch {
        readFailed = true;
      }

      // 2b. Fingerprints of the pictures already in the library (stored ones, or
      // computed now by opening the picture; new ones are saved for next time).
      const libHashes = new Map<string, string>();
      const toSave: { id: string; hash: string }[] = [];
      const missing = library.filter((l) => l.imageUrl && !l.imageHash);
      library.forEach((l) => l.imageUrl && l.imageHash && libHashes.set(l.id, l.imageHash));
      let doneLib = 0;
      const queue = [...missing];
      const worker = async () => {
        for (let l = queue.shift(); l; l = queue.shift()) {
          try {
            const pic = new Image();
            pic.crossOrigin = "anonymous";
            pic.src = l.imageUrl ?? "";
            await pic.decode();
            const hash = cardHash(pic, { x: 0, y: 0, w: pic.naturalWidth, h: pic.naturalHeight });
            if (hash) {
              libHashes.set(l.id, hash);
              toSave.push({ id: l.id, hash });
            }
          } catch {
            /* a picture that cannot be read is simply not compared */
          }
          doneLib++;
          setProgress(`กำลังเทียบกับรูปที่มีอยู่ ${doneLib}/${missing.length}`);
        }
      };
      if (missing.length > 0) await Promise.all([worker(), worker(), worker(), worker()]);
      if (toSave.length > 0) void saveSkinHashesAction(toSave).catch(() => undefined);

      // 3. Build one row per card.
      // A hero name read from the header is snapped to a hero that already
      // exists when it is close enough (so "Alri" becomes "Airi").
      const closest = (guess: string, names: string[]) => {
        let bestName = "";
        let bestScore = 0.8;
        for (const name of names) {
          const score = nameSimilarity(guess, name);
          // Short names are corrected only for look-alike letters (l/i, 0/o), never by
          // adding or dropping a letter: "Ata" and "Zata" are different heroes.
          const longEnough = Math.max(guess.length, name.length) >= 6;
          if ((score === 1 || (score >= 0.8 && longEnough)) && score >= bestScore) {
            bestScore = score;
            bestName = name;
          }
        }
        return bestName;
      };
      // The known game heroes come first: a hero entered wrongly earlier must not win.
      const snap = (guess: string) => closest(guess, ROV_HERO_NAMES) || closest(guess, heroNames) || guess;
      // A reading that looks like a skin name (several words, or the same as a card's
      // name) is not a hero name: the strip was cut from the wrong place.
      const rawGuesses = plan.map((p) => {
        const guess = p.heroAt >= 0 ? cleanName(reads[p.heroAt] ?? "") : "";
        const cardNames = p.cardAt.map((at) => reads[at] ?? "");
        const knownHero = guess.length >= 3 && Boolean(closest(guess, ROV_HERO_NAMES));
        const looksLikeSkin =
          guess.split(" ").length > 2 || (!knownHero && cardNames.some((name) => nameScore(guess, name) >= 0.6));
        if (!looksLikeSkin && guess.length >= 3) return guess;
        // Header not read: a hero named in a skin name ("Auto Archon: Billow" -> Billow).
        const words = cardNames.map((name) => ` ${normalizeSkinName(name)} `);
        return (
          ROV_HERO_NAMES.find(
            (hero) => hero.length >= 4 && words.some((w) => w.includes(` ${normalizeSkinName(hero)} `))
          ) ?? ""
        );
      });
      // A picture whose header could not be read takes the most common reading of the others.
      const common = rawGuesses
        .filter((g) => g.length >= 3)
        .sort((a, b) => rawGuesses.filter((g) => g === b).length - rawGuesses.filter((g) => g === a).length)[0];
      const heroGuesses = rawGuesses.map((g) => snap(g.length >= 3 ? g : (common ?? g)));
      // Per picture: the header could not be read (the hero was taken from the other
      // pictures), or, on a hero's page, the header names a different hero.
      const notesPerImage = rawGuesses.map((g, k) => {
        const known = g.length >= 3 && Boolean(closest(g, ROV_HERO_NAMES) || closest(g, heroNames));
        const differs =
          Boolean(fixedHeroName) && g.length >= 3 && normalizeSkinName(heroGuesses[k]) !== normalizeSkinName(fixedHeroName ?? "");
        // Another hero: a known hero other than this page's hero ("Ata" on Zata's page
        // counts: both are real heroes), or clearly a different name.
        const other = differs && (known || nameSimilarity(heroGuesses[k], fixedHeroName ?? "") < 0.6) ? heroGuesses[k] : "";
        return {
          guessed: !fixedHeroName && g.length < 3 && Boolean(common),
          other,
          // A known hero: its cards are saved to that hero instead of this page's hero.
          route: other && known ? other : "",
        };
      });
      const built: Row[] = [];
      const hashes: string[] = [];
      // Names read more than once in the batch (an EVO skin has one card per level).
      const readCounts = new Map<string, number>();
      plan.forEach((p) =>
        p.cardAt.forEach((at) => {
          const key = normalizeSkinName(cleanName(reads[at] ?? ""));
          readCounts.set(key, (readCounts.get(key) ?? 0) + 1);
        })
      );
      const badges: string[] = [];
      loaded.forEach(({ img, cards }, imageIndex) => {
        const cardReads = plan[imageIndex].cardAt.map((at) => reads[at] ?? "");
        cards.forEach((card, i) => {
          const hash = cardHash(img, card);
          const badge = badgeHash(img, card);
          const level = evoLevel(img, card);
          const readKey = normalizeSkinName(cleanName(cardReads[i]));
          const evoCard =
            Boolean(level && readKey) &&
            ((readCounts.get(readKey) ?? 0) >= 2 || library.some((l) => normalizeSkinName(l.name).startsWith(`${readKey} evo`)));
          // Same picture = same artwork AND the same badge corner: the levels of an
          // evolving (EVO) skin share the artwork and differ only in the badge.
          const sameArt = (k: number) => Boolean(hashes[k] && hash && hashDistance(hashes[k], hash) <= 4);
          // Two cards in ONE screenshot are always two different cards, so only
          // cards from the other screenshots are compared.
          const pictureDup = hashes.findIndex(
            (_, k) => {
              if (built[k].imageIndex === imageIndex || !sameArt(k) || hashDistance(badges[k], badge) > 22) return false;
              const a = level;
              const b = evoLevel(loaded[built[k].imageIndex].img, built[k].card);
              return !a || !b || a === b;
            }
          );
          hashes.push(hash);
          badges.push(badge);

          const preview = document.createElement("canvas");
          preview.width = 240;
          preview.height = Math.max(1, Math.round((card.h / card.w) * 240));
          preview.getContext("2d")?.drawImage(img, card.x, card.y, card.w, card.h, 0, 0, preview.width, preview.height);

          // Same picture as a skin already in the library? (clearly the closest one)
          let libId: string | null = null;
          if (hash && !evoCard) {
            const scored = [...libHashes.entries()]
              .map(([id, h]) => ({ id, d: hashDistance(h, hash) }))
              .sort((a, b) => a.d - b.d);
            if (typeof localStorage !== "undefined" && localStorage.getItem("ocrDebug")) {
              console.log("HASH", built.length, `best ${scored[0]?.d} second ${scored[1]?.d}`);
            }
            if (scored[0] && scored[0].d <= 8 && (!scored[1] || scored[1].d - scored[0].d >= 6)) libId = scored[0].id;
          }

          // Cards not found by picture start as new skins named from the reading. They are
          // matched to saved skins by name only after the versions (EVO levels) are named.
          let newName = cleanName(cardReads[i]);
          const skinId = libId ? "" : newName.length >= 2 ? NEW : "";

          // Same skin as an earlier card of this batch (same hero and name)?
          const nameKey = `${normalizeSkinName(heroGuesses[imageIndex])}:${normalizeSkinName(newName)}`;
          const nameDup =
            skinId === NEW
              ? built.findIndex(
                  (r) =>
                    r.skinId === NEW &&
                    `${normalizeSkinName(heroGuesses[r.imageIndex])}:${normalizeSkinName(r.newName)}` === nameKey
                )
              : libId
                ? built.findIndex((r) => r.libId === libId)
                : skinId
                  ? built.findIndex((r) => r.skinId === skinId)
                  : -1;
          // Same name but a different picture (e.g. the EVO levels of one skin): keep it as
          // its own skin with a number; the admin can type the level instead.
          let variantNote = false;
          if (pictureDup < 0 && nameDup >= 0 && skinId === NEW) {
            const base = newName;
            let k = 2;
            const taken = (name: string) =>
              built.some(
                (r) =>
                  r.skinId === NEW &&
                  normalizeSkinName(heroGuesses[r.imageIndex]) === normalizeSkinName(heroGuesses[imageIndex]) &&
                  normalizeSkinName(r.newName) === normalizeSkinName(name)
              );
            while (taken(`${base} (${k})`)) k++;
            newName = `${base} (${k})`;
            variantNote = true;
          }
          const duplicateOf = pictureDup >= 0 ? pictureDup : variantNote ? -1 : nameDup;
          const lib = libId ? libById.get(libId) : undefined;
          const heroGuess = fixedHeroName ?? heroGuesses[imageIndex];
          if (lib) {
            const versioned = VERSIONED.test(lib.name);
            newName = nameForSavedSkin(
              lib.name,
              newName,
              Boolean(unsureReads[plan[imageIndex].cardAt[i]]),
              versioned ? evoLevel(img, card) : ""
            );
          }
          const fixNeeded =
            Boolean(lib) &&
            newName.length >= 2 &&
            (normalizeSkinName(lib?.heroName ?? "") !== normalizeSkinName(heroGuess) ||
              normalizeSkinName(lib?.name ?? "") !== normalizeSkinName(newName));
          built.push({
            imageIndex,
            card,
            preview: preview.toDataURL("image/jpeg", 0.8),
            read: cardReads[i],
            skinId,
            hash,
            libId,
            newName,
            include: duplicateOf < 0 && (libId ? fixNeeded : newName.length >= 2),
            duplicateOf: duplicateOf >= 0 ? duplicateOf : null,
            variantOf: variantNote ? nameDup : null,
            unsure: Boolean(unsureReads[plan[imageIndex].cardAt[i]]),
            evo: variantNote || nameDup >= 0 ? level : "",
            duplicateKind: duplicateOf < 0 ? null : pictureDup >= 0 ? "picture" : "name",
            status: "idle",
          });
        });
      });
      // A card that is the same picture as an earlier card but is read better (a card
      // that was selected on the site is dimmed and its name cannot be read) takes over.
      built.forEach((row, i) => {
        const j = row.duplicateOf;
        if (j === null || row.duplicateKind !== "picture") return;
        const earlier = built[j];
        if (earlier.skinId === "" && !earlier.libId && row.skinId !== "") {
          earlier.duplicateOf = i;
          earlier.duplicateKind = "picture";
          earlier.include = false;
          row.duplicateOf = null;
          row.duplicateKind = null;
          row.include = row.skinId === NEW ? row.newName.trim().length >= 2 : true;
        }
      });
      // The first card of a group of versions is a version too.
      built.forEach((row) => {
        if (row.variantOf !== null && built[row.variantOf].variantOf === null) built[row.variantOf].variantOf = row.variantOf;
      });
      // Name the versions by their EVO level when the badge can be read.
      const groups = new Map<number, number[]>();
      built.forEach((row, idx) => {
        if (row.variantOf === null || row.skinId !== NEW) return;
        const head = row.variantOf;
        groups.set(head, [...(groups.get(head) ?? []), idx]);
      });
      groups.forEach((members, head) => {
        if (!members.includes(head)) members.unshift(head);
        const base = built[head].newName.replace(/ \(\d+\)$/, "");
        const used = new Set<string>();
        for (const idx of members) {
          const row = built[idx];
          if (!row.evo) row.evo = evoLevel(loaded[row.imageIndex].img, row.card);
        }
        for (const idx of members) {
          const row = built[idx];
          if (!row.evo) continue;
          let name = `${base} ${row.evo}`;
          let n = 2;
          while (used.has(normalizeSkinName(name))) name = `${base} ${row.evo} (${n++})`;
          used.add(normalizeSkinName(name));
          row.newName = name;
        }
      });
      // A version whose final name is already a skin of this hero (sending the same
      // pictures again) is that skin. Its picture is replaced: the levels share artwork,
      // so an earlier mix-up of names and pictures is put right this way.
      // Every other new card whose final name is already a skin of this hero is that skin
      // (exact name; or, for single skins, a misread of the saved name). It gets the card's
      // picture when it has none or a different one.
      const usedIds = new Set(built.map((r) => r.libId).filter(Boolean));
      built.forEach((row) => {
        if (row.skinId !== NEW || row.duplicateOf !== null) return;
        const hero = normalizeSkinName(fixedHeroName ?? heroGuesses[row.imageIndex]);
        const own = library.filter((l) => normalizeSkinName(l.heroName) === hero && !usedIds.has(l.id));
        // A single card of a skin saved with EVO levels (the other levels are in
        // screenshots not sent this time) is named by its own badge too.
        const levelsOf = (base: string) => (l: LibrarySkin) =>
          normalizeSkinName(l.name).startsWith(`${normalizeSkinName(base)} evo`);
        if (row.variantOf === null && library.some((l) => normalizeSkinName(l.heroName) === hero && levelsOf(row.newName)(l))) {
          const level = evoLevel(loaded[row.imageIndex].img, row.card);
          if (level) row.newName = `${row.newName} ${level}`;
        }
        // "<skin> (k)": a level that cannot be read; the number depends on the batch, so
        // any saved "<skin> (j)" of this hero is the same kind of entry.
        const numbered = row.newName.match(/^(.*) \(\d+\)$/);
        const versionBase = row.newName.match(/^(.*?)\s+(?:EVO(?:\s+(?:I|II|III|IV|V))?(?:\s+\(\d+\))?|\(\d+\))$/i)?.[1];
        const existing =
          own.find((l) => normalizeSkinName(l.name) === normalizeSkinName(row.newName)) ??
          (numbered
            ? own.find((l) => {
                const m = l.name.match(/^(.*) \(\d+\)$/);
                return Boolean(m && normalizeSkinName(m[1]) === normalizeSkinName(numbered[1]));
              })
            : undefined) ??
          (versionBase ? own.find((l) => normalizeSkinName(l.name) === normalizeSkinName(versionBase)) : undefined) ??
          (row.variantOf === null ? own.find((l) => keepsSavedName(l.name, row.newName, row.unsure)) : undefined);
        if (!existing) return;
        usedIds.add(existing.id);
        if (versionBase && normalizeSkinName(existing.name) === normalizeSkinName(versionBase)) {
          // Renamed to its level, and given this card's picture (skinId = libId).
          row.libId = existing.id;
          row.skinId = existing.id;
          row.include = true;
          return;
        }
        const savedHash = libHashes.get(existing.id);
        row.skinId = existing.id;
        row.newName = "";
        row.include =
          row.variantOf !== null || !existing.imageUrl || !savedHash || !row.hash || hashDistance(savedHash, row.hash) > 4;
      });
      // Cards of a picture of another hero that is not a known hero are left unticked.
      built.forEach((row) => {
        const note = notesPerImage[row.imageIndex];
        if (note?.other && !note.route) row.include = false;
      });
      setImageNotes(notesPerImage);
      setHeroInputs(heroGuesses);
      setRows(built);
      setPhase("review");
      const warnings: string[] = [];
      if (readFailed) warnings.push("อ่านชื่อไม่ได้ กรุณาใส่ชื่อสกินให้แต่ละการ์ดเอง");
      if (noCards.length > 0) warnings.push(`ไม่พบการ์ดในภาพที่ ${noCards.join(", ")} (ข้ามไป)`);
      if (picked.length > MAX_FILES) warnings.push(`เลือกได้ครั้งละไม่เกิน ${MAX_FILES} ภาพ (ใช้ ${MAX_FILES} ภาพแรก)`);
      if (warnings.length > 0) setMessage({ kind: "error", text: warnings.join(" · ") });
    } catch {
      reset();
      setMessage({ kind: "error", text: "เปิดภาพไม่สำเร็จ ลองเลือกภาพใหม่" });
    }
  };

  const update = (index: number, patch: Partial<Row>) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const needsFix = (row: Row) => {
    const lib = row.libId ? libById.get(row.libId) : undefined;
    return (
      Boolean(lib) &&
      row.newName.trim().length >= 2 &&
      (normalizeSkinName(lib?.heroName ?? "") !== normalizeSkinName(heroFor(row.imageIndex)) ||
        normalizeSkinName(lib?.name ?? "") !== normalizeSkinName(row.newName))
    );
  };
  const chosen = rows.filter(
    (row) =>
      row.include &&
      row.duplicateOf === null &&
      (row.libId
        ? needsFix(row)
        : row.skinId && (row.skinId !== NEW || row.newName.trim().length >= 2))
  );
  const keyOf = (row: Row) =>
    row.libId
      ? `fix:${row.libId}`
      : row.skinId === NEW
        ? `new:${normalizeSkinName(heroFor(row.imageIndex))}:${normalizeSkinName(row.newName)}`
        : `id:${row.skinId}`;
  const keys = chosen.map(keyOf);
  const duplicated = keys.some((key, i) => keys.indexOf(key) !== i);
  const clashesWithExisting = chosen.some((row) => row.skinId === NEW && existingNames.has(normalizeSkinName(row.newName)));
  const needsHero = chosen.some((row) => (row.skinId === NEW || row.libId) && heroFor(row.imageIndex).length < 2);

  // Skins of the heroes in this batch that none of the cards refers to: possibly wrong entries.
  const referenced = new Set(rows.flatMap((row) => [row.libId, row.skinId].filter((v): v is string => Boolean(v) && v !== NEW)));
  const batchHeroes = new Set(
    Array.from({ length: imagesRef.current.length }, (_, k) => normalizeSkinName(heroFor(k))).filter(Boolean)
  );
  const leftovers = rows.length
    ? library.filter((l) => batchHeroes.has(normalizeSkinName(l.heroName)) && !referenced.has(l.id))
    : [];
  // A leftover is ticked for deletion only when it copies a card of this batch (same
  // name, a misread of its name, or the same picture). One that is simply not in
  // the screenshots is kept unless ticked: the screenshots may not show every skin.
  const isCopy = (l: LibrarySkin) =>
    rows.some((row) => {
      if (row.duplicateOf !== null || normalizeSkinName(heroFor(row.imageIndex)) !== normalizeSkinName(l.heroName)) return false;
      if (normalizeSkinName(row.newName) === normalizeSkinName(l.name)) return true;
      if (VERSIONED.test(l.name) || VERSIONED.test(row.newName)) return false;
      return (
        nameSimilarity(row.newName, l.name) >= 0.8 ||
        Boolean(l.imageHash && row.hash && hashDistance(l.imageHash, row.hash) <= 4)
      );
    });
  // keepIds: leftovers whose suggested tick was changed by the admin.
  const toDelete = leftovers.filter((l) => isCopy(l) !== keepIds.has(l.id));
  const blocked = (chosen.length === 0 && toDelete.length === 0) || duplicated || clashesWithExisting || needsHero;

  const saveAll = async () => {
    if (blocked || savingRef.current) return;
    savingRef.current = true;
    try {
      await saveRows();
    } finally {
      savingRef.current = false;
    }
  };
  const saveRows = async () => {
    setPhase("saving");
    setMessage(null);
    let saved = 0;
    // Wrong entries whose names a new skin needs go first; the rest only after every
    // save worked, so a failed save never leaves the hero with fewer skins.
    let deletedCount = 0;
    let failed = false;
    const fail = (i: number, patch: Partial<Row>) => {
      failed = true;
      update(i, patch);
    };
    const newNames = new Set(chosen.filter((row) => row.skinId === NEW).map((row) => normalizeSkinName(row.newName)));
    const removeSkins = async (list: LibrarySkin[]) => {
      if (list.length === 0) return;
      try {
        deletedCount += (await deleteSkinsAction(list.map((l) => l.id))).deleted;
      } catch {
        failed = true;
      }
    };
    await removeSkins(toDelete.filter((l) => newNames.has(normalizeSkinName(l.name))));
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!chosen.includes(row)) continue;
      const img = imagesRef.current[row.imageIndex];
      update(i, { status: "saving", note: undefined });

      // A skin found again by its picture: only its name / hero is corrected.
      if (row.libId) {
        let renamed = false;
        try {
          const result = await fixSkinAction(row.libId, heroFor(row.imageIndex), row.newName);
          renamed = result.ok;
          if (!result.ok) fail(i, { status: "error", note: result.error });
          else if (result.status === "same") update(i, { status: "ok", note: "ชื่อถูกต้องอยู่แล้ว" });
          else {
            saved++;
            update(i, { status: "ok", note: result.heroRemoved ? "แก้ชื่อแล้ว (ลบฮีโร่ชื่อผิดที่ว่างแล้ว)" : "แก้ชื่อรายการเดิมแล้ว" });
          }
        } catch {
          fail(i, { status: "error", note: "บันทึกไม่สำเร็จ" });
        }
        // A bare-named EVO entry renamed to its level also gets this card's picture.
        if (row.skinId !== row.libId || !renamed) continue;
      }

      // Same size as the skin pictures already added, else the card's own size.
      let outW = row.card.w;
      let outH = row.card.h;
      if (refSize) {
        outW = Math.min(900, refSize.w);
        outH = Math.round((outW * refSize.h) / refSize.w);
      } else {
        const k = Math.min(1, 900 / Math.max(outW, outH));
        outW = Math.round(outW * k);
        outH = Math.round(outH * k);
      }
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      canvas.getContext("2d")?.drawImage(img, row.card.x, row.card.y, row.card.w, row.card.h, 0, 0, outW, outH);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) {
        fail(i, { status: "error", note: "ตัดรูปไม่สำเร็จ" });
        continue;
      }
      const form = new FormData();
      form.append("image", new File([blob], "skin.jpg", { type: "image/jpeg" }));
      try {
        if (row.skinId === NEW) {
          const result = await addSkinFromScreenshotAction(heroFor(row.imageIndex), row.newName, form, row.hash);
          if (!result.ok) fail(i, { status: "error", note: result.error });
          else if (result.status === "skipped") update(i, { status: "ok", note: "มีสกินชื่อนี้อยู่แล้ว ข้ามไป" });
          else {
            saved++;
            update(i, { status: "ok", note: "สร้างสกินใหม่แล้ว" });
          }
        } else {
          const result = await setSkinImageAction(row.skinId, form, row.hash);
          if (result.error) fail(i, { status: "error", note: result.error });
          else {
            saved++;
            update(i, { status: "ok", note: "ใส่รูปแล้ว" });
          }
        }
      } catch {
        fail(i, { status: "error", note: "บันทึกไม่สำเร็จ" });
      }
    }
    if (!failed) {
      await removeSkins(toDelete.filter((l) => !newNames.has(normalizeSkinName(l.name))));
    }
    setPhase("done");
    setMessage({
      kind: saved > 0 || deletedCount > 0 ? "ok" : "error",
      text:
        saved > 0 || deletedCount > 0
          ? `บันทึก ${saved} สกิน${deletedCount > 0 ? ` · ลบรายการที่ไม่อยู่ในภาพ ${deletedCount}` : ""} แล้ว`
          : "ไม่ได้บันทึกสกินใหม่",
    });
    router.refresh();
  };

  const imageCount = imagesRef.current.length;

  return (
    <div ref={boxRef} className="card scroll-mt-24 space-y-4 p-4">
      <input
        ref={chooserRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        data-testid="auto-chooser"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) void onPick(files);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-ink">
            {fixedHeroName ? "แยกรูปสกินอัตโนมัติจากภาพแคป" : "ส่งภาพแคป สร้างฮีโร่ ชื่อสกิน และรูปให้เลย"}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            เลือกภาพแคปที่มีการ์ดสกินได้หลายภาพพร้อมกัน ระบบจะแยกการ์ด อ่านชื่อใต้การ์ด{fixedHeroName ? "" : " และชื่อฮีโร่ที่หัวหน้าจอ"} สกินที่ยังไม่มีจะถูกสร้างใหม่ตามชื่อที่อ่านได้ พร้อมรูป ไม่ทับรูปเดิม และไม่ใส่ซ้ำ
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {phase === "idle" || phase === "done" ? (
            <button type="button" onClick={() => chooserRef.current?.click()} className="btn-primary">
              {phase === "done" ? "เลือกภาพอื่น" : "เลือกภาพแคป (หลายภาพได้)"}
            </button>
          ) : null}
          {phase === "review" || phase === "done" ? (
            <button type="button" onClick={close} className="btn-secondary inline-flex items-center gap-1.5" aria-label="ปิดหน้าตรวจ">
              <X className="h-4 w-4" strokeWidth={2} aria-hidden />
              ปิด
            </button>
          ) : null}
        </div>
      </div>

      <datalist id="auto-hero-names">
        {heroNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {message ? (
        <p
          className={`rounded-lg px-3 py-2 text-sm ${
            message.kind === "ok" ? "bg-emerald-500/10 text-emerald-300" : "bg-rose-500/10 text-rose-300"
          }`}
        >
          {message.text}
        </p>
      ) : null}

      {phase === "working" ? <p className="text-sm text-ink-muted">{progress}</p> : null}

      {phase === "review" || phase === "saving" || phase === "done" ? (
        <>
          <p className="text-sm text-ink-muted">
            {imageCount} ภาพ พบการ์ดรวม {rows.length} ใบ ตรวจชื่อสกินก่อนกดบันทึก แก้ชื่อได้ในช่อง ถ้าชื่อที่อ่านผิดหรือไม่ต้องการใบไหน ให้เอาติ๊กออก
          </p>

          {Array.from({ length: imageCount }, (_, imageIndex) => {
            const group = rows.map((row, i) => ({ row, i })).filter(({ row }) => row.imageIndex === imageIndex);
            return (
              <section key={imageIndex} className="space-y-3">
                <div className="flex flex-wrap items-end gap-3 border-t border-border pt-3">
                  <h3 className="text-sm font-semibold text-ink">
                    ภาพที่ {imageIndex + 1} <span className="font-normal text-ink-muted">({group.length} ใบ)</span>
                  </h3>
                  {imageNotes[imageIndex]?.other ? (
                    <p className="w-full text-xs text-rose-300">
                      {imageNotes[imageIndex].route
                        ? `ภาพนี้เป็นของฮีโร่ ${imageNotes[imageIndex].route} ไม่ใช่ ${fixedHeroName} จะบันทึกให้ฮีโร่ ${imageNotes[imageIndex].route} แทน`
                        : `ภาพนี้น่าจะเป็นฮีโร่ ${imageNotes[imageIndex].other} ไม่ใช่ ${fixedHeroName} จึงไม่ได้ติ๊กไว้ ถ้าจะเพิ่มให้ฮีโร่นั้น ให้ส่งที่หน้าคลังสกิน`}
                    </p>
                  ) : null}
                  {imageNotes[imageIndex]?.guessed ? (
                    <p className="w-full text-xs text-gold-ink">อ่านชื่อฮีโร่ในภาพนี้ไม่ได้ จึงใช้ชื่อจากภาพอื่น ตรวจให้แน่ใจว่าใช่ฮีโร่นี้</p>
                  ) : null}
                  {!fixedHeroName ? (
                    <label className="block w-56">
                      <span className="mb-1 block text-xs text-ink-muted">ชื่อฮีโร่ของภาพนี้ (สร้างให้ถ้ายังไม่มี)</span>
                      <input
                        value={heroInputs[imageIndex] ?? ""}
                        onChange={(event) =>
                          setHeroInputs((current) => current.map((v, k) => (k === imageIndex ? event.target.value : v)))
                        }
                        disabled={phase !== "review"}
                        maxLength={60}
                        className="input py-1.5 text-sm"
                        placeholder="เช่น Allain"
                        list="auto-hero-names"
                      />
                    </label>
                  ) : null}
                </div>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.map(({ row, i }) => {
                    const skin = skinById.get(row.skinId);
                    return (
                      <li key={i} className="space-y-2 rounded-xl border border-border bg-bg-soft p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={row.preview} alt="" className="w-full rounded-lg" />
                        <p className="truncate text-[11px] text-ink-muted" title={row.read}>
                          อ่านได้: {row.read || "—"}
                        </p>
                        {row.libId ? (
                          <div className="space-y-1.5 rounded-lg bg-card p-2 text-xs">
                            <p className="text-ink-muted">
                              ตรงกับรูปของสกินเดิม: <span className="text-ink">{libById.get(row.libId)?.heroName} / {libById.get(row.libId)?.name}</span>
                            </p>
                            <input
                              value={row.newName}
                              onChange={(event) => update(i, { newName: event.target.value, include: true })}
                              disabled={phase !== "review"}
                              maxLength={80}
                              className="input py-1.5 text-xs"
                              placeholder="ชื่อสกินที่ถูกต้อง"
                            />
                            {needsFix(row) ? (
                              row.duplicateOf === null ? (
                                <label className="flex items-center gap-2 text-ink">
                                  <input
                                    type="checkbox"
                                    checked={row.include}
                                    disabled={phase !== "review"}
                                    onChange={(event) => update(i, { include: event.target.checked })}
                                  />
                                  แก้ชื่อรายการเดิมเป็นชื่อนี้
                                </label>
                              ) : null
                            ) : (
                              <p className="text-emerald-300">ชื่อและฮีโร่ถูกต้องอยู่แล้ว (ไม่ต้องแก้)</p>
                            )}
                          </div>
                        ) : (
                        <select
                          value={row.skinId}
                          onChange={(event) => {
                            const value = event.target.value;
                            const next = skinById.get(value);
                            update(i, {
                              skinId: value,
                              include: value === NEW ? row.newName.trim().length >= 2 : Boolean(next) ? true : row.include,
                            });
                          }}
                          disabled={phase !== "review"}
                          className="input py-1.5 text-xs"
                        >
                          <option value="">— ข้ามใบนี้ —</option>
                          <option value={NEW}>+ สกินใหม่</option>
                          {/* A library skin this card was matched to (not in the hero's own list on this page). */}
                          {row.skinId && row.skinId !== NEW && !skins.some((s) => s.id === row.skinId) && libById.get(row.skinId) ? (
                            <option value={row.skinId}>
                              {libById.get(row.skinId)?.name}
                              {libById.get(row.skinId)?.imageUrl ? " (มีรูปแล้ว: จะเปลี่ยนรูป)" : ""}
                            </option>
                          ) : null}
                          {skins.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                              {s.hasImage ? " (มีรูปแล้ว: จะเปลี่ยนรูป)" : ""}
                            </option>
                          ))}
                        </select>
                        )}
                        {row.unsure && row.skinId === NEW ? (
                          <p className="text-[11px] text-rose-300">ชื่ออาจอ่านไม่ครบ ตรวจกับภาพอีกครั้ง</p>
                        ) : null}
                        {row.variantOf !== null && row.skinId === NEW ? (
                          <p className="text-[11px] text-gold-ink">
                            {row.evo
                              ? `อ่านเลเวลจากป้ายได้ ${row.evo} (ตรวจกับรูปอีกครั้ง)`
                              : "หลายเลเวล/หลายแบบ: อ่านเลเวลไม่ได้ แก้ชื่อใส่เลข EVO เองได้"}
                          </p>
                        ) : null}
                        {row.skinId === NEW ? (
                          <input
                            value={row.newName}
                            onChange={(event) =>
                              update(i, { newName: event.target.value, include: event.target.value.trim().length >= 2 })
                            }
                            disabled={phase !== "review"}
                            maxLength={80}
                            className="input py-1.5 text-xs"
                            placeholder="ชื่อสกิน"
                          />
                        ) : null}
                        {row.duplicateOf !== null ? (
                          <p className="text-xs text-rose-300">
                            {row.duplicateKind === "picture" ? "รูปซ้ำ" : "สกินซ้ำ"}กับใบที่ {row.duplicateOf + 1} (ไม่ใส่ซ้ำ)
                          </p>
                        ) : row.libId ? null : (
                          <label className="flex items-center gap-2 text-xs text-ink">
                            <input
                              type="checkbox"
                              checked={row.include && Boolean(row.skinId)}
                              disabled={!row.skinId || phase !== "review"}
                              onChange={(event) => update(i, { include: event.target.checked })}
                            />
                            {row.skinId === NEW ? "สร้างสกินนี้" : skin?.hasImage ? "เปลี่ยนรูปเดิมเป็นรูปนี้" : "ใส่รูปนี้"}
                          </label>
                        )}
                        {row.status === "saving" ? <p className="text-xs text-ink-muted">กำลังบันทึก...</p> : null}
                        {row.status === "ok" ? <p className="text-xs text-emerald-300">{row.note}</p> : null}
                        {row.status === "error" ? <p className="text-xs text-rose-300">{row.note}</p> : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

          {duplicated ? <p className="text-sm text-rose-300">มีสกินที่ถูกเลือกซ้ำกันหลายการ์ด ปรับให้การ์ดละสกินก่อน</p> : null}
          {clashesWithExisting ? (
            <p className="text-sm text-rose-300">มีชื่อสกินใหม่ที่ซ้ำกับสกินที่มีอยู่แล้ว ให้เลือกสกินนั้นจากช่องเลือกแทน</p>
          ) : null}
          {needsHero ? <p className="text-sm text-rose-300">ใส่ชื่อฮีโร่ให้ครบทุกภาพก่อน</p> : null}

          {leftovers.length > 0 ? (
            <div className="space-y-2 rounded-xl border border-border bg-bg-soft p-3">
              <h3 className="text-sm font-semibold text-ink">
                สกินในคลังที่ไม่เจอในภาพ {leftovers.length} รายการ · จะลบ {toDelete.length}
              </h3>
              <p className="text-xs text-ink-muted">
                ระบบติ๊กลบให้เองเฉพาะอันที่ซ้ำกับการ์ดในภาพ (ชื่อซ้ำ ชื่ออ่านเพี้ยน หรือรูปเดียวกัน) อันอื่นไม่ลบ เผื่อแคปมาไม่ครบ ถ้าส่งครบทุกการ์ดแล้วและอันไหนไม่มีจริง ให้ติ๊กเอง
              </p>
              <ul className="grid gap-1 sm:grid-cols-2">
                {leftovers.map((l) => (
                  <li key={l.id}>
                    <label className="flex items-center gap-2 text-xs text-ink">
                      <input
                        type="checkbox"
                        checked={toDelete.includes(l)}
                        disabled={phase !== "review"}
                        onChange={() =>
                          setKeepIds((current) => {
                            const next = new Set(current);
                            if (next.has(l.id)) next.delete(l.id);
                            else next.add(l.id);
                            return next;
                          })
                        }
                      />
                      {l.heroName} / {l.name}
                      {l.imageUrl ? "" : " (ไม่มีรูป)"}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {phase === "review" ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={saveAll} disabled={blocked} className="btn-primary">
                บันทึก {chosen.length} สกิน{toDelete.length > 0 ? ` · ลบ ${toDelete.length}` : ""}
              </button>
              <button type="button" onClick={close} className="btn-secondary">
                ยกเลิก
              </button>
            </div>
          ) : null}

          {phase === "done" ? (
            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              <button type="button" onClick={close} className="btn-primary">
                เสร็จ ปิดหน้าตรวจ
              </button>
              <button type="button" onClick={() => chooserRef.current?.click()} className="btn-secondary">
                เพิ่มภาพต่อ
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
