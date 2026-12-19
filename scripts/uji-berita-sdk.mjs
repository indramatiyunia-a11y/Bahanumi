import ZAI from 'z-ai-web-dev-sdk';
try {
  const zai = await ZAI.create();
  const r = await zai.functions.invoke('web_search', { query: 'HeyElsa ELSA token crypto news', num: 4, recency_days: 14 });
  console.log('JUMLAH:', Array.isArray(r) ? r.length : typeof r);
  for (const x of (Array.isArray(r) ? r.slice(0,3) : [])) console.log('-', x?.name?.slice(0,70), '|', x?.host_name);
} catch (e) { console.log('GAGAL:', e.message); }
