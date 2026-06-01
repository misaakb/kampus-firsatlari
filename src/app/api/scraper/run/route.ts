import { NextResponse } from 'next/server';
import { runAllScrapers } from '@/lib/scraper-engine/core';

export async function POST() {
  try {
    const result = await runAllScrapers();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Trigger scraper error:', error);
    return NextResponse.json(
      { error: 'Scraper çalıştırılırken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
