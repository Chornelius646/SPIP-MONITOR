import React, { useMemo, useState, useEffect, useRef } from "react";
import Papa from "papaparse";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell, Tooltip
} from "recharts";
import {
  LayoutDashboard, ListChecks, Building2, UploadCloud, ChevronRight,
  ChevronDown, AlertTriangle, CheckCircle2, ArrowLeft, Plus, Minus, Info,
  RefreshCw, Link2, CloudOff, Clock
} from "lucide-react";

/* ---------------------------------------------------------------
   PALET & TOKEN VISUAL
----------------------------------------------------------------*/
const C = {
  bg: "#F6F3EC", surface: "#FFFFFF", navy: "#152A4A", navySoft: "#2B3F60",
  gold: "#B0812C", goldSoft: "#E8CD8E", ink: "#1E2433", slate: "#636B78",
  line: "#E6E1D4", danger: "#AC4430", dangerBg: "#F6E7E2", success: "#3C7A52",
  successBg: "#E7F1E9", warn: "#B0812C", warnBg: "#F5EAD3",
};
const SERIF = "'Iowan Old Style','Palatino Linotype',Georgia,serif";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif";
const TARGET = 3.0;

/* ---------------------------------------------------------------
   25 SUBUNSUR SPIP (PP 60/2008) dengan IKU spesifik per subunsur.
   Kode & nama mengikuti Kertas Kerja Penilaian Maturitas SPIP (BPKP).
----------------------------------------------------------------*/
const UNSUR = [
  {
    id: "1", kode: "1", nama: "Lingkungan Pengendalian",
    sub: [
      { kode: "1.1", nama: "Penegakan Integritas dan Nilai Etika", iku: "Pakta integritas ditandatangani 100% pegawai; penegakan kode etik konsisten di seluruh unit kerja" },
      { kode: "1.2", nama: "Komitmen terhadap Kompetensi", iku: "Standar kompetensi jabatan tersedia dan menjadi dasar pengisian/promosi jabatan" },
      { kode: "1.3", nama: "Kepemimpinan yang Kondusif", iku: "Pimpinan terlibat aktif dalam pengambilan keputusan berbasis risiko dan evaluasi berkala" },
      { kode: "1.4", nama: "Struktur Organisasi Sesuai Kebutuhan", iku: "Struktur organisasi dievaluasi dan disesuaikan dengan beban kerja secara berkala" },
      { kode: "1.5", nama: "Pendelegasian Wewenang dan Tanggung Jawab", iku: "SK pendelegasian wewenang tersedia, terkini, dan dipahami seluruh pegawai" },
      { kode: "1.6", nama: "Kebijakan Pembinaan SDM", iku: "Kebijakan rekrutmen, promosi, dan pengembangan SDM diterapkan konsisten" },
      { kode: "1.7", nama: "Perwujudan Peran APIP yang Efektif", iku: "APIP memberikan keyakinan memadai dan menjadi mitra strategis manajemen risiko" },
      { kode: "1.8", nama: "Hubungan Kerja dengan Instansi Terkait", iku: "Mekanisme koordinasi lintas instansi terdokumentasi dan berjalan efektif" },
    ],
  },
  {
    id: "2", kode: "2", nama: "Penilaian Risiko",
    sub: [
      { kode: "2.1", nama: "Identifikasi Risiko", iku: "Register risiko tersusun dan mencakup seluruh tujuan strategis dan operasional" },
      { kode: "2.2", nama: "Analisis Risiko", iku: "Analisis level risiko (kemungkinan x dampak) dilakukan dan menjadi dasar RTP" },
    ],
  },
  {
    id: "3", kode: "3", nama: "Kegiatan Pengendalian",
    sub: [
      { kode: "3.1", nama: "Reviu atas Kinerja Instansi Pemerintah", iku: "Reviu kinerja dilakukan berkala dan hasilnya ditindaklanjuti" },
      { kode: "3.2", nama: "Pembinaan Sumber Daya Manusia", iku: "Program pengembangan kompetensi pegawai dilaksanakan sesuai kebutuhan" },
      { kode: "3.3", nama: "Pengendalian atas Pengelolaan Sistem Informasi", iku: "Pengendalian akses dan keamanan sistem informasi diterapkan" },
      { kode: "3.4", nama: "Pengendalian Fisik atas Aset", iku: "Aset diinventarisasi, diberi label, dan diamankan secara memadai" },
      { kode: "3.5", nama: "Penetapan dan Reviu Indikator Kinerja", iku: "Indikator kinerja relevan, terukur, dan direviu secara berkala" },
      { kode: "3.6", nama: "Pemisahan Fungsi", iku: "Fungsi otorisasi, pencatatan, dan penyimpanan aset dipisahkan" },
      { kode: "3.7", nama: "Otorisasi atas Transaksi dan Kejadian Penting", iku: "Transaksi penting diotorisasi pejabat berwenang sesuai SOP" },
      { kode: "3.8", nama: "Pencatatan yang Akurat dan Tepat Waktu", iku: "Transaksi dan kejadian dicatat akurat dan tepat waktu dalam sistem" },
      { kode: "3.9", nama: "Pembatasan Akses atas Sumber Daya", iku: "Akses terhadap sumber daya dan pencatatannya dibatasi sesuai kewenangan" },
      { kode: "3.10", nama: "Akuntabilitas terhadap Sumber Daya", iku: "Pertanggungjawaban penggunaan sumber daya terdokumentasi rapi" },
      { kode: "3.11", nama: "Dokumentasi yang Baik atas SPI", iku: "Kebijakan dan prosedur SPI didokumentasikan dan mudah diakses" },
    ],
  },
  {
    id: "4", kode: "4", nama: "Informasi dan Komunikasi",
    sub: [
      { kode: "4.1", nama: "Informasi yang Relevan", iku: "Informasi kinerja/keuangan relevan, akurat, dan tersedia tepat waktu" },
      { kode: "4.2", nama: "Komunikasi yang Efektif", iku: "Saluran komunikasi internal-eksternal berjalan efektif dan responsif" },
    ],
  },
  {
    id: "5", kode: "5", nama: "Pemantauan",
    sub: [
      { kode: "5.1", nama: "Pemantauan Berkelanjutan", iku: "Pemantauan rutin atas pengendalian intern terdokumentasi" },
      { kode: "5.2", nama: "Evaluasi Terpisah", iku: "Evaluasi terpisah/audit internal dilaksanakan minimal 1x per tahun" },
    ],
  },
];
const ALL_SUBUNSUR = UNSUR.flatMap((u) => u.sub.map((s) => ({ ...s, unsurId: u.id, unsurNama: u.nama })));

function sebabFor(sub) {
  return [
    `Implementasi kebijakan terkait "${sub.nama}" belum diterapkan secara konsisten di seluruh unit kerja`,
    `Kebijakan/SOP mengenai "${sub.nama}" belum sepenuhnya memadai atau belum dimutakhirkan`,
    `Pemantauan dan evaluasi atas pelaksanaan "${sub.nama}" belum dilakukan secara berkala`,
  ];
}
function rekomendasiFor(sub) {
  return [
    `Memperkuat penerapan "${sub.nama}" melalui kebijakan, sosialisasi, dan monitoring berkala`,
    `Menyusun/memutakhirkan SOP terkait "${sub.nama}" dan memastikan diterapkan konsisten`,
    `Melaksanakan evaluasi berkala atas "${sub.nama}" dan menindaklanjuti hasilnya`,
  ];
}

const LEVELS = [
  { max: 1.0, label: "Belum Ada", level: 0, color: "#8C2E22" },
  { max: 2.0, label: "Rintisan", level: 1, color: C.danger },
  { max: 3.0, label: "Berkembang", level: 2, color: C.warn },
  { max: 3.5, label: "Terdefinisi", level: 3, color: "#7C8A3A" },
  { max: 4.5, label: "Terkelola & Terukur", level: 4, color: C.success },
  { max: 5.01, label: "Optimum", level: 5, color: "#1E5C3A" },
];
const levelOf = (v) => LEVELS.find((l) => v < l.max) || LEVELS[LEVELS.length - 1];

/* ------------------------------ DATA CONTOH (hasil ekstraksi KK 3.1) ------------------------------ */
const SEED_SUBUNSUR = {
  "Dinas Pendidikan": {"1.1":3.0,"1.2":4.0,"1.3":1.25,"1.4":3.0,"1.5":3.0,"1.6":1.33,"1.7":1.0,"1.8":2.0,"2.1":1.0,"2.2":3.33,"3.1":3.0,"3.2":3.0,"3.3":3.0,"3.4":3.0,"3.5":3.0,"3.6":3.0,"3.7":3.0,"3.8":3.0,"3.9":3.0,"3.10":3.0,"3.11":3.0,"4.1":2.25,"4.2":3.0,"5.1":1.0,"5.2":1.0},
  "Dinas Kesehatan": {"1.1":3.0,"1.2":1.0,"1.3":2.0,"1.4":3.0,"1.5":3.0,"1.6":2.33,"1.7":3.0,"1.8":1.0,"2.1":3.0,"2.2":2.8,"3.1":3.0,"3.2":3.0,"3.3":3.0,"3.4":3.0,"3.5":3.0,"3.6":3.0,"3.7":3.0,"3.8":3.0,"3.9":3.0,"3.10":3.0,"3.11":3.0,"4.1":3.0,"4.2":3.0,"5.1":3.0,"5.2":3.0},
  "Dinas Bina Marga dan Penataan Ruang": {"1.1":3.0,"1.2":3.0,"1.3":2.0,"1.4":3.0,"1.5":3.0,"1.6":1.5,"1.7":2.0,"1.8":1.0,"2.1":2.0,"2.2":1.67,"3.1":2.0,"3.4":4.0,"3.6":3.0},
  "Dinas Cipta Karya dan Sumberdaya Air": {"1.1":4.0,"1.2":2.0,"1.3":1.75,"1.4":3.0,"1.5":1.0,"1.6":2.33,"1.7":2.0,"1.8":1.5,"2.1":3.0,"2.2":2.0,"3.1":1.0,"3.2":2.0,"3.3":2.0,"3.4":3.0,"3.5":2.0,"3.6":2.0,"3.7":1.0,"3.8":3.0,"3.9":3.0,"3.10":3.0,"3.11":3.0,"4.1":3.0,"4.2":2.0,"5.1":2.0,"5.2":1.5},
  "Dinas Sosial": {"1.1":1.0,"1.2":1.0,"1.3":1.0,"1.4":1.0,"1.5":1.0,"1.6":1.0,"1.7":1.0,"1.8":1.0,"2.1":1.0,"2.2":1.0,"3.1":1.0,"3.2":1.0,"3.3":1.0,"3.4":3.0,"3.5":1.0,"3.6":1.0,"3.7":1.0,"3.8":1.0,"3.9":1.0,"3.10":1.0,"3.11":1.0,"4.1":1.0,"4.2":1.0,"5.1":1.0,"5.2":1.0},
  "Dinas Kelautan dan Perikanan": {"1.1":5.0,"1.2":3.0,"1.3":5.0,"1.4":2.0,"1.5":3.0,"1.6":4.0,"1.7":3.0,"1.8":4.5,"2.1":3.33,"2.2":4.4,"3.1":4.0,"3.2":5.0,"3.3":5.0,"3.4":4.0,"3.5":5.0,"3.6":5.0,"3.7":5.0,"3.8":5.0,"3.9":5.0,"3.10":5.0,"3.11":5.0,"4.1":4.5,"4.2":5.0,"5.1":3.67,"5.2":1.5},
  "Bappeda": {"1.1":3.0,"1.2":3.0,"1.3":1.5,"1.4":3.0,"1.5":3.0,"1.6":2.0,"1.7":1.0,"1.8":1.0,"2.1":1.0,"2.2":1.0,"3.1":1.0,"3.2":1.0,"3.3":1.0,"3.4":1.0,"3.5":1.0,"3.6":1.0,"3.7":1.0,"3.8":1.0,"3.9":1.0,"3.10":1.0,"3.11":1.0,"4.1":1.0,"4.2":1.0,"5.1":1.0,"5.2":1.0},
  "BPKAD": {"1.1":3.0,"1.2":3.0,"1.3":3.0,"1.4":3.0,"1.5":3.0,"1.6":2.0,"1.7":1.0,"1.8":2.0,"2.1":3.0,"2.2":2.4,"3.1":3.0,"3.2":3.0,"3.3":3.0,"3.4":3.0,"3.5":3.0,"3.6":3.0,"3.7":3.0,"3.8":3.0,"3.9":3.0,"3.10":3.0,"3.11":3.0,"4.1":2.0,"4.2":3.0,"5.1":3.0,"5.2":3.0},
  "Inspektorat": {"1.1":3.0,"1.2":3.0,"1.3":2.75,"1.4":3.0,"1.5":3.0,"1.6":3.33,"1.7":3.0,"1.8":1.0,"2.1":3.0,"2.2":3.0,"3.1":3.0,"3.2":3.0,"3.3":3.0,"3.4":3.0,"3.5":3.0,"3.6":3.0,"3.7":3.0,"3.8":3.0,"3.9":3.0,"3.10":3.0,"3.11":3.0,"4.1":3.0,"4.2":3.0,"5.1":3.0,"5.2":3.0},
};
const SEED_TL = {
  "Dinas Pendidikan": { selesai: 14, total: 22 }, "Dinas Kesehatan": { selesai: 14, total: 22 },
  "Dinas Bina Marga dan Penataan Ruang": { selesai: 9, total: 20 }, "Dinas Cipta Karya dan Sumberdaya Air": { selesai: 10, total: 20 },
  "Dinas Sosial": { selesai: 6, total: 18 }, "Dinas Kelautan dan Perikanan": { selesai: 18, total: 19 },
  "Bappeda": { selesai: 7, total: 20 }, "BPKAD": { selesai: 18, total: 19 }, "Inspektorat": { selesai: 12, total: 15 },
};
const SEED_OPD = Object.keys(SEED_SUBUNSUR).map((nama, i) => ({
  id: i + 1, nama, skor: SEED_SUBUNSUR[nama], tl: SEED_TL[nama] || { selesai: 0, total: 1 },
}));

/* ------------------------------ HELPERS ------------------------------ */
function subunsurScore(opd, kode) {
  const v = opd.skor[kode];
  return typeof v === "number" ? v : null;
}
function unsurScore(opd, unsur) {
  const vals = unsur.sub.map((s) => subunsurScore(opd, s.kode)).filter((v) => v !== null);
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}
function overall(opd) {
  const vals = UNSUR.map((u) => unsurScore(opd, u)).filter((v) => v !== null);
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}
function gapText(sub, skor) {
  const gap = +(TARGET - skor).toFixed(2);
  if (gap <= 0) return null;
  const n = Math.min(3, Math.max(1, Math.ceil(gap * 1.3)));
  return { gap, sebab: sebabFor(sub).slice(0, n), rekomendasi: rekomendasiFor(sub).slice(0, n) };
}

/* ------------------------------------- UI ATOMS ------------------------------------- */
function Badge({ level }) {
  return (
    <span style={{ background: level.color + "1c", color: level.color, border: `1px solid ${level.color}55`, fontFamily: SANS, fontSize: 11, fontWeight: 700, letterSpacing: 0.3, padding: "3px 8px", borderRadius: 999, whiteSpace: "nowrap" }}>
      Lv.{level.level} · {level.label}
    </span>
  );
}
function ScoreBar({ value, target = TARGET }) {
  const lvl = levelOf(value);
  const pct = Math.min(100, (value / 5) * 100);
  const tpct = (target / 5) * 100;
  return (
    <div style={{ position: "relative", height: 8, background: C.line, borderRadius: 5, marginTop: 6 }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct + "%", background: lvl.color, borderRadius: 5 }} />
      <div style={{ position: "absolute", left: tpct + "%", top: -3, bottom: -3, width: 2, background: C.navy }} />
    </div>
  );
}
function SectionTitle({ eyebrow, title }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontFamily: SANS, fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: C.gold, textTransform: "uppercase" }}>{eyebrow}</div>
      <div style={{ fontFamily: SERIF, fontSize: 20, color: C.navy, marginTop: 2 }}>{title}</div>
    </div>
  );
}

/* ------------------------------------- SUBUNSUR ROW (reusable) ------------------------------------- */
function SubunsurRow({ sub, score, onAdjust }) {
  const [open, setOpen] = useState(false);
  if (score === null) {
    return (
      <div style={{ background: C.surface, border: `1px dashed ${C.line}`, borderRadius: 10, padding: 10, marginBottom: 8, fontFamily: SANS, fontSize: 12, color: C.slate }}>
        <b>{sub.kode}</b> {sub.nama} — belum dinilai
      </div>
    );
  }
  const lvl = levelOf(score);
  const gap = gapText(sub, score);
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 10, marginBottom: 8, overflow: "hidden" }}>
      <button onClick={() => setOpen((v) => !v)} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: 10, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: SANS, fontSize: 12.5, fontWeight: 600, color: C.ink }}>{sub.kode} {sub.nama}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
            <span style={{ fontFamily: SERIF, fontSize: 14, color: C.navy }}>{score.toFixed(2)}</span>
            <Badge level={lvl} />
            {onAdjust && (
              <span style={{ marginLeft: "auto", display: "flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                <button onClick={() => onAdjust(-0.1)} style={btnCircle}><Minus size={11} /></button>
                <button onClick={() => onAdjust(0.1)} style={btnCircle}><Plus size={11} /></button>
              </span>
            )}
          </div>
        </div>
        {open ? <ChevronDown size={16} color={C.slate} /> : <ChevronRight size={16} color={C.slate} />}
      </button>
      {open && (
        <div style={{ padding: "0 10px 12px" }}>
          <ScoreBar value={score} />
          <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.slate, marginTop: 8 }}>
            <b style={{ color: C.gold }}>IKU:</b> {sub.iku}
          </div>
          {gap && (
            <div style={{ marginTop: 10, background: C.dangerBg, border: `1px solid ${C.danger}33`, borderRadius: 8, padding: 10 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 11.5, color: C.danger }}>
                <AlertTriangle size={12} /> Kesenjangan {gap.gap.toFixed(2)} poin
              </div>
              <div style={{ fontFamily: SANS, fontSize: 11, color: C.ink, marginTop: 6, fontWeight: 700 }}>Sebab:</div>
              <ul style={{ margin: "3px 0 0", paddingLeft: 16, fontFamily: SANS, fontSize: 11, color: C.ink, lineHeight: 1.55 }}>
                {gap.sebab.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
              <div style={{ fontFamily: SANS, fontSize: 11, color: C.ink, marginTop: 6, fontWeight: 700 }}>Rekomendasi:</div>
              <ul style={{ margin: "3px 0 0", paddingLeft: 16, fontFamily: SANS, fontSize: 11, color: C.ink, lineHeight: 1.55 }}>
                {gap.rekomendasi.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
const btnCircle = { width: 22, height: 22, borderRadius: "50%", border: `1px solid ${C.line}`, background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: C.navy };

/* ------------------------------------- TABS ------------------------------------- */
function Ringkasan({ opdList }) {
  const avg = opdList.reduce((a, o) => a + overall(o), 0) / opdList.length;
  const lvl = levelOf(avg);
  const belumTarget = opdList.filter((o) => overall(o) < TARGET).length;
  const chartData = opdList
    .map((o) => ({ nama: o.nama.length > 14 ? o.nama.slice(0, 13) + "…" : o.nama, skor: +overall(o).toFixed(2) }))
    .sort((a, b) => a.skor - b.skor);

  return (
    <div>
      <SectionTitle eyebrow="Semester I · 2026" title="Ringkasan Maturitas SPIP" />
      <div style={{ background: C.navy, borderRadius: 14, padding: "18px 18px", color: "#fff", marginBottom: 14 }}>
        <div style={{ fontFamily: SANS, fontSize: 11, color: C.goldSoft, letterSpacing: 1, textTransform: "uppercase" }}>Rata-rata Perangkat Daerah</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 4 }}>
          <div style={{ fontFamily: SERIF, fontSize: 40 }}>{avg.toFixed(2)}</div>
          <div style={{ fontFamily: SANS, fontSize: 13, opacity: 0.75 }}>/ 5,00</div>
        </div>
        <div style={{ marginTop: 8 }}><Badge level={lvl} /></div>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, padding: 12 }}>
          <div style={{ fontFamily: SANS, fontSize: 11, color: C.slate }}>OPD dinilai</div>
          <div style={{ fontFamily: SERIF, fontSize: 24, color: C.navy }}>{opdList.length}</div>
        </div>
        <div style={{ flex: 1, background: C.dangerBg, border: `1px solid ${C.danger}33`, borderRadius: 12, padding: 12 }}>
          <div style={{ fontFamily: SANS, fontSize: 11, color: C.danger }}>Belum capai target</div>
          <div style={{ fontFamily: SERIF, fontSize: 24, color: C.danger }}>{belumTarget}</div>
        </div>
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, padding: "14px 8px 6px" }}>
        <div style={{ fontFamily: SANS, fontSize: 12, fontWeight: 700, color: C.navy, padding: "0 8px 8px" }}>Skor Maturitas per Perangkat Daerah</div>
        <ResponsiveContainer width="100%" height={opdList.length * 40 + 20}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 4, right: 16, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.line} horizontal={false} />
            <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 10, fill: C.slate }} axisLine={{ stroke: C.line }} />
            <YAxis type="category" dataKey="nama" width={110} tick={{ fontSize: 10.5, fill: C.ink }} axisLine={{ stroke: C.line }} />
            <Tooltip formatter={(v) => [v, "Skor"]} contentStyle={{ fontSize: 12, fontFamily: SANS, borderRadius: 8 }} />
            <Bar dataKey="skor" radius={[0, 6, 6, 0]} barSize={16}>
              {chartData.map((d, i) => <Cell key={i} fill={levelOf(d.skor).color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ fontFamily: SANS, fontSize: 10.5, color: C.slate, padding: "4px 8px 10px", display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 10, height: 2, background: C.navy, display: "inline-block" }} /> garis target minimal ({TARGET.toFixed(1)})
        </div>
      </div>
    </div>
  );
}

function UnsurTab({ opdList }) {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <SectionTitle eyebrow="PP 60/2008" title="5 Unsur & 25 Subunsur SPIP" />
      {UNSUR.map((u) => {
        const perOpdScores = opdList.map((o) => unsurScore(o, u)).filter((v) => v !== null);
        const avgSkor = perOpdScores.length ? perOpdScores.reduce((a, b) => a + b, 0) / perOpdScores.length : 0;
        const lvl = levelOf(avgSkor);
        const isOpen = open === u.id;
        return (
          <div key={u.id} style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, marginBottom: 10, overflow: "hidden" }}>
            <button onClick={() => setOpen(isOpen ? null : u.id)} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: 14, display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: C.navy, color: C.goldSoft, fontFamily: SERIF, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{u.kode}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13.5, color: C.ink }}>{u.nama}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                  <span style={{ fontFamily: SERIF, fontSize: 15, color: C.navy }}>{avgSkor.toFixed(2)}</span>
                  <Badge level={lvl} />
                  <span style={{ fontFamily: SANS, fontSize: 10.5, color: C.slate }}>{u.sub.length} subunsur</span>
                </div>
              </div>
              {isOpen ? <ChevronDown size={18} color={C.slate} /> : <ChevronRight size={18} color={C.slate} />}
            </button>
            {isOpen && (
              <div style={{ padding: "0 14px 16px", borderTop: `1px solid ${C.line}` }}>
                <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
                  Rincian subunsur (rata-rata seluruh OPD)
                </div>
                {u.sub.map((s) => {
                  const vals = opdList.map((o) => subunsurScore(o, s.kode)).filter((v) => v !== null);
                  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
                  return <SubunsurRow key={s.kode} sub={s} score={avg} />;
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function OpdDetail({ opd, onBack, onChange }) {
  const radarData = UNSUR.map((u) => ({ unsur: u.kode, nilai: unsurScore(opd, u) || 0, target: TARGET }));
  const ov = overall(opd);
  const lvl = levelOf(ov);
  const tlPct = Math.round((opd.tl.selesai / opd.tl.total) * 100);
  const [openUnsur, setOpenUnsur] = useState(null);

  return (
    <div>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.navy, fontFamily: SANS, fontSize: 13, fontWeight: 700, padding: 0, marginBottom: 12, cursor: "pointer" }}>
        <ArrowLeft size={16} /> Kembali
      </button>
      <div style={{ fontFamily: SERIF, fontSize: 21, color: C.navy }}>{opd.nama}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, marginBottom: 14 }}>
        <span style={{ fontFamily: SERIF, fontSize: 22, color: C.ink }}>{ov.toFixed(2)}</span>
        <Badge level={lvl} />
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, padding: 8 }}>
        <ResponsiveContainer width="100%" height={230}>
          <RadarChart data={radarData} outerRadius="72%">
            <PolarGrid stroke={C.line} />
            <PolarAngleAxis dataKey="unsur" tick={{ fontSize: 11, fill: C.slate }} />
            <PolarRadiusAxis domain={[0, 5]} tick={{ fontSize: 9, fill: C.slate }} />
            <Radar name="Target" dataKey="target" stroke={C.gold} fill={C.gold} fillOpacity={0.06} strokeDasharray="4 3" />
            <Radar name="Skor" dataKey="nilai" stroke={C.navy} fill={C.navy} fillOpacity={0.28} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, marginTop: 12 }}>
        <div style={{ fontFamily: SANS, fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 8 }}>Tindak Lanjut Rekomendasi APIP/BPK</div>
        <div style={{ fontFamily: SANS, fontSize: 12, color: C.slate }}>{opd.tl.selesai} dari {opd.tl.total} rekomendasi selesai ({tlPct}%)</div>
        <ScoreBar value={(tlPct / 100) * 5} target={4.25} />
      </div>
      <div style={{ marginTop: 16 }}>
        <div style={{ fontFamily: SANS, fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
          Skor per unsur & subunsur (bisa disesuaikan manual)
        </div>
        {UNSUR.map((u) => {
          const us = unsurScore(opd, u);
          const isOpen = openUnsur === u.id;
          return (
            <div key={u.id} style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 10, marginBottom: 8, overflow: "hidden" }}>
              <button onClick={() => setOpenUnsur(isOpen ? null : u.id)} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: 10, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <div style={{ flex: 1, fontFamily: SANS, fontSize: 12.5, color: C.ink, fontWeight: 700 }}>{u.kode}. {u.nama}</div>
                <span style={{ fontFamily: SERIF, fontSize: 15, color: C.navy }}>{us !== null ? us.toFixed(2) : "-"}</span>
                {isOpen ? <ChevronDown size={16} color={C.slate} /> : <ChevronRight size={16} color={C.slate} />}
              </button>
              {isOpen && (
                <div style={{ padding: "0 10px 10px" }}>
                  {u.sub.map((s) => {
                    const score = subunsurScore(opd, s.kode);
                    return (
                      <SubunsurRow
                        key={s.kode} sub={s} score={score}
                        onAdjust={(delta) => onChange(s.kode, delta, score)}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DataTab({ opdList, setOpdList }) {
  const [selected, setSelected] = useState(null);
  const changeScore = (opdId, kode, delta, current) => {
    setOpdList((list) =>
      list.map((o) =>
        o.id === opdId
          ? { ...o, skor: { ...o.skor, [kode]: Math.max(0, Math.min(5, +((current ?? 0) + delta).toFixed(1))) } }
          : o
      )
    );
  };
  if (selected) {
    const opd = opdList.find((o) => o.id === selected);
    return <OpdDetail opd={opd} onBack={() => setSelected(null)} onChange={(kode, delta, current) => changeScore(opd.id, kode, delta, current)} />;
  }
  return (
    <div>
      <SectionTitle eyebrow="Objek Pemeriksaan" title="Perangkat Daerah" />
      {opdList.map((o) => {
        const ov = overall(o);
        const lvl = levelOf(ov);
        return (
          <button key={o.id} onClick={() => setSelected(o.id)} style={{ width: "100%", textAlign: "left", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, marginBottom: 9, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div style={{ width: 38, height: 38, borderRadius: 9, background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Building2 size={17} color={C.navy} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13.5, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{o.nama}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                <span style={{ fontFamily: SERIF, fontSize: 14, color: C.navy }}>{ov.toFixed(2)}</span>
                <Badge level={lvl} />
              </div>
            </div>
            <ChevronRight size={18} color={C.slate} />
          </button>
        );
      })}
    </div>
  );
}

/* --- ekstrak Sheet ID + gid --- */
function parseSheetRef(input) {
  const trimmed = input.trim();
  const idMatch = trimmed.match(/\/d\/([a-zA-Z0-9-_]+)/);
  const id = idMatch ? idMatch[1] : trimmed;
  const gidMatch = trimmed.match(/[?#&]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : "0";
  if (!id) return null;
  return { id, gid };
}
const SUBUNSUR_CODES = ALL_SUBUNSUR.map((s) => s.kode);
function csvToOpd(csvText) {
  const data = Papa.parse(csvText.trim(), { skipEmptyLines: true }).data;
  const header = data[0].map((h) => h.trim());
  const rows = data.slice(1);
  return rows
    .filter((r) => r[0])
    .map((r, i) => {
      const skor = {};
      SUBUNSUR_CODES.forEach((code) => {
        const idx = header.indexOf(code);
        if (idx >= 0 && r[idx] !== undefined && r[idx] !== "") skor[code] = +r[idx];
      });
      const tlIdxSelesai = header.indexOf("TL_Selesai");
      const tlIdxTotal = header.indexOf("TL_Total");
      return {
        id: Date.now() + i,
        nama: r[0],
        skor,
        tl: { selesai: tlIdxSelesai >= 0 ? +r[tlIdxSelesai] || 0 : 0, total: tlIdxTotal >= 0 ? +r[tlIdxTotal] || 1 : 1 },
      };
    });
}

function ImporTab({ setOpdList }) {
  const [sheetInput, setSheetInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [status, setStatus] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [manualText, setManualText] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [showFormat, setShowFormat] = useState(false);
  const refInfo = useRef(null);

  const sync = async (ref) => {
    const target = ref || refInfo.current;
    if (!target) return;
    setStatus({ type: "loading", text: "Menarik data terbaru dari Google Sheet…" });
    try {
      const url = `https://docs.google.com/spreadsheets/d/${target.id}/gviz/tq?tqx=out:csv&gid=${target.gid}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Sheet tidak bisa diakses (HTTP ${res.status}). Pastikan sharing "Anyone with the link – Viewer".`);
      const text = await res.text();
      const rows = csvToOpd(text);
      if (!rows.length) throw new Error("Sheet terbaca tapi tidak ada baris data yang valid.");
      setOpdList(rows);
      setLastSync(new Date());
      setStatus({ type: "ok", text: `Tersambung — ${rows.length} OPD dimuat dari Sheet.` });
      setConnected(true);
    } catch (e) {
      setStatus({ type: "err", text: (e.message || "Gagal mengambil data.") + " Gunakan 'Tempel data manual' di bawah jika koneksi diblokir." });
    }
  };
  const sambungkan = () => {
    const ref = parseSheetRef(sheetInput);
    if (!ref) { setStatus({ type: "err", text: "Tempel URL Google Sheet atau Sheet ID yang valid." }); return; }
    refInfo.current = ref;
    sync(ref);
  };
  useEffect(() => {
    if (!connected || !autoRefresh) return;
    const id = setInterval(() => sync(), 60000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, autoRefresh]);

  const prosesManual = () => {
    try {
      const rows = csvToOpd(manualText);
      if (!rows.length) throw new Error("Tidak ada baris valid. Pastikan baris pertama adalah header kolom.");
      setOpdList(rows);
      setStatus({ type: "ok", text: `${rows.length} baris data OPD dimuat secara manual.` });
    } catch (e) {
      setStatus({ type: "err", text: e.message });
    }
  };

  return (
    <div>
      <SectionTitle eyebrow="Sinkronisasi Data" title="Sambungkan Google Sheet" />
      <div style={{ fontFamily: SANS, fontSize: 12, color: C.slate, marginBottom: 10, lineHeight: 1.55 }}>
        Sheet perlu 1 kolom <b>Nama_OPD</b>, lalu satu kolom per kode subunsur (1.1 s.d. 5.2), lalu <b>TL_Selesai</b> dan <b>TL_Total</b>.
        <button onClick={() => setShowFormat((v) => !v)} style={{ display: "block", marginTop: 4, background: "none", border: "none", padding: 0, color: C.navy, fontFamily: SANS, fontSize: 11.5, fontWeight: 700, textDecoration: "underline", cursor: "pointer" }}>
          {showFormat ? "Sembunyikan header lengkap" : "Lihat header kolom lengkap"}
        </button>
        {showFormat && (
          <div style={{ fontFamily: "monospace", fontSize: 9.5, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 6, padding: "6px 8px", marginTop: 6, color: C.navy, wordBreak: "break-all" }}>
            Nama_OPD,{SUBUNSUR_CODES.join(",")},TL_Selesai,TL_Total
          </div>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 10px" }}>
        <Link2 size={15} color={C.slate} />
        <input value={sheetInput} onChange={(e) => setSheetInput(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" style={{ flex: 1, border: "none", outline: "none", fontFamily: SANS, fontSize: 12.5, color: C.ink }} />
      </div>
      <button onClick={sambungkan} style={{ marginTop: 10, width: "100%", background: C.navy, color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: SANS, fontWeight: 700, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}>
        <UploadCloud size={16} /> {connected ? "Sambungkan Ulang" : "Sambungkan & Tarik Data"}
      </button>
      {connected && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12, background: C.successBg, border: `1px solid ${C.success}33`, borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: SANS, fontSize: 11.5, color: C.success }}>
            <Clock size={13} /> Sinkron terakhir: {lastSync ? lastSync.toLocaleTimeString("id-ID") : "-"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => sync()} style={{ ...btnCircle, width: 26, height: 26 }}><RefreshCw size={13} /></button>
            <label style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: SANS, fontSize: 11, color: C.ink, cursor: "pointer" }}>
              <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} /> Auto tiap 60 dtk
            </label>
          </div>
        </div>
      )}
      {status && status.type !== "ok" && (
        <div style={{ marginTop: 10, display: "flex", gap: 8, background: status.type === "err" ? C.dangerBg : C.warnBg, border: `1px solid ${(status.type === "err" ? C.danger : C.warn)}33`, borderRadius: 10, padding: 10 }}>
          {status.type === "err" ? <CloudOff size={14} color={C.danger} style={{ flexShrink: 0, marginTop: 1 }} /> : <RefreshCw size={14} color={C.warn} style={{ flexShrink: 0, marginTop: 1 }} />}
          <span style={{ fontFamily: SANS, fontSize: 11.5, color: C.ink, lineHeight: 1.5 }}>{status.text}</span>
        </div>
      )}
      {status && status.type === "ok" && <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 12, fontWeight: 600, color: C.success }}>{status.text}</div>}
      <button onClick={() => setShowManual((v) => !v)} style={{ marginTop: 18, background: "none", border: "none", padding: 0, fontFamily: SANS, fontSize: 11.5, color: C.slate, textDecoration: "underline", cursor: "pointer" }}>
        {showManual ? "Sembunyikan" : "Tidak bisa tersambung? Tempel data manual"}
      </button>
      {showManual && (
        <div style={{ marginTop: 10 }}>
          <textarea value={manualText} onChange={(e) => setManualText(e.target.value)} placeholder={"Tempel seluruh isi CSV di sini, termasuk baris header"} rows={5} style={{ width: "100%", fontFamily: "monospace", fontSize: 11, border: `1px solid ${C.line}`, borderRadius: 10, padding: 10, resize: "vertical", boxSizing: "border-box", color: C.ink }} />
          <button onClick={prosesManual} style={{ marginTop: 8, width: "100%", background: C.surface, color: C.navy, border: `1px solid ${C.navy}`, borderRadius: 10, padding: "10px 0", fontFamily: SANS, fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>
            Proses Data Manual
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------- APP SHELL ------------------------------------- */
export default function App() {
  const [tab, setTab] = useState("ringkasan");
  const [opdList, setOpdList] = useState(SEED_OPD);
  const tabs = [
    { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
    { id: "unsur", label: "Unsur SPIP", icon: ListChecks },
    { id: "opd", label: "Data OPD", icon: Building2 },
    { id: "impor", label: "Sinkron", icon: UploadCloud },
  ];
  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: SANS, display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 430, minHeight: 700, display: "flex", flexDirection: "column", background: C.bg }}>
        <div style={{ background: C.navy, padding: "18px 18px 14px", borderBottom: `3px solid ${C.gold}` }}>
          <div style={{ fontFamily: SANS, fontSize: 10.5, letterSpacing: 1.5, color: C.goldSoft, textTransform: "uppercase" }}>Inspektorat Prov. Sulawesi Tengah</div>
          <div style={{ fontFamily: SERIF, fontSize: 22, color: "#fff", marginTop: 2 }}>SPIP Monitor</div>
        </div>
        <div style={{ flex: 1, padding: "16px 16px 90px", overflowY: "auto" }}>
          {tab === "ringkasan" && <Ringkasan opdList={opdList} />}
          {tab === "unsur" && <UnsurTab opdList={opdList} />}
          {tab === "opd" && <DataTab opdList={opdList} setOpdList={setOpdList} />}
          {tab === "impor" && <ImporTab setOpdList={setOpdList} />}
        </div>
        <div style={{ position: "sticky", bottom: 0, background: C.surface, borderTop: `1px solid ${C.line}`, display: "flex", padding: "8px 4px", boxShadow: "0 -4px 14px rgba(21,42,74,0.06)" }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 0", cursor: "pointer", color: active ? C.navy : C.slate }}>
                <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
                <span style={{ fontFamily: SANS, fontSize: 9.5, fontWeight: active ? 700 : 500 }}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
