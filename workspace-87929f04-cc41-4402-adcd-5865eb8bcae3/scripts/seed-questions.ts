import { db } from '../src/lib/db'

const questions = [
  {
    question: "Qual é a capital de Angola?",
    options: JSON.stringify(["Luanda", "Benguela", "Huambo", "Lubango"]),
    correctAnswer: 0,
    category: "Geografia",
    points: 20000
  },
  {
    question: "Quantas províncias tem Angola?",
    options: JSON.stringify(["16", "17", "18", "19"]),
    correctAnswer: 2,
    category: "Geografia",
    points: 20000
  },
  {
    question: "Qual é a moeda oficial de Angola?",
    options: JSON.stringify(["Dólar", "Euro", "Kwanza", "Real"]),
    correctAnswer: 2,
    category: "Economia",
    points: 20000
  },
  {
    question: "Em que ano Angola conquistou a independência?",
    options: JSON.stringify(["1974", "1975", "1976", "1977"]),
    correctAnswer: 1,
    category: "História",
    points: 20000
  },
  {
    question: "Qual é o rio mais longo de Angola?",
    options: JSON.stringify(["Cuanza", "Cubango", "Congo", "Queve"]),
    correctAnswer: 2,
    category: "Geografia",
    points: 20000
  },
  {
    question: "Qual é a maior cidade de Angola depois de Luanda?",
    options: JSON.stringify(["Huambo", "Benguela", "Lubango", "Cabinda"]),
    correctAnswer: 0,
    category: "Geografia",
    points: 20000
  },
  {
    question: "Qual é a língua oficial de Angola?",
    options: JSON.stringify(["Inglês", "Francês", "Português", "Espanhol"]),
    correctAnswer: 2,
    category: "Cultura",
    points: 20000
  },
  {
    question: "Qual é a população aproximada de Angola?",
    options: JSON.stringify(["15 milhões", "20 milhões", "30 milhões", "35 milhões"]),
    correctAnswer: 2,
    category: "Geografia",
    points: 20000
  },
  {
    question: "Qual é o esporte mais popular em Angola?",
    options: JSON.stringify(["Basquetebol", "Futebol", "Andebol", "Atletismo"]),
    correctAnswer: 1,
    category: "Desporto",
    points: 20000
  },
  {
    question: "Qual é a principal exportação de Angola?",
    options: JSON.stringify(["Café", "Diamantes", "Petróleo", "Peixe"]),
    correctAnswer: 2,
    category: "Economia",
    points: 20000
  }
]

async function seedQuestions() {
  try {
    console.log('Adding sample questions...')
    
    for (const question of questions) {
      await db.dailyQuestion.create({
        data: {
          ...question,
          date: new Date(),
          isActive: true
        }
      })
    }
    
    console.log('Sample questions added successfully!')
  } catch (error) {
    console.error('Error adding questions:', error)
  } finally {
    await db.$disconnect()
  }
}

seedQuestions()