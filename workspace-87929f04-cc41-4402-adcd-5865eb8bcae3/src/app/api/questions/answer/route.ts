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

export async function POST(request: NextRequest) {
  try {
    const tokenPayload = verifyToken(request)
    if (!tokenPayload) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      )
    }

    const { questionId, answer } = await request.json()

    if (!questionId || answer === undefined) {
      return NextResponse.json(
        { error: 'ID da questão e resposta são obrigatórios' },
        { status: 400 }
      )
    }

    // Get the question
    const question = await db.dailyQuestion.findUnique({
      where: { id: questionId }
    })

    if (!question) {
      return NextResponse.json(
        { error: 'Questão não encontrada' },
        { status: 404 }
      )
    }

    // Check if user already answered this question
    const existingAnswer = await db.dailyAnswer.findUnique({
      where: {
        userId_questionId: {
          userId: tokenPayload.userId,
          questionId
        }
      }
    })

    if (existingAnswer) {
      return NextResponse.json(
        { error: 'Você já respondeu a esta questão' },
        { status: 409 }
      )
    }

    // Check if answer is correct
    const isCorrect = answer === question.correctAnswer
    const pointsEarned = isCorrect ? question.points : 0

    // Create the answer record
    const dailyAnswer = await db.dailyAnswer.create({
      data: {
        userId: tokenPayload.userId,
        questionId,
        answer,
        isCorrect,
        pointsEarned
      }
    })

    // If correct, update user balance
    if (isCorrect) {
      await db.user.update({
        where: { id: tokenPayload.userId },
        data: {
          currentBalance: {
            increment: pointsEarned
          },
          totalEarned: {
            increment: pointsEarned
          },
          lastAnswerDate: new Date()
        }
      })
    }

    return NextResponse.json({
      message: isCorrect ? 'Resposta correta!' : 'Resposta incorreta',
      isCorrect,
      pointsEarned,
      correctAnswer: question.correctAnswer
    })

  } catch (error) {
    console.error('Submit answer error:', error)
    return NextResponse.json(
      { error: 'Erro ao submeter resposta' },
      { status: 500 }
    )
  }
}