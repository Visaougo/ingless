document.addEventListener('DOMContentLoaded', () => {
    // --- REFERÊNCIAS ---
    const quizModal = document.getElementById('quizModal');
    const taskModal = document.getElementById('taskModal');
    const vocabModal = document.getElementById('vocabModal');
    const mainContent = document.getElementById('mainContent');
    const calendarGrid = document.getElementById('calendar');
    
    const quizForm = document.getElementById('quizForm');
    
    const modalTitle = document.getElementById('modalDayTitle');
    const taskInput = document.getElementById('taskInput');
    const inputLink = document.getElementById('inputLink');
    const taskRepetition = document.getElementById('taskRepetition');
    const taskOutput = document.getElementById('taskOutput');
    const taskFun = document.getElementById('taskFun');
    const outputJournal = document.getElementById('outputJournal');
    const completeDayBtn = document.getElementById('completeDayBtn');
    const closeButton = document.querySelector('.close-button');

    const vocabButton = document.getElementById('vocabButton');
    const vocabCloseButton = document.querySelector('.vocab-close');
    const vocabForm = document.getElementById('vocabForm');
    const vocabWordInput = document.getElementById('vocabWord');
    const vocabTranslationInput = document.getElementById('vocabTranslation');
    const vocabList = document.getElementById('vocabList');
    
    const btnShowList = document.getElementById('btnShowList');
    const btnShowFlashcards = document.getElementById('btnShowFlashcards');
    const vocabListSection = document.getElementById('vocabListSection');
    const vocabFlashcardSection = document.getElementById('vocabFlashcardSection');
    const fcWord = document.getElementById('fcWord');
    const fcTranslation = document.getElementById('fcTranslation');
    const fcFlipBtn = document.getElementById('fcFlipBtn');
    const fcNextBtn = document.getElementById('fcNextBtn');
    const fcCounter = document.getElementById('fcCounter');
    
    // NOVO: Referência ao botão de áudio do flashcard
    const fcSpeakBtn = document.getElementById('fcSpeakBtn');

    const resetProgressBtn = document.getElementById('resetProgressBtn');

    // --- ESTADO ---
    let userLevel = localStorage.getItem('userLevel') || null;
    let currentOpenDay = null;
    let completedDays = JSON.parse(localStorage.getItem('completedDays')) || [];
    let journalEntries = JSON.parse(localStorage.getItem('journalEntries')) || {};
    let vocabulary = JSON.parse(localStorage.getItem('vocabulary')) || [];
    let flashcardIndex = 0;
    let isFlipped = false;

    // --- FUNÇÃO DE ÁUDIO (TTS) ---
    function speakText(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US'; // Define inglês como língua
            // Tenta encontrar uma voz em inglês melhor
            const voices = window.speechSynthesis.getVoices();
            const englishVoice = voices.find(voice => voice.lang.includes('en'));
            if (englishVoice) {
                utterance.voice = englishVoice;
            }
            window.speechSynthesis.speak(utterance);
        } else {
            alert("O seu navegador não suporta áudio.");
        }
    }

    // --- 1. LÓGICA DO QUIZ ---
    function displayQuiz() {
        quizForm.innerHTML = "";
        quizQuestions.forEach((currentQuestion, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.className = 'quiz-question';
            let questionHTML = `<p>${index + 1}. ${currentQuestion.question}</p>`;
            for (const letter in currentQuestion.answers) {
                questionHTML += `
                    <label>
                        <input type="radio" name="question${index}" value="${letter}" required>
                        ${letter}: ${currentQuestion.answers[letter]}
                    </label>`;
            }
            questionDiv.innerHTML = questionHTML;
            quizForm.appendChild(questionDiv);
        });
        const btn = document.createElement('button');
        btn.className = 'quiz-submit-btn';
        btn.innerText = 'Iniciar meu Plano!';
        quizForm.appendChild(btn);
        quizModal.style.display = 'block';
    }

    quizForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let score = 0;
        const formData = new FormData(quizForm);
        quizQuestions.forEach((q, i) => {
            if (formData.get(`question${i}`) === q.correct) score++;
        });
        userLevel = score <= 2 ? 'iniciante' : 'intermediario';
        localStorage.setItem('userLevel', userLevel);
        quizModal.style.display = 'none';
        mainContent.style.display = 'block';
        renderCalendar();
        updateCompletedVisuals();
    });

    // --- 2. LÓGICA DO CALENDÁRIO ---
    function renderCalendar() {
        calendarGrid.innerHTML = '';
        for (let day = 1; day <= 30; day++) {
            const box = document.createElement('div');
            box.className = 'day-box';
            box.innerText = day;
            box.dataset.day = day;
            box.addEventListener('click', () => openTaskModal(day));
            calendarGrid.appendChild(box);
        }
    }

    function openTaskModal(day) {
        currentOpenDay = day;
        const tasks = allTasks[userLevel] ? allTasks[userLevel][day] : null;
        if (tasks) {
            modalTitle.innerText = `Dia ${day} (${userLevel})`;
            taskInput.innerText = tasks.input;
            taskRepetition.innerText = tasks.repetition;
            taskOutput.innerText = tasks.output;
            taskFun.innerText = tasks.fun;
            inputLink.href = tasks.inputLink || '#';
            inputLink.style.display = tasks.inputLink ? 'inline-block' : 'none';
        } else {
            modalTitle.innerText = `Dia ${day}`;
            taskInput.innerText = "Conteúdo em breve.";
            inputLink.style.display = 'none';
        }
        outputJournal.value = journalEntries[day] || "";
        taskModal.style.display = 'block';
    }

    function closeTaskModal() {
        if (currentOpenDay) {
            journalEntries[currentOpenDay] = outputJournal.value;
            localStorage.setItem('journalEntries', JSON.stringify(journalEntries));
        }
        taskModal.style.display = 'none';
        currentOpenDay = null;
    }

    closeButton.addEventListener('click', closeTaskModal);
    
    completeDayBtn.addEventListener('click', () => {
        if (currentOpenDay && !completedDays.includes(currentOpenDay)) {
            completedDays.push(currentOpenDay);
            localStorage.setItem('completedDays', JSON.stringify(completedDays));
            updateCompletedVisuals();
        }
        closeTaskModal();
    });

    function updateCompletedVisuals() {
        document.querySelectorAll('.day-box').forEach(box => {
            const day = parseInt(box.dataset.day);
            if (completedDays.includes(day)) box.classList.add('completed');
            else box.classList.remove('completed');
        });
    }

    // --- 3. LÓGICA DO VOCABULÁRIO E FLASHCARDS ---

    function updateVocabList() {
        vocabList.innerHTML = "";
        if (vocabulary.length === 0) {
            vocabList.innerHTML = "<li>Sem palavras ainda.</li>";
            return;
        }
        vocabulary.forEach((item, index) => {
            const li = document.createElement('li');
            // Cria o HTML com texto e botão de som
            li.innerHTML = `
                <span><strong>${item.word}:</strong> ${item.translation}</span>
                <button class="speak-btn" data-word="${item.word}">🔊</button>
            `;
            vocabList.appendChild(li);
        });

        // Adiciona ouvintes de clique para todos os botões de som na lista
        document.querySelectorAll('.speak-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                speakText(e.target.dataset.word);
            });
        });
    }

    vocabForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const word = vocabWordInput.value.trim();
        const trans = vocabTranslationInput.value.trim();
        if (word && trans) {
            vocabulary.push({ word, translation: trans });
            localStorage.setItem('vocabulary', JSON.stringify(vocabulary));
            updateVocabList();
            vocabWordInput.value = "";
            vocabTranslationInput.value = "";
        }
    });

    btnShowList.addEventListener('click', () => {
        vocabListSection.style.display = 'block';
        vocabFlashcardSection.style.display = 'none';
        btnShowList.classList.add('active');
        btnShowFlashcards.classList.remove('active');
    });

    btnShowFlashcards.addEventListener('click', () => {
        if (vocabulary.length === 0) {
            alert("Adicione palavras na lista antes de praticar!");
            return;
        }
        vocabListSection.style.display = 'none';
        vocabFlashcardSection.style.display = 'block';
        btnShowList.classList.remove('active');
        btnShowFlashcards.classList.add('active');
        flashcardIndex = 0;
        loadFlashcard();
    });

    function loadFlashcard() {
        isFlipped = false;
        fcTranslation.style.display = 'none';
        fcFlipBtn.innerText = "Mostrar Resposta";
        
        if (vocabulary.length > 0) {
            const current = vocabulary[flashcardIndex];
            fcWord.innerText = current.word;
            fcTranslation.innerText = current.translation;
            fcCounter.innerText = `${flashcardIndex + 1} / ${vocabulary.length}`;
        }
    }

    // Botão de som do flashcard
    fcSpeakBtn.addEventListener('click', () => {
        if (vocabulary.length > 0) {
            speakText(vocabulary[flashcardIndex].word);
        }
    });

    fcFlipBtn.addEventListener('click', () => {
        if (!isFlipped) {
            fcTranslation.style.display = 'block';
            fcFlipBtn.innerText = "Esconder Resposta";
            isFlipped = true;
            // Opcional: Falar automaticamente ao revelar a resposta
            // speakText(vocabulary[flashcardIndex].word); 
        } else {
            fcTranslation.style.display = 'none';
            fcFlipBtn.innerText = "Mostrar Resposta";
            isFlipped = false;
        }
    });

    fcNextBtn.addEventListener('click', () => {
        flashcardIndex++;
        if (flashcardIndex >= vocabulary.length) {
            flashcardIndex = 0; 
        }
        loadFlashcard();
    });

    vocabButton.addEventListener('click', () => {
        updateVocabList();
        vocabModal.style.display = 'block';
    });
    vocabCloseButton.addEventListener('click', () => {
        vocabModal.style.display = 'none';
    });

    // --- 4. RESET E INICIALIZAÇÃO ---
    resetProgressBtn.addEventListener('click', () => {
        if (confirm("⚠️ Tem certeza que quer apagar TODO o progresso?")) {
            localStorage.clear();
            location.reload();
        }
    });

    window.onclick = (e) => {
        if (e.target == taskModal) closeTaskModal();
        if (e.target == vocabModal) vocabModal.style.display = 'none';
    };

    if (userLevel) {
        renderCalendar();
        updateCompletedVisuals();
        mainContent.style.display = 'block';
    } else {
        displayQuiz();
    }
});