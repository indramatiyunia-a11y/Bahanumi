'use client';

// tahan-lemot: galat global terdalam sekalipun tetap berbicara — nol layar mati
export default function GalatGlobal({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ background: '#0a0a0a', color: '#f5f5f5', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ maxWidth: 420, width: '100%', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.4)', padding: 28, textAlign: 'center' }}>
            <div style={{ margin: '0 auto', height: 44, width: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, background: 'rgba(244,63,94,0.15)', color: '#fda4af', fontSize: 18, fontWeight: 900 }}>
              !
            </div>
            <div style={{ marginTop: 12, fontSize: 15, fontWeight: 900, letterSpacing: '0.1em' }}>KONEKSI TERGANGGU</div>
            <p style={{ marginTop: 8, fontSize: 12, lineHeight: 1.6, color: '#a3a3a3' }}>
              Jaringan lemot atau sinyal patah sekalipun halaman tetap punya muka. Tekan tombol di bawah untuk menyala ulang.
            </p>
            <button
              onClick={reset}
              style={{ marginTop: 20, width: '100%', borderRadius: 12, background: 'rgba(255,255,255,0.1)', padding: '10px 16px', fontSize: 13, fontWeight: 900, color: '#f5f5f5', cursor: 'pointer' }}
            >
              COBA LAGI
            </button>
            {/* automata-v1 (hukum 35): pintu bertahan terdalam — link <a> asli
                yang bekerja meski React penuh gagal hidup */}
            <a href="/bertahan" style={{ display: 'block', marginTop: 14, fontSize: 11, fontWeight: 700, color: '#67e8f9' }}>
              PINTU BERTAHAN — status hidup tanpa JavaScript → /bertahan
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
