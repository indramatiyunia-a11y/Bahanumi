import { NextResponse } from 'next/server';
import { getRantai } from '@/lib/elsa/rantai';

export const dynamic = 'force-dynamic';

// GET /api/elsa/rantai?paksa=1 — data on-chain ASLI (RPC publik Base/Mantle
// via penambang rantai). Kalau ada ?paksa=1, cache 60s dilewati (uji denyut).
export async function GET(req: Request) {
  try {
    const paksa = new URL(req.url).searchParams.get('paksa') === '1';
    const data = await getRantai(paksa);
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'gagal membaca rantai' }, { status: 500 });
  }
}
