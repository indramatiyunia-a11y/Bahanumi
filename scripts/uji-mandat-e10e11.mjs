// VERIFIKASI MANDAT E10/E11/MOSSAD/GURU — baca payload API hidup
async function main() {
  const j = await (await fetch('http://localhost:3000/api/elsa', { signal: AbortSignal.timeout(90_000) })).json();
  const paus = j.paus;
  const modal = j.modalFull ?? j.modal;
  console.log('=== E10 PAUS ON-CHAIN ===');
  if (paus?.onchain) {
    console.log('status:', paus.onchain.denyut?.teks);
    console.log('supply:', paus.onchain.supply, 'holders:', paus.onchain.holders, 'top10%:', paus.onchain.top10Pct, 'whaleNonKontrak%:', paus.onchain.whaleNonKontrakPct);
    console.log('profil[0..2]:', (paus.onchain.profil ?? []).slice(0, 3).map((p) => `${p.pendek} [${p.jenisLabel}] ${p.sharePct}%`).join(' | '));
    console.log('aliran:', (paus.onchain.aliran ?? []).length, 'validasiSilang:', paus.onchain.validasiSilang?.teks?.slice(0, 110));
    console.log('jujur[0..2]:', (paus.onchain.jujur ?? []).slice(0, 2).join(' || ').slice(0, 160));
  } else console.log('NULL');
  console.log('vonis on-chain:', (paus?.vonis ?? []).filter((v) => v.includes('ON-CHAIN') || v.includes('KONSENTRASI')).slice(0, 1)[0]?.slice(0, 200) ?? 'belum ada');

  console.log('=== E11 MODAL LIKUIDASI RIIL ===');
  const lk = modal?.likuidasiRiil;
  if (lk) {
    if (lk.perVenue) {
      console.log('venues:', lk.perVenue.map((v) => `${v.venue}:${v.status}`).join(', '));
    } else {
      console.log('(bentuk ringkas) totalRiil24j:', lk.totalRiilUsd, 'n24j:', lk.n24j, 'magnetRiil:', lk.magnetRiil ? `${lk.magnetRiil.sisi} ${lk.magnetRiil.jarakPct}%` : 'null');
    }
    console.log('ket:', (lk.ket ?? '').slice(0, 220));
  } else console.log('NULL');

  console.log('=== MOSSAD MATA OPERASIONAL ===');
  const m = await (await fetch('http://localhost:3000/api/elsa/mossad', { signal: AbortSignal.timeout(90_000) })).json();
  const mossad = m.payload ?? m;
  const mo = mossad.mataOperasional ?? [];
  console.log('mataOperasional:', mo.length ? mo.map((x) => `${x.id}:${x.statusKoneksi}(${x.ms}ms, sampel=${x.sampel}, uji=${(x.hasilUji ?? '').slice(0, 40)})`).join('\n  ') : 'kosong');
  console.log('teri.lsrTeks:', mossad.teri?.lsrTeks?.slice(0, 150));
  console.log('teri.krwTeks:', mossad.teri?.krwTeks?.slice(0, 130));

  console.log('=== GURU SUMBER ===');
  const g = await (await fetch('http://localhost:3000/api/elsa/guru', { signal: AbortSignal.timeout(90_000) })).json();
  const st = g.status ?? g;
  console.log('sumberGuru:', st.sumberGuru?.teks?.slice(0, 160) ?? JSON.stringify(st.sumberGuru ?? 'null').slice(0, 100));
  console.log('kalender:', (st.kalender ?? []).slice(0, 4).map((e) => `${e.judul.slice(0, 50)} [${e.status} ×${e.nSumber}]`).join(' | ') || 'kosong (denyut guru pertama menyusul)');
}
main().catch((e) => console.error('VERIFIKASI GAGAL:', e.message));
