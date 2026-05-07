// Global variables
let currentPage = 'nameInput';
let answers = [];
let confessionStartDate = new Date('2024-01-01'); // Default date, can be customized
let userName = '';
let currentQuestion = 1;
let totalQuestions = 12;
let noClickCount = 0;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Set custom date if provided
    const urlParams = new URLSearchParams(window.location.search);
    const customDate = urlParams.get('since');
    if (customDate) {
        confessionStartDate = new Date(customDate);
    }
    
    // Start animations
    createSparkles();
    
    // Event listeners for new flow
    document.getElementById('startSurvey').addEventListener('click', startSurvey);
    document.getElementById('nameField').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            startSurvey();
        }
    });
    
    // Survey option buttons
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', handleSurveyAnswer);
    });
    
    // YES/NO buttons for reveal
    document.getElementById('yesBtnFinal').addEventListener('click', handleYesReveal);
    
    // NO button dodging
    const noBtn = document.getElementById('noBtnDodge');
    noBtn.addEventListener('mouseenter', dodgeNoButton);
    noBtn.addEventListener('touchstart', dodgeNoButton, {passive: true});
    
    // Final buttons
    document.getElementById('yesBtn').addEventListener('click', handleYes);
    document.getElementById('noBtn').addEventListener('click', handleNo);
    document.getElementById('shareBtn').addEventListener('click', shareMessage);
    
    // Start countdown timer
    updateCountdown();
    setInterval(updateCountdown, 1000);
    
    // Set current date for letter
    updateLetterDate();
}

function switchPage(pageId) {
    // Hide current page
    const currentPageEl = document.getElementById(currentPage);
    currentPageEl.classList.remove('active');
    
    // Show new page
    setTimeout(() => {
        const newPageEl = document.getElementById(pageId);
        newPageEl.classList.add('active');
        currentPage = pageId;
        
        // Page-specific initialization
        if (pageId === 'confession') {
            initializeLetter();
            showChoiceButtons();
        } else if (pageId === 'finalMessage') {
            celebrateYes();
        }
        
        // Smooth scroll to top of new page
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }, 300);
}

function startSurvey() {
    const nameInput = document.getElementById('nameField');
    userName = nameInput.value.trim();
    
    if (userName === '') {
        nameInput.style.borderColor = '#ff6b6b';
        nameInput.placeholder = 'Please enter your name...';
        setTimeout(() => {
            nameInput.style.borderColor = '#e6d5e8';
            nameInput.placeholder = 'Your name...';
        }, 2000);
        return;
    }
    
    switchPage('survey');
}

function handleSurveyAnswer(e) {
    const answer = e.target.dataset.answer;
    answers.push(answer);
    
    // Mark button as selected
    const allOptions = document.querySelectorAll('.option-btn');
    allOptions.forEach(btn => btn.classList.remove('selected'));
    e.target.classList.add('selected');
    
    // Update progress
    updateProgress();
    
    // Move to next question after delay
    setTimeout(() => {
        if (currentQuestion < totalQuestions) {
            showNextQuestion();
        } else {
            // Survey complete, go to reveal section
            setTimeout(() => {
                switchPage('reveal');
            }, 1000);
        }
    }, 800);
}

function showNextQuestion() {
    // Hide current question
    const currentCard = document.querySelector(`.question-card[data-question="${currentQuestion}"]`);
    currentCard.classList.remove('active');
    
    // Show next question
    currentQuestion++;
    const nextCard = document.querySelector(`.question-card[data-question="${currentQuestion}"]`);
    setTimeout(() => {
        nextCard.classList.add('active');
    }, 300);
}

function updateProgress() {
    const progress = (currentQuestion / totalQuestions) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

function handleYesReveal() {
    const mysteryBox = document.getElementById('mysteryBox');
    const boxLid = document.getElementById('boxLid');
    
    // Animate lid opening
    boxLid.style.transform = 'rotateX(-120deg)';
    boxLid.style.transition = 'transform 0.8s ease';
    
    // Create heart explosion from box
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            createHeartFromBox();
        }, i * 80);
    }
    
    // Wait for animation then switch to letter
    setTimeout(() => {
        // Fade out box
        mysteryBox.style.transition = 'all 0.6s ease';
        mysteryBox.style.opacity = '0';
        mysteryBox.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            // Switch to confession page
            const revealSection = document.getElementById('reveal');
            revealSection.classList.remove('active');
            
            const confessionSection = document.getElementById('confession');
            confessionSection.classList.add('active');
            currentPage = 'confession';
            
            // Animate letter appearing
            const letterPaper = document.getElementById('letterPaper');
            letterPaper.style.transition = 'all 1s ease';
            letterPaper.style.opacity = '1';
            letterPaper.style.transform = 'scale(1) rotate(-1deg)';
            
            // Start typing after letter appears
            setTimeout(() => {
                initializeLetter();
            }, 800);
        }, 600);
    }, 1200);
}

let noButtonClicks = 0;
const maxNoClicks = 5;

function dodgeNoButton(e) {
    const noBtn = document.getElementById('noBtnDodge');
    const container = document.querySelector('.yes-no-container');
    const containerRect = container.getBoundingClientRect();
    
    noButtonClicks++;
    
    // Calculate shrinking scale
    const scale = Math.max(0.3, 1 - (noButtonClicks * 0.15));
    
    // Calculate random position within the container
    const maxX = containerRect.width - noBtn.offsetWidth - 20;
    const maxY = containerRect.height - noBtn.offsetHeight - 20;
    
    // Generate random position
    const randomX = Math.random() * maxX;
    const randomY = Math.random() * maxY;
    
    // Move button with animation and shrinking
    noBtn.style.transition = 'all 0.3s ease';
    noBtn.style.left = randomX + 'px';
    noBtn.style.top = randomY + 'px';
    noBtn.style.position = 'absolute';
    
    // Add shrinking effect
    const randomRotation = Math.random() * 30 - 15;
    noBtn.style.transform = `rotate(${randomRotation}deg) scale(${scale})`;
    
    // Change text as it gets smaller
    if (noButtonClicks === 2) {
        noBtn.textContent = 'NO...';
    } else if (noButtonClicks === 3) {
        noBtn.textContent = 'no?';
    } else if (noButtonClicks === 4) {
        noBtn.textContent = 'yes?';
    } else if (noButtonClicks >= maxNoClicks) {
        // Turn into YES button
        noBtn.textContent = 'YES!';
        noBtn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        noBtn.style.transform = 'scale(1) rotate(0deg)';
        noBtn.style.position = 'relative';
        noBtn.style.left = 'auto';
        noBtn.style.top = 'auto';
        noBtn.removeEventListener('mouseenter', dodgeNoButton);
        noBtn.removeEventListener('touchstart', dodgeNoButton);
        noBtn.addEventListener('click', handleYesReveal);
        noBtn.style.cursor = 'pointer';
    }
}

function createHeartFromBox() {
    const heart = document.createElement('div');
    heart.innerHTML = ['💖', '💗', '💝', '💘', '✨'][Math.floor(Math.random() * 5)];
    heart.style.position = 'fixed';
    heart.style.left = (window.innerWidth / 2) + (Math.random() * 100 - 50) + 'px';
    heart.style.top = (window.innerHeight / 2) + 'px';
    heart.style.fontSize = Math.random() * 20 + 15 + 'px';
    heart.style.zIndex = '1000';
    heart.style.pointerEvents = 'none';
    heart.style.transition = 'all 1.5s ease-out';
    
    document.body.appendChild(heart);
    
    // Animate up and out
    setTimeout(() => {
        heart.style.transform = `translateY(-${Math.random() * 300 + 100}px) translateX(${(Math.random() - 0.5) * 200}px) scale(0)`;
        heart.style.opacity = '0';
    }, 50);
    
    setTimeout(() => heart.remove(), 1500);
}

function handleAnswer(e) {
    const answer = e.target.dataset.answer;
    answers.push(answer);
    
    // Visual feedback
    e.target.style.transform = 'scale(1.2)';
    e.target.style.background = 'linear-gradient(45deg, #ff1493, #ff69b4)';
    
    setTimeout(() => {
        e.target.style.transform = 'scale(1.1)';
    }, 200);
    
    // Check if all questions are answered
    const totalQuestions = document.querySelectorAll('.question').length;
    if (answers.length >= totalQuestions) {
        document.getElementById('nextFromFeelings').style.display = 'inline-block';
    }
}

function initializeLetter() {
    // Update recipient name in the letter
    document.getElementById('recipientNameLetter').textContent = userName;
    // Start typing animation for the letter
    startTypingAnimation();
}

function startTypingAnimation() {
    const letterText = document.getElementById('letterText');
    const letterContent = `There's something I've been wanting to tell you for a very long time, but I never found the right words or the perfect moment. Today, I decided that moment is now.

From the first time I saw you, something changed in my world. Your smile lights up every room you enter, and your laugh is the most beautiful sound I've ever heard. I find myself thinking about you at random moments throughout the day - when I hear a song that reminds me of you, when I see something that makes me want to share it with you, or even when I'm just sitting alone and my mind wanders to thoughts of you.

Every conversation we have leaves me smiling for hours. Every small interaction we share feels like a highlight of my day. You make me want to be a better person, not because I think I'm not good enough, but because you inspire me to reach for more.

I've tried to ignore these feelings, telling myself that we're just friends, that this is just a crush that will pass with time. But the more I get to know you, the deeper my feelings grow. You're kind, intelligent, funny, and you have this incredible way of making everyone around you feel special.

So here it is - the truth I've been hiding: I like you. A lot.

I like you more than just as a friend. I like the way your eyes sparkle when you talk about something you're passionate about. I like the way you care so deeply about others. I like how you can make me laugh even on my worst days. I like everything about you, even the things you might consider your flaws.

I don't know what happens next, and that's scary. But I know that keeping this inside any longer would be a regret I couldn't live with. You deserve to know how amazing you are and how much you mean to me.

Whether you feel the same way or not, I'll cherish our friendship forever. But I had to take this chance, had to be honest about what's in my heart.`;
    
    let charIndex = 0;
    letterText.textContent = '';
    
    function typeChar() {
        if (charIndex < letterContent.length) {
            letterText.textContent += letterContent[charIndex];
            charIndex++;
            
            // Adjust typing speed for natural feel - FASTER now
            const delay = letterContent[charIndex - 1] === '.' ? 200 : 
                         letterContent[charIndex - 1] === ',' ? 120 : 
                         letterContent[charIndex - 1] === '\n' ? 80 : 40;
            
            setTimeout(typeChar, delay);
        } else {
            // Typing complete, show closing, signature and seal
            setTimeout(() => {
                document.getElementById('letterClosing').style.display = 'block';
                document.getElementById('waxSeal').style.display = 'flex';
                
                // Remove typing cursor effect
                letterText.classList.remove('typing-text');
                
                // Create surprise effect
                createSurpriseEffect();
                
                // Show choice buttons after delay
                setTimeout(() => {
                    showChoiceButtons();
                }, 2000);
            }, 500);
        }
    }
    
    // Start typing after a short delay
    setTimeout(typeChar, 1500);
}

function createSurpriseEffect() {
    // Create explosion of hearts and sparkles
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            createCelebrationHeart();
            createSparkleBurst();
        }, i * 100);
    }
    
    // Add a gentle shake effect to the letter
    const letterContainer = document.querySelector('.letter-container');
    letterContainer.style.animation = 'gentle-shake 0.5s ease-in-out';
    setTimeout(() => {
        letterContainer.style.animation = '';
    }, 500);
}

function createSparkleBurst() {
    const sparkle = document.createElement('div');
    sparkle.innerHTML = '✨';
    sparkle.style.position = 'fixed';
    sparkle.style.left = Math.random() * window.innerWidth + 'px';
    sparkle.style.top = Math.random() * window.innerHeight + 'px';
    sparkle.style.fontSize = Math.random() * 20 + 15 + 'px';
    sparkle.style.zIndex = '1000';
    sparkle.style.pointerEvents = 'none';
    sparkle.style.animation = 'sparkle-burst 2s ease-out forwards';
    
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 2000);
}

function showChoiceButtons() {
    // Show choice buttons after a short delay
    setTimeout(() => {
        document.getElementById('choiceButtons').style.display = 'flex';
    }, 2000);
}

function updateLetterDate() {
    const letterDate = document.getElementById('letterDate');
    if (letterDate) {
        const today = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        letterDate.textContent = today.toLocaleDateString('en-US', options);
    }
}

function handleYes() {
    switchPage('finalMessage');
}

function handleNo(e) {
    // Show a playful message when NO is clicked
    const noButton = e.target;
    const originalText = noButton.textContent;
    
    noButton.textContent = 'Are you sure? 😊';
    noButton.style.transform = 'scale(1.1)';
    
    setTimeout(() => {
        noButton.textContent = originalText;
        noButton.style.transform = 'scale(1)';
    }, 1500);
}

function celebrateYes() {
    // Create explosion of hearts
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            createCelebrationHeart();
        }, i * 100);
    }
}

function createCelebrationHeart() {
    const heart = document.createElement('div');
    heart.innerHTML = '💕';
    heart.style.position = 'fixed';
    heart.style.left = Math.random() * window.innerWidth + 'px';
    heart.style.top = window.innerHeight + 'px';
    heart.style.fontSize = Math.random() * 20 + 20 + 'px';
    heart.style.color = `hsl(${Math.random() * 60 + 330}, 100%, 70%)`;
    heart.style.zIndex = '1000';
    heart.style.pointerEvents = 'none';
    heart.style.animation = `float-up ${Math.random() * 2 + 3}s ease-out forwards`;
    
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, 5000);
}

function updateCountdown() {
    const now = new Date();
    const diff = now - confessionStartDate;
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    let timeString = '';
    if (days > 0) timeString += `${days} day${days !== 1 ? 's' : ''} `;
    if (hours > 0 || days > 0) timeString += `${hours} hour${hours !== 1 ? 's' : ''} `;
    if (minutes > 0 || hours > 0 || days > 0) timeString += `${minutes} minute${minutes !== 1 ? 's' : ''} `;
    timeString += `${seconds} second${seconds !== 1 ? 's' : ''}`;
    
    const countdownEl = document.getElementById('countdown');
    if (countdownEl) {
        countdownEl.textContent = timeString;
    }
}

function shareMessage() {
    const url = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: 'A Special Message For You 💕',
            text: 'I have something special to tell you...',
            url: url
        }).catch(err => console.log('Share cancelled'));
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(url).then(() => {
            alert('Link copied to clipboard! Share it with your special someone 💕');
        }).catch(err => {
            alert('Share this link: ' + url);
        });
    }
}

function createSparkles() {
    const sparklesContainer = document.querySelector('.sparkles-container');
    
    setInterval(() => {
        if (Math.random() > 0.8) {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.left = Math.random() * window.innerWidth + 'px';
            sparkle.style.top = Math.random() * window.innerHeight + 'px';
            sparkle.style.animationDelay = Math.random() * 2 + 's';
            
            sparklesContainer.appendChild(sparkle);
            
            setTimeout(() => {
                sparkle.remove();
            }, 3000);
        }
    }, 1500);
}

// Add cursor blinking animation
const style = document.createElement('style');
style.textContent = `
    .cursor {
        animation: blink 1s infinite;
    }
    @keyframes blink {
        0%, 50% { opacity: 1; }
        51%, 100% { opacity: 0; }
    }
`;
document.head.appendChild(style);
