import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { name, surname, email, password } = await request.json();

    if (!name || !surname || !email || !password) {
      return NextResponse.json(
        { error: 'Lütfen tüm alanları doldurunuz.' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Bu e-posta adresi zaten kullanılıyor.' },
        { status: 409 }
      );
    }

    // Hash the password using crypto SHA-256
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

    // Create new user in DB
    const user = await prisma.user.create({
      data: {
        name,
        surname,
        email,
        passwordHash,
        role: 'STUDENT', // Default is STUDENT
        university: 'Kütahya Dumlupınar Üniversitesi', // Default initial university
        avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`, // Default student avatar
      },
      include: {
        interests: true,
        bookmarks: true,
      },
    });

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
      bookmarks: [],
    };

    return NextResponse.json({ user: sessionUser }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Kayıt sırasında sunucuda bir hata oluştu.' },
      { status: 500 }
    );
  }
}
