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

// 1. Initialize as empty; it will be populated by the API
let quizQuestions = []; 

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

// Event listeners
startButton.addEventListener("click", startQuiz);
restartButton.addEventListener("click", restartQuiz);

// 2. Helper function to decode HTML entities (e.g., &quot; -> ")
function decodeHTMLEntities(text) {
  const textArea = document.createElement("textarea");
  textArea.innerHTML = text;
  return textArea.value;
}

// 3. Fetch questions from OpenTDB API
async function fetchQuizQuestions(amount = 10) {
  try {
    // Fetching 'multiple' choice questions
    const response = await fetch(`https://opentdb.com/api.php?amount=${amount}&type=multiple`);
    const data = await response.json();

    if (data.response_code !== 0) {
      console.error("API Error: No questions found.");
      return [];
    }

    // Map API data to match YOUR existing code structure
    return data.results.map(q => {
      // Combine incorrect and correct answers into your { text, correct } format
      const answers = [
        ...q.incorrect_answers.map(ans => ({ text: decodeHTMLEntities(ans), correct: false })),
        { text: decodeHTMLEntities(q.correct_answer), correct: true }
      ];

      // Shuffle the answers so the correct one isn't always last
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

// 4. Updated startQuiz to be async and handle loading state
async function startQuiz() {
  // Show loading state
  startButton.textContent = "Loading Questions...";
  startButton.disabled = true;

  // Fetch 10 questions from the API
  const fetchedQuestions = await fetchQuizQuestions(10);

  if (fetchedQuestions.length === 0) {
    alert("Failed to load questions. Please check your internet connection and try again.");
    startButton.textContent = "Start Quiz";
    startButton.disabled = false;
    return;
  }

  // Assign fetched questions to our global variable
  quizQuestions = fetchedQuestions;

  // Reset vars
  currentQuestionIndex = 0;
  score = 0;
  scoreSpan.textContent = 0;

  // NOW we can update the total questions UI, since we know the length
  totalQuestionsSpan.textContent = quizQuestions.length;
  maxScoreSpan.textContent = quizQuestions.length;

  startScreen.classList.remove("active");
  quizScreen.classList.add("active");

  showQuestion();

  // Reset button for future restarts
  startButton.textContent = "Start Quiz";
  startButton.disabled = false;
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
}

function restartQuiz() {
  resultScreen.classList.remove("active");
  startQuiz(); // This will fetch a brand new set of questions!
}