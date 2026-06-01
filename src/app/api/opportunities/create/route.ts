import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { 
      title, 
      description, 
      content, 
      type, 
      location, 
      sourceUrl,
      imageUrl,
      startDate, 
      endDate, 
      deadline, 
      sourceName, 
      creatorId,
      userRole 
    } = await request.json();

    if (!title || !description || !content || !type) {
      return NextResponse.json(
        { error: 'Başlık, özet, detay ve kategori alanları zorunludur.' },
        { status: 400 }
      );
    }

    // Determine verification state: Super Admin uploads are auto-verified
    const isVerified = userRole === 'SUPER_ADMIN';

    // Parse dates if provided
    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;
    const parsedDeadline = deadline ? new Date(deadline) : null;

    // Create Opportunity
    const newOpportunity = await prisma.opportunity.create({
      data: {
        title,
        description,
        content,
        type,
        location: location || null,
        sourceUrl: sourceUrl || null,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        deadline: parsedDeadline,
        sourceName: sourceName || 'Öğrenci Kulübü',
        creatorId: creatorId || null,
        isVerified,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800', // Default cover
      },
    });

    return NextResponse.json({ success: true, opportunity: newOpportunity }, { status: 201 });
  } catch (error) {
    console.error('Create opportunity error:', error);
    return NextResponse.json(
      { error: 'Fırsat oluşturulurken sunucuda bir hata oluştu.' },
      { status: 500 }
    );
  }
}
