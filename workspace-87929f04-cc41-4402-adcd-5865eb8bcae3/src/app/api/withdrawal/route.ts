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

    const { bankName, accountNumber, accountHolder, nifNumber, amount } = await request.json()

    // Validate input
    if (!bankName || !accountNumber || !accountHolder || !nifNumber || !amount) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      )
    }

    // Validate minimum amount
    if (amount < 500000) {
      return NextResponse.json(
        { error: 'Valor mínimo de saque é 500.000 Kz' },
        { status: 400 }
      )
    }

    // Validate amount is multiple of 500.000
    if (amount % 500000 !== 0) {
      return NextResponse.json(
        { error: 'Valor deve ser múltiplo de 500.000 Kz' },
        { status: 400 }
      )
    }

    // Get user
    const user = await db.user.findUnique({
      where: { id: tokenPayload.userId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    // Check if user has sufficient balance
    if (user.currentBalance < amount) {
      return NextResponse.json(
        { error: 'Saldo insuficiente' },
        { status: 400 }
      )
    }

    // Check if user can withdraw (7 days between withdrawals)
    if (user.lastWithdrawalDate) {
      const lastWithdrawal = new Date(user.lastWithdrawalDate)
      const today = new Date()
      const daysSinceLastWithdrawal = Math.floor(
        (today.getTime() - lastWithdrawal.getTime()) / (1000 * 60 * 60 * 24)
      )
      
      if (daysSinceLastWithdrawal < 7) {
        return NextResponse.json(
          { error: `Aguarde ${7 - daysSinceLastWithdrawal} dias para solicitar novo saque` },
          { status: 400 }
        )
      }
    }

    // Calculate service fee (2%)
    const fee = amount * 0.02
    const netAmount = amount - fee

    // Create withdrawal request
    const withdrawalRequest = await db.withdrawalRequest.create({
      data: {
        userId: tokenPayload.userId,
        bankName,
        accountNumber,
        accountHolder,
        nifNumber,
        amount: netAmount,
        fee,
        status: 'pending'
      }
    })

    // Update user balance and withdrawal info
    await db.user.update({
      where: { id: tokenPayload.userId },
      data: {
        currentBalance: {
          decrement: amount
        },
        totalWithdrawn: {
          increment: netAmount
        },
        lastWithdrawalDate: new Date()
      }
    })

    return NextResponse.json({
      message: 'Saque solicitado com sucesso',
      withdrawalRequest: {
        id: withdrawalRequest.id,
        amount: netAmount,
        fee,
        bankName,
        status: withdrawalRequest.status,
        requestDate: withdrawalRequest.requestDate
      }
    })

  } catch (error) {
    console.error('Withdrawal request error:', error)
    return NextResponse.json(
      { error: 'Erro ao solicitar saque' },
      { status: 500 }
    )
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

    // Get user's withdrawal history
    const withdrawalRequests = await db.withdrawalRequest.findMany({
      where: { userId: tokenPayload.userId },
      orderBy: { requestDate: 'desc' }
    })

    return NextResponse.json({
      withdrawalHistory: withdrawalRequests
    })

  } catch (error) {
    console.error('Get withdrawal history error:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar histórico de saques' },
      { status: 500 }
    )
  }
}