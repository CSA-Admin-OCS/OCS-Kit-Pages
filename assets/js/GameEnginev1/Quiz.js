import Game from "./essentials/Game.js";
class Quiz {
    constructor(game = null) {
        this.game = game;
        this.isOpen = false;
        this.dim = false;
        this.currentNpc = null;
        this.currentPage = 0;
        this.injectStyles(); // Inject CSS styles dynamically
        this.answeredQuestionsByNpc = {}; 
    }

    // Inject CSS styles directly into the document
    injectStyles() {
    }

    backgroundDim = {
        create: () => {
            this.dim = true;
            const dimDiv = document.createElement("div");
            dimDiv.id = "dim";
            document.body.append(dimDiv);
            dimDiv.addEventListener("click", () => {
                this.closePanel();
            });
        },

        remove: () => {
            this.dim = false;
            const dimDiv = document.getElementById("dim");
            if (dimDiv) dimDiv.remove();
            
            // Don't directly modify isOpen here - let closePanel handle that
            const promptTitle = document.getElementById("promptTitle");
            if (promptTitle) promptTitle.style.display = "none";
            
            const promptDropDown = document.getElementById("promptDropDown");
            if (promptDropDown) {
                // Reset the position but don't remove it completely
                promptDropDown.style.opacity = "0";
                promptDropDown.classList.remove("celebration-spin");
                
                // Use setTimeout to ensure the closing animation completes
                setTimeout(() => {
                    if (this.isOpen === false) {
                        // Only reset the position if the panel is actually closed
                        promptDropDown.style.top = "0";
                        promptDropDown.style.left = "-100%";
                        promptDropDown.style.width = "0";
                    }
                }, 300);
            }
        },
    };

    createDisplayTable() {
        const table = document.createElement("table");
        table.className = "quiz-table";

        const header = document.createElement("tr");
        const th = document.createElement("th");
        th.colSpan = 2;
        th.innerText = "Answer the Questions Below:";
        header.appendChild(th);
        table.appendChild(header);

        return table;
    }

    updateTable() {
        const table = document.createElement("table");
        table.className = "quiz-table";

        // Create question row
        const questionRow = document.createElement("tr");
        const questionCell = document.createElement("td");
        questionCell.colSpan = 2;
        questionCell.innerHTML = this.currentNpc?.question || "No question available";
        questionRow.appendChild(questionCell);
        table.appendChild(questionRow);

        // Create answer input based on question type
        const answerRow = document.createElement("tr");
        const answerCell = document.createElement("td");
        answerCell.colSpan = 2;

        if (this.currentNpc?.type === "multiple-choice") {
            // Create radio buttons for multiple choice
            this.currentNpc.options.forEach((option, index) => {
                const optionDiv = document.createElement("div");
                optionDiv.classList.add('quiz-option-div');
                
                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = "answer";
                radio.value = index;
                radio.id = `option${index}`;
                
                const label = document.createElement("label");
                label.htmlFor = `option${index}`;
                label.textContent = option;
                label.classList.add('quiz-spaced');
                
                optionDiv.appendChild(radio);
                optionDiv.appendChild(label);
                answerCell.appendChild(optionDiv);
            });
        } else {
            // Create text input for free response
            const input = document.createElement("input");
            input.type = "text";
            input.className = "quiz-input";
            input.placeholder = "Type your answer here...";
            answerCell.appendChild(input);
        }

        answerRow.appendChild(answerCell);
        table.appendChild(answerRow);

        // Create submit button
        const submitRow = document.createElement("tr");
        const submitCell = document.createElement("td");
        submitCell.colSpan = 2;
        submitCell.classList.add('quiz-submit-cell');

        const submitButton = document.createElement("button");
        submitButton.className = "quiz-submit";
        submitButton.textContent = "Submit Answer";
        submitButton.onclick = () => this.handleSubmit();
        submitCell.appendChild(submitButton);
        submitRow.appendChild(submitCell);
        table.appendChild(submitRow);

        // Wrap the table in a container div
        const container = document.createElement("div");
        container.className = "quiz-content";
        container.appendChild(table);
        return container;
    }

    /* 
     * Confetti effect with two waves:
     * 1) Regular square confetti
     * 2) Star-shaped confetti
     */
    triggerConfetti() {
        // Some bright colors for squares
        const confettiColors = [
            "#f5c207", "#f58b07", "#f55707", 
            "#07f5ce", "#07adf5", "#a507f5", 
            "#f507b8", "#07f53b", "#ffef00", "#f50039"
        ];
        // Additional bright colors for star confetti
        const starColors = [
            "#ff00f5", "#9100ff", "#00ffe2", "#ff00c8", "#ff8400", "#ff0000"
        ];

        /* 1) SQUARE CONFETTI */
        const confettiCount1 = 40; // Adjust for more or less
        for (let i = 0; i < confettiCount1; i++) {
            const confetti = document.createElement("div");
            confetti.classList.add("confetti-piece");
            // Randomize color
            confetti.style.backgroundColor = 
                confettiColors[Math.floor(Math.random() * confettiColors.length)];
            // Random horizontal start (0% to 100% of viewport width)
            confetti.style.left = Math.random() * 100 + "%";
            // Random falling duration between 1s and 3s
            const fallDuration = (Math.random() * 2 + 1).toFixed(2);
            confetti.style.animationDuration = fallDuration + "s";

            document.body.appendChild(confetti);

            // Remove the piece after animation ends
            setTimeout(() => {
                confetti.remove();
            }, fallDuration * 1000);
        }

        /* 2) STAR CONFETTI */
        const confettiCount2 = 20;
        setTimeout(() => {
            for (let i = 0; i < confettiCount2; i++) {
                const star = document.createElement("div");
                star.classList.add("star-confetti");
                // Random color for the star
                star.style.backgroundColor =
                    starColors[Math.floor(Math.random() * starColors.length)];
                // Random horizontal start
                star.style.left = Math.random() * 100 + "%";
                // Random falling duration
                const starFall = (Math.random() * 2 + 1).toFixed(2);
                star.style.animationDuration = starFall + "s";

                document.body.appendChild(star);

                // Remove star after its animation
                setTimeout(() => {
                    star.remove();
                }, starFall * 1000);
            }
        }, 500); 
        // Wait half a second so the star confetti starts
        // after the squares, creating a 2-wave effect
    }
async openPanel(npcData, callback) {
  console.log("Opening quiz panel with data:", npcData);

  if (this.isOpen) {
    this.closePanel();
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  let promptDropDown = document.getElementById("promptDropDown");
  if (!promptDropDown) {
    this.initialize();
    promptDropDown = document.getElementById("promptDropDown");
  } else {
    promptDropDown.innerHTML = "";
  }

  this.isOpen = true;

  let formattedQuestion;
  try {

    const response = await this.game.quizManager.fetchQuestionByCategory(npcData);
    const questions = response?.questions || [];

    if (questions.length === 0) {
      console.error("No questions found for category:", npcData);
      this.isOpen = false;
      return;
    }


    if (!this.answeredQuestionsByNpc[npcData]) {
      this.answeredQuestionsByNpc[npcData] = new Set();
    }
    const answered = this.answeredQuestionsByNpc[npcData];

    const availableQuestions = questions.filter(
      q => !answered.has(q.question.id)
    );

    if (availableQuestions.length === 0) {
      alert("You've answered all available questions from this NPC!");
      this.isOpen = false;
      return;
    }

    const questionEntry = availableQuestions[0];

    formattedQuestion = {
      title: npcData + " Quiz",
      npcCategory: npcData,
      question: questionEntry.question.content,
      type: "multiple-choice",
      options: questionEntry.choices.map(c => c.choice),
      correctAnswer: questionEntry.choices.findIndex(c => c.is_correct),
      questionId: questionEntry.question.id,
      choiceIds: questionEntry.choices.map(c => c.id)
    };
  } catch (error) {
    console.error("Error fetching question:", error);
    this.isOpen = false;
    return;
  }

  this.currentNpc = formattedQuestion;
  this.callback   = callback;

  promptDropDown.style.display   = "block";
  promptDropDown.classList.add('gamelevelend-floating');
  promptDropDown.style.width     = "50%";
  promptDropDown.style.left      = "50%";
  promptDropDown.style.top       = "15%";
  promptDropDown.style.transform = "translateX(-50%)";
  promptDropDown.style.zIndex    = "9999";

  const newPromptTitle = document.createElement("div");
  newPromptTitle.id = "promptTitle";
  newPromptTitle.style.display = "block";
  newPromptTitle.innerHTML = formattedQuestion.title;
  promptDropDown.appendChild(newPromptTitle);

  const scrollEdge = document.createElement("div");
  scrollEdge.className = "scroll-edge";
  scrollEdge.appendChild(this.updateTable());
  promptDropDown.appendChild(scrollEdge);

  this.backgroundDim.create();
  promptDropDown.classList.add("quiz-popup");
}

    
    

    async handleSubmit() {
        let isCorrect = false;
        const submitButton = document.querySelector(".quiz-submit");
        const questionType = this.currentNpc?.type;
        const selectedAnswer = document.querySelector('input[name="answer"]:checked');
    
        if (questionType === "multiple-choice") {
            if (selectedAnswer) {
                const answerIndex = parseInt(selectedAnswer.value);
                isCorrect = answerIndex === this.currentNpc.correctAnswer;
    
                const questionId = this.currentNpc.questionId; 
                const choiceId = this.currentNpc.choiceIds?.[answerIndex]; 
                const personId = 1;
    
                try {
                    if (this.game && this.game.statsManager) {
                        await this.game.statsManager.updateStatsMCQ(questionId, choiceId, personId);
                    }
                } catch (error) {
                    console.error("Error updating MCQ stats:", error);
                }
            }
        } else {
            const answerInput = document.querySelector(".quiz-input");
            if (answerInput) {
                const userAnswer = answerInput.value.trim().toLowerCase();
                isCorrect = this.currentNpc.acceptableAnswers.some(
                    answer => answer.toLowerCase() === userAnswer
                );
            }
        }
    
        // Visual feedback
        submitButton.style.backgroundColor = isCorrect ? "#2ecc71" : "#e74c3c";
        submitButton.textContent = isCorrect ? "Correct!" : "Try Again";
        submitButton.disabled = true;
    
        if (isCorrect) this.triggerConfetti();
    
        const callback = this.callback;
        const npcCategory = this.currentNpc?.npcCategory;
    
        if (isCorrect && npcCategory) {
            if (!this.answeredQuestionsByNpc[npcCategory]) {
                this.answeredQuestionsByNpc[npcCategory] = new Set();
            }
            this.answeredQuestionsByNpc[npcCategory].add(this.currentNpc.questionId);
            
            // Award NPC cookie for correct answer
            try {
                if (this.game && this.game.giveNpcCookie) {
                    this.game.giveNpcCookie(npcCategory, "completed", "Great job answering the quiz questions! You've demonstrated your knowledge.");
                    console.log(`NPC Cookie awarded for ${npcCategory}`);
                }
            } catch (error) {
                console.error("Error awarding NPC cookie:", error);
            }
        }
        
    
        setTimeout(() => {
            if (callback) callback(isCorrect);
    
            // Chain next question if available
            if (npcCategory) {
                this.openPanel(npcCategory, callback);
            } else {
                this.closePanel();
            }
        }, 1500);
    }
    
    

    closePanel() {
        const promptDropDown = document.querySelector('.promptDropDown');
        const submitButton = document.querySelector(".quiz-submit");
        
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.classList.add('quiz-submit-button');
            submitButton.textContent = "Submit Answer";
        }

        this.backgroundDim.remove();
        promptDropDown.classList.remove("quiz-popup");
        
        // Clear the content of the promptDropDown
        promptDropDown.innerHTML = "";
        
        // Reset properties so the quiz can be shown again
        this.isOpen = false;
        this.callback = null;
        this.currentNpc = null;
        
        // Restore the title element
        const promptTitle = document.createElement("div");
        promptTitle.id = "promptTitle";
        promptTitle.style.display = "none";
        promptDropDown.appendChild(promptTitle);
    }

    initialize() {
        // Check if promptDropDown exists, if not create it
        let promptDropDown = document.getElementById("promptDropDown");
        if (!promptDropDown) {
            promptDropDown = document.createElement("div");
            promptDropDown.id = "promptDropDown";
            promptDropDown.className = "promptDropDown";
            promptDropDown.style.zIndex = "9999";
            document.getElementById("gameContainer").appendChild(promptDropDown);
        }

        // Ensure promptDropDown has necessary styles
        promptDropDown.classList.add('gamelevelend-floating');
        promptDropDown.style.width = "50%";
        promptDropDown.style.left = "50%";
        promptDropDown.style.top = "15%";
        promptDropDown.style.transform = "translateX(-50%)";
        promptDropDown.style.zIndex = "9999";

        // Create the title element if it doesn't exist
        let promptTitle = document.getElementById("promptTitle");
        if (!promptTitle) {
            promptTitle = document.createElement("div");
            promptTitle.id = "promptTitle";
            promptTitle.style.display = "none";
            promptDropDown.appendChild(promptTitle);
        }
    }
}

export default Quiz;