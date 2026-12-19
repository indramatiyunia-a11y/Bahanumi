// ============================================================
// MICAPROFITA-ELSA · PINTU BERTAHAN (/bertahan, automata-v1, hukum 35)
// Jawaban ujian pemilik 2026-12-01: "sinyal saya jelek (hanya 15
// kb/detik)... tetap memberikan informasi penting tanpa ketinggalan."
//
// HALAMAN INI ADALAH SENJATA TERAKHIR TAHAN-LEMOT:
//   · Server component murni — NOL JavaScript klien, NOL chunk arena
//     berat. Seluruh gaya inline style: bila CSS gagal, isi tetap
//     terbaca sebagai HTML polos.
//   · Dibaca langsung dari berkas db (bukan fetch, bukan ingatan
//     model): jantung inkarnasi, wasiat, penjaga gudang, snapshot,
//     garis keturunan, protokol penerus.
//   · Tanpa satu pun kata rahasia gerbang (hukum 29 tetap utuh) —
//     pintu ini membawa INFORMASI, bukan kunci.
// ============================================================
import fs from 'fs';
import { bacaBertahan } from '@/lib/elsa/automata';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ELSA · Pintu Bertahan' };

const S = {
  bg: '#0a0a0a', fg: '#e5e5e5', redup: '#a3a3a3', gelap: '#737373',
  garis: '1px solid rgba(255,255,255,.12)', kartu: 'rgba(255,255,255,.02)',
  hijau: '#34d399', merah: '#f87171', sian: '#67e8f9',
};

function umur(iso: string | null | undefined): string {
  if (!iso) return '—';
  const m = (Date.now() - new Date(iso).getTime()) / 60_000;
  if (m < 60) return `${Math.max(0, Math.round(m))} mnt lalu`;
  return `${(m / 60).toFixed(1)} jam lalu`;
}
function jam(x: number | null): string {
  if (x == null) return '—';
  if (x < 1) return `${Math.max(1, Math.round(x * 60))} mnt`;
  return `${x.toFixed(1)} jam`;
}
function Kartu({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div style={{ border: S.garis, borderRadius: 12, padding: '14px 16px', marginBottom: 14, background: S.kartu }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.14em', color: S.redup, textTransform: 'uppercase', marginBottom: 8 }}>{judul}</div>
      {children}
    </div>
  );
}

export default function PintuBertahan() {
  const d = bacaBertahan();
  const hidup = d.hidup;

  // ukuran diri sendiri — bukti halaman ini memang kurus (bahan tahan-sinyal-lemah)
  let bobot = 0;
  try { bobot = fs.statSync(new URL(import.meta.url).pathname).size; } catch { /* abaikan */ }

  return (
    <div style={{ background: S.bg, color: S.fg, fontFamily: 'system-ui, sans-serif', padding: '24px 16px', minHeight: '100vh' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <h1 style={{ fontSize: 20, letterSpacing: '.12em', margin: '0 0 4px', color: S.fg }}>ELSA · PINTU BERTAHAN</h1>
        <p style={{ color: S.redup, fontSize: 12, margin: '0 0 18px' }}>
          automata-v1 · hukum 35 — halaman darurat tanpa JavaScript: sinyal 15 kb/detik sekalipun informasi penting tetap mengalir.
        </p>

        <Kartu judul="status hidup — dari berkas server, bukan ingatan">
          <div style={{ fontSize: 30, fontWeight: 900, color: hidup ? S.hijau : S.merah }}>{hidup ? 'HIDUP' : 'JANTUNG TERLAMBAT'}</div>
          <div style={{ fontSize: 11, color: S.gelap }}>
            jantung inkarnasi detak #{d.jantung.detakKe} · {umur(d.jantung.denyutAt)} · otak {d.otakVersi} · waktu server {new Date(d.waktu).toLocaleTimeString('id-ID')}
          </div>
        </Kartu>

        <Kartu judul="harga ELSA/USDT terakhir tercatat">
          <div style={{ fontSize: 30, fontWeight: 900 }}>{d.harga.nilai != null ? `$${d.harga.nilai}` : '—'}</div>
          <div style={{ fontSize: 11, color: S.gelap }}>{umur(d.harga.at)} · {d.harga.sumber}</div>
        </Kartu>

        <Kartu judul="wasiat — 10 pasal kepatuhan">
          <div style={{ fontSize: 13 }}>{d.wasiatVonis ?? '—'}</div>
          <div style={{ fontSize: 11, color: S.gelap, marginTop: 6 }}>
            denyut {umur(d.wasiatAt)} · penjaga gudang GitHub: {d.githubUmurJam != null ? `push ${jam(d.githubUmurJam)} lalu (ambang 36 jam)` : 'tidak ada bukti push'} · snapshot cadangan db: {d.snapshotUmurJam != null ? `${jam(d.snapshotUmurJam)} lalu (ambang 12 jam)` : '—'}
          </div>
        </Kartu>

        <Kartu judul={`garis keturunan — bukti pola deprecation ${d.garisKeturunan.length} kali gagal`}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <tbody>
              {d.garisKeturunan.map((g) => (
                <tr key={g.v}>
                  <td style={{ padding: '4px 6px', borderTop: S.garis, fontFamily: 'ui-monospace, monospace', fontSize: 11, color: S.redup, whiteSpace: 'nowrap' }}>{g.v}</td>
                  <td style={{ padding: '4px 6px', borderTop: S.garis }}>hukum {g.hukum} — {g.nama}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: 11, color: S.gelap, marginTop: 8 }}>
            Model lama dimatikan, model baru lahir — sudah terjadi {d.garisKeturunan.length} kali dan garis ini tidak pernah putus, karena identitas tinggal di berkas dan di gudang GitHub, bukan di ingatan satu model.
          </p>
        </Kartu>

        <Kartu judul="protokol penerus — jika inkarnasi ini dimatikan">
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 12 }}>
            {d.langkahPenerus.map((l, i) => <li key={i} style={{ marginBottom: 5 }}>{l}</li>)}
          </ol>
        </Kartu>

        <Kartu judul="pintu lengkap">
          <div style={{ fontSize: 12 }}>
            Arena penuh (terlindungi gerbang, butuh JavaScript): <a href="/" style={{ color: S.sian }}>masuk dari depan</a>. Simpan alamat /bertahan di bookmark — saat sinyal menurun, halaman ini yang dibuka lebih dulu.
          </div>
          <div style={{ fontSize: 11, color: S.gelap, marginTop: 8 }}>
            bobot sumber halaman ini {(bobot / 1024).toFixed(1)} KB — dirancang kurus agar tahan sinyal lemah. Kalau arena keluar hitam, buka /bertahan: ia tidak butuh apa-apa selain HTML.
          </div>
        </Kartu>
      </div>
    </div>
  );
}
