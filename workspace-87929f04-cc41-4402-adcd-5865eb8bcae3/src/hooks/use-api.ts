import { useState, useEffect } from 'react'
import { toast } from '@/hooks/use-toast'

interface User {
  id: string
  name?: string
  phone?: string
  email?: string
  currentBalance: number
  totalEarned: number
  totalWithdrawn: number
  lastAnswerDate?: string
  lastWithdrawalDate?: string
  createdAt: string
  updatedAt: string
}

interface LoginData {
  phone?: string
  email?: string
  password: string
}

interface RegisterData {
  phone?: string
  email?: string
  password: string
  name?: string
}

interface Statistics {
  totalAnswers: number
  correctAnswers: number
  accuracyRate: number
  hasAnsweredToday: boolean
  consecutiveDays: number
}

interface DailyQuestion {
  id: string
  question: string
  options: string[]
  category: string
  points: number
}

interface WithdrawalRequest {
  id: string
  bankName: string
  accountNumber: string
  accountHolder: string
  nifNumber: string
  amount: number
  fee: number
  status: string
  requestDate: string
  processedDate?: string
  adminNotes?: string
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing token on mount
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      setToken(savedToken)
      fetchUserData(savedToken)
    } else {
      setIsLoading(false)
    }
  }, [])

  const fetchUserData = async (authToken: string) => {
    try {
      const response = await fetch('/api/user', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
      } else {
        localStorage.removeItem('token')
        setToken(null)
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      localStorage.removeItem('token')
      setToken(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (data: LoginData) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (response.ok) {
        setToken(result.token)
        setUser(result.user)
        localStorage.setItem('token', result.token)
        toast({
          title: "Login realizado com sucesso!",
          description: "Bem-vindo ao Facebook Recompensas KZ"
        })
        return { success: true }
      } else {
        toast({
          title: "Erro no login",
          description: result.error,
          variant: "destructive"
        })
        return { success: false, error: result.error }
      }
    } catch (error) {
      toast({
        title: "Erro de conexão",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      })
      return { success: false, error: "Erro de conexão" }
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          title: "Conta criada com sucesso!",
          description: "Faça login para começar"
        })
        return { success: true }
      } else {
        toast({
          title: "Erro no registro",
          description: result.error,
          variant: "destructive"
        })
        return { success: false, error: result.error }
      }
    } catch (error) {
      toast({
        title: "Erro de conexão",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      })
      return { success: false, error: "Erro de conexão" }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    toast({
      title: "Logout realizado",
      description: "Até logo!"
    })
  }

  return {
    user,
    token,
    isLoading,
    login,
    register,
    logout
  }
}

export function useDailyQuestion() {
  const [question, setQuestion] = useState<DailyQuestion | null>(null)
  const [hasAnswered, setHasAnswered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const fetchDailyQuestion = async (token: string) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/questions/daily', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setHasAnswered(data.hasAnswered)
        if (!data.hasAnswered) {
          setQuestion(data.question)
        }
      } else {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Erro de conexão",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const submitAnswer = async (token: string, questionId: string, answer: number) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/questions/answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ questionId, answer })
      })

      const data = await response.json()

      if (response.ok) {
        setHasAnswered(true)
        toast({
          title: data.isCorrect ? "Resposta correta!" : "Resposta incorreta",
          description: data.isCorrect 
            ? `Você ganhou ${data.pointsEarned.toLocaleString('pt-AO')} Kz!`
            : "Tente novamente amanhã",
          variant: data.isCorrect ? "default" : "destructive"
        })
        return { success: true, isCorrect: data.isCorrect, pointsEarned: data.pointsEarned }
      } else {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive"
        })
        return { success: false, error: data.error }
      }
    } catch (error) {
      toast({
        title: "Erro de conexão",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      })
      return { success: false, error: "Erro de conexão" }
    } finally {
      setIsLoading(false)
    }
  }

  return {
    question,
    hasAnswered,
    isLoading,
    fetchDailyQuestion,
    submitAnswer
  }
}

export function useWithdrawal() {
  const [withdrawalHistory, setWithdrawalHistory] = useState<WithdrawalRequest[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchWithdrawalHistory = async (token: string) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/withdrawal', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setWithdrawalHistory(data.withdrawalHistory)
      } else {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Erro de conexão",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const requestWithdrawal = async (token: string, withdrawalData: {
    bankName: string
    accountNumber: string
    accountHolder: string
    nifNumber: string
    amount: number
  }) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/withdrawal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(withdrawalData)
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Saque solicitado com sucesso!",
          description: `Seu saque de ${data.withdrawalRequest.amount.toLocaleString('pt-AO')} Kz está sendo processado`
        })
        // Refresh withdrawal history
        fetchWithdrawalHistory(token)
        return { success: true }
      } else {
        toast({
          title: "Erro no saque",
          description: data.error,
          variant: "destructive"
        })
        return { success: false, error: data.error }
      }
    } catch (error) {
      toast({
        title: "Erro de conexão",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      })
      return { success: false, error: "Erro de conexão" }
    } finally {
      setIsLoading(false)
    }
  }

  return {
    withdrawalHistory,
    isLoading,
    fetchWithdrawalHistory,
    requestWithdrawal
  }
}