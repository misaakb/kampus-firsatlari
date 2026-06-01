import { runAllScrapers } from './src/lib/scraper-engine/core';

async function test() {
  console.log('Veri Çekme Testi Başlatılıyor...');
  const result = await runAllScrapers();
  console.log('Veri Çekme Test Sonucu:', result);
}

test()
  .catch(console.error)
  .finally(() => process.exit(0));
