import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Kullanıcı kimliği zorunludur.' },
        { status: 400 }
      );
    }

    // 1. Fetch User and their interest tags
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        interests: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Kullanıcı bulunamadı.' },
        { status: 404 }
      );
    }

    const userTagIds = user.interests.map(t => t.id);

    // 2. Fetch all verified opportunities
    const opportunities = await prisma.opportunity.findMany({
      where: { isVerified: true },
      include: {
        tags: true,
      },
    });

    // 3. Compute Recommendation Score
    // Formula: Score = (MatchesCount * 3) + (DepartmentMatch ? 5 : 0) - (DaysElapsedSinceCreated * 0.1)
    const scoredOpportunities = opportunities
      .map(opp => {
        const oppTagIds = opp.tags.map(t => t.id);
        const matches = oppTagIds.filter(id => userTagIds.includes(id));
        
        let score = matches.length * 3;
        
        // Boost for department keyword match
        if (user.department && (
          opp.title.toLowerCase().includes(user.department.toLowerCase().split(' ')[0]) || 
          opp.description.toLowerCase().includes(user.department.toLowerCase().split(' ')[0])
        )) {
          score += 5;
        }

        // Recency penalty (0.1 points per day elapsed)
        const daysElapsed = (Date.now() - new Date(opp.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        score -= daysElapsed * 0.1;

        return {
          ...opp,
          matchScore: Math.max(0, Math.round(score * 10)), // Scale to percentage-like representation
          matchCount: matches.length,
        };
      })
      // Filter out matches with zero intersection score to keep feed highly tailored
      .filter(opp => opp.matchScore > 0)
      // Sort descending by score
      .sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json({ recommendations: scoredOpportunities });
  } catch (error) {
    console.error('Fetch recommendations error:', error);
    return NextResponse.json(
      { error: 'Öneriler hesaplanırken bir hata oluştu.' },
      { status: 500 }
    );
  }
}
