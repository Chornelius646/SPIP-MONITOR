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
   Navy kelembagaan + emas sebagai aksen otoritas, di atas kertas
   krem hangat — dijaga tetap "audit report", bukan dashboard SaaS.
----------------------------------------------------------------*/
const C = {
  bg: "#F6F3EC",
  surface: "#FFFFFF",
  navy: "#152A4A",
  navySoft: "#2B3F60",
  gold: "#B0812C",
  goldSoft: "#E8CD8E",
  ink: "#1E2433",
  slate: "#636B78",
  line: "#E6E1D4",
  danger: "#AC4430",
  dangerBg: "#F6E7E2",
  success: "#3C7A52",
  successBg: "#E7F1E9",
  warn: "#B0812C",
  warnBg: "#F5EAD3",
};

const SERIF = "'Iowan Old Style','Palatino Linotype',Georgia,serif";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif";

/* ---------------------------------------------------------------
   UNSUR SPIP — PP 60/2008 (mengacu kerangka COSO), skala maturitas
   BPKP 0–5. Target minimal ditetapkan Level 3 (Terdefinisi = >=3.0)
----------------------------------------------------------------*/
const TARGET = 3.0;

const UNSUR = [
  {
    id: "lp",
    kode: "1",
    nama: "Lingkungan Pengendalian",
    sub: [
      "Penegakan integritas & nilai etika",
      "Komitmen terhadap kompetensi",
      "Kepemimpinan yang kondusif",
      "Struktur organisasi sesuai kebutuhan",
      "Pendelegasian wewenang & tanggung jawab",
      "Kebijakan SDM yang sehat",
      "Peran APIP yang efektif",
      "Hubungan kerja yang baik dgn instansi terkait",
    ],
    iku: [
      "Skor maturitas unsur ≥ 3,0 (Terdefinisi)",
      "Pegawai memahami & menandatangani pakta integritas 100%",
      "Jabatan terisi sesuai peta jabatan & kompetensi ≥ 90%",
    ],
    sebab: [
      "Belum optimalnya penegakan kode etik dan aturan perilaku pegawai",
      "Struktur organisasi belum sepenuhnya sesuai kebutuhan dan beban kerja",
      "Pengisian jabatan belum berbasis kompetensi secara konsisten",
      "Peran APIP dalam pembinaan belum berjalan efektif",
    ],
    rekomendasi: [
      "Melakukan sosialisasi dan penegakan kode etik secara berkala",
      "Melakukan evaluasi dan penataan struktur organisasi",
      "Menerapkan analisis kompetensi dalam mutasi/promosi jabatan",
      "Meningkatkan kapasitas dan independensi APIP",
    ],
  },
  {
    id: "pr",
    kode: "2",
    nama: "Penilaian Risiko",
    sub: ["Identifikasi risiko", "Analisis risiko"],
    iku: [
      "Skor maturitas unsur ≥ 3,0 (Terdefinisi)",
      "Register risiko tersedia & dimutakhirkan 100% OPD/tahun",
      "Tujuan & sasaran strategis dirumuskan terukur (SMART) 100%",
    ],
    sebab: [
      "Register risiko belum disusun atau tidak dimutakhirkan",
      "Penetapan tujuan dan sasaran instansi belum terukur (SMART)",
      "Identifikasi risiko belum melibatkan seluruh unit kerja",
    ],
    rekomendasi: [
      "Menyusun dan memutakhirkan register risiko setiap tahun",
      "Merumuskan tujuan/sasaran yang spesifik dan terukur",
      "Melibatkan seluruh pemilik risiko dalam FGD penilaian risiko",
    ],
  },
  {
    id: "kp",
    kode: "3",
    nama: "Kegiatan Pengendalian",
    sub: [
      "Reviu kinerja", "Pembinaan SDM", "Pengendalian SI",
      "Pengendalian fisik aset", "Penetapan & reviu indikator",
      "Pemisahan fungsi", "Otorisasi transaksi", "Pencatatan akurat & tepat waktu",
      "Pembatasan akses sumber daya", "Akuntabilitas sumber daya", "Dokumentasi SPI",
    ],
    iku: [
      "Skor maturitas unsur ≥ 3,0 (Terdefinisi)",
      "SOP tersedia & diterapkan untuk proses bisnis utama 100%",
      "Pemisahan fungsi diterapkan pada seluruh proses transaksi keuangan",
    ],
    sebab: [
      "SOP belum tersedia untuk seluruh proses bisnis utama",
      "Pemisahan fungsi (segregation of duties) belum diterapkan konsisten",
      "Reviu atas kinerja belum dilakukan secara berkala",
    ],
    rekomendasi: [
      "Menyusun/memperbarui SOP untuk seluruh proses bisnis kunci",
      "Menegakkan pemisahan fungsi pada proses transaksi keuangan",
      "Melaksanakan reviu kinerja berkala dan mendokumentasikannya",
    ],
  },
  {
    id: "ik",
    kode: "4",
    nama: "Informasi & Komunikasi",
    sub: ["Sistem informasi manajemen", "Sistem komunikasi internal & eksternal"],
    iku: [
      "Skor maturitas unsur ≥ 3,0 (Terdefinisi)",
      "SIM pelaporan kinerja/keuangan berjalan & data akurat ≥ 90%",
      "Kanal pengaduan/aspirasi tersedia & ditindaklanjuti 100%",
    ],
    sebab: [
      "Sistem informasi belum terintegrasi dan data belum real-time",
      "Saluran pengaduan/komunikasi internal-eksternal belum optimal",
    ],
    rekomendasi: [
      "Mengintegrasikan sistem informasi pelaporan kinerja/keuangan",
      "Mengoptimalkan kanal pengaduan dan sosialisasi informasi publik",
    ],
  },
  {
    id: "pm",
    kode: "5",
    nama: "Pemantauan Pengendalian Intern",
    sub: ["Pemantauan berkelanjutan", "Evaluasi terpisah", "Tindak lanjut rekomendasi"],
    iku: [
      "Skor maturitas unsur ≥ 3,0 (Terdefinisi)",
      "Tindak lanjut rekomendasi APIP/BPK selesai tepat waktu ≥ 85%",
      "Evaluasi terpisah (audit internal) dilaksanakan minimal 1x/tahun",
    ],
    sebab: [
      "Pemantauan berkelanjutan atas pengendalian belum terdokumentasi",
      "Tindak lanjut rekomendasi APIP/BPK belum tuntas tepat waktu",
      "Evaluasi terpisah (audit internal) belum dilakukan berkala",
    ],
    rekomendasi: [
      "Mendokumentasikan hasil pemantauan berkelanjutan secara rutin",
      "Mempercepat penyelesaian tindak lanjut rekomendasi hasil audit",
      "Melaksanakan evaluasi terpisah secara periodik",
    ],
  },
];

const LEVELS = [
  { max: 1.0, label: "Belum Ada", level: 0, color: "#8C2E22" },
  { max: 2.0, label: "Rintisan", level: 1, color: C.danger },
  { max: 3.0, label: "Berkembang", level: 2, color: C.warn },
  { max: 3.5, label: "Terdefinisi", level: 3, color: "#7C8A3A" },
  { max: 4.5, label: "Terkelola & Terukur", level: 4, color: C.success },
  { max: 5.01, label: "Optimum", level: 5, color: "#1E5C3A" },
];
const levelOf = (v) => LEVELS.find((l) => v < l.max) || LEVELS[LEVELS.length - 1];

/* ------------------------------ DATA CONTOH (dapat diganti / impor) ------------------------------ */
const SEED_OPD = [
  { id: 1, nama: "Dinas Kesehatan", skor: { lp: 3.2, pr: 2.1, kp: 3.4, ik: 3.6, pm: 2.6 }, tl: { selesai: 14, total: 22 } },
  { id: 2, nama: "Dinas PU & Penataan Ruang", skor: { lp: 2.8, pr: 2.4, kp: 2.6, ik: 2.9, pm: 2.2 }, tl: { selesai: 9, total: 20 } },
  { id: 3, nama: "BPKAD", skor: { lp: 3.6, pr: 3.3, kp: 3.7, ik: 3.9, pm: 3.5 }, tl: { selesai: 18, total: 19 } },
  { id: 4, nama: "Dinas Pendidikan & Kebudayaan", skor: { lp: 3.0, pr: 2.6, kp: 2.9, ik: 3.1, pm: 2.4 }, tl: { selesai: 11, total: 24 } },
  { id: 5, nama: "Dinas Sosial", skor: { lp: 2.5, pr: 1.9, kp: 2.3, ik: 2.7, pm: 1.8 }, tl: { selesai: 6, total: 18 } },
];

function overall(o) {
  const v = Object.values(o.skor);
  return v.reduce((a, b) => a + b, 0) / v.length;
}

function gapText(unsur, skor) {
  const gap = +(TARGET - skor).toFixed(2);
  if (gap <= 0) return null;
  const n = Math.min(unsur.sebab.length, Math.max(1, Math.ceil(gap * 2)));
  return {
    gap,
    sebab: unsur.sebab.slice(0, n),
    rekomendasi: unsur.rekomendasi.slice(0, n),
  };
}

/* ------------------------------------- UI ATOMS ------------------------------------- */
function Badge({ level }) {
  return (
    <span
      style={{
        background: level.color + "1c",
        color: level.color,
        border: `1px solid ${level.color}55`,
        fontFamily: SANS,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.3,
        padding: "3px 8px",
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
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
              {chartData.map((d, i) => (
                <Cell key={i} fill={levelOf(d.skor).color} />
              ))}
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
      <SectionTitle eyebrow="PP 60/2008" title="5 Unsur SPIP & IKU" />
      {UNSUR.map((u) => {
        const avgSkor = opdList.reduce((a, o) => a + o.skor[u.id], 0) / opdList.length;
        const lvl = levelOf(avgSkor);
        const gap = gapText(u, avgSkor);
        const isOpen = open === u.id;
        return (
          <div key={u.id} style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, marginBottom: 10, overflow: "hidden" }}>
            <button
              onClick={() => setOpen(isOpen ? null : u.id)}
              style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: 14, display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}
            >
              <div style={{ width: 30, height: 30, borderRadius: 8, background: C.navy, color: C.goldSoft, fontFamily: SERIF, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {u.kode}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13.5, color: C.ink }}>{u.nama}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                  <span style={{ fontFamily: SERIF, fontSize: 15, color: C.navy }}>{avgSkor.toFixed(2)}</span>
                  <Badge level={lvl} />
                </div>
              </div>
              {isOpen ? <ChevronDown size={18} color={C.slate} /> : <ChevronRight size={18} color={C.slate} />}
            </button>

            {isOpen && (
              <div style={{ padding: "0 14px 16px", borderTop: `1px solid ${C.line}` }}>
                <ScoreBar value={avgSkor} />
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontFamily: SANS, fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 0.5 }}>Sub-unsur</div>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontFamily: SANS, fontSize: 12.5, color: C.slate, lineHeight: 1.7 }}>
                    {u.sub.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontFamily: SANS, fontSize: 11, fontWeight: 700, color: C.gold, textTransform: "uppercase", letterSpacing: 0.5 }}>Indikator Kinerja Utama</div>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontFamily: SANS, fontSize: 12.5, color: C.ink, lineHeight: 1.7 }}>
                    {u.iku.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                {gap ? (
                  <div style={{ marginTop: 14, background: C.dangerBg, border: `1px solid ${C.danger}33`, borderRadius: 10, padding: 12 }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 12, color: C.danger }}>
                      <AlertTriangle size={14} /> Analisis Ketidakcapaian — kesenjangan {gap.gap.toFixed(2)} poin
                    </div>
                    <div style={{ fontFamily: SANS, fontSize: 12, color: C.ink, marginTop: 8, fontWeight: 700 }}>Kemungkinan sebab:</div>
                    <ul style={{ margin: "4px 0 0", paddingLeft: 18, fontFamily: SANS, fontSize: 12, color: C.ink, lineHeight: 1.6 }}>
                      {gap.sebab.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                    <div style={{ fontFamily: SANS, fontSize: 12, color: C.ink, marginTop: 8, fontWeight: 700 }}>Rekomendasi:</div>
                    <ul style={{ margin: "4px 0 0", paddingLeft: 18, fontFamily: SANS, fontSize: 12, color: C.ink, lineHeight: 1.6 }}>
                      {gap.rekomendasi.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                ) : (
                  <div style={{ marginTop: 14, background: C.successBg, border: `1px solid ${C.success}33`, borderRadius: 10, padding: 10, display: "flex", gap: 6, alignItems: "center", fontFamily: SANS, fontSize: 12, color: C.success, fontWeight: 700 }}>
                    <CheckCircle2 size={14} /> Target unsur ini tercapai secara rata-rata provinsi
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function OpdDetail({ opd, onBack, onChange }) {
  const radarData = UNSUR.map((u) => ({ unsur: u.kode, nilai: opd.skor[u.id], target: TARGET, full: u.nama }));
  const ov = overall(opd);
  const lvl = levelOf(ov);
  const tlPct = Math.round((opd.tl.selesai / opd.tl.total) * 100);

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
          Skor per unsur & penyesuaian manual
        </div>
        {UNSUR.map((u) => (
          <div key={u.id} style={{ background: C.surface, border: `1px solid ${C.line}`, borderRadius: 10, padding: 10, marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: SANS, fontSize: 12.5, color: C.ink, fontWeight: 600 }}>{u.kode}. {u.nama}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={() => onChange(u.id, -0.1)} style={btnCircle}><Minus size={12} /></button>
                <span style={{ fontFamily: SERIF, fontSize: 15, width: 34, textAlign: "center", color: C.navy }}>{opd.skor[u.id].toFixed(1)}</span>
                <button onClick={() => onChange(u.id, 0.1)} style={btnCircle}><Plus size={12} /></button>
              </div>
            </div>
            <ScoreBar value={opd.skor[u.id]} />
            {gapText(u, opd.skor[u.id]) && (
              <div style={{ fontFamily: SANS, fontSize: 11.5, color: C.danger, marginTop: 6 }}>
                Sebab utama: {gapText(u, opd.skor[u.id]).sebab[0]}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
const btnCircle = { width: 22, height: 22, borderRadius: "50%", border: `1px solid ${C.line}`, background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: C.navy };

function DataTab({ opdList, setOpdList }) {
  const [selected, setSelected] = useState(null);

  const changeScore = (opdId, unsurId, delta) => {
    setOpdList((list) =>
      list.map((o) =>
        o.id === opdId
          ? { ...o, skor: { ...o.skor, [unsurId]: Math.max(0, Math.min(5, +(o.skor[unsurId] + delta).toFixed(1))) } }
          : o
      )
    );
  };

  if (selected) {
    const opd = opdList.find((o) => o.id === selected);
    return <OpdDetail opd={opd} onBack={() => setSelected(null)} onChange={(unsurId, delta) => changeScore(opd.id, unsurId, delta)} />;
  }

  return (
    <div>
      <SectionTitle eyebrow="Objek Pemeriksaan" title="Perangkat Daerah" />
      {opdList.map((o) => {
        const ov = overall(o);
        const lvl = levelOf(ov);
        return (
          <button
            key={o.id}
            onClick={() => setSelected(o.id)}
            style={{ width: "100%", textAlign: "left", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, marginBottom: 9, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
          >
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

/* --- ekstrak Sheet ID + gid dari berbagai bentuk input (URL penuh atau ID mentah) --- */
function parseSheetRef(input) {
  const trimmed = input.trim();
  const idMatch = trimmed.match(/\/d\/([a-zA-Z0-9-_]+)/);
  const id = idMatch ? idMatch[1] : trimmed;
  const gidMatch = trimmed.match(/[?#&]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : "0";
  if (!id) return null;
  return { id, gid };
}

function csvToOpd(csvText) {
  const data = Papa.parse(csvText.trim(), { skipEmptyLines: true }).data;
  const rows = data.slice(1); // baris pertama = header
  return rows
    .filter((r) => r[0])
    .map((r, i) => ({
      id: Date.now() + i,
      nama: r[0],
      skor: { lp: +r[1] || 0, pr: +r[2] || 0, kp: +r[3] || 0, ik: +r[4] || 0, pm: +r[5] || 0 },
      tl: { selesai: +r[6] || 0, total: +r[7] || 1 },
    }));
}

function ImporTab({ setOpdList }) {
  const [sheetInput, setSheetInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [status, setStatus] = useState(null); // {type, text}
  const [lastSync, setLastSync] = useState(null);
  const [manualText, setManualText] = useState("");
  const [showManual, setShowManual] = useState(false);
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
      setStatus({
        type: "err",
        text: (e.message || "Gagal mengambil data.") + " Jika koneksi langsung diblokir oleh sandbox pratinjau ini, gunakan opsi 'Tempel data manual' di bawah, atau build aplikasi ini sebagai PWA sungguhan (lihat catatan di chat).",
      });
    }
  };

  const sambungkan = () => {
    const ref = parseSheetRef(sheetInput);
    if (!ref) {
      setStatus({ type: "err", text: "Tempel URL Google Sheet atau Sheet ID yang valid." });
      return;
    }
    refInfo.current = ref;
    sync(ref);
  };

  useEffect(() => {
    if (!connected || !autoRefresh) return;
    const id = setInterval(() => sync(), 60000); // tarik ulang tiap 60 detik
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, autoRefresh]);

  const prosesManual = () => {
    try {
      const lines = manualText.trim().split("\n").filter(Boolean);
      const rows = lines.map((line, idx) => {
        const p = line.split(/[;,\t]/).map((s) => s.trim());
        if (p.length < 6) throw new Error(`Baris ${idx + 1} kolomnya kurang dari 6`);
        const [nama, lp, pr, kp, ik, pm, selesai = 0, total = 0] = p;
        return { id: Date.now() + idx, nama, skor: { lp: +lp, pr: +pr, kp: +kp, ik: +ik, pm: +pm }, tl: { selesai: +selesai || 0, total: +total || 1 } };
      });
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
        Buat satu Google Sheet dengan header berikut pada baris pertama, satu baris per Perangkat Daerah:
        <div style={{ fontFamily: "monospace", fontSize: 10.5, background: C.surface, border: `1px solid ${C.line}`, borderRadius: 6, padding: "6px 8px", marginTop: 6, color: C.navy }}>
          Nama_OPD | LP | PR | KP | IK | PM | TL_Selesai | TL_Total
        </div>
        Lalu bagikan sheet dengan akses <b>"Anyone with the link – Viewer"</b>, dan tempel URL/ID-nya di bawah.
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", background: C.surface, border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 10px" }}>
        <Link2 size={15} color={C.slate} />
        <input
          value={sheetInput}
          onChange={(e) => setSheetInput(e.target.value)}
          placeholder="https://docs.google.com/spreadsheets/d/…"
          style={{ flex: 1, border: "none", outline: "none", fontFamily: SANS, fontSize: 12.5, color: C.ink }}
        />
      </div>

      <button
        onClick={sambungkan}
        style={{ marginTop: 10, width: "100%", background: C.navy, color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: SANS, fontWeight: 700, fontSize: 13.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}
      >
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
              <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
              Auto tiap 60 dtk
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
      {status && status.type === "ok" && (
        <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 12, fontWeight: 600, color: C.success }}>{status.text}</div>
      )}

      <button
        onClick={() => setShowManual((v) => !v)}
        style={{ marginTop: 18, background: "none", border: "none", padding: 0, fontFamily: SANS, fontSize: 11.5, color: C.slate, textDecoration: "underline", cursor: "pointer" }}
      >
        {showManual ? "Sembunyikan" : "Tidak bisa tersambung? Tempel data manual"}
      </button>

      {showManual && (
        <div style={{ marginTop: 10 }}>
          <textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder={"Dinas Perhubungan, 2.8, 2.2, 2.9, 3.0, 2.1, 8, 20\nBadan Kepegawaian, 3.4, 3.0, 3.3, 3.5, 3.1, 15, 17"}
            rows={5}
            style={{ width: "100%", fontFamily: "monospace", fontSize: 12, border: `1px solid ${C.line}`, borderRadius: 10, padding: 10, resize: "vertical", boxSizing: "border-box", color: C.ink }}
          />
          <button
            onClick={prosesManual}
            style={{ marginTop: 8, width: "100%", background: C.surface, color: C.navy, border: `1px solid ${C.navy}`, borderRadius: 10, padding: "10px 0", fontFamily: SANS, fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}
          >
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
        {/* App bar */}
        <div style={{ background: C.navy, padding: "18px 18px 14px", borderBottom: `3px solid ${C.gold}` }}>
          <div style={{ fontFamily: SANS, fontSize: 10.5, letterSpacing: 1.5, color: C.goldSoft, textTransform: "uppercase" }}>Inspektorat Prov. Sulawesi Tengah</div>
          <div style={{ fontFamily: SERIF, fontSize: 22, color: "#fff", marginTop: 2 }}>SPIP Monitor</div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "16px 16px 90px", overflowY: "auto" }}>
          {tab === "ringkasan" && <Ringkasan opdList={opdList} />}
          {tab === "unsur" && <UnsurTab opdList={opdList} />}
          {tab === "opd" && <DataTab opdList={opdList} setOpdList={setOpdList} />}
          {tab === "impor" && <ImporTab setOpdList={setOpdList} />}
        </div>

        {/* Bottom nav */}
        <div style={{ position: "sticky", bottom: 0, background: C.surface, borderTop: `1px solid ${C.line}`, display: "flex", padding: "8px 4px", boxShadow: "0 -4px 14px rgba(21,42,74,0.06)" }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 0", cursor: "pointer", color: active ? C.navy : C.slate }}
              >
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
