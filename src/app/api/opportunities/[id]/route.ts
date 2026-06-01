import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Fırsat kimliği zorunludur.' },
        { status: 400 }
      );
    }

    const opportunity = await prisma.opportunity.findUnique({
      where: { id },
      include: {
        tags: true,
      },
    });

    if (!opportunity) {
      return NextResponse.json(
        { error: 'Fırsat bulunamadı.' },
        { status: 404 }
      );
    }

    // Increment view count asynchronously
    prisma.opportunity.update({
      where: { id },
      data: { views: { increment: 1 } },
    }).catch(err => console.error('Failed to increment view count', err));

    return NextResponse.json({ opportunity });
  } catch (error) {
    console.error('Fetch single opportunity error:', error);
    return NextResponse.json(
      { error: 'Fırsat yüklenirken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
