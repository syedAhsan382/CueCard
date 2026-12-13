// DOM Elements
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const startButton = document.getElementById("start-btn");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
const currentQuestionSpan = document.getElementById("current-question");
const totalQuestionsSpan = document.getElementById("total-questions");
const scoreSpan = document.getElementById("score");
const finalScoreSpan = document.getElementById("final-score");
const maxScoreSpan = document.getElementById("max-score");
const resultMessage = document.getElementById("result-message");
const restartButton = document.getElementById("restart-btn");
const progressBar = document.getElementById("progress");

// --- NEW: Category & Difficulty DOM Elements ---
const categorySelect = document.getElementById("category-select");
const difficultySelect = document.getElementById("difficulty-select");

// --- LOCAL STORAGE: New DOM Elements ---
const highScoreSpan = document.getElementById("high-score");
const totalAttemptsSpan = document.getElementById("total-attempts");

let quizQuestions = []; 

// QUIZ STATE VARS
let currentQuestionIndex = 0;
let score = 0;
let answersDisabled = false;

let highScore = parseInt(localStorage.getItem("quizHighScore")) || 0;
let totalAttempts = parseInt(localStorage.getItem("quizTotalAttempts")) || 0;

if (highScoreSpan) highScoreSpan.textContent = highScore;
if (totalAttemptsSpan) totalAttemptsSpan.textContent = totalAttempts;

startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", restartQuiz);

function decodeHTMLEntities(text) {
  const textArea = document.createElement("textarea");
  textArea.innerHTML = text;
  return textArea.value;
}

// --- UPDATED: Now accepts category and difficulty parameters ---
async function fetchQuizQuestions(amount = 10, category = "", difficulty = "") {
  try {
    // Build the base URL
    let url = `https://opentdb.com/api.php?amount=${amount}&type=multiple`;
    
    // Append category if selected
    if (category) url += `&category=${category}`;
    // Append difficulty if selected
    if (difficulty) url += `&difficulty=${difficulty}`;

    const response = await fetch(url);
    const data = await response.json();

    // OpenTDB returns response_code 1 if no questions exist for that combo
    if (data.response_code === 1) {
      console.warn("Not enough questions for this category/difficulty.");
      return "NOT_ENOUGH_QUESTIONS";
    }

    if (data.response_code !== 0) {
      console.error("API Error:", data.response_code);
      return [];
    }

    return data.results.map(q => {
      const answers = [
        ...q.incorrect_answers.map(ans => ({ text: decodeHTMLEntities(ans), correct: false })),
        { text: decodeHTMLEntities(q.correct_answer), correct: true }
      ];

      // Shuffle answers
      for (let i = answers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [answers[i], answers[j]] = [answers[j], answers[i]];
      }

      return {
        question: decodeHTMLEntities(q.question),
        answers: answers
      };
    });
  } catch (error) {
    console.error("Failed to fetch questions:", error);
    return [];
  }
}

async function startQuiz() {
  startButton.textContent = "Loading Questions...";
  startButton.disabled = true;

  // --- NEW: Read the user's choices ---
  const selectedCategory = categorySelect.value;
  const selectedDifficulty = difficultySelect.value;

  // Fetch 10 questions with the chosen filters
  const fetchedQuestions = await fetchQuizQuestions(10, selectedCategory, selectedDifficulty);

  // --- NEW: Handle the case where the API doesn't have enough questions ---
  if (fetchedQuestions === "NOT_ENOUGH_QUESTIONS") {
    alert("Sorry, there aren't enough questions in the database for that specific category and difficulty combination. Please try a different mix or select 'Any'!");
    startButton.textContent = "Start Quiz";
    startButton.disabled = false;
    return;
  }

  if (fetchedQuestions.length === 0) {
    alert("Failed to load questions. Please check your internet connection and try again.");
    startButton.textContent = "Start Quiz";
    startButton.disabled = false;
    return;
  }

  quizQuestions = fetchedQuestions;

  currentQuestionIndex = 0;
  score = 0;
  scoreSpan.textContent = 0;

  totalQuestionsSpan.textContent = quizQuestions.length;
  maxScoreSpan.textContent = quizQuestions.length;

  startScreen.classList.remove("active");
  quizScreen.classList.add("active");

  showQuestion();

  startButton.textContent = "Start Quiz";
  startButton.disabled = false;
}

function showQuestion() {
  answersDisabled = false;
  const currentQuestion = quizQuestions[currentQuestionIndex];

  currentQuestionSpan.textContent = currentQuestionIndex + 1;

  const progressPercent = (currentQuestionIndex / quizQuestions.length) * 100;
  progressBar.style.width = progressPercent + "%";

  questionText.textContent = currentQuestion.question;
  answersContainer.innerHTML = "";

  currentQuestion.answers.forEach((answer) => {
    const button = document.createElement("button");
    button.textContent = answer.text;
    button.classList.add("answer-btn");
    button.dataset.correct = answer.correct;
    button.addEventListener("click", selectAnswer);
    answersContainer.appendChild(button);
  });
}

function selectAnswer(event) {
  if (answersDisabled) return;
  answersDisabled = true;

  const selectedButton = event.target;
  const isCorrect = selectedButton.dataset.correct === "true";

  Array.from(answersContainer.children).forEach((button) => {
    if (button.dataset.correct === "true") {
      button.classList.add("correct");
    } else if (button === selectedButton) {
      button.classList.add("incorrect");
    }
  });

  if (isCorrect) {
    score++;
    scoreSpan.textContent = score;
  }

  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
      showQuestion();
    } else {
      showResults();
    }
  }, 1000);
}

function showResults() {
  quizScreen.classList.remove("active");
  resultScreen.classList.add("active");

  finalScoreSpan.textContent = score;

  totalAttempts++;
  localStorage.setItem("quizTotalAttempts", totalAttempts);
  if (totalAttemptsSpan) totalAttemptsSpan.textContent = totalAttempts;

  let isNewHighScore = false;
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("quizHighScore", highScore);
    if (highScoreSpan) highScoreSpan.textContent = highScore;
    isNewHighScore = true;
  }

  const percentage = (score / quizQuestions.length) * 100;

  if (percentage === 100) {
    resultMessage.textContent = "Perfect! You're a genius!";
  } else if (percentage >= 80) {
    resultMessage.textContent = "Great job! You know your stuff!";
  } else if (percentage >= 60) {
    resultMessage.textContent = "Good effort! Keep learning!";
  } else if (percentage >= 40) {
    resultMessage.textContent = "Not bad! Try again to improve!";
  } else {
    resultMessage.textContent = "Keep studying! You'll get better!";
  }

  if (isNewHighScore) {
    resultMessage.textContent = "🏆 NEW HIGH SCORE! " + resultMessage.textContent;
  }
}

function restartQuiz() {
  resultScreen.classList.remove("active");
  startScreen.classList.add("active"); // Go back to start screen so they can pick new options
  
  // Optional: Reset dropdowns to "Any"
  categorySelect.value = "";
  difficultySelect.value = "";
}