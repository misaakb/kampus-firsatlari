import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { userId, opportunityId } = await request.json();

    if (!userId || !opportunityId) {
      return NextResponse.json(
        { error: 'Kullanıcı kimliği ve fırsat kimliği zorunludur.' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Kullanıcı bulunamadı.' },
        { status: 404 }
      );
    }

    // Check if bookmark exists
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_opportunityId: {
          userId,
          opportunityId,
        },
      },
    });

    if (existingBookmark) {
      // Remove bookmark
      await prisma.bookmark.delete({
        where: {
          userId_opportunityId: {
            userId,
            opportunityId,
          },
        },
      });
      return NextResponse.json({ bookmarked: false, message: 'Favorilerden kaldırıldı.' });
    } else {
      // Add bookmark
      await prisma.bookmark.create({
        data: {
          userId,
          opportunityId,
        },
      });
      return NextResponse.json({ bookmarked: true, message: 'Favorilere eklendi.' });
    }
  } catch (error) {
    console.error('Bookmark toggle error:', error);
    return NextResponse.json(
      { error: 'Favori işlemi sırasında sunucuda bir hata oluştu.' },
      { status: 500 }
    );
  }
}
