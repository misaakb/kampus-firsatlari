import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { opportunityId, action } = await request.json();

    if (!opportunityId || !action) {
      return NextResponse.json(
        { error: 'Fırsat kimliği ve işlem tipi zorunludur.' },
        { status: 400 }
      );
    }

    if (action === 'verify') {
      const updated = await prisma.opportunity.update({
        where: { id: opportunityId },
        data: { isVerified: true },
      });
      return NextResponse.json({ success: true, opportunity: updated, message: 'Fırsat başarıyla onaylandı.' });
    } else if (action === 'delete') {
      await prisma.opportunity.delete({
        where: { id: opportunityId },
      });
      return NextResponse.json({ success: true, message: 'Fırsat başarıyla reddedildi ve silindi.' });
    } else {
      return NextResponse.json(
        { error: 'Geçersiz işlem tipi.' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Verify opportunity error:', error);
    return NextResponse.json(
      { error: 'İşlem sırasında sunucuda bir hata oluştu.' },
      { status: 500 }
    );
  }
}
