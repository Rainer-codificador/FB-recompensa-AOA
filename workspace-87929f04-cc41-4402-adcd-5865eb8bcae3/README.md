# 🏆 Facebook Recompensas KZ - Sistema de Questões Diárias com Saques

Uma aplicação web completa onde utilizadores angolanos podem responder a questões diárias para ganhar Kwanza, acumular saldo e fazer saques para contas bancárias angolanas quando atingirem 500.000 Kz.

## 🎯 Funcionalidades Principais

### 👤 Sistema de Utilizador & Autenticação
- **Registo Simples**: Número de telefone angolano (+244) ou email, e criação de senha
- **Login Persistente**: Autenticação com JWT para manter o usuário logado entre sessões
- **Perfil do Utilizador**: Saldo atual, progresso para saque, histórico de saques

### 📝 Sistema de Questões Diárias
- **1 questão por dia = 20.000 Kz** por resposta correta
- **Temas variados**: Cultura angolana, desporto, tecnologia, língua portuguesa, lógica
- **Controle de repetição**: Registro no banco de dados da data da última resposta

### 🏦 Sistema de Saque para Bancos Angolanos
- **Saldo mínimo**: 500.000 Kz para solicitar saque
- **Múltiplos de saque**: 500.000 Kz, 1.000.000 Kz, 1.500.000 Kz, etc.
- **Limite**: 1 saque a cada 7 dias
- **Taxa de serviço**: 2% para custos de transação
- **Bancos suportados**:
  - BAI (Banco Angolano de Investimentos)
  - BIC (Banco de Investimento Crédito)
  - Banco Económico
  - Banco de Fomento Angola
  - Banco Millenium Atlântico
  - Standard Bank Angola
  - BPC (Banco de Poupança e Crédito)
  - Banco Keve
  - Banco Sol
  - Banco Valor

### 📊 Painel de Controlo (Dashboard)
- **Saldo atual** grande e visível
- **Barra de progresso** para os 500.000 Kz
- **Card da "Questão do Dia"**
- **Seção "Últimos Saques"** com histórico
- **Botão "Solicitar Saque"** inteligente (mostra estado atual)

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 15** com App Router
- **TypeScript 5** para type safety
- **Tailwind CSS 4** para estilização
- **shadcn/ui** componentes modernos
- **React Hooks** personalizados para gestão de estado

### Backend
- **Node.js/Express** APIs
- **Prisma ORM** com SQLite
- **JWT** para autenticação
- **bcryptjs** para hash de senhas

### Banco de Dados
- **SQLite** com Prisma
- **Schema completo** para usuários, questões, respostas e saques

## 🚀 Como Começar

### Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### Instalação
```bash
# Clonar o projeto
git clone <repositorio>
cd recompensas-kz

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas configurações

# Inicializar o banco de dados
npm run db:push

# (Opcional) Adicionar questões de exemplo
npx tsx scripts/seed-questions.ts

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) para ver a aplicação.

## 📁 Estrutura do Projeto

```
src/
├── app/                    # Páginas Next.js com App Router
│   ├── api/               # APIs REST
│   │   ├── auth/          # Autenticação (login, registro)
│   │   ├── questions/     # Questões diárias
│   │   ├── user/          # Dados do usuário
│   │   └── withdrawal/    # Sistema de saques
│   └── page.tsx           # Página principal (dashboard)
├── components/
│   └── ui/                # Componentes shadcn/ui
├── hooks/
│   ├── use-api.ts         # Hooks personalizados para APIs
│   ├── use-toast.ts       # Sistema de notificações
│   └── use-mobile.ts      # Detecção de mobile
├── lib/
│   ├── db.ts              # Configuração Prisma
│   └── utils.ts           # Utilitários
└── scripts/
    └── seed-questions.ts  # Script para adicionar questões
```

## 🔧 Configuração

### Variáveis de Ambiente (.env)
```env
DATABASE_URL=file:./db/custom.db
JWT_SECRET=sua-chave-secreta-aqui
```

### Schema do Banco de Dados
O sistema utiliza as seguintes tabelas principais:
- **users**: Informações dos usuários e saldos
- **daily_questions**: Questões diárias
- **daily_answers**: Respostas dos usuários
- **withdrawal_requests**: Solicitações de saque

## 🎨 Design e Experiência

### Identidade Visual
- **Cores**: Tema azul principal (como solicitado)
- **Design responsivo**: Mobile-first approach
- **Componentes**: shadcn/ui modernos e acessíveis
- **Animações**: Transições suaves com Framer Motion

### Fluxo do Usuário
1. **Login/Registro**: Acesso via telefone ou email
2. **Dashboard**: Visão geral do saldo e progresso
3. **Questão Diária**: Responder para ganhar 20.000 Kz
4. **Acumular**: Continuar respondendo diariamente
5. **Saque**: Solicitar quando atingir 500.000 Kz
6. **Acompanhar**: Monitorar status do saque

## 📋 APIs Disponíveis

### Autenticação
- `POST /api/auth/login` - Login do usuário
- `POST /api/auth/register` - Registro de novo usuário

### Questões
- `GET /api/questions/daily` - Obter questão do dia
- `POST /api/questions/answer` - Submeter resposta

### Usuário
- `GET /api/user` - Obter dados do usuário e estatísticas

### Saques
- `GET /api/withdrawal` - Histórico de saques
- `POST /api/withdrawal` - Solicitar novo saque

## 🔒 Segurança

- **Senhas hash** com bcryptjs
- **Tokens JWT** para autenticação
- **Validação de dados** em todas as APIs
- **Proteção contra requisições** duplicadas
- **Controle de taxa** para saques (7 dias)

## 🌐 Funcionalidades Futuras

- [ ] Sistema de notificações por email/SMS
- [ ] Painel administrativo
- [ ] Integração com pagamento real
- [ ] Gamificação com níveis e conquistas
- [ ] App mobile nativo
- [ ] Sistema de referidos

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a MIT License.

## 🙋‍♂️ Suporte

Para dúvidas ou suporte:
- Abra uma issue no GitHub
- Entre em contato com a equipe de desenvolvimento

---

**Desenvolvido com ❤️ para o mercado angolano por Facebook**