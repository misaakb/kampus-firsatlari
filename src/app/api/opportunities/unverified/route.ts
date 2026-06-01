import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const unverified = await prisma.opportunity.findMany({
      where: { isVerified: false },
      include: {
        tags: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return NextResponse.json({ opportunities: unverified });
  } catch (error) {
    console.error('Fetch unverified opportunities error:', error);
    return NextResponse.json(
      { error: 'Onay bekleyen ilanlar yüklenirken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
