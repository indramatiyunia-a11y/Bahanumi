/**
 * UJI ORGAN MATI — diagnosis kenapa petaWaktu/lintasan/modal/paus NULL di payload live.
 * Jalankan: bun scripts/uji-organ-mati.ts
 */
import { getModalPayload, getModalRingkas } from '../src/lib/elsa/modal';
import { getPausData } from '../src/lib/elsa/paus';
import { getPetaWaktu } from '../src/lib/elsa/peta-waktu';
import { getCandles, SIMBOL } from '../src/lib/elsa/bybit';

async function coba(nama: string, fn: () => Promise<unknown>) {
  const t0 = Date.now();
  try {
    const r = await fn();
    console.log(`[OK]   ${nama} (${Date.now() - t0}ms)`, typeof r === 'object' && r !== null ? `keys=${Object.keys(r as object).length}` : r);
    return r;
  } catch (e) {
    console.error(`[GAGAL] ${nama} (${Date.now() - t0}ms):`, e instanceof Error ? `${e.message}` : e);
    return null;
  }
}

async function main() {
  console.log('=== DIAGNOSA ORGAN MATI ===', new Date().toISOString());
  const modal = await coba('getModalPayload', () => getModalPayload());
  await coba('getModalRingkas', () => getModalRingkas());
  const paus = await coba('getPausData', () => getPausData());
  if (modal) {
    const cs = await coba('getCandles ELSAUSDT D', () => getCandles(SIMBOL, 'D', 200));
    if (cs && (cs as unknown[]).length) {
      await coba('getPetaWaktu(dgn modal+candle)', () =>
        getPetaWaktu(cs as never, modal as never, null as never, null as never, 'NAIK', 60)
      );
    }
  }
  process.exit(0);
}
main();
