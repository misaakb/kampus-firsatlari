import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: Request) {
  try {
    const { userId, university, department, grade, bio, interestSlugs } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'Kullanıcı kimliği zorunludur.' },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: any = {};
    if (university !== undefined) updateData.university = university;
    if (department !== undefined) updateData.department = department;
    if (grade !== undefined) updateData.grade = grade ? parseInt(grade.toString()) : null;
    if (bio !== undefined) updateData.bio = bio;

    // Handle interest tags connection if provided
    if (interestSlugs !== undefined && Array.isArray(interestSlugs)) {
      // First disconnect all existing interests
      await prisma.user.update({
        where: { id: userId },
        data: {
          interests: {
            set: [], // Clear relations
          },
        },
      });

      // Find tag IDs
      const tags = await prisma.interestTag.findMany({
        where: {
          slug: { in: interestSlugs },
        },
        select: { id: true },
      });

      updateData.interests = {
        connect: tags.map(tag => ({ id: tag.id })),
      };
    }

    // Update User
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        interests: true,
        bookmarks: {
          select: { opportunityId: true },
        },
      },
    });

    // Format User payload
    const sessionUser = {
      id: updatedUser.id,
      name: updatedUser.name,
      surname: updatedUser.surname,
      email: updatedUser.email,
      role: updatedUser.role,
      university: updatedUser.university,
      department: updatedUser.department,
      grade: updatedUser.grade,
      bio: updatedUser.bio,
      avatarUrl: updatedUser.avatarUrl,
      interests: updatedUser.interests.map(t => ({
        name: t.name,
        slug: t.slug,
        category: t.category,
      })),
      bookmarks: updatedUser.bookmarks.map(b => b.opportunityId),
    };

    return NextResponse.json({ user: sessionUser });
  } catch (error: any) {
    console.error('Profile update error:', error);
    // Prisma P2025 means record not found (e.g. database cleared/reseeded while user was logged in)
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Kullanıcı veritabanında bulunamadı. Oturumunuz sıfırlanmış veya silinmiş olabilir, lütfen çıkış yapıp tekrar kayıt olun veya giriş yapın.' },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: 'Profil güncellenirken sunucuda bir hata oluştu.' },
      { status: 500 }
    );
  }
}
