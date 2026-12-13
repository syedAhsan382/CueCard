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

// --- LOCAL STORAGE: New DOM Elements ---
const highScoreSpan = document.getElementById("high-score");
const totalAttemptsSpan = document.getElementById("total-attempts");

const quizQuestions = [
  {
    question: "What is the capital of France?",
    answers: [
      { text: "London", correct: false },
      { text: "Berlin", correct: false },
      { text: "Paris", correct: true },
      { text: "Madrid", correct: false },
    ],
  },
  {
    question: "Which planet is known as the Red Planet?",
    answers: [
      { text: "Venus", correct: false },
      { text: "Mars", correct: true },
      { text: "Jupiter", correct: false },
      { text: "Saturn", correct: false },
    ],
  },
  {
    question: "What is the largest ocean on Earth?",
    answers: [
      { text: "Atlantic Ocean", correct: false },
      { text: "Indian Ocean", correct: false },
      { text: "Arctic Ocean", correct: false },
      { text: "Pacific Ocean", correct: true },
    ],
  },
  {
    question: "Which of these is NOT a programming language?",
    answers: [
      { text: "Java", correct: false },
      { text: "Python", correct: false },
      { text: "HTML", correct: true },
      { text: "JavaScript", correct: false },
    ],
  },
  {
    question: "What is the chemical symbol for gold?",
    answers: [
      { text: "Go", correct: false },
      { text: "Gd", correct: false },
      { text: "Au", correct: true },
      { text: "Ag", correct: false },
    ],
  },
  {
    question: "Who won the FIFA world cup in 2018",
    answers: [
      { text: "Brazil", correct: false },
      { text: "France", correct: true },
      { text: "Portugal", correct: false },
      { text: "Germany", correct: false },
    ],
  },
  {
    question: "At what temperature water freezes?",
    answers: [
      { text: "10°C ", correct: false },
      { text: "23°F ", correct: false },
      { text: "-5°C ", correct: false },
      { text: "0°C ", correct: true },
    ],
  },
  {
    question: "How many bones are in the adult human body?",
    answers: [
      { text: "200 ", correct: false },
      { text: "256 ", correct: false},
      { text: "206 ", correct: true },
      { text: "300 ", correct: false },
    ],
  },
  {
    question: "Which is the largest desert in the world?",
    answers: [
      { text: "Sahara ", correct: false },
      { text: "Antarctica ", correct: true},
      { text: "Arabian  ", correct: false },
      { text: "Gobi ", correct: false },
    ],
  },
  {
    question: "What is the most hardest substance in the world?",
    answers: [
      { text: "Titanium ", correct: false },
      { text: "Steel", correct: false},
      { text: "Tungsten", correct: false },
      { text: "Diamond ", correct: true },
    ],
  },
];

// QUIZ STATE VARS
let currentQuestionIndex = 0;
let score = 0;
let answersDisabled = false;

// localStorage only stores strings, so we parse them to integers. Default to 0 if null.
let highScore = parseInt(localStorage.getItem("quizHighScore")) || 0;
let totalAttempts = parseInt(localStorage.getItem("quizTotalAttempts")) || 0;

// Update the DOM with saved values immediately on load
if (highScoreSpan) highScoreSpan.textContent = highScore;
if (totalAttemptsSpan) totalAttemptsSpan.textContent = totalAttempts;

totalQuestionsSpan.textContent = quizQuestions.length;
maxScoreSpan.textContent = quizQuestions.length;

// event listeners
startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", restartQuiz);

function startQuiz() {
  // reset vars
  currentQuestionIndex = 0;
  score = 0;
  scoreSpan.textContent = 0;

  startScreen.classList.remove("active");
  quizScreen.classList.add("active");

  showQuestion();
}

function showQuestion() {
  // reset state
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
  // optimization check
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

    // check if there are more questions or if the quiz is over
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

  // --- LOCAL STORAGE: Update Attempts and High Score ---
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
  // -------------------------------------------------------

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

  // --- LOCAL STORAGE: Append high score message if applicable ---
  if (isNewHighScore) {
    resultMessage.textContent = "🏆 NEW HIGH SCORE! " + resultMessage.textContent;
  }
  // -------------------------------------------------------------
}

function restartQuiz() {
  resultScreen.classList.remove("active");
  startQuiz();
}