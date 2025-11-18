// --- BASE DE DADOS DO QUIZ ---
const quizQuestions = [
    {
        question: "Qual frase está correta?",
        answers: { a: "She like apples.", b: "She likes apples.", c: "She is likes apples." },
        correct: "b"
    },
    {
        question: "Complete a frase: 'I ___ to the store yesterday.'",
        answers: { a: "go", b: "gone", c: "went" },
        correct: "c"
    },
    {
        question: "O que significa 'watch'?",
        answers: { a: "Assistir / Relógio", b: "Andar / Parede", c: "Comer / Pão" },
        correct: "a"
    },
    {
        question: "Qual palavra é um animal?",
        answers: { a: "Chair", b: "Dog", c: "Book" },
        correct: "b"
    }
];

// --- BASE DE DADOS DE TAREFAS (POR NÍVEL) ---
const allTasks = {
    iniciante: {
        1: {
            input: "Assista a este vídeo sobre cumprimentos (greetings). Tente entender o contexto.",
            inputLink: "https://www.youtube.com/watch?v=gVIFEVLzP4o",
            repetition: "Abra o 'Meu Vocabulário' e adicione 5 palavras: Hello, Goodbye, Thank You, Yes, No. Depois, clique em 'Praticar Flashcards'.",
            output: "Use a caixa abaixo para escrever as frases 'Hello!', 'Thank you!' e 'Goodbye!'.",
            fun: "Encontre um meme em inglês com a palavra 'Hello'."
        },
        2: {
            input: "Leia este texto simples sobre 'My Family'. Foque nas palavras que você reconhece.",
            inputLink: null,
            repetition: "Vá ao 'Meu Vocabulário', adicione 3 palavras novas (ex: Mother, Father) e pratique com o Modo Flashcard.",
            output: "Escreva 3 frases simples na caixa abaixo: 'My name is...', 'I am from...'. Leia-as em voz alta.",
            fun: "Ouça uma música pop em inglês que você goste (Ex: Beatles)."
        }
        // ... adicione os outros 28 dias de iniciante aqui
    },
    intermediario: {
        1: {
            input: "Assista a este vídeo sobre 'Simple Past'. Tente anotar 3 regras que você ouviu.",
            inputLink: "https://www.youtube.com/watch?v=k-p-H-mK0Fk",
            repetition: "Abra o 'Meu Vocabulário' e adicione 5 verbos irregulares. Use o Modo Flashcard para testar sua memória.",
            output: "Use a caixa abaixo para escrever um pequeno parágrafo (3-5 frases) descrevendo o que você fez ontem.",
            fun: "Assista a um clipe de 5 minutos de 'Friends' ou outra sitcom com legendas em inglês."
        },
        2: {
            input: "Leia esta notícia curta (ex: Newsela). Tente resumir a ideia principal.",
            inputLink: null,
            repetition: "Adicione 5 palavras-chave da notícia ao Vocabulário e revise tudo com Flashcards.",
            output: "Escreva sua opinião (2-3 frases) sobre a notícia que leu na caixa de diário abaixo.",
            fun: "Jogue 10 minutos de um videojogo em inglês."
        }
        // ... adicione os outros 28 dias de intermediário aqui
    }
};