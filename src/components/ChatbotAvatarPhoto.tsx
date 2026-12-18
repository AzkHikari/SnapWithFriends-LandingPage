"use client";

import type { CSSProperties } from "react";

/**
 * Maskot SWF dari gambar asli (PNG), dianimasikan per bagian.
 * Desain tidak diubah: setiap bagian dipotong dari gambar asli lalu digerakkan.
 *
 * Letakkan folder `swf-avatar` (berisi PNG) di dalam folder `public/`,
 * sehingga path-nya menjadi `/swf-avatar/...`.
 *
 * Pemakaian di ChatbotWidget.tsx:
 *   import ChatbotAvatarPhoto from "@/components/ChatbotAvatarPhoto";
 *   <ChatbotAvatarPhoto state={loading ? "thinking" : "idle"} size={88} />
 *
 * State:
 *   "idle"     : badan bernapas, lengan kanan berayun pelan, lensa berkedip
 *   "thinking" : kepala miring, tangan kanan naik ke dagu
 *   "talking"  : mulut bergerak, tangan kanan memberi isyarat
 *   "happy"    : kedua tangan terangkat, tangan kanan melambai
 *   "sorry"    : kepala menunduk, lengan turun ke dalam
 *
 * Animasi dimatikan otomatis jika pengguna mengaktifkan prefers-reduced-motion.
 */

export type AvatarState = "idle" | "thinking" | "talking" | "happy" | "sorry";

interface ChatbotAvatarPhotoProps {
  state?: AvatarState;
  size?: number;
  className?: string;
}

// Ukuran kanvas asli 1024 x 1024. Semua posisi di bawah memakai satuan ini.
const CANVAS = 1024;
const HEAD = { x: 222, y: 80, w: 580, h: 442 };

// Persentase relatif terhadap kanvas utama
const pct = (v: number, total: number) => `${(v / total) * 100}%`;

// Posisi relatif terhadap kotak kepala
const headRel = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: pct(x - HEAD.x, HEAD.w),
  top: pct(y - HEAD.y, HEAD.h),
  width: pct(w, HEAD.w),
  height: pct(h, HEAD.h),
});

const CSS = `
.sa-root { position: relative; display: inline-block; }
.sa-layer { position: absolute; display: block; user-select: none; pointer-events: none; }

/* Badan (strip foto dan kaki): bernapas dari bawah */
.sa-body { transform-origin: 50% 100%; animation: sa-breathe 3.6s ease-in-out infinite; }
.sa-root[data-state="happy"] .sa-body { animation: sa-hop 0.7s ease-out 1; }

/* Lengan kiri: pangkal di bahu */
.sa-arm-l { transform-origin: 96.8% 11.3%; transition: transform 0.45s ease; transform: rotate(0deg); }
.sa-root[data-state="happy"] .sa-arm-l { transform: rotate(120deg); }
.sa-root[data-state="sorry"] .sa-arm-l { transform: rotate(-10deg); }

/* Lengan kanan: pangkal di bahu, bisa melambai dan memberi isyarat */
.sa-arm-r { transform-origin: 3.25% 11.3%; transition: transform 0.45s ease; animation: sa-sway 3.2s ease-in-out infinite; }
.sa-root[data-state="thinking"] .sa-arm-r { transform: rotate(140deg); animation: none; }
.sa-root[data-state="talking"] .sa-arm-r { animation: sa-gesture 1.1s ease-in-out infinite alternate; }
.sa-root[data-state="happy"] .sa-arm-r { transform: rotate(-120deg); animation: sa-wave 0.9s ease-in-out infinite alternate; }
.sa-root[data-state="sorry"] .sa-arm-r { transform: rotate(10deg); animation: none; }

/* Kepala: satu wrapper, sehingga lensa dan mulut ikut bergerak bersama kepala */
.sa-head { transform-origin: 50% 100%; transition: transform 0.35s ease; }
.sa-root[data-state="thinking"] .sa-head { transform: rotate(-4deg); }
.sa-root[data-state="sorry"] .sa-head { transform: rotate(3deg) translateY(2px); }

/* Lensa berkedip */
.sa-lens { transform-origin: 50% 50%; animation: sa-blink 4.5s infinite; }

/* Mulut: hanya bergerak saat berbicara, selebihnya diam */
.sa-mouth { transform-origin: 50% 50%; }
.sa-root[data-state="talking"] .sa-mouth { animation: sa-talk 0.28s ease-in-out infinite alternate; }

@keyframes sa-breathe { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(1.02); } }
@keyframes sa-hop { 0% { transform: translateY(0); } 40% { transform: translateY(-6px); } 100% { transform: translateY(0); } }
@keyframes sa-sway { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
@keyframes sa-gesture { from { transform: rotate(110deg); } to { transform: rotate(145deg); } }
@keyframes sa-wave { from { transform: rotate(-110deg); } to { transform: rotate(-135deg); } }
@keyframes sa-blink { 0%,93%,100% { transform: scaleY(1); } 95.5%,97% { transform: scaleY(0.08); } }
@keyframes sa-talk { from { transform: scaleY(0.6); } to { transform: scaleY(1.3); } }

@media (prefers-reduced-motion: reduce) {
  .sa-root, .sa-root * { animation: none !important; transition: none !important; }
}
`;

export default function ChatbotAvatarPhoto({
  state = "idle",
  size = 88,
  className,
}: ChatbotAvatarPhotoProps) {
  const base = "/swf-avatar";

  return (
    <>
      <style>{CSS}</style>
      <div
        className={`sa-root ${className ?? ""}`}
        data-state={state}
        role="img"
        aria-label={`Asisten Cetak SWF, status: ${state}`}
        style={{ width: size, height: size }}
      >
        {/* Badan: strip foto dan kaki (paling belakang) */}
        <img
          className="sa-layer sa-body"
          src={`${base}/body.png`}
          alt=""
          style={{
            left: pct(338, CANVAS),
            top: pct(508, CANVAS),
            width: pct(368, CANVAS),
            height: pct(437, CANVAS),
          }}
        />

        {/* Lengan kiri */}
        <img
          className="sa-layer sa-arm-l"
          src={`${base}/arm-l.png`}
          alt=""
          style={{
            left: pct(196, CANVAS),
            top: pct(512, CANVAS),
            width: pct(154, CANVAS),
            height: pct(293, CANVAS),
          }}
        />

        {/* Lengan kanan */}
        <img
          className="sa-layer sa-arm-r"
          src={`${base}/arm-r.png`}
          alt=""
          style={{
            left: pct(674, CANVAS),
            top: pct(512, CANVAS),
            width: pct(154, CANVAS),
            height: pct(293, CANVAS),
          }}
        />

        {/* Kepala: wrapper yang memuat kepala, lensa, dan mulut */}
        <div
          className="sa-layer sa-head"
          style={{
            left: pct(HEAD.x, CANVAS),
            top: pct(HEAD.y, CANVAS),
            width: pct(HEAD.w, CANVAS),
            height: pct(HEAD.h, CANVAS),
          }}
        >
          <img
            className="sa-layer"
            src={`${base}/head.png`}
            alt=""
            style={{ left: 0, top: 0, width: "100%", height: "100%" }}
          />
          <img
            className="sa-layer sa-lens"
            src={`${base}/lens-l.png`}
            alt=""
            style={headRel(377 - 92, 340 - 92, 184, 184)}
          />
          <img
            className="sa-layer sa-lens"
            src={`${base}/lens-r.png`}
            alt=""
            style={headRel(647 - 92, 340 - 92, 184, 184)}
          />
          <img
            className="sa-layer sa-mouth"
            src={`${base}/mouth.png`}
            alt=""
            style={headRel(455, 392, 115, 54)}
          />
        </div>
      </div>
    </>
  );
}
