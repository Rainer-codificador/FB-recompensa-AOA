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

    // Get today's date at midnight
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Check if user already answered today
    const user = await db.user.findUnique({
      where: { id: tokenPayload.userId },
      include: {
        dailyAnswers: {
          include: {
            question: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Check if user answered today
    const todayAnswer = user.dailyAnswers.find(answer => {
      const answerDate = new Date(answer.answeredAt)
      answerDate.setHours(0, 0, 0, 0)
      return answerDate.getTime() === today.getTime()
    })

    if (todayAnswer) {
      return NextResponse.json({
        message: 'Você já respondeu à questão de hoje',
        hasAnswered: true,
        todayAnswer: {
          question: todayAnswer.question.question,
          isCorrect: todayAnswer.isCorrect,
          pointsEarned: todayAnswer.pointsEarned
        }
      })
    }

    // Get or create today's question
    let dailyQuestion = await db.dailyQuestion.findFirst({
      where: {
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        },
        isActive: true
      }
    })

    // If no question exists for today, create one
    if (!dailyQuestion) {
      const questions = [
        {
          question: "Qual é a capital de Angola?",
          options: JSON.stringify(["Luanda", "Benguela", "Huambo", "Lubango"]),
          correctAnswer: 0,
          category: "Geografia"
        },
        {
          question: "Quantas províncias tem Angola?",
          options: JSON.stringify(["16", "17", "18", "19"]),
          correctAnswer: 2,
          category: "Geografia"
        },
        {
          question: "Qual é a moeda oficial de Angola?",
          options: JSON.stringify(["Dólar", "Euro", "Kwanza", "Real"]),
          correctAnswer: 2,
          category: "Economia"
        },
        {
          question: "Em que ano Angola conquistou a independência?",
          options: JSON.stringify(["1974", "1975", "1976", "1977"]),
          correctAnswer: 1,
          category: "História"
        },
        {
          question: "Qual é o rio mais longo de Angola?",
          options: JSON.stringify(["Cuanza", "Cubango", "Congo", "Queve"]),
          correctAnswer: 2,
          category: "Geografia"
        }
      ]

      const randomQuestion = questions[Math.floor(Math.random() * questions.length)]
      
      dailyQuestion = await db.dailyQuestion.create({
        data: {
          ...randomQuestion,
          date: new Date(),
          points: 20000
        }
      })
    }

    // Parse options for response
    const options = JSON.parse(dailyQuestion.options)

    return NextResponse.json({
      hasAnswered: false,
      question: {
        id: dailyQuestion.id,
        question: dailyQuestion.question,
        options,
        category: dailyQuestion.category,
        points: dailyQuestion.points
      }
    })

  } catch (error) {
    console.error('Get daily question error:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar questão do dia' },
      { status: 500 }
    )
  }
}