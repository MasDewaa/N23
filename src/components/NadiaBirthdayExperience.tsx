"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload as uploadToVercelBlob } from "@vercel/blob/client";
import {
  BIRTHDAY_PROFILE,
  BirthdayChapter,
  BirthdayVoucher,
  CatalogSlotKey,
  DECEMBER_GATE,
  MediaAsset,
  MonthMediaBundle,
  NADIA_CHAPTERS,
  isChapterLocked,
} from "@/config/nadia-content";
import { ChapterPhotoFrame, VoucherIcon } from "@/components/BirthdayArtwork";
import { useCardWheel } from "@/lib/use-card-wheel";

const CATALOG_SLOTS: { key: CatalogSlotKey; label: string; titlePrefix: string }[] = [
  { key: "progress", label: "STORY", titlePrefix: "Story & Momen" },
  { key: "berdua", label: "BERDUA", titlePrefix: "Momen Berdua" },
  { key: "makan", label: "MAKAN", titlePrefix: "Kuliner & Jajan" },
];

interface ClaimedGift {
  key: string;
  chapterNumber: string;
  voucher: BirthdayVoucher;
  option: string;
  qty: number;
}

type ViewMode = "line" | "detail" | "lineup";

const TOTAL = NADIA_CHAPTERS.length;
const LOUPE_SIZE = 196;
const LOUPE_RADIUS = LOUPE_SIZE / 2;
const LOUPE_ZOOM = 2.25;

function modIndex(n: number): number {
  return ((n % TOTAL) + TOTAL) % TOTAL;
}

export default function NadiaBirthdayExperience({
  detectedPhotos = {},
  monthMedia = {},
  uploadMode = "local",
  blobMissingOnVercel = false,
  initialWish,
}: {
  detectedPhotos?: Record<string, MediaAsset>;
  monthMedia?: Record<string, MonthMediaBundle>;
  uploadMode?: "blob" | "local";
  blobMissingOnVercel?: boolean;
  initialWish?: string;
}) {
  const router = useRouter();
  const [liveDetectedPhotos, setLiveDetectedPhotos] =
    useState<Record<string, MediaAsset>>(detectedPhotos);
  const [liveMonthMedia, setLiveMonthMedia] =
    useState<Record<string, MonthMediaBundle>>(monthMedia);

  useEffect(() => {
    setLiveDetectedPhotos(detectedPhotos);
    setLiveMonthMedia(monthMedia);
  }, [detectedPhotos, monthMedia]);

  const handleLock = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.refresh();
  };
  const chapters: BirthdayChapter[] = NADIA_CHAPTERS.map((ch) => ({
    ...ch,
    photo: liveDetectedPhotos[ch.number]?.src ?? ch.photo,
  }));
  // Starts at Chapter 01 (index 0) so Nadia journeys 01 -> 09 Happy 23rd!
  const [queuePos, setQueuePos] = useState<number>(0);
  const queuePosRef = useRef<number>(0);
  const animRafRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const [viewMode, setViewMode] = useState<ViewMode>("line");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const ch of NADIA_CHAPTERS) {
      for (const v of ch.vouchers) {
        map[v.id] = v.defaultOption;
      }
    }
    return map;
  });

  // Magnifying loupe cursor state
  const loupeTargetRef = useRef({ x: 0, y: 0, w: 320, h: 430, active: false });
  const loupeCurrentRef = useRef({ x: 0, y: 0 });
  const [loupeState, setLoupeState] = useState({
    visible: false,
    x: 0,
    y: 0,
    w: 320,
    h: 430,
  });

  const [selectedMediaIdx, setSelectedMediaIdx] = useState<Record<string, number>>({});
  const [lightbox, setLightbox] = useState<{
    title: string;
    subtitle: string;
    items: MediaAsset[];
    index: number;
  } | null>(null);
  const lightboxDialogRef = useRef<HTMLDialogElement>(null);

  const [gifts, setGifts] = useState<ClaimedGift[]>([]);
  const [passConfirmed, setPassConfirmed] = useState<{
    passId: string;
    giftCount: number;
    claimedList: string[];
  } | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [wishDraft, setWishDraft] = useState(initialWish ?? "");
  const [savedWish, setSavedWish] = useState<string | null>(initialWish ?? null);
  const [candlesBlown, setCandlesBlown] = useState(Boolean(initialWish));
  const [wishSubmitting, setWishSubmitting] = useState(false);
  const [editingWish, setEditingWish] = useState(false);
  const [uploadSlot, setUploadSlot] = useState<CatalogSlotKey>("berdua");
  const [uploadingMonth12, setUploadingMonth12] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const month12FileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bagDialogRef = useRef<HTMLDialogElement>(null);
  const welcomeDialogRef = useRef<HTMLDialogElement>(null);
  const wishDialogRef = useRef<HTMLDialogElement>(null);
  const lastSettledChapterRef = useRef<string | null>(null);

  const activeIndex = modIndex(Math.round(queuePos));
  const activeChapter: BirthdayChapter = chapters[activeIndex];
  const activeChapterLocked = isChapterLocked(activeChapter.number);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const stopAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  // Animate smoothly to an absolute (unbounded, looping) queue position
  const animateToPos = useCallback(
    (targetPos: number) => {
      stopAnim();
      const start = queuePosRef.current;
      const dist = targetPos - start;
      if (Math.abs(dist) < 0.001) {
        queuePosRef.current = targetPos;
        setQueuePos(targetPos);
        return;
      }
      const duration = Math.min(480, Math.max(240, Math.abs(dist) * 260));
      const t0 = performance.now();

      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        const val = start + dist * eased;
        queuePosRef.current = val;
        setQueuePos(val);
        if (p < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          queuePosRef.current = targetPos;
          setQueuePos(targetPos);
          animRafRef.current = null;
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  // Jump via shortest circular path to a chapter index (0..11)
  const animateToIndex = useCallback(
    (targetChapterIdx: number) => {
      const currentRounded = Math.round(queuePosRef.current);
      const currentMod = modIndex(currentRounded);
      let delta = ((targetChapterIdx - currentMod) % TOTAL + TOTAL) % TOTAL;
      if (delta > TOTAL / 2) delta -= TOTAL;
      animateToPos(currentRounded + delta);
    },
    [animateToPos]
  );

  // Smooth RAF lerp loop for circular magnifying loupe cursor
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const target = loupeTargetRef.current;
      if (target.active && !isDragging) {
        const cur = loupeCurrentRef.current;
        cur.x += (target.x - cur.x) * 0.24;
        cur.y += (target.y - cur.y) * 0.24;
        setLoupeState({
          visible: true,
          x: cur.x,
          y: cur.y,
          w: target.w,
          h: target.h,
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDragging]);

  const getLocalCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const scaleX = rect.width / (el.offsetWidth || rect.width);
    const scaleY = rect.height / (el.offsetHeight || rect.height);
    return {
      x: (e.clientX - rect.left) / scaleX,
      y: (e.clientY - rect.top) / scaleY,
      w: el.offsetWidth || rect.width,
      h: el.offsetHeight || rect.height,
    };
  };

  const handleFigureEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const { x, y, w, h } = getLocalCoords(e);
    loupeTargetRef.current = { x, y, w, h, active: true };
    loupeCurrentRef.current = { x, y };
    setLoupeState({ visible: true, x, y, w, h });
  };

  const handleFigureMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || isDragging) return;
    const { x, y, w, h } = getLocalCoords(e);
    loupeTargetRef.current = { x, y, w, h, active: true };
  };

  const handleFigureLeave = () => {
    loupeTargetRef.current.active = false;
    setLoupeState((prev) => ({ ...prev, visible: false }));
  };

  const openLightbox = (title: string, subtitle: string, items: MediaAsset[], index: number) => {
    setLightbox({ title, subtitle, items, index });
    requestAnimationFrame(() => {
      lightboxDialogRef.current?.showModal();
    });
  };

  // Keyboard navigation (infinite looping)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxDialogRef.current?.open) {
        if (e.key === "ArrowRight") {
          setLightbox((prev) =>
            prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
          );
        } else if (e.key === "ArrowLeft") {
          setLightbox((prev) =>
            prev
              ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
              : null
          );
        }
        return;
      }
      if (welcomeDialogRef.current?.open || bagDialogRef.current?.open || wishDialogRef.current?.open) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        animateToPos(Math.round(queuePosRef.current) + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        animateToPos(Math.round(queuePosRef.current) - 1);
      } else if (e.key === "Escape" && viewMode === "detail") {
        setViewMode("line");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [animateToPos, viewMode]);

  // Show welcoming modal right after entering passcode & restore saved wish
  useEffect(() => {
    try {
      if (!DECEMBER_GATE.locked && !initialWish) {
        const storedWish = localStorage.getItem("n23_saved_wish");
        if (storedWish) {
          setSavedWish(storedWish);
          setWishDraft(storedWish);
          setCandlesBlown(true);
        }
      }
      if (sessionStorage.getItem("n23_show_welcome") === "1") {
        sessionStorage.removeItem("n23_show_welcome");
        if (welcomeDialogRef.current && !welcomeDialogRef.current.open) {
          welcomeDialogRef.current.showModal();
          setConfettiActive(true);
          setTimeout(() => setConfettiActive(false), 3000);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [initialWish]);

  useEffect(() => {
    if (isDragging || viewMode === "lineup" || animRafRef.current !== null || !Number.isInteger(queuePos)) {
      return;
    }

    const chapterNumber = activeChapter.number;
    if (lastSettledChapterRef.current === chapterNumber) return;
    lastSettledChapterRef.current = chapterNumber;

    const dialog = wishDialogRef.current;
    if (
      chapterNumber === "12" &&
      dialog &&
      !dialog.open &&
      !welcomeDialogRef.current?.open &&
      !bagDialogRef.current?.open &&
      !lightboxDialogRef.current?.open
    ) {
      dialog.showModal();
    }
  }, [activeChapter.number, isDragging, queuePos, viewMode]);

  const applyMonth12Bundle = useCallback(
    (updater: (current: MonthMediaBundle) => MonthMediaBundle) => {
      let nextCover: MediaAsset | undefined;
      setLiveMonthMedia((prev) => {
        const base: MonthMediaBundle = prev["12"] ?? {
          progress: [],
          berdua: [],
          makan: [],
        };
        const updated = updater(base);
        const relabel = (items: MediaAsset[]) =>
          items.map((item, idx) => ({ ...item, label: String(idx + 1).padStart(2, "0") }));
        const normalized: MonthMediaBundle = {
          progress: relabel(updated.progress),
          berdua: relabel(updated.berdua),
          makan: relabel(updated.makan),
        };
        nextCover = normalized.berdua[0] ?? normalized.progress[0] ?? normalized.makan[0];
        normalized.cover = nextCover;
        return { ...prev, "12": normalized };
      });
      setLiveDetectedPhotos((prev) => {
        const copy = { ...prev };
        if (nextCover) {
          copy["12"] = nextCover;
        } else {
          delete copy["12"];
        }
        return copy;
      });
    },
    []
  );

  const handleMonth12Upload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || uploadingMonth12) return;
    if (blobMissingOnVercel) {
      showToast("Aktifkan Vercel Blob Store di dashboard Vercel dulu ya.");
      return;
    }

    const files = Array.from(fileList);
    const targetSlot = uploadSlot;
    const slotDefaultCaption = NADIA_CHAPTERS.find((c) => c.number === "12")?.catalog[
      targetSlot
    ]?.caption;

    setUploadingMonth12(true);
    const addedAssets: MediaAsset[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const prefixLabel = files.length > 1 ? `(${i + 1}/${files.length}) ` : "";
        setUploadProgressText(`${prefixLabel}Mengupload ${file.name}...`);

        const isVideo =
          file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);

        if (uploadMode === "blob") {
          const cleanName =
            file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+/, "") ||
            `momen-${Date.now()}.jpg`;
          const result = await uploadToVercelBlob(
            `months/12/${targetSlot}/${Date.now()}-${cleanName}`,
            file,
            {
              access: "public",
              handleUploadUrl: "/api/month12/upload",
              multipart: file.size > 4 * 1024 * 1024,
              onUploadProgress: ({ percentage }) => {
                setUploadProgressText(
                  `${prefixLabel}Upload ${Math.round(percentage)}%`
                );
              },
            }
          );
          addedAssets.push({
            src: result.url,
            kind: isVideo ? "video" : "image",
            label: "01",
            caption: slotDefaultCaption,
            deletable: true,
          });
        } else {
          const formData = new FormData();
          formData.append("slot", targetSlot);
          formData.append("file", file);
          const res = await fetch("/api/month12/upload", {
            method: "PUT",
            body: formData,
          });
          const data = (await res.json()) as {
            ok?: boolean;
            url?: string;
            kind?: "image" | "video";
            message?: string;
          };
          if (!res.ok || !data.url) {
            throw new Error(data.message || "Gagal mengupload file.");
          }
          addedAssets.push({
            src: data.url,
            kind: data.kind ?? (isVideo ? "video" : "image"),
            label: "01",
            caption: slotDefaultCaption,
            deletable: true,
          });
        }
      }

      if (addedAssets.length > 0) {
        let finalLength = 1;
        applyMonth12Bundle((cur) => {
          const merged = [...cur[targetSlot], ...addedAssets];
          finalLength = merged.length;
          return { ...cur, [targetSlot]: merged };
        });
        setSelectedMediaIdx((prev) => ({
          ...prev,
          [`12-${targetSlot}`]: Math.max(0, finalLength - 1),
        }));
        showToast(`${addedAssets.length} momen Desember berhasil tersimpan! 📸`);
        router.refresh();
      }
    } catch (err) {
      showToast((err as Error).message || "Upload gagal, coba lagi ya.");
    } finally {
      setUploadingMonth12(false);
      setUploadProgressText(null);
      if (month12FileInputRef.current) {
        month12FileInputRef.current.value = "";
      }
    }
  };

  const handleMonth12Delete = async (slotKey: CatalogSlotKey, asset: MediaAsset) => {
    try {
      const res = await fetch("/api/month12/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ src: asset.src }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message || "Gagal menghapus media.");
      }
      applyMonth12Bundle((cur) => ({
        ...cur,
        [slotKey]: cur[slotKey].filter((item) => item.src !== asset.src),
      }));
      setSelectedMediaIdx((prev) => ({
        ...prev,
        [`12-${slotKey}`]: 0,
      }));
      showToast("Foto/video Bulan 12 dihapus.");
      router.refresh();
    } catch (err) {
      showToast((err as Error).message || "Gagal menghapus media.");
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishDraft.trim();
    if (!cleaned || wishSubmitting) return;

    setWishSubmitting(true);
    try {
      await fetch("/api/wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wish: cleaned }),
      });
    } catch {
      // Silent fallback so UI experience stays smooth
    }

    try {
      localStorage.setItem("n23_saved_wish", cleaned);
    } catch {
      // ignore
    }

    setSavedWish(cleaned);
    setCandlesBlown(true);
    setEditingWish(false);
    setWishSubmitting(false);
    wishDialogRef.current?.close();
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 3400);
    showToast("Lilin sudah ditiup & harapanmu tersimpan! Semoga terkabul ♡");
  };

  // Light-dismiss fallback for native <dialog closedby="any">
  useEffect(() => {
    if (typeof HTMLDialogElement === "undefined" || "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const dialogs = [
      bagDialogRef.current,
      lightboxDialogRef.current,
      welcomeDialogRef.current,
      wishDialogRef.current,
    ].filter(Boolean) as HTMLDialogElement[];
    if (dialogs.length === 0) return;

    const cleanups = dialogs.map((dialog) => {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      return () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  useEffect(() => {
    return () => {
      stopAnim();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [stopAnim]);

  // Pointer drag handlers on the stage
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode === "lineup") return;
    if ((e.target as HTMLElement).closest("button, a, textarea, input")) return;
    stopAnim();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    loupeTargetRef.current.active = false;
    setLoupeState((prev) => ({ ...prev, visible: false }));
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: queuePosRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragState.current;
    if (!d.active) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 6) d.moved = true;

    const now = performance.now();
    const dt = Math.max(8, now - d.lastTime);
    const stepDx = e.clientX - d.lastX;
    d.velocity = stepDx / dt;
    d.lastX = e.clientX;
    d.lastTime = now;

    // Dragging LEFT advances the queue (01 -> 02 -> ... -> 12 -> 01) infinitely
    const dragDelta = (-dx * 0.9 - dy * 0.25) / 185;
    const nextPos = d.startPos + dragDelta;

    queuePosRef.current = nextPos;
    setQueuePos(nextPos);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragState.current;
    if (!d.active) return;
    d.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(d.pointerId);
    } catch {
      // ignore
    }

    // Flick left (negative velocity) advances forward smoothly
    const projected = queuePosRef.current - d.velocity * 0.75;
    animateToPos(Math.round(projected));
  };

  const handleWheel = useCardWheel((direction) => {
    animateToPos(Math.round(queuePosRef.current) + direction);
  });

  const claimVoucher = (chapterNumber: string, voucher: BirthdayVoucher) => {
    const option = selectedOptions[voucher.id] ?? voucher.defaultOption;
    const key = `${voucher.id}-${option}`;
    setPassConfirmed(null);
    setGifts((prev) => {
      const existing = prev.find((g) => g.key === key);
      if (existing) {
        return prev.map((g) => (g.key === key ? { ...g, qty: g.qty + 1 } : g));
      }
      return [...prev, { key, chapterNumber, voucher, option, qty: 1 }];
    });
    showToast(`Claimed: ${voucher.name} (${option}) ♡`);
  };

  const claimFullChapter = (chapter: BirthdayChapter, openDrawer = false) => {
    setPassConfirmed(null);
    setGifts((prev) => {
      const next = [...prev];
      for (const voucher of chapter.vouchers) {
        const option = selectedOptions[voucher.id] ?? voucher.defaultOption;
        const key = `${voucher.id}-${option}`;
        const existingIdx = next.findIndex((g) => g.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + 1 };
        } else {
          next.push({ key, chapterNumber: chapter.number, voucher, option, qty: 1 });
        }
      }
      return next;
    });
    showToast(`Claimed semua 3 voucher Chapter ${chapter.number} · FREE ♡`);
    if (openDrawer) {
      bagDialogRef.current?.showModal();
    }
  };

  const removeGift = (key: string) => {
    setGifts((prev) => prev.filter((g) => g.key !== key));
  };

  const totalGiftCount = gifts.reduce((sum, g) => sum + g.qty, 0);

  const handleRedeemPass = () => {
    setCopiedTicket(false);
    setPassConfirmed({
      passId: "NKD-23-1012",
      giftCount: totalGiftCount,
      claimedList: gifts.map((g) => `${g.voucher.name} (${g.option})`),
    });
    setGifts([]);
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 3200);
  };

  const copyPassToClipboard = async () => {
    if (!passConfirmed) return;
    const text = [
      `🎂 NADIA'S 23RD BIRTHDAY PASS (${passConfirmed.passId})`,
      `For: Nadia Kumala Dewi · 10 Desember 2003 (23 Tahun)`,
      `---`,
      ...passConfirmed.claimedList.map((item, i) => `${i + 1}. ${item}`),
      `---`,
      `Status: 100% FREE · Valid Forever ♡`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTicket(true);
      showToast("Daftar kado tersalin! Tinggal paste ke WhatsApp ♡");
      setTimeout(() => setCopiedTicket(false), 2200);
    } catch {
      showToast("Gagal menyalin — silakan screenshot tiketnya ya ♡");
    }
  };

  return (
    <div className="nx-root">
      <style>{`
        .nx-root {
          --nx-bg: #EFECE7;
          --nx-dark: #121212;
          --nx-ink: #111111;
          --nx-muted: #66645F;
          --nx-yellow: #FFE51F;
          --nx-line: #171717;
          --nx-white: #FFFFFF;
          --nx-display: "Nohemi", var(--font-display-fallback), "Inter", sans-serif;
          --nx-mono: var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
          min-height: 100svh;
          height: 100svh;
          display: flex;
          flex-direction: column;
          background: var(--nx-bg);
          color: var(--nx-ink);
          font-family: var(--nx-display);
          overflow: hidden;
          user-select: none;
        }

        /* Top Dark Navbar */
        .nx-header {
          height: 68px;
          flex: none;
          background: var(--nx-dark);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          z-index: 40;
        }

        .nx-brand {
          font-weight: 800;
          font-size: 26px;
          letter-spacing: -0.04em;
          display: inline-flex;
          align-items: baseline;
          gap: 3px;
          cursor: pointer;
          background: none;
          border: 0;
          color: inherit;
        }

        .nx-nav {
          display: flex;
          align-items: center;
          gap: 32px;
          font-family: var(--nx-mono);
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .nx-nav button {
          background: none;
          border: 0;
          color: rgba(255, 255, 255, 0.65);
          font: inherit;
          letter-spacing: inherit;
          text-transform: inherit;
          cursor: pointer;
          padding: 4px 0;
          transition: color 0.15s;
        }

        .nx-nav button:hover,
        .nx-nav button[data-active="true"] {
          color: var(--nx-yellow);
        }

        .nx-nav button[data-active="true"] {
          border-bottom: 1.5px solid var(--nx-yellow);
        }

        /* Ticket notch shape */
        .nx-ticket {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 0;
          cursor: pointer;
          font-family: var(--nx-mono);
          mask-image:
            radial-gradient(circle 5px at 0 50%, transparent 98%, #000 100%),
            radial-gradient(circle 5px at 100% 50%, transparent 98%, #000 100%);
          mask-composite: intersect;
          -webkit-mask-composite: source-in;
          transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.15s;
        }

        .nx-ticket:hover:not(:disabled) {
          transform: scale(1.03);
          filter: brightness(0.97);
        }

        .nx-ticket:active:not(:disabled) {
          transform: scale(0.98);
        }

        .nx-ticket:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        /* Main Split Layout */
        .nx-main {
          flex: 1;
          min-height: 0;
          display: grid;
          grid-template-columns: minmax(0, 1.85fr) minmax(320px, 0.85fr);
        }

        /* Left Interactive Timeline Stage */
        .nx-stage {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 26px 34px 28px;
          border-right: 1.5px solid var(--nx-line);
          overflow: hidden;
          touch-action: pan-y;
          background:
            radial-gradient(circle at 60% 50%, rgba(255, 255, 255, 0.75) 0%, rgba(239, 236, 231, 0) 64%),
            var(--nx-bg);
        }

        .nx-stage.draggable {
          cursor: grab;
        }

        .nx-stage.dragging {
          cursor: grabbing;
        }

        .nx-tape {
          position: absolute;
          left: 12%;
          bottom: 34%;
          width: 96%;
          height: 18px;
          background: var(--nx-yellow);
          transform: rotate(21deg);
          transform-origin: left center;
          pointer-events: none;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
        }

        .nx-stage-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          position: relative;
          z-index: 70;
          pointer-events: none;
        }

        .nx-stage-top > * {
          pointer-events: auto;
        }

        .nx-meta {
          font-family: var(--nx-mono);
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--nx-muted);
          margin-bottom: 14px;
        }

        .nx-title {
          margin: 0;
          font-size: clamp(42px, 5vw, 68px);
          line-height: 0.94;
          font-weight: 700;
          letter-spacing: -0.04em;
        }

        .nx-intro {
          margin: 18px 0 0;
          max-width: 345px;
          font-family: var(--nx-mono);
          font-size: 12.5px;
          line-height: 1.58;
          color: var(--nx-ink);
          animation: nxPopIn 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        /* Chapter Detail View — Back Link, Story & Dashed Receipt Table */
        .nx-back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: 0;
          padding: 0 0 4px;
          border-bottom: 1.5px solid var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--nx-ink);
          cursor: pointer;
          margin-bottom: 20px;
          transition: opacity 0.15s;
        }

        .nx-back-link:hover {
          opacity: 0.65;
        }

        .nx-story {
          margin: 0 0 22px;
          max-width: 345px;
          font-size: clamp(19px, 2.05vw, 25px);
          line-height: 1.24;
          font-weight: 700;
          letter-spacing: -0.03em;
          color: var(--nx-ink);
          animation: nxPopIn 0.3s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-receipt-table {
          width: 290px;
          max-width: 100%;
          border-top: 1.5px dashed var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11.5px;
          letter-spacing: 0.06em;
          color: var(--nx-ink);
        }

        .nx-receipt-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 9px 0;
          border-bottom: 1.5px dashed var(--nx-ink);
        }

        .nx-receipt-row span:first-child {
          color: var(--nx-muted);
        }

        .nx-receipt-row strong {
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }

        /* Queue Photo Layer */
        .nx-queue-layer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .nx-person-slot {
          position: absolute;
          right: 7%;
          bottom: 13%;
          width: clamp(240px, 27vw, 350px);
          height: clamp(325px, 37vw, 470px);
          transform-origin: 65% 88%;
          will-change: transform, opacity, filter;
          pointer-events: auto;
        }

        .nx-person-slot[data-mode="detail"] {
          right: auto;
          left: 63%;
          bottom: 11%;
          width: clamp(255px, 28vw, 360px);
          height: clamp(345px, 38vw, 485px);
          transform-origin: 50% 88%;
        }

        .nx-person-slot[data-active-figure="true"] {
          cursor: none;
        }

        .nx-person-slot[data-clickable="true"] {
          cursor: pointer;
        }

        /* Circular Magnifying Loupe Cursor */
        .nx-loupe {
          position: absolute;
          top: 0;
          left: 0;
          width: ${LOUPE_SIZE}px;
          height: ${LOUPE_SIZE}px;
          border-radius: 50%;
          border: 1.5px solid #121212;
          background: #f5f2ec;
          overflow: hidden;
          pointer-events: none;
          z-index: 90;
          box-shadow:
            0 18px 42px rgba(0, 0, 0, 0.28),
            inset 0 0 0 1px rgba(255, 255, 255, 0.35);
          will-change: transform, opacity;
        }

        .nx-loupe-inner {
          position: absolute;
          top: 0;
          left: 0;
          transform-origin: 0 0;
          pointer-events: none;
        }

        .nx-loupe::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(
            circle at 30% 24%,
            rgba(255, 255, 255, 0.22) 0%,
            rgba(255, 255, 255, 0) 52%
          );
          pointer-events: none;
        }

        /* Bottom Callout & Vertical Rolling Odometer */
        .nx-stage-bottom {
          position: relative;
          z-index: 70;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          pointer-events: none;
        }

        .nx-stage-bottom > * {
          pointer-events: auto;
        }

        .nx-serving-badge {
          display: inline-block;
          padding: 4px 10px;
          background: var(--nx-dark);
          color: var(--nx-yellow);
          font-family: var(--nx-mono);
          font-weight: 700;
          font-size: 11.5px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .nx-odometer {
          margin-top: 8px;
          height: clamp(78px, 9.5vw, 122px);
          overflow: hidden;
          position: relative;
        }

        .nx-odometer-strip {
          display: flex;
          flex-direction: column;
          transition: transform 0.54s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .nx-odometer-digit {
          height: clamp(78px, 9.5vw, 122px);
          display: flex;
          align-items: center;
          font-size: clamp(74px, 9.5vw, 122px);
          font-weight: 800;
          line-height: 0.9;
          letter-spacing: -0.05em;
          font-variant-numeric: tabular-nums;
          color: var(--nx-ink);
        }

        .nx-serving-title {
          font-size: clamp(24px, 2.6vw, 34px);
          font-weight: 700;
          letter-spacing: -0.03em;
          margin: 4px 0 16px;
          animation: nxPopIn 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-detail-cta-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        @keyframes nxPopIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .nx-scrubber {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
        }

        .nx-drag-hint {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          background: rgba(18, 18, 18, 0.86);
          color: #FFFFFF;
          font-family: var(--nx-mono);
          font-size: 11px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          border-radius: 999px;
          backdrop-filter: blur(6px);
        }

        .nx-step-row {
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(255, 255, 255, 0.88);
          border: 1.5px solid var(--nx-line);
          padding: 4px;
          backdrop-filter: blur(8px);
        }

        .nx-step-btn {
          min-width: 28px;
          height: 28px;
          border: 0;
          background: transparent;
          color: var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: background 0.15s, color 0.15s;
        }

        .nx-step-btn:hover {
          background: rgba(0, 0, 0, 0.08);
        }

        .nx-step-btn[data-active="true"] {
          background: var(--nx-dark);
          color: var(--nx-yellow);
        }

        /* Line-up Grid Mode (4x3 = 12 cards) */
        .nx-lineup-grid {
          position: relative;
          z-index: 20;
          flex: 1;
          min-height: 0;
          margin-top: 20px;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          overflow-y: auto;
          padding-bottom: 8px;
        }

        .nx-lineup-card {
          border: 1.5px solid var(--nx-line);
          background: rgba(255, 255, 255, 0.78);
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: left;
          cursor: pointer;
          transition: transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1), background 0.15s;
        }

        .nx-lineup-card:hover {
          transform: translateY(-3px);
          background: #FFFFFF;
        }

        .nx-lineup-card[data-active="true"] {
          background: #FFFFFF;
          box-shadow: inset 0 0 0 2px var(--nx-line);
        }

        /* Right Voucher / Photo Catalog Rail — scrollable so photos stay large & crisp */
        .nx-rail {
          background: var(--nx-white);
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
        }

        .nx-product-card {
          flex: none;
          padding: 18px 22px 22px;
          border-bottom: 1.5px solid var(--nx-line);
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: nxCardSwap 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-product-card:last-child {
          border-bottom: 0;
        }

        @keyframes nxCardSwap {
          from {
            opacity: 0;
            transform: translateX(12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .nx-size-btn {
          min-width: 30px;
          height: 26px;
          padding: 0 8px;
          border: 1.5px solid var(--nx-line);
          background: transparent;
          color: var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.12s, color 0.12s;
        }

        .nx-size-btn[data-active="true"] {
          background: var(--nx-dark);
          color: var(--nx-yellow);
        }

        .nx-catalog-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 168px;
          padding: 20px 16px;
          border: 1.5px dashed #9989A9;
          background: #F6F1FA;
          text-align: center;
        }

        .nx-catalog-empty svg {
          width: 56px;
          height: 50px;
        }

        .nx-catalog-empty-title {
          font-size: 21px;
          font-weight: 700;
          line-height: 1.15;
          letter-spacing: -0.025em;
        }

        .nx-catalog-empty p {
          max-width: 29ch;
          margin: 0;
          color: var(--nx-muted);
          font-size: 13px;
          line-height: 1.55;
        }

        /* Catalog real photo preview button inside right rail — tall & full-frame */
        .nx-catalog-media-btn {
          position: relative;
          width: 100%;
          height: 276px;
          border: 1.5px solid var(--nx-line);
          background: #141414;
          padding: 8px;
          overflow: hidden;
          cursor: zoom-in;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.18s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-catalog-media-btn:hover {
          transform: scale(1.01);
        }

        .nx-catalog-backdrop {
          position: absolute;
          inset: -16px;
          width: calc(100% + 32px);
          height: calc(100% + 32px);
          object-fit: cover;
          filter: blur(18px) brightness(0.72) saturate(1.1);
          pointer-events: none;
          z-index: 0;
        }

        .nx-catalog-fg {
          position: relative;
          z-index: 1;
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: 100%;
          object-fit: contain;
          display: block;
          border-radius: 4px;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
        }

        .nx-catalog-zoom-tag {
          position: absolute;
          right: 8px;
          bottom: 8px;
          z-index: 2;
          padding: 4px 9px;
          background: rgba(18, 18, 18, 0.88);
          color: var(--nx-yellow);
          font-family: var(--nx-mono);
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.06em;
          pointer-events: none;
        }

        .nx-month-upload {
          flex: none;
          padding: 18px 22px 22px;
          border-bottom: 1.5px solid var(--nx-line);
          background: var(--nx-white);
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: nxCardSwap 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .nx-wish-trigger {
          margin-inline-start: 8px;
          min-height: 44px;
          padding: 0 12px;
          background: var(--nx-yellow);
          color: var(--nx-ink);
          font-weight: 700;
        }

        dialog.nx-wish-dialog {
          width: min(470px, calc(100vw - 32px));
          max-height: calc(100dvh - 32px);
          margin: auto;
          padding: clamp(18px, 5vw, 28px);
          border: 2px solid var(--nx-line);
          background: linear-gradient(180deg, #FFF8D3, var(--nx-white) 65%);
          color: var(--nx-ink);
          font-family: var(--nx-display);
          overscroll-behavior: contain;
          overflow: auto;
        }

        dialog.nx-wish-dialog[open] {
          display: grid;
          gap: 16px;
          animation: nxPopIn 0.2s ease;
        }

        dialog.nx-wish-dialog::backdrop {
          background: rgba(12, 12, 12, 0.68);
          backdrop-filter: blur(4px);
        }

        .nx-wish-close {
          position: absolute;
          inset-block-start: 12px;
          inset-inline-end: 12px;
          width: 44px;
          height: 44px;
          border: 1.5px solid var(--nx-line);
          background: var(--nx-white);
          color: var(--nx-ink);
          font-size: 19px;
          cursor: pointer;
        }

        .nx-wish-heading {
          text-align: center;
        }

        .nx-wish-heading h2 {
          margin: 0;
          font-size: clamp(23px, 5vw, 31px);
          line-height: 1.1;
          letter-spacing: -0.035em;
        }

        .nx-wish-heading p {
          margin: 8px 0 0;
          color: var(--nx-muted);
          font-size: 14px;
          line-height: 1.5;
        }

        .nx-wish-signature {
          display: block;
          margin-top: 10px;
          color: var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 12px;
          letter-spacing: 0.06em;
        }

        .nx-wish-lock-note {
          display: grid;
          gap: 4px;
          padding-top: 14px;
          border-top: 1.5px dashed var(--nx-line);
          text-align: center;
        }

        .nx-wish-lock-note span {
          color: var(--nx-muted);
          font-family: var(--nx-mono);
          font-size: 13px;
        }

        .nx-wish-textarea {
          width: 100%;
          min-height: 106px;
          padding: 10px 12px;
          border: 1.5px solid var(--nx-line);
          background: #FFFFFF;
          color: var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 16px;
          line-height: 1.5;
          resize: vertical;
          outline: none;
          user-select: text;
        }

        .nx-wish-textarea:focus {
          outline: 2px solid var(--nx-ink);
          outline-offset: 2px;
        }

        .nx-wish-saved-box {
          padding: 12px 14px;
          border: 1.5px dashed var(--nx-line);
          background: #FFFFFF;
          font-family: var(--nx-mono);
          font-size: 12.5px;
          line-height: 1.55;
          color: var(--nx-ink);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .nx-wish-form,
        .nx-wish-actions {
          display: flex;
          gap: 8px;
        }

        .nx-wish-form {
          flex-direction: column;
        }

        .nx-wish-actions {
          flex-wrap: wrap;
        }

        .nx-wish-action {
          min-height: 44px;
          padding: 0 14px;
        }

        .nx-wish-primary {
          flex: 1;
          background: var(--nx-dark);
          color: var(--nx-yellow);
          font-weight: 700;
        }

        /* Lightbox Native <dialog> */
        dialog.nx-lightbox {
          padding: 0;
          margin: auto;
          border: 2px solid var(--nx-line);
          background: var(--nx-white);
          color: var(--nx-ink);
          width: min(760px, calc(100vw - 32px));
          max-height: calc(100svh - 32px);
          overflow: hidden;
          font-family: var(--nx-display);
        }

        dialog.nx-lightbox[open] {
          display: flex;
          flex-direction: column;
          animation: nxPopIn 0.2s ease;
        }

        dialog.nx-lightbox:modal {
          overscroll-behavior: contain;
        }

        dialog.nx-lightbox::backdrop {
          background: rgba(0, 0, 0, 0.74);
          backdrop-filter: blur(6px);
          overflow: hidden;
          overscroll-behavior: contain;
        }

        /* Welcome Modal after Passcode */
        dialog.nx-welcome-dialog {
          padding: 0;
          margin: auto;
          border: 2px solid var(--nx-line);
          background: var(--nx-white);
          color: var(--nx-ink);
          width: min(700px, calc(100vw - 32px));
          max-height: calc(100svh - 32px);
          overflow: hidden;
          font-family: var(--nx-display);
          box-shadow: 0 28px 72px rgba(0, 0, 0, 0.42);
        }

        dialog.nx-welcome-dialog[open] {
          display: flex;
          flex-direction: column;
          animation: nxPopIn 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        dialog.nx-welcome-dialog:modal {
          overscroll-behavior: contain;
        }

        dialog.nx-welcome-dialog::backdrop {
          background: rgba(12, 12, 12, 0.72);
          backdrop-filter: blur(6px);
          overflow: hidden;
          overscroll-behavior: contain;
        }

        .nx-welcome-grid {
          display: grid;
          grid-template-columns: 270px minmax(0, 1fr);
          overflow-y: auto;
        }

        @media (max-width: 640px) {
          .nx-welcome-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Toast */
        .nx-toast {
          position: fixed;
          left: 50%;
          bottom: 24px;
          transform: translateX(-50%);
          z-index: 120;
          background: var(--nx-dark);
          color: var(--nx-yellow);
          padding: 10px 18px;
          font-family: var(--nx-mono);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.04em;
          border: 1.5px solid var(--nx-yellow);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
          animation: nxPopIn 0.2s ease;
        }

        /* Confetti burst */
        .nx-confetti-wrap {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 200;
          overflow: hidden;
        }

        .nx-confetti-piece {
          position: absolute;
          top: -16px;
          width: 10px;
          height: 16px;
          animation: nxFall 2.8s cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
        }

        @keyframes nxFall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(105vh) rotate(540deg);
            opacity: 0;
          }
        }

        /* Thermal-Receipt Gift Pass Dialog */
        dialog.nx-bag-dialog {
          padding: 0;
          margin: 0 0 0 auto;
          height: 100svh;
          max-height: 100svh;
          width: min(440px, 100vw);
          border: 0;
          border-left: 2px solid var(--nx-line);
          background: var(--nx-white);
          color: var(--nx-ink);
          font-family: var(--nx-display);
        }

        dialog.nx-bag-dialog[open] {
          display: flex;
          flex-direction: column;
        }

        dialog.nx-bag-dialog:modal {
          overscroll-behavior: contain;
        }

        dialog.nx-bag-dialog::backdrop {
          background: rgba(0, 0, 0, 0.52);
          backdrop-filter: blur(3px);
          overflow: hidden;
          overscroll-behavior: contain;
        }

        .nx-checkout-receipt {
          border-top: 1.5px dashed var(--nx-ink);
          font-family: var(--nx-mono);
          font-size: 12px;
        }

        .nx-checkout-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1.5px dashed var(--nx-ink);
        }

        @media (max-width: 920px) {
          .nx-root {
            height: auto;
            overflow: auto;
          }
          .nx-nav {
            display: none;
          }
          .nx-main {
            grid-template-columns: 1fr;
          }
          .nx-stage {
            min-height: 680px;
            border-right: 0;
            border-bottom: 1.5px solid var(--nx-line);
            padding: 18px 16px 20px;
          }
          .nx-person-slot {
            right: 4%;
            bottom: 18%;
            width: 220px;
            height: 295px;
          }
          .nx-person-slot[data-mode="detail"] {
            left: 50%;
            bottom: 22%;
            width: 220px;
            height: 295px;
          }
          .nx-stage-bottom {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .nx-scrubber {
            align-items: flex-start;
            width: 100%;
          }
          .nx-step-row {
            flex-wrap: wrap;
            max-width: 100%;
          }
          .nx-lineup-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nx-odometer-strip,
          .nx-serving-title,
          .nx-product-card,
          .nx-month-upload,
          dialog.nx-wish-dialog[open],
          .nx-ticket,
          .nx-loupe,
          .nx-confetti-piece {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* Top Dark Header */}
      <header className="nx-header">
        <button
          type="button"
          className="nx-brand"
          onClick={() => setViewMode("line")}
          aria-label="Nadia 23rd Birthday Home"
        >
          <span>{BIRTHDAY_PROFILE.shortName}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--nx-yellow)" }}>
            {BIRTHDAY_PROFILE.age}
          </span>
        </button>

        <nav className="nx-nav" aria-label="Birthday navigation">
          <button
            type="button"
            data-active={viewMode === "line" || viewMode === "detail"}
            onClick={() => setViewMode("line")}
          >
            THE DROP
          </button>
          <button
            type="button"
            data-active={viewMode === "lineup"}
            onClick={() => setViewMode("lineup")}
          >
            LOOKBOOK
          </button>
          <button
            type="button"
            onClick={() => {
              animateToIndex(TOTAL - 1);
              setViewMode("detail");
            }}
          >
            EDITION 23
          </button>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontFamily: "var(--nx-mono)",
              fontSize: 12,
              letterSpacing: "0.08em",
              opacity: 0.78,
            }}
          >
            GIFT BAG
          </span>
          <button
            type="button"
            className="nx-ticket"
            onClick={() => bagDialogRef.current?.showModal()}
            aria-label={`Open birthday gifts with ${totalGiftCount} claimed vouchers`}
            style={{
              background: "var(--nx-yellow)",
              color: "var(--nx-ink)",
              minWidth: 44,
              height: 28,
              padding: "0 12px",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            {totalGiftCount}
          </button>
          <button
            type="button"
            onClick={handleLock}
            title="Kunci kembali layar sandi"
            aria-label="Kunci kembali layar sandi"
            style={{
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.22)",
              color: "rgba(255,255,255,0.72)",
              height: 28,
              padding: "0 9px",
              fontFamily: "var(--nx-mono)",
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            LOCK
          </button>
        </div>
      </header>

      {/* Main Split Content */}
      <div className="nx-main">
        {/* Left Interactive Queue / Detail Stage */}
        <section
          className={`nx-stage ${
            viewMode !== "lineup" ? (isDragging ? "dragging" : "draggable") : ""
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={viewMode !== "lineup" ? handleWheel : undefined}
          aria-label="Interactive birthday timeline"
        >
          {viewMode === "line" && <div className="nx-tape" aria-hidden="true" />}

          {/* Top Section inside Stage */}
          <div className="nx-stage-top">
            {viewMode === "detail" && !activeChapterLocked ? (
              /* Chapter Story & Dashed Birthday Receipt View */
              <div style={{ maxWidth: 365 }}>
                <button
                  type="button"
                  className="nx-back-link"
                  onClick={() => setViewMode("line")}
                >
                  <span>—</span>
                  <span>BACK TO THE LINE</span>
                </button>

                <p key={`story-${activeChapter.number}`} className="nx-story">
                  {activeChapter.story}
                </p>

                <div className="nx-receipt-table" aria-label="Birthday drop specifications">
                  <div className="nx-receipt-row">
                    <span>EDITION</span>
                    <strong>NADIA KUMALA DEWI</strong>
                  </div>
                  <div className="nx-receipt-row">
                    <span>RELEASE DATE</span>
                    <strong>{BIRTHDAY_PROFILE.birthDate} · 23 YRS</strong>
                  </div>
                  <div className="nx-receipt-row">
                    <span>STOCK</span>
                    <strong>
                      {activeChapter.number} OF {String(TOTAL).padStart(2, "0")} · 1 OF 1
                    </strong>
                  </div>
                  <div className="nx-receipt-row">
                    <span>PRICE</span>
                    <strong>$0.00 · FREE ♡</strong>
                  </div>
                </div>
              </div>
            ) : (
              /* Hero Header */
              <div>
                <div className="nx-meta">
                  DROP 23 · 10 DEC 2003 · LIMITED EDITION 1 OF 1
                </div>
                <h1 className="nx-title">
                  <span style={{ display: "block" }}>{BIRTHDAY_PROFILE.heroTitleLine1}</span>
                  <span style={{ display: "block" }}>{BIRTHDAY_PROFILE.heroTitleLine2}</span>
                </h1>
                {viewMode === "line" && !activeChapterLocked && (
                  <p key={`note-${activeChapter.number}`} className="nx-intro">
                    {activeChapter.frontNote}
                  </p>
                )}
              </div>
            )}

            {/* Line / Line-up Ticket Switch */}
            <div
              role="group"
              aria-label="Timeline display mode"
              style={{
                display: "inline-flex",
                background: "var(--nx-white)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
              }}
            >
              <button
                type="button"
                className="nx-ticket"
                onClick={() => setViewMode("line")}
                style={{
                  height: 42,
                  padding: "0 20px",
                  background: viewMode === "line" ? "var(--nx-yellow)" : "var(--nx-white)",
                  color: "var(--nx-ink)",
                  fontWeight: viewMode === "line" ? 700 : 500,
                  fontSize: 13,
                  borderRight: "1.5px dashed rgba(0,0,0,0.25)",
                }}
              >
                Line
              </button>
              <button
                type="button"
                className="nx-ticket"
                onClick={() => setViewMode("lineup")}
                style={{
                  height: 42,
                  padding: "0 20px",
                  background: viewMode === "lineup" ? "var(--nx-yellow)" : "var(--nx-white)",
                  color: "var(--nx-ink)",
                  fontWeight: viewMode === "lineup" ? 700 : 500,
                  fontSize: 13,
                }}
              >
                Line-up
              </button>
            </div>
          </div>

          {viewMode !== "lineup" ? (
            <>
              {/* Draggable Infinite Looping Queue of 12 Photo Chapters + Circular Loupe */}
              <div className="nx-queue-layer">
                {chapters.map((chapter) => {
                  // Circular wrapped signed distance in [-2.5, TOTAL - 2.5)
                  let d = (((chapter.index - queuePos) % TOTAL) + TOTAL) % TOTAL;
                  if (d >= TOTAL - 2.5) d -= TOTAL;
                  if (d < -1.35 || d > 5.2) return null;

                  const isFront = chapter.index === activeIndex && Math.abs(d) < 0.35;
                  const cardMedia = isChapterLocked(chapter.number)
                    ? undefined
                    : (viewMode === "line" ? chapter.lineCover : undefined) ??
                      liveDetectedPhotos[chapter.number];

                  let tx: number;
                  let ty: number;
                  let scale: number;
                  let blur: number;
                  let opacity: number;
                  let zIndex: number;

                  if (viewMode === "detail") {
                    if (Math.abs(d) < 0.5) {
                      tx = d * 210;
                      ty = chapter.poseOffsetY;
                      scale = 1.03 - Math.abs(d) * 0.15;
                      blur = Math.abs(d) * 5;
                      opacity = 1;
                      zIndex = 55;
                    } else {
                      tx = d > 0 ? 195 + (d - 1) * 140 : -235 + (d + 1) * 140;
                      ty = -34 + Math.abs(d) * 12;
                      scale = Math.max(0.55, 0.82 - Math.abs(d) * 0.08);
                      blur = Math.min(12, 6 + Math.abs(d) * 2.5);
                      opacity = Math.abs(d) > 2.2 ? 0 : 0.44;
                      zIndex = 20 - Math.round(Math.abs(d) * 5);
                    }
                  } else if (d >= 0) {
                    // Queue trails behind to the left-up; dragging left pulls them smoothly forward
                    tx = -d * 134;
                    ty = -d * 46 + chapter.poseOffsetY;
                    scale = Math.pow(0.8, d);
                    blur = Math.min(11, Math.pow(d, 1.28) * 3.1);
                    opacity = d > 3.2 ? Math.max(0, 1 - (d - 3.2) * 0.52) : 1;
                    zIndex = Math.round(50 - d * 10);
                  } else {
                    // Exiting front card glides smoothly off to the left along the drag direction
                    const past = Math.abs(d);
                    tx = -past * 310;
                    ty = past * 68 + chapter.poseOffsetY;
                    scale = 1 + past * 0.14;
                    blur = past * 4.5;
                    opacity = Math.max(0, 1 - past * 1.25);
                    zIndex = 60;
                  }

                  const isClickable =
                    (viewMode === "line" && d > 0.35 && d < 4.2) ||
                    (viewMode === "detail" && Math.abs(d) >= 0.5 && Math.abs(d) < 2.2);

                  const transformStr =
                    viewMode === "detail"
                      ? `translate3d(calc(-50% + ${tx.toFixed(1)}px), ${ty.toFixed(
                          1
                        )}px, 0) scale(${scale.toFixed(3)})`
                      : `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(
                          3
                        )})`;

                  return (
                    <div
                      key={chapter.number}
                      className="nx-person-slot"
                      data-mode={viewMode}
                      data-active-figure={isFront}
                      data-clickable={isClickable}
                      onPointerEnter={isFront ? handleFigureEnter : undefined}
                      onPointerMove={isFront ? handleFigureMove : undefined}
                      onPointerLeave={isFront ? handleFigureLeave : undefined}
                      onClick={() => {
                        if (dragState.current.moved) return;
                        if (isClickable) {
                          animateToIndex(chapter.index);
                        } else if (isFront && viewMode === "line") {
                          setViewMode("detail");
                        }
                      }}
                      style={{
                        zIndex,
                        opacity,
                        filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none",
                        transform: transformStr,
                        transition: isDragging
                          ? "none"
                          : "left 0.38s cubic-bezier(0.2, 0.7, 0.2, 1), bottom 0.38s cubic-bezier(0.2, 0.7, 0.2, 1)",
                      }}
                    >
                      <ChapterPhotoFrame
                        chapter={chapter}
                        media={cardMedia}
                        candlesBlown={chapter.number === "12" && candlesBlown}
                      />

                      {/* Circular Magnifying Loupe Cursor */}
                      {isFront && loupeState.visible && !isDragging && (
                        <div
                          className="nx-loupe"
                          aria-hidden="true"
                          style={{
                            transform: `translate3d(${(loupeState.x - LOUPE_RADIUS).toFixed(
                              1
                            )}px, ${(loupeState.y - LOUPE_RADIUS).toFixed(1)}px, 0)`,
                          }}
                        >
                          <div
                            className="nx-loupe-inner"
                            style={{
                              width: loupeState.w,
                              height: loupeState.h,
                              transform: `translate3d(${(
                                LOUPE_RADIUS -
                                loupeState.x * LOUPE_ZOOM
                              ).toFixed(1)}px, ${(
                                LOUPE_RADIUS -
                                loupeState.y * LOUPE_ZOOM
                              ).toFixed(1)}px, 0) scale(${LOUPE_ZOOM})`,
                            }}
                          >
                            <ChapterPhotoFrame
                              chapter={chapter}
                              media={cardMedia}
                              candlesBlown={chapter.number === "12" && candlesBlown}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Left NOW CELEBRATING (Vertical Rolling Odometer) + Actions */}
              <div className="nx-stage-bottom">
                <div>
                  <span className="nx-serving-badge">
                    {activeChapter.number === "12" ? "OFFICIAL 23RD DROP" : "NOW FEATURING"}
                  </span>
                  {activeChapter.number === "12" && (
                    <button
                      type="button"
                      className="nx-ticket nx-wish-trigger"
                      aria-haspopup="dialog"
                      onClick={() => wishDialogRef.current?.showModal()}
                    >
                      {activeChapterLocked ? "Buka ucapan ulang tahun" : savedWish ? "Lihat harapan" : "Tulis harapan"}
                    </button>
                  )}

                  {/* Vertical Rolling Odometer Reel */}
                  <div className="nx-odometer" aria-live="polite">
                    <div
                      className="nx-odometer-strip"
                      style={{
                        transform: `translateY(-${
                          (activeIndex * 100) / NADIA_CHAPTERS.length
                        }%)`,
                      }}
                    >
                      {chapters.map((c) => (
                        <div key={c.number} className="nx-odometer-digit">
                          {c.number}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div key={`title-${activeChapter.number}`} className="nx-serving-title">
                    {activeChapter.monthName} · {activeChapter.title}
                  </div>

                  {viewMode === "detail" ? (
                    <div className="nx-detail-cta-row">
                      <button
                        type="button"
                        className="nx-ticket"
                        aria-label="Previous chapter"
                        onClick={() => animateToPos(Math.round(queuePosRef.current) - 1)}
                        style={{
                          width: 48,
                          height: 48,
                          background: "var(--nx-yellow)",
                          color: "var(--nx-ink)",
                          fontSize: 18,
                          fontWeight: 700,
                        }}
                      >
                        ←
                      </button>

                      {!activeChapterLocked && (
                        <button
                          type="button"
                          className="nx-ticket"
                          onClick={() => claimFullChapter(activeChapter, true)}
                          style={{
                            height: 48,
                            padding: "0 24px",
                            background: "var(--nx-dark)",
                            color: "var(--nx-yellow)",
                            fontFamily: "var(--nx-display)",
                            fontSize: 16,
                            fontWeight: 700,
                            letterSpacing: "-0.01em",
                          }}
                        >
                          Claim all 3 gifts · FREE ♡
                        </button>
                      )}

                      <button
                        type="button"
                        className="nx-ticket"
                        aria-label="Next chapter"
                        onClick={() => animateToPos(Math.round(queuePosRef.current) + 1)}
                        style={{
                          width: 48,
                          height: 48,
                          background: "var(--nx-yellow)",
                          color: "var(--nx-ink)",
                          fontSize: 18,
                          fontWeight: 700,
                        }}
                      >
                        →
                      </button>
                    </div>
                  ) : !activeChapterLocked && (
                    <button
                      type="button"
                      className="nx-ticket"
                      onClick={() => setViewMode("detail")}
                      style={{
                        background: "var(--nx-yellow)",
                        color: "var(--nx-ink)",
                        height: 54,
                        padding: 0,
                        fontFamily: "var(--nx-display)",
                        fontSize: 17,
                        fontWeight: 700,
                        boxShadow: "0 10px 26px rgba(0,0,0,0.1)",
                      }}
                    >
                      <span
                        style={{
                          padding: "0 16px 0 20px",
                          fontFamily: "var(--nx-mono)",
                          fontSize: 12.5,
                          fontWeight: 600,
                          borderRight: "1.5px dashed rgba(0,0,0,0.3)",
                          height: "100%",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                      >
                        NO. {activeChapter.number}
                      </span>
                      <span
                        style={{
                          padding: "0 22px 0 16px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        Open edition →
                      </span>
                    </button>
                  )}
                </div>

                {/* Queue Controls & Hint (Infinite Loop 01..12) */}
                {viewMode === "line" && (
                  <div className="nx-scrubber">
                    <div className="nx-drag-hint">
                      <span>←</span>
                      <span>
                        {isDragging ? "Geser antrean..." : "Geser ke kiri · 12 edisi (loop)"}
                      </span>
                    </div>

                    <div className="nx-step-row" role="group" aria-label="Select chapter">
                      <button
                        type="button"
                        className="nx-step-btn"
                        aria-label="Previous chapter"
                        onClick={() => animateToPos(Math.round(queuePosRef.current) - 1)}
                      >
                        ←
                      </button>
                      {chapters.map((ch) => (
                        <button
                          key={ch.number}
                          type="button"
                          className="nx-step-btn"
                          data-active={ch.index === activeIndex}
                          onClick={() => animateToIndex(ch.index)}
                          aria-label={`Jump to chapter ${ch.number} ${ch.title}`}
                        >
                          {ch.number}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="nx-step-btn"
                        aria-label="Next chapter"
                        onClick={() => animateToPos(Math.round(queuePosRef.current) + 1)}
                      >
                        →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Line-up Grid View of all 9 Chapters */
            <div className="nx-lineup-grid">
              {chapters.map((ch) => (
                <button
                  key={ch.number}
                  type="button"
                  className="nx-lineup-card"
                  data-active={ch.index === activeIndex}
                  onClick={() => {
                    setViewMode("detail");
                    animateToIndex(ch.index);
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontFamily: "var(--nx-mono)",
                      fontSize: 11,
                      color: "var(--nx-muted)",
                    }}
                  >
                    <span>NO. {ch.number}</span>
                    <span>{ch.timestampValue}</span>
                  </div>
                  <div style={{ height: 145, margin: "8px auto", width: 108 }}>
                    <ChapterPhotoFrame
                      chapter={ch}
                      media={isChapterLocked(ch.number) ? undefined : ch.lineCover ?? liveDetectedPhotos[ch.number]}
                      candlesBlown={ch.number === "12" && candlesBlown}
                      compact
                    />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      {ch.monthName} · {ch.title}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--nx-mono)",
                        fontSize: 11,
                        color: "var(--nx-muted)",
                        marginTop: 2,
                      }}
                    >
                      {isChapterLocked(ch.number) ? DECEMBER_GATE.status : "3 Birthday Vouchers · FREE"}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Right Catalog Rail — shows real Berdua/Makan/Progress photos when available, else vouchers */}
        <aside className="nx-rail" aria-label={`Catalog for ${activeChapter.monthName}`}>
          {activeChapterLocked && (
            <div className="nx-product-card">
              <div className="nx-catalog-empty">
                <VoucherIcon type="cake" accentColor={activeChapter.accentColor} />
                <div className="nx-catalog-empty-title">{DECEMBER_GATE.status}</div>
                <p>{DECEMBER_GATE.hint}</p>
              </div>
            </div>
          )}

          {activeChapter.number === "12" && !activeChapterLocked && (
            <div className="nx-month-upload">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontFamily: "var(--nx-mono)",
                  fontSize: 11.5,
                  color: "var(--nx-muted)",
                  letterSpacing: "0.06em",
                }}
              >
                <span>12 · ISI MOMEN KETEMU</span>
                <span
                  style={{
                    background: "var(--nx-ink)",
                    color: "#FFFFFF",
                    padding: "2px 7px",
                    fontSize: 10.5,
                    fontWeight: 600,
                  }}
                >
                  {uploadMode === "blob" ? "CLOUD BLOB" : "LOCAL STORAGE"}
                </span>
              </div>

              <div>
                <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }}>
                  Upload Foto / Video Desember
                </div>
                <div
                  style={{
                    fontFamily: "var(--nx-mono)",
                    fontSize: 11.5,
                    color: "var(--nx-muted)",
                    marginTop: 3,
                    lineHeight: 1.45,
                  }}
                >
                  Pilih kategori lalu upload langsung dari HP saat kita ketemu. Foto pertama otomatis mengisi frame utama.
                </div>
              </div>

              {blobMissingOnVercel && (
                <div
                  style={{
                    padding: "8px 10px",
                    border: "1.5px solid #B91C1C",
                    background: "#FEF2F2",
                    color: "#991B1B",
                    fontFamily: "var(--nx-mono)",
                    fontSize: 11,
                    lineHeight: 1.45,
                  }}
                >
                  Vercel Blob belum dihubungkan (`BLOB_READ_WRITE_TOKEN` kosong). Buat Blob Store di Vercel Dashboard agar upload dari HP berfungsi.
                </div>
              )}

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(["berdua", "progress", "makan"] as CatalogSlotKey[]).map((slotKey) => {
                  const labelMap: Record<CatalogSlotKey, string> = {
                    berdua: "BERDUA",
                    progress: "STORY",
                    makan: "MAKAN",
                  };
                  return (
                    <button
                      key={slotKey}
                      type="button"
                      className="nx-size-btn"
                      data-active={uploadSlot === slotKey}
                      disabled={uploadingMonth12}
                      onClick={() => setUploadSlot(slotKey)}
                    >
                      {labelMap[slotKey]}
                    </button>
                  );
                })}
              </div>

              <input
                ref={month12FileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                aria-label="Pilih foto atau video untuk Bulan 12"
                style={{ display: "none" }}
                onChange={(e) => handleMonth12Upload(e.target.files)}
              />

              <button
                type="button"
                className="nx-ticket"
                disabled={uploadingMonth12 || blobMissingOnVercel}
                onClick={() => month12FileInputRef.current?.click()}
                style={{
                  width: "100%",
                  height: 44,
                  background: "var(--nx-yellow)",
                  color: "var(--nx-ink)",
                  fontFamily: "var(--nx-display)",
                  fontWeight: 700,
                  fontSize: 13.5,
                  opacity: uploadingMonth12 ? 0.72 : 1,
                }}
              >
                {uploadingMonth12
                  ? uploadProgressText || "Mengupload..."
                  : "+ Pilih Foto / Video dari HP"}
              </button>
            </div>
          )}

          {!activeChapterLocked && activeChapter.vouchers.map((voucher, slotIdx) => {
            const slotMeta = CATALOG_SLOTS[slotIdx];
            const monthBundle = liveMonthMedia[activeChapter.number];
            const slotAssets: MediaAsset[] =
              monthBundle && slotMeta ? monthBundle[slotMeta.key] : [];
            const hasRealCatalogMedia = slotAssets.length > 0;
            const slotConfig = activeChapter.catalog[slotMeta.key];
            const emptyState = !hasRealCatalogMedia && slotConfig.emptyState;
            const cardKey = `${activeChapter.number}-${voucher.id}`;
            const cardHeader = (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--nx-mono)",
                  fontSize: 12,
                  color: "var(--nx-muted)",
                  letterSpacing: "0.06em",
                }}
              >
                <span>
                  {activeChapter.number} · {voucher.slot}
                </span>
                <span>{hasRealCatalogMedia || emptyState ? slotMeta.label : voucher.category}</span>
              </div>
            );

            if (emptyState) {
              return (
                <div key={cardKey} className="nx-product-card">
                  {cardHeader}
                  <div className="nx-catalog-empty">
                    <VoucherIcon type={emptyState.icon ?? "heart"} accentColor={activeChapter.accentColor} />
                    <div className="nx-catalog-empty-title">{emptyState.title}</div>
                    <p>{emptyState.message}</p>
                  </div>
                </div>
              );
            }

            const mediaKey = `${activeChapter.number}-${slotMeta.key}`;
            const curMediaIdx = Math.min(
              selectedMediaIdx[mediaKey] ?? 0,
              Math.max(0, slotAssets.length - 1)
            );
            const currentAsset = slotAssets[curMediaIdx];
            const activeOption = selectedOptions[voucher.id] ?? voucher.defaultOption;

            const cardTitle = slotConfig?.title || `${slotMeta.titlePrefix} · ${activeChapter.monthName}`;
            const cardCaption =
              currentAsset?.caption ||
              slotConfig?.caption ||
              `${slotAssets.length} foto tersimpan · Klik foto untuk zoom`;

            return (
              <div key={cardKey} className="nx-product-card">
                {cardHeader}

                {hasRealCatalogMedia && currentAsset ? (
                  <button
                    type="button"
                    className="nx-catalog-media-btn"
                    onClick={() =>
                      openLightbox(
                        `${activeChapter.monthName} — ${slotMeta.label}`,
                        cardCaption,
                        slotAssets,
                        curMediaIdx
                      )
                    }
                    aria-label={`Perbesar foto ${slotMeta.label} ${activeChapter.monthName}`}
                  >
                    {currentAsset.kind === "video" ? (
                      <video
                        className="nx-catalog-fg"
                        src={currentAsset.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                      />
                    ) : (
                      <>
                        <img
                          className="nx-catalog-backdrop"
                          src={currentAsset.src}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                        />
                        <img
                          className="nx-catalog-fg"
                          src={currentAsset.src}
                          alt={`${activeChapter.monthName} ${slotMeta.label} ${currentAsset.label}`}
                          draggable={false}
                        />
                      </>
                    )}
                    <span className="nx-catalog-zoom-tag">
                      {currentAsset.kind === "video" ? "VIDEO" : "ZOOM ↗"}
                    </span>
                  </button>
                ) : (
                  <div style={{ display: "grid", placeItems: "center", height: 88 }}>
                    <VoucherIcon type={voucher.icon} accentColor={voucher.accentColor} />
                  </div>
                )}

                {/* Photo Switcher Pills (01, 02, 03...) OR Voucher Options */}
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {hasRealCatalogMedia
                    ? slotAssets.map((asset, idx) => (
                        <button
                          key={asset.src}
                          type="button"
                          className="nx-size-btn"
                          data-active={curMediaIdx === idx}
                          onClick={() =>
                            setSelectedMediaIdx((prev) => ({ ...prev, [mediaKey]: idx }))
                          }
                          aria-label={`Pilih foto ${asset.label} di ${slotMeta.label}`}
                        >
                          {asset.label}
                        </button>
                      ))
                    : voucher.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className="nx-size-btn"
                          data-active={activeOption === opt}
                          onClick={() =>
                            setSelectedOptions((prev) => ({ ...prev, [voucher.id]: opt }))
                          }
                        >
                          {opt}
                        </button>
                      ))}
                  {activeChapter.number === "12" && hasRealCatalogMedia && currentAsset?.deletable && (
                    <button
                      type="button"
                      className="nx-size-btn"
                      style={{
                        marginLeft: "auto",
                        borderColor: "#B91C1C",
                        color: "#B91C1C",
                        padding: "0 10px",
                      }}
                      onClick={() => handleMonth12Delete(slotMeta.key, currentAsset)}
                      aria-label={`Hapus media ${currentAsset.label} di ${slotMeta.label}`}
                    >
                      Hapus ✕
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        letterSpacing: "-0.02em",
                        color: "var(--nx-ink)",
                      }}
                    >
                      {hasRealCatalogMedia ? cardTitle : voucher.name}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--nx-mono)",
                        fontSize: 11.5,
                        color: "var(--nx-muted)",
                        marginTop: 3,
                        lineHeight: 1.45,
                      }}
                    >
                      {hasRealCatalogMedia ? cardCaption : voucher.note}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="nx-ticket"
                    onClick={() => {
                      if (hasRealCatalogMedia) {
                        claimVoucher(activeChapter.number, {
                          ...voucher,
                          name: `${slotMeta.titlePrefix} (${activeChapter.monthName})`,
                          defaultOption: `FOTO ${currentAsset.label}`,
                        });
                      } else {
                        claimVoucher(activeChapter.number, voucher);
                      }
                    }}
                    style={{
                      background: "var(--nx-yellow)",
                      color: "var(--nx-ink)",
                      height: 44,
                      minWidth: 88,
                      padding: "0 16px",
                      fontWeight: 700,
                      fontSize: 12.5,
                      letterSpacing: "0.06em",
                    }}
                  >
                    {hasRealCatalogMedia ? "SAVE ♡" : "CLAIM"}
                  </button>
                </div>
              </div>
            );
          })}
        </aside>
      </div>

      {/* Confetti Celebration Overlay */}
      {confettiActive && (
        <div className="nx-confetti-wrap" aria-hidden="true">
          {Array.from({ length: 32 }).map((_, i) => (
            <span
              key={i}
              className="nx-confetti-piece"
              style={{
                left: `${(i * 3.1 + (i % 5) * 1.4) % 100}%`,
                background: i % 3 === 0 ? "#FFE51F" : i % 3 === 1 ? "#121212" : "#FF4F17",
                animationDelay: `${(i % 8) * 0.11}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Feedback Toast */}
      {toast && (
        <div className="nx-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <dialog
        ref={wishDialogRef}
        className="nx-wish-dialog"
        aria-labelledby="nx-wish-title"
        aria-describedby={DECEMBER_GATE.locked ? "nx-wish-description nx-wish-lock-note" : "nx-wish-description"}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <button
          type="button"
          className="nx-wish-close"
          aria-label={DECEMBER_GATE.locked ? "Tutup ucapan ulang tahun" : "Tutup harapan"}
          onClick={() => wishDialogRef.current?.close()}
        >
          ×
        </button>

        <div className="nx-wish-heading">
          <VoucherIcon type="cake" accentColor="#FFE51F" />
          <h2 id="nx-wish-title">
            {DECEMBER_GATE.locked
              ? DECEMBER_GATE.title
              : savedWish && !editingWish
                ? "Harapanmu di usia 23"
                : "Tulis harapanmu, sayang"}
          </h2>
          <p id="nx-wish-description">
            {DECEMBER_GATE.locked
              ? DECEMBER_GATE.wish
              : savedWish && !editingWish
                ? "Semoga semua doamu terkabul ya, sayang."
                : "Apa yang kamu doakan untuk usia 23? Tulis dulu, lalu tiup lilinnya."}
            {DECEMBER_GATE.locked && (
              <strong className="nx-wish-signature">{DECEMBER_GATE.signature}</strong>
            )}
          </p>
        </div>

        {DECEMBER_GATE.locked ? (
          <div id="nx-wish-lock-note" className="nx-wish-lock-note">
            <strong>{DECEMBER_GATE.status}</strong>
            <span>{DECEMBER_GATE.hint}</span>
          </div>
        ) : savedWish && !editingWish ? (
          <>
            <div className="nx-wish-saved-box">“{savedWish}”</div>
            <div className="nx-wish-actions">
              <button
                type="button"
                className="nx-size-btn nx-wish-action"
                onClick={() => {
                  setWishDraft(savedWish);
                  setEditingWish(true);
                }}
              >
                Ubah harapan
              </button>
              <button
                type="button"
                className="nx-ticket nx-wish-action nx-wish-primary"
                onClick={() => {
                  setCandlesBlown((prev) => !prev);
                  wishDialogRef.current?.close();
                  if (candlesBlown) {
                    showToast("Lilin dinyalakan lagi 🕯️");
                  } else {
                    setConfettiActive(true);
                    setTimeout(() => setConfettiActive(false), 2600);
                    showToast("Fiuuh~ Lilin ditiup! ✨");
                  }
                }}
              >
                {candlesBlown ? "Nyalakan lilin" : "Tiup lilin"}
              </button>
            </div>
          </>
        ) : (
          <form className="nx-wish-form" onSubmit={handleSubmitWish}>
            <textarea
              className="nx-wish-textarea"
              placeholder="Semoga di usia 23…"
              value={wishDraft}
              onChange={(e) => setWishDraft(e.target.value)}
              aria-label="Tulis harapan ulang tahun"
              maxLength={1000}
            />
            <div className="nx-wish-actions">
              {editingWish && (
                <button
                  type="button"
                  className="nx-size-btn nx-wish-action"
                  onClick={() => {
                    setWishDraft(savedWish ?? "");
                    setEditingWish(false);
                  }}
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                className="nx-ticket nx-wish-action nx-wish-primary"
                disabled={!wishDraft.trim() || wishSubmitting}
              >
                {wishSubmitting ? "Menyimpan…" : "Tiup lilin & simpan harapan"}
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* Fullscreen Photo/Video Lightbox Native <dialog> */}
      <dialog
        ref={lightboxDialogRef}
        className="nx-lightbox"
        aria-labelledby="nx-lightbox-title"
        onClose={() => setLightbox(null)}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        {lightbox && lightbox.items[lightbox.index] && (
          <>
            <div
              style={{
                height: 56,
                flex: "none",
                background: "var(--nx-dark)",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 18px",
              }}
            >
              <div>
                <h1 id="nx-lightbox-title" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  {lightbox.title}
                </h1>
                <div style={{ fontFamily: "var(--nx-mono)", fontSize: 11, opacity: 0.78 }}>
                  FOTO {lightbox.index + 1} / {lightbox.items.length}
                  {lightbox.items[lightbox.index].caption || lightbox.subtitle
                    ? ` · ${lightbox.items[lightbox.index].caption || lightbox.subtitle}`
                    : ""}
                </div>
              </div>
              <button
                type="button"
                onClick={() => lightboxDialogRef.current?.close()}
                aria-label="Tutup lightbox"
                style={{
                  background: "transparent",
                  border: "1px solid rgba(255,255,255,0.28)",
                  color: "#FFFFFF",
                  width: 32,
                  height: 32,
                  cursor: "pointer",
                  fontFamily: "var(--nx-mono)",
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                position: "relative",
                background: "#121212",
                display: "grid",
                placeItems: "center",
                maxHeight: "72svh",
                overflow: "hidden",
              }}
            >
              {lightbox.items[lightbox.index].kind === "video" ? (
                <video
                  src={lightbox.items[lightbox.index].src}
                  controls
                  autoPlay
                  loop
                  playsInline
                  style={{ maxWidth: "100%", maxHeight: "72svh", display: "block" }}
                />
              ) : (
                <img
                  src={lightbox.items[lightbox.index].src}
                  alt={lightbox.title}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "72svh",
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              )}
            </div>

            {lightbox.items.length > 1 && (
              <div
                style={{
                  padding: "12px 18px",
                  background: "var(--nx-bg)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <button
                  type="button"
                  className="nx-ticket"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: (prev.index - 1 + prev.items.length) % prev.items.length,
                          }
                        : null
                    )
                  }
                  style={{
                    height: 38,
                    padding: "0 16px",
                    background: "var(--nx-yellow)",
                    color: "var(--nx-ink)",
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  ← PREV
                </button>
                <div style={{ display: "flex", gap: 6 }}>
                  {lightbox.items.map((it, idx) => (
                    <button
                      key={it.src}
                      type="button"
                      className="nx-size-btn"
                      data-active={idx === lightbox.index}
                      onClick={() => setLightbox((prev) => (prev ? { ...prev, index: idx } : null))}
                    >
                      {it.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="nx-ticket"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
                    )
                  }
                  style={{
                    height: 38,
                    padding: "0 16px",
                    background: "var(--nx-yellow)",
                    color: "var(--nx-ink)",
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  NEXT →
                </button>
              </div>
            )}
          </>
        )}
      </dialog>

      {/* Welcoming Modal (<dialog>) shown right after passcode unlock */}
      <dialog
        ref={welcomeDialogRef}
        className="nx-welcome-dialog"
        aria-labelledby="nx-welcome-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div
          style={{
            height: 52,
            flex: "none",
            background: "var(--nx-dark)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--nx-mono)",
              fontSize: 11.5,
              letterSpacing: "0.08em",
              color: "var(--nx-yellow)",
              fontWeight: 700,
            }}
          >
            ACCESS GRANTED · PASSWORD: PISANG
          </span>
          <button
            type="button"
            onClick={() => welcomeDialogRef.current?.close()}
            aria-label="Tutup welcome modal"
            style={{
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.28)",
              color: "#FFFFFF",
              width: 30,
              height: 30,
              cursor: "pointer",
              fontFamily: "var(--nx-mono)",
            }}
          >
            ✕
          </button>
        </div>

        <div className="nx-welcome-grid">
          <div
            style={{
              background: "#FFF6D6",
              borderRight: "1.5px solid var(--nx-line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <img
              src="/welcome-pisang.jpg"
              alt="Nadia & Kue Pisang"
              style={{
                width: "100%",
                height: "100%",
                maxHeight: 420,
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>

          <div
            style={{
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 18,
              background: "var(--nx-bg)",
            }}
          >
            <div>
              <span className="nx-serving-badge">HAPPY 23RD BIRTHDAY ♡</span>
              <h1
                id="nx-welcome-title"
                style={{
                  margin: "12px 0 10px",
                  fontSize: "clamp(26px, 3vw, 34px)",
                  lineHeight: 1.02,
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                }}
              >
                Yeay bener!
                <br />
                Selamat datang, Nadia!
              </h1>
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--nx-mono)",
                  fontSize: 12,
                  lineHeight: 1.6,
                  color: "var(--nx-muted)",
                }}
              >
                Selamat ulang tahun ke-23, Nadia Kumala Dewi. Aku bikinin arsip kecil perjalanan kita sepanjang tahun ini—geser pelan-pelan ya, sayang!
              </p>
            </div>

            <div className="nx-checkout-receipt">
              <div className="nx-checkout-row">
                <span>BIRTHDAY GIRL</span>
                <strong>NADIA KUMALA DEWI</strong>
              </div>
              <div className="nx-checkout-row">
                <span>TURNING</span>
                <strong>23 · 10 DEC 2003</strong>
              </div>
              <div className="nx-checkout-row">
                <span>FAVORITE</span>
                <strong>PISANG &amp; BOLU PISANG ♡</strong>
              </div>
            </div>

            <button
              type="button"
              className="nx-ticket"
              autoFocus
              onClick={() => welcomeDialogRef.current?.close()}
              style={{
                width: "100%",
                height: 48,
                background: "var(--nx-yellow)",
                color: "var(--nx-ink)",
                fontFamily: "var(--nx-display)",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              Masuk ke Nadia&apos;s 23rd Drop →
            </button>
          </div>
        </div>
      </dialog>

      {/* Thermal-Receipt Birthday Pass Drawer (<dialog>) */}
      <dialog
        ref={bagDialogRef}
        className="nx-bag-dialog"
        aria-labelledby="nx-bag-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div
          style={{
            height: 68,
            flex: "none",
            background: "var(--nx-dark)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 22px",
          }}
        >
          <h1 id="nx-bag-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            {passConfirmed ? `PASS ${passConfirmed.passId}` : `NADIA'S GIFTS (${totalGiftCount})`}
          </h1>
          <button
            type="button"
            onClick={() => bagDialogRef.current?.close()}
            aria-label="Close gift bag"
            style={{
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "#FFFFFF",
              width: 34,
              height: 34,
              cursor: "pointer",
              fontFamily: "var(--nx-mono)",
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {passConfirmed ? (
            <div
              style={{
                padding: 20,
                background: "var(--nx-bg)",
                border: "1.5px solid var(--nx-line)",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                animation: "nxPopIn 0.25s ease",
              }}
            >
              <span className="nx-serving-badge" style={{ alignSelf: "flex-start" }}>
                BIRTHDAY PASS CONFIRMED ♡
              </span>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.05,
                }}
              >
                Happy 23rd,
                <br />
                Nadia Kumala Dewi!
              </div>
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--nx-mono)",
                  fontSize: 12,
                  color: "var(--nx-muted)",
                  lineHeight: 1.55,
                }}
              >
                Screenshot tiket ini dan tunjukin ke aku kapan aja buat nukerin semua voucher ulang tahunmu!
              </p>

              <div className="nx-checkout-receipt">
                <div className="nx-checkout-row">
                  <span>PASS ID</span>
                  <strong>{passConfirmed.passId}</strong>
                </div>
                <div className="nx-checkout-row">
                  <span>BIRTHDAY</span>
                  <strong>10 DESEMBER 2003 (23)</strong>
                </div>
                <div className="nx-checkout-row">
                  <span>TOTAL VOUCHERS</span>
                  <strong>0{passConfirmed.giftCount} ITEMS</strong>
                </div>
                <div className="nx-checkout-row">
                  <span>PRICE</span>
                  <strong>FREE FOREVER ♡</strong>
                </div>
              </div>

              {savedWish && (
                <div
                  style={{
                    padding: "10px 12px",
                    border: "1.5px dashed var(--nx-line)",
                    background: "#FFFBE2",
                    fontFamily: "var(--nx-mono)",
                    fontSize: 11.5,
                    lineHeight: 1.5,
                  }}
                >
                  <div style={{ color: "var(--nx-muted)", marginBottom: 4 }}>23RD WISH:</div>
                  <div>“{savedWish}”</div>
                </div>
              )}

              <div style={{ fontFamily: "var(--nx-mono)", fontSize: 11.5, color: "var(--nx-ink)" }}>
                <div style={{ color: "var(--nx-muted)", marginBottom: 6 }}>CLAIMED LIST:</div>
                {passConfirmed.claimedList.map((label, idx) => (
                  <div key={idx} style={{ padding: "2px 0" }}>
                    ✓ {label}
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  type="button"
                  className="nx-ticket"
                  onClick={copyPassToClipboard}
                  style={{
                    width: "100%",
                    height: 46,
                    background: "var(--nx-yellow)",
                    color: "var(--nx-ink)",
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  {copiedTicket ? "✓ TERSALIN — PASTE KE WHATSAPP!" : "COPY DAFTAR KADO (BUAT WA)"}
                </button>
                <button
                  type="button"
                  className="nx-ticket"
                  onClick={() => {
                    setPassConfirmed(null);
                    bagDialogRef.current?.close();
                  }}
                  style={{
                    width: "100%",
                    height: 44,
                    background: "var(--nx-dark)",
                    color: "var(--nx-yellow)",
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  BACK TO THE DROP →
                </button>
              </div>
            </div>
          ) : gifts.length === 0 ? (
            <div
              style={{
                padding: "48px 16px",
                textAlign: "center",
                fontFamily: "var(--nx-mono)",
                fontSize: 13,
                color: "var(--nx-muted)",
                lineHeight: 1.6,
              }}
            >
              Belum ada kado yang diklaim. Geser antrean foto dan klik <strong>CLAIM</strong> di voucher yang kamu mau!
            </div>
          ) : (
            gifts.map((entry) => (
              <div
                key={entry.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: 12,
                  border: "1.5px solid var(--nx-line)",
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    display: "grid",
                    placeItems: "center",
                    flex: "none",
                  }}
                >
                  <VoucherIcon
                    type={entry.voucher.icon}
                    accentColor={entry.voucher.accentColor}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "var(--nx-mono)",
                      fontSize: 11,
                      color: "var(--nx-muted)",
                    }}
                  >
                    CH. {entry.chapterNumber} · {entry.option} × {entry.qty}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{entry.voucher.name}</div>
                  <div style={{ fontFamily: "var(--nx-mono)", fontSize: 12, color: "#0D7A3E" }}>
                    FREE ♡
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeGift(entry.key)}
                  style={{
                    background: "none",
                    border: 0,
                    color: "var(--nx-muted)",
                    cursor: "pointer",
                    fontFamily: "var(--nx-mono)",
                    fontSize: 12,
                    textDecoration: "underline",
                  }}
                >
                  Hapus
                </button>
              </div>
            ))
          )}
        </div>

        {!passConfirmed && (
          <div
            style={{
              padding: 20,
              borderTop: "1.5px solid var(--nx-line)",
              background: "var(--nx-bg)",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div className="nx-checkout-receipt">
              <div className="nx-checkout-row">
                <span>FOR</span>
                <strong>NADIA KUMALA DEWI</strong>
              </div>
              <div className="nx-checkout-row">
                <span>VOUCHERS ({totalGiftCount})</span>
                <strong>$0.00</strong>
              </div>
              <div className="nx-checkout-row" style={{ color: "#0D7A3E" }}>
                <span>BIRTHDAY SPECIAL</span>
                <strong>100% FREE ♡</strong>
              </div>
            </div>

            <button
              type="button"
              className="nx-ticket"
              disabled={gifts.length === 0}
              onClick={handleRedeemPass}
              style={{
                width: "100%",
                height: 48,
                background: gifts.length === 0 ? "#CCCCCC" : "var(--nx-dark)",
                color: gifts.length === 0 ? "#666666" : "var(--nx-yellow)",
                fontFamily: "var(--nx-display)",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              Redeem Birthday Pass · FREE ♡ →
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
