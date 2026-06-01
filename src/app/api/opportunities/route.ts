import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const tag = searchParams.get('tag') || '';
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;

    // Build filter parameters
    const where: any = {
      isVerified: true, // Show approved ones
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { content: { contains: search } },
      ];
    }

    if (type) {
      where.type = type;
    }

    if (tag) {
      where.tags = {
        some: {
          slug: tag,
        },
      };
    }

    const opportunities = await prisma.opportunity.findMany({
      where,
      include: {
        tags: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return NextResponse.json({ opportunities });
  } catch (error) {
    console.error('Fetch opportunities error:', error);
    return NextResponse.json(
      { error: 'Fırsatlar yüklenirken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
