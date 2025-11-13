import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Helper function to verify JWT token
function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string }
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    const tokenPayload = verifyToken(request)
    if (!tokenPayload) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    // Get user with additional data
    const user = await db.user.findUnique({
      where: { id: tokenPayload.userId },
      include: {
        withdrawalRequests: {
          orderBy: { requestDate: 'desc' },
          take: 5
        },
        dailyAnswers: {
          include: {
            question: true
          },
          orderBy: { answeredAt: 'desc' },
          take: 10
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Calculate statistics
    const totalAnswers = user.dailyAnswers.length
    const correctAnswers = user.dailyAnswers.filter(answer => answer.isCorrect).length
    const accuracyRate = totalAnswers > 0 ? (correctAnswers / totalAnswers) * 100 : 0

    // Check if user answered today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const hasAnsweredToday = user.dailyAnswers.some(answer => {
      const answerDate = new Date(answer.answeredAt)
      answerDate.setHours(0, 0, 0, 0)
      return answerDate.getTime() === today.getTime()
    })

    // Calculate consecutive days (simplified)
    const consecutiveDays = user.dailyAnswers.length > 0 ? 7 : 0 // Mock value

    // Remove password from response
    const { passwordHash: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: userWithoutPassword,
      statistics: {
        totalAnswers,
        correctAnswers,
        accuracyRate: Math.round(accuracyRate),
        hasAnsweredToday,
        consecutiveDays
      }
    })

  } catch (error) {
    console.error('Get user data error:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar dados do usuário' },
      { status: 500 }
    )
  }
}