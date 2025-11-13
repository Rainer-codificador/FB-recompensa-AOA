'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Wallet, 
  TrendingUp, 
  Gift, 
  Banknote, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  User,
  LogOut,
  Trophy,
  Target,
  Loader2
} from 'lucide-react'
import { useAuth, useDailyQuestion, useWithdrawal } from '@/hooks/use-api'

export default function Home() {
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [selectedBank, setSelectedBank] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [nifNumber, setNifNumber] = useState('')
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showRegister, setShowRegister] = useState(false)
  
  // Form states
  const [loginPhone, setLoginPhone] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [registerName, setRegisterName] = useState('')
  const [registerPhone, setRegisterPhone] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')

  const { user, token, isLoading: authLoading, login, register, logout } = useAuth()
  const { question, hasAnswered, isLoading: questionLoading, fetchDailyQuestion, submitAnswer } = useDailyQuestion()
  const { withdrawalHistory, isLoading: withdrawalLoading, fetchWithdrawalHistory, requestWithdrawal } = useWithdrawal()

  const angolanBanks = [
    'BAI (Banco Angolano de Investimentos)',
    'BIC (Banco de Investimento Crédito)',
    'Banco Económico',
    'Banco de Fomento Angola',
    'Banco Millenium Atlântico',
    'Standard Bank Angola',
    'BPC (Banco de Poupança e Crédito)',
    'Banco Keve',
    'Banco Sol',
    'Banco Valor'
  ]

  const withdrawAmounts = [
    { value: 500000, label: '500.000 Kz' },
    { value: 1000000, label: '1.000.000 Kz' },
    { value: 1500000, label: '1.500.000 Kz' },
    { value: 2000000, label: '2.000.000 Kz' }
  ]

  useEffect(() => {
    if (token) {
      fetchDailyQuestion(token)
      fetchWithdrawalHistory(token)
    }
  }, [token])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getProgressPercentage = () => {
    if (!user) return 0
    return Math.min((user.currentBalance / 500000) * 100, 100)
  }

  const canWithdraw = () => {
    if (!user) return false
    return user.currentBalance >= 500000
  }

  const handleLogin = async () => {
    const result = await login({
      phone: loginPhone || undefined,
      email: loginEmail || undefined,
      password: loginPassword
    })
    if (result.success) {
      // Clear form
      setLoginPhone('')
      setLoginEmail('')
      setLoginPassword('')
    }
  }

  const handleRegister = async () => {
    const result = await register({
      phone: registerPhone || undefined,
      email: registerEmail || undefined,
      password: registerPassword,
      name: registerName
    })
    if (result.success) {
      // Clear form and switch to login
      setRegisterName('')
      setRegisterPhone('')
      setRegisterEmail('')
      setRegisterPassword('')
      setShowRegister(false)
    }
  }

  const handleAnswerSubmit = async () => {
    if (selectedAnswer === null || !question || !token) return
    
    const result = await submitAnswer(token, question.id, selectedAnswer)
    if (result.success && result.isCorrect) {
      // Refresh user data to show updated balance
      window.location.reload()
    }
  }

  const handleWithdrawal = async () => {
    if (!token || !withdrawAmount) return

    const result = await requestWithdrawal(token, {
      bankName: selectedBank,
      accountNumber,
      accountHolder,
      nifNumber,
      amount: parseInt(withdrawAmount)
    })

    if (result.success) {
      // Close modal and clear form
      setShowWithdrawModal(false)
      setSelectedBank('')
      setWithdrawAmount('')
      setAccountNumber('')
      setAccountHolder('')
      setNifNumber('')
      // Refresh user data
      window.location.reload()
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'processing': return 'bg-orange-100 text-orange-800'
      case 'pending': return 'bg-blue-100 text-blue-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />
      case 'processing': return <Clock className="w-4 h-4" />
      case 'pending': return <AlertCircle className="w-4 h-4" />
      case 'rejected': return <AlertCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-blue-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border-blue-200">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-blue-900">Facebook Recompensas KZ</CardTitle>
              <CardDescription className="text-blue-600">
                Responda questões diárias e ganhe Kwanza!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!showRegister ? (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="phone-email">Telefone ou Email</Label>
                    <Input 
                      id="phone-email" 
                      placeholder="+244 9xx xxx xxx ou email@exemplo.com"
                      className="border-blue-200 focus:border-blue-400"
                      value={loginPhone || loginEmail}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value.includes('@')) {
                          setLoginEmail(value)
                          setLoginPhone('')
                        } else {
                          setLoginPhone(value)
                          setLoginEmail('')
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="Digite sua senha"
                      className="border-blue-200 focus:border-blue-400"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                  </div>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={handleLogin}
                    disabled={!loginPassword || (!loginPhone && !loginEmail)}
                  >
                    Entrar
                  </Button>
                  <div className="text-center">
                    <Button variant="link" className="text-blue-600 hover:text-blue-700" onClick={() => setShowRegister(true)}>
                      Não tem conta? Registre-se
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Nome</Label>
                    <Input 
                      id="register-name" 
                      placeholder="Seu nome completo"
                      className="border-blue-200 focus:border-blue-400"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-phone-email">Telefone ou Email</Label>
                    <Input 
                      id="register-phone-email" 
                      placeholder="+244 9xx xxx xxx ou email@exemplo.com"
                      className="border-blue-200 focus:border-blue-400"
                      value={registerPhone || registerEmail}
                      onChange={(e) => {
                        const value = e.target.value
                        if (value.includes('@')) {
                          setRegisterEmail(value)
                          setRegisterPhone('')
                        } else {
                          setRegisterPhone(value)
                          setRegisterEmail('')
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Senha</Label>
                    <Input 
                      id="register-password" 
                      type="password" 
                      placeholder="Crie uma senha"
                      className="border-blue-200 focus:border-blue-400"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                    />
                  </div>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={handleRegister}
                    disabled={!registerPassword || (!registerPhone && !registerEmail)}
                  >
                    Criar Conta
                  </Button>
                  <div className="text-center">
                    <Button variant="link" className="text-blue-600 hover:text-blue-700" onClick={() => setShowRegister(false)}>
                      Já tem conta? Faça login
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-blue-900">Facebook Recompensas KZ</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">{user.name || 'Usuário'}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
                onClick={logout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Balance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold flex items-center">
                <Wallet className="w-5 h-5 mr-2" />
                Saldo Atual
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {formatCurrency(user.currentBalance)}
              </div>
              <p className="text-blue-100 text-sm mt-1">Disponível para saque</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md border-blue-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-blue-900 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                Total Ganho
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">
                {formatCurrency(user.totalEarned)}
              </div>
              <p className="text-gray-600 text-sm mt-1">Desde o cadastro</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md border-blue-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-blue-900 flex items-center">
                <Target className="w-5 h-5 mr-2 text-blue-600" />
                Progresso
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Para saque mínimo</span>
                  <span className="font-medium text-blue-900">{getProgressPercentage().toFixed(0)}%</span>
                </div>
                <Progress value={getProgressPercentage()} className="h-2" />
                <p className="text-xs text-gray-500">500.000 Kz necessário</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Daily Question */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-md border-blue-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-blue-900 flex items-center">
                  <Gift className="w-5 h-5 mr-2 text-blue-600" />
                  Questão do Dia
                </CardTitle>
                <CardDescription>
                  {hasAnswered ? (
                    <span className="text-orange-600">Você já respondeu hoje. Volte amanhã!</span>
                  ) : (
                    <span className="text-green-600">Responda corretamente e ganhe 20.000 Kz!</span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {questionLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-20 w-full" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  </div>
                ) : question && !hasAnswered ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-lg font-medium text-blue-900 mb-2">
                        {question.question}
                      </p>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {question.category}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {question.options.map((option, index) => (
                        <Button
                          key={index}
                          variant={selectedAnswer === index ? "default" : "outline"}
                          className={`h-auto p-4 text-left justify-start ${
                            selectedAnswer === index 
                              ? "bg-blue-600 text-white border-blue-600" 
                              : "border-blue-200 hover:bg-blue-50 hover:border-blue-300"
                          }`}
                          onClick={() => setSelectedAnswer(index)}
                        >
                          <span className="font-medium">{String.fromCharCode(65 + index)}.</span>
                          <span className="ml-2">{option}</span>
                        </Button>
                      ))}
                    </div>
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={handleAnswerSubmit}
                      disabled={selectedAnswer === null}
                    >
                      Enviar Resposta
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-700">Questão de hoje respondida!</p>
                    <p className="text-sm text-gray-500 mt-2">Volte amanhã para uma nova questão</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Withdrawal History */}
            <Card className="shadow-md border-blue-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-blue-900 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-blue-600" />
                  Histórico de Saques
                </CardTitle>
              </CardHeader>
              <CardContent>
                {withdrawalLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : withdrawalHistory.length > 0 ? (
                  <div className="space-y-3">
                    {withdrawalHistory.map((withdrawal) => (
                      <div key={withdrawal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-blue-900">
                              {formatCurrency(withdrawal.amount)}
                            </span>
                            <Badge className={getStatusColor(withdrawal.status)}>
                              {getStatusIcon(withdrawal.status)}
                              <span className="ml-1">
                                {withdrawal.status === 'completed' ? 'Concluído' :
                                 withdrawal.status === 'processing' ? 'Processando' :
                                 withdrawal.status === 'pending' ? 'Pendente' : 'Rejeitado'}
                              </span>
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{withdrawal.bankName}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(withdrawal.requestDate).toLocaleDateString('pt-AO')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Banknote className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum saque realizado ainda</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Withdraw */}
          <div className="space-y-6">
            <Card className="shadow-md border-blue-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-blue-900 flex items-center">
                  <Banknote className="w-5 h-5 mr-2 text-blue-600" />
                  Solicitar Saque
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {canWithdraw() ? (
                  <>
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <AlertDescription className="text-green-800">
                        🎉 Parabéns! Você atingiu o mínimo para saque!
                      </AlertDescription>
                    </Alert>
                    
                    <Dialog open={showWithdrawModal} onOpenChange={setShowWithdrawModal}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                          <Banknote className="w-4 h-4 mr-2" />
                          Solicitar Saque
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Solicitar Saque</DialogTitle>
                          <DialogDescription>
                            Preencha os dados bancários para receber seu dinheiro
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="bank">Banco</Label>
                            <Select value={selectedBank} onValueChange={setSelectedBank}>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione seu banco" />
                              </SelectTrigger>
                              <SelectContent>
                                {angolanBanks.map((bank) => (
                                  <SelectItem key={bank} value={bank}>
                                    {bank}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="amount">Valor do Saque</Label>
                            <Select value={withdrawAmount} onValueChange={setWithdrawAmount}>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o valor" />
                              </SelectTrigger>
                              <SelectContent>
                                {withdrawAmounts.map((amount) => (
                                  <SelectItem key={amount.value} value={amount.value.toString()}>
                                    {amount.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="account-number">Número da Conta</Label>
                            <Input 
                              id="account-number" 
                              placeholder="Digite o número da conta"
                              value={accountNumber}
                              onChange={(e) => setAccountNumber(e.target.value)}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="account-holder">Nome do Titular</Label>
                            <Input 
                              id="account-holder" 
                              placeholder="Nome como registrado no banco"
                              value={accountHolder}
                              onChange={(e) => setAccountHolder(e.target.value)}
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="nif">NIF</Label>
                            <Input 
                              id="nif" 
                              placeholder="Número de Identificação Fiscal"
                              value={nifNumber}
                              onChange={(e) => setNifNumber(e.target.value)}
                            />
                          </div>
                          
                          <Separator />
                          
                          <Alert className="bg-blue-50 border-blue-200">
                            <AlertCircle className="w-4 h-4 text-blue-600" />
                            <AlertDescription className="text-blue-800 text-sm">
                              Taxa de serviço: 2% para custos de transação
                            </AlertDescription>
                          </Alert>
                          
                          <Button 
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleWithdrawal}
                            disabled={!selectedBank || !withdrawAmount || !accountNumber || !accountHolder || !nifNumber}
                          >
                            Confirmar Solicitação
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </>
                ) : (
                  <>
                    <Alert className="bg-orange-50 border-orange-200">
                      <Target className="w-4 h-4 text-orange-600" />
                      <AlertDescription className="text-orange-800">
                        Faltam {formatCurrency(500000 - user.currentBalance)} 
                        {' '}para atingir o mínimo de saque
                      </AlertDescription>
                    </Alert>
                    <Button disabled className="w-full">
                      <Banknote className="w-4 h-4 mr-2" />
                      Mínimo: 500.000 Kz
                    </Button>
                  </>
                )}
                
                <div className="text-sm text-gray-600 space-y-1">
                  <p>• Mínimo para saque: 500.000 Kz</p>
                  <p>• 1 saque a cada 7 dias</p>
                  <p>• Taxa de serviço: 2%</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="shadow-md border-blue-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-blue-900">Estatísticas Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Questões Respondidas</span>
                  <span className="font-medium text-blue-900">
                    {hasAnswered ? '1' : '0'} hoje
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status Hoje</span>
                  <span className="font-medium text-blue-900">
                    {hasAnswered ? 'Completo' : 'Pendente'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Saques</span>
                  <span className="font-medium text-blue-900">{withdrawalHistory.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Membro desde</span>
                  <span className="font-medium text-blue-900">
                    {new Date(user.createdAt).toLocaleDateString('pt-AO', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}