import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'E-posta ve şifre zorunludur.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        interests: true,
        bookmarks: {
          select: { opportunityId: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Geçersiz e-posta adresi veya şifre.' },
        { status: 401 }
      );
    }

    // Hash password using crypto SHA-256
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

    if (user.passwordHash !== passwordHash && user.passwordHash !== password) {
      return NextResponse.json(
        { error: 'Şifre hatalı.' },
        { status: 401 }
      );
    }

    // Format User payload
    const sessionUser = {
      id: user.id,
      name: user.name,
      surname: user.surname,
      email: user.email,
      role: user.role,
      university: user.university,
      department: user.department,
      grade: user.grade,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      interests: user.interests.map(t => ({
        name: t.name,
        slug: t.slug,
        category: t.category,
      })),
      bookmarks: user.bookmarks.map(b => b.opportunityId),
    };

    return NextResponse.json({ user: sessionUser });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Giriş sırasında sunucuda bir hata oluştu.' },
      { status: 500 }
    );
  }
}
