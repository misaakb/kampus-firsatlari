import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const tags = await prisma.interestTag.findMany({
      orderBy: { category: 'asc' },
    });
    return NextResponse.json({ tags });
  } catch (error) {
    console.error('Fetch tags error:', error);
    return NextResponse.json(
      { error: 'Etiketler yüklenirken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
