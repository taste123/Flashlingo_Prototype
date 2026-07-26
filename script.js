localStorage.removeItem('flashlingo_completed_levels');
localStorage.removeItem('flashlingo_level_scores');

const ASSETS = 'assets/';

function assetPath(filename) {
    if (!filename) return '';
    if (filename.startsWith('http')) return filename;
    return ASSETS + filename;
}

const PROGRESS_KEY = 'flashlingo_completed_levels';
const LEVEL_SCORES_KEY = 'flashlingo_level_scores';

function getCompletedLevels() {
    try {
        return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || [];
    } catch {
        return [];
    }
}

function getLevelScores() {
    try {
        return JSON.parse(localStorage.getItem(LEVEL_SCORES_KEY)) || {};
    } catch {
        return {};
    }
}

function getLevelScore(categoryId) {
    const scores = getLevelScores();
    return Number(scores[categoryId]) || 0;
}

function hasStoredLevelScore(categoryId) {
    const scores = getLevelScores();
    return Object.prototype.hasOwnProperty.call(scores, categoryId);
}

function isLevelCompleted(categoryId) {
    return getCompletedLevels().includes(categoryId);
}

function hasPassedLevel(categoryId) {
    if (getLevelScore(categoryId) >= 7) return true;

    const completedLevels = getCompletedLevels();
    if (completedLevels.includes(categoryId) && !hasStoredLevelScore(categoryId)) {
        return true;
    }

    return false;
}

function markLevelCompleted(categoryId, score) {
    if (score < 7) return;

    const completed = getCompletedLevels();
    if (!completed.includes(categoryId)) {
        completed.push(categoryId);
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(completed));
    }
}

function saveLevelScore(categoryId, score) {
    const scores = getLevelScores();
    scores[categoryId] = score;
    localStorage.setItem(LEVEL_SCORES_KEY, JSON.stringify(scores));
}

function isComingSoonLevel(categoryId) {
    return !vocabularyData[categoryId]?.length;
}

function getPreviousRealLevelId(categoryId) {
    const index = categoriesData.findIndex(c => c.id === categoryId);
    if (index <= 0) return null;

    for (let i = index - 1; i >= 0; i--) {
        const prevId = categoriesData[i].id;
        if (!isComingSoonLevel(prevId)) return prevId;
    }

    return null;
}

function isLevelUnlocked(categoryId) {
    if (categoryId === 'A1') return true;

    const prevId = getPreviousRealLevelId(categoryId);
    if (!prevId) return true;

    return hasPassedLevel(prevId);
}

const categoriesData = [
    { id: 'A1', level: 'Level 1', name: 'Animals', color: '#73C2C8', img: 'animal.png' },
    { id: 'A2', level: 'Level 2', name: 'Body and Face', color: '#A9D39E', img: 'body.png' },
    { id: 'A3', level: 'Level 3', name: 'Clothes', color: '#7FB6D8', img: 'clothes.png' },
    { id: 'A4', level: 'Level 4', name: 'Colours', color: '#B088CA', img: 'colors.png' },
    { id: 'A5', level: 'Level 5', name: 'Family & Friends', color: '#EB8B71', img: 'familyFriends.png' },
    { id: 'A6', level: 'Level 6', name: 'Feelings', color: '#F48FB1', img: 'feelings.png' },
    { id: 'A7', level: 'Level 7', name: 'Food and Drink', color: '#4ADE80', img: 'foodDrinks.png' },
    { id: 'A8', level: 'Level 8', name: 'Greetings', color: '#8B5A2B', img: 'greetings.png' }
];

const vocabularyData = {
    'A1': [
        { en: 'Cat', id: 'Kucing', img: 'animal/kucing.jpeg', backImg: 'animal/sl_cat.gif' },
        { en: 'Cow', id: 'Sapi', img: 'animal/sapi.jpeg', backImg: 'animal/sl_cow.gif' },
        { en: 'Bird', id: 'Burung', img: 'animal/bird.png', backImg: 'animal/sl_bird.gif' },
        { en: 'Dog', id: 'Anjing', img: 'animal/dog.png', backImg: 'animal/sl_dog.gif' },
        { en: 'Monkey', id: 'Monyet', img: 'animal/monkey.png', backImg: 'animal/sl_monkey.gif' },
        { en: 'Crocodile', id: 'Buaya', img: 'animal/crocodile.png', backImg: 'animal/sl_crocodile.gif' },
        { en: 'Elephant', id: 'Gajah', img: 'animal/elephant.png', backImg: 'animal/sl_elephant.gif' },
        { en: 'Giraffe', id: 'Jerapah', img: 'animal/giraffe.png', backImg: 'animal/sl_giraffe.gif' },
        { en: 'Lion', id: 'Singa', img: 'animal/lion.png', backImg: 'animal/sl_lion.gif' },
        { en: 'Tiger', id: 'Harimau', img: 'animal/tiger.png', backImg: 'animal/sl_tiger.gif' }
    ],
    'A2': [
        { en: 'Hand', id: 'Tangan', img: 'body/hand.png' },
        { en: 'Feet', id: 'Kaki', img: 'body/feet.png' },
        { en: 'Hair', id: 'Rambut', img: 'body/hair.png' },
        { en: 'Knee', id: 'Lutut', img: 'body/knee.png' },
        { en: 'Mouth', id: 'Mulut', img: 'body/mouth.png' },
        { en: 'Nose', id: 'Hidung', img: 'body/nose.png' },
        { en: 'Ear', id: 'Telinga', img: 'body/ear.png' },
        { en: 'Shoulder', id: 'Dada', img: 'body/shoulder.png' },
        { en: 'Elbow', id: 'Lutut', img: 'body/elbow.png' },
        { en: 'Tounge', id: 'Lidah', img: 'body/tounge.png' },
    ],
    'default': [
        { en: 'Coming Soon', id: 'Segera Hadir', img: 'logo.png' }
    ]
};

let currentCategory = null;
let currentCardIndex = 0;
let isFlipped = false;
let currentVocabList = [];
let quizCards = [];
let quizBatches = [];
let currentQuizBatchIndex = 0;
let quizCorrectMatches = 0;
let quizMistakes = 0;
let quizSelectedSignId = null;

const homeView = document.getElementById('home-view');
const cardsView = document.getElementById('cards-view');
const quizView = document.getElementById('quiz-view');
const categoriesGrid = document.getElementById('categories-grid');

const flashcardContainer = document.getElementById('flashcard-container');
const flashcard = document.getElementById('flashcard');
const cardFront = document.getElementById('card-front');

const cardBack = document.getElementById('card-back');

const cardFrontText = document.getElementById('card-front-text');
const cardBackText = document.getElementById('card-back-text');
const cardFrontImg = document.getElementById('card-front-img');
const cardBackImg = document.getElementById('card-back-img');

const btnBack = document.getElementById('btn-back');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnFinish = document.getElementById('btn-finish');
const btnQuizBack = document.getElementById('btn-quiz-back');
const btnQuizContinue = document.getElementById('btn-quiz-continue');

const levelTitleEl = document.getElementById('current-level-title');
const categoryNameEl = document.getElementById('current-category-name');
const pageIndicatorEl = document.getElementById('page-indicator');
const quizCategoryNameEl = document.getElementById('quiz-category-name');
const quizBoardEl = document.getElementById('quiz-board');
const quizTargetsEl = document.getElementById('quiz-targets');
const quizTrayEl = document.getElementById('quiz-tray');
const quizProgressEl = document.getElementById('quiz-progress');
const quizResultModalEl = document.getElementById('quiz-result-modal');
const quizScoreValueEl = document.getElementById('quiz-score-value');
const quizScoreDetailsEl = document.getElementById('quiz-score-details');

function shuffleList(items) {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        const temp = shuffled[index];
        shuffled[index] = shuffled[swapIndex];
        shuffled[swapIndex] = temp;
    }

    return shuffled;
}

function resetFlashcardState() {
    flashcard.classList.remove('transition-transform-slow');
    flashcard.classList.remove('rotate-y-180');
    isFlipped = false;
}

function resetQuizState() {
    quizCards = [];
    quizBatches = [];
    currentQuizBatchIndex = 0;
    quizCorrectMatches = 0;
    quizMistakes = 0;
    quizSelectedSignId = null;
    quizTargetsEl.innerHTML = '';
    quizTrayEl.innerHTML = '';
    quizResultModalEl.classList.add('is-hidden');
    quizProgressEl.innerText = '0 / 9 matched';
}

function updateQuizProgress() {
    quizProgressEl.innerText = `${quizCorrectMatches} / ${quizCards.length} matched`;
}

function getQuizCardById(cardId) {
    return quizCards.find(card => card.id === cardId);
}

function clearSelectedSignCard() {
    quizSelectedSignId = null;
    document.querySelectorAll('.quiz-sign-card.is-selected').forEach(card => {
        card.classList.remove('is-selected');
    });
}

function removeSignCard(cardId) {
    const signCard = quizTrayEl.querySelector(`[data-sign-id="${cardId}"]`);
    if (signCard) {
        signCard.remove();
    }
}

function burnSignCard(cardId) {
    const signCard = quizTrayEl.querySelector(`[data-sign-id="${cardId}"]`);
    if (signCard) {
        signCard.classList.add('is-burned');
        signCard.draggable = false;
        signCard.setAttribute('aria-disabled', 'true');
        window.setTimeout(() => {
            signCard.remove();
        }, 250);
    }
}

function flashTargetState(targetCard, stateClass) {
    targetCard.classList.remove('quiz-target--correct', 'quiz-target--wrong');
    targetCard.classList.add(stateClass);
    if (stateClass === 'quiz-target--wrong') {
        window.setTimeout(() => {
            if (!targetCard.classList.contains('quiz-target--matched')) {
                targetCard.classList.remove('quiz-target--wrong');
            }
        }, 1100);
    }
}

function revealMatchedTarget(targetCard) {
    targetCard.classList.add('quiz-target--matched');
    targetCard.classList.remove('quiz-target--wrong');
}

function appendNextQuizBatch() {
    if (currentQuizBatchIndex >= quizBatches.length) return;

    const nextBatch = quizBatches[currentQuizBatchIndex];
    nextBatch.forEach(card => {
        const signButton = document.createElement('button');
        signButton.type = 'button';
        signButton.className = 'quiz-sign-card active-bounce';
        signButton.draggable = true;
        signButton.dataset.signId = String(card.id);
        signButton.dataset.quizId = String(card.id);
        signButton.style.backgroundColor = currentCategory.color;

        const signLabel = document.createElement('span');
        signLabel.className = 'quiz-sign-label';
        signLabel.innerText = card.word;
        signButton.appendChild(signLabel);

        signButton.addEventListener('click', () => {
            clearSelectedSignCard();
            quizSelectedSignId = card.id;
            signButton.classList.add('is-selected');
        });

        signButton.addEventListener('dragstart', (event) => {
            event.dataTransfer.setData('text/plain', String(card.id));
            event.dataTransfer.effectAllowed = 'move';
            clearSelectedSignCard();
        });

        quizTrayEl.appendChild(signButton);
    });

    currentQuizBatchIndex++;
}

function isQuizDeckExhausted() {
    return currentQuizBatchIndex >= quizBatches.length && quizTrayEl.children.length === 0;
}

function maybeRevealQuizScore() {
    if (!isQuizDeckExhausted()) return;
    completeQuiz();
}

function maybeLoadNextBatch() {
    const matchedTargetCount = quizTargetsEl.querySelectorAll('.quiz-target--matched').length;
    if (matchedTargetCount >= quizCards.length) {
        maybeRevealQuizScore();
        return;
    }

    if (quizTrayEl.children.length === 0) {
        appendNextQuizBatch();
        maybeRevealQuizScore();
    }
}

function handleCorrectMatch(targetCard, cardId) {
    const matchedCard = getQuizCardById(cardId);
    if (!matchedCard) return;

    quizCorrectMatches++;
    updateQuizProgress();
    revealMatchedTarget(targetCard);
    removeSignCard(cardId);
    clearSelectedSignCard();

    window.setTimeout(() => {
        maybeLoadNextBatch();
        maybeRevealQuizScore();
    }, 120);
}

function showWrongFeedback(targetCard) {
    quizMistakes++;
    flashTargetState(targetCard, 'quiz-target--wrong');
}

function attemptMatch(targetCard, cardId) {
    if (targetCard.classList.contains('quiz-target--matched')) return;

    const signCard = quizTrayEl.querySelector(`[data-sign-id="${cardId}"]`);
    if (signCard) {
        signCard.classList.remove('is-selected');
    }

    const targetId = Number(targetCard.dataset.quizId);
    if (targetId === cardId) {
        flashTargetState(targetCard, 'quiz-target--correct');
        handleCorrectMatch(targetCard, cardId);
        return;
    }

    showWrongFeedback(targetCard);
    burnSignCard(cardId);
    if (quizSelectedSignId === cardId) {
        clearSelectedSignCard();
    }

    window.setTimeout(() => {
        maybeLoadNextBatch();
        maybeRevealQuizScore();
    }, 300);
}

function renderQuizTargets() {
    quizTargetsEl.innerHTML = '';

    quizCards.forEach(card => {
        const targetButton = document.createElement('button');
        targetButton.type = 'button';
        targetButton.className = 'quiz-target-card';
        targetButton.dataset.quizId = String(card.id);
        targetButton.style.setProperty('--quiz-accent', currentCategory.color);

        const targetHint = document.createElement('div');
        targetHint.className = 'quiz-target-hint';
        targetButton.appendChild(targetHint);

        const targetImage = document.createElement('img');
        targetImage.className = 'quiz-target-image';
        targetImage.src = card.image;
        targetImage.alt = card.word;
        targetButton.appendChild(targetImage);

        targetButton.addEventListener('dragover', (event) => {
            event.preventDefault();
        });

        targetButton.addEventListener('drop', (event) => {
            event.preventDefault();
            const signId = Number(event.dataTransfer.getData('text/plain'));
            if (Number.isNaN(signId)) return;
            attemptMatch(targetButton, signId);
        });

        targetButton.addEventListener('click', () => {
            if (quizSelectedSignId === null) return;
            attemptMatch(targetButton, quizSelectedSignId);
        });

        quizTargetsEl.appendChild(targetButton);
    });
}

function openQuiz() {
    if (!currentCategory || isComingSoonLevel(currentCategory.id)) return;

    resetQuizState();
    
    const quizDeck = shuffleList(currentVocabList).slice(0, 9);
    
    quizCards = quizDeck.map((vocabItem, index) => ({
        id: index,
        word: vocabItem.en,
        image: assetPath(vocabItem.img),
    }));

    quizCategoryNameEl.innerText = currentCategory.name;
    renderQuizTargets();

    const shuffledAnswers = shuffleList(quizCards);
    
    quizBatches = [
        shuffleList(shuffledAnswers.slice(0, 3)),
        shuffleList(shuffledAnswers.slice(3, 6)),
        shuffleList(shuffledAnswers.slice(6, 9))
    ].filter(batch => batch.length > 0);

    homeView.classList.add('is-hidden');
    cardsView.classList.add('is-hidden');
    
    setTimeout(() => {
        quizView.classList.remove('is-hidden');
        appendNextQuizBatch();
    }, 200);
}

function completeQuiz() {
    const score = quizCorrectMatches;
    saveLevelScore(currentCategory.id, score);
    markLevelCompleted(currentCategory.id, score);

    quizScoreValueEl.innerText = `${score} / ${quizCards.length}`;
    quizScoreDetailsEl.innerText = `${score} correct matches • ${quizMistakes} mistake${quizMistakes === 1 ? '' : 's'}`;

    if (score >= 7) {
        quizScoreDetailsEl.innerText += '\nNext level unlocked.';
    } else {
        quizScoreDetailsEl.innerText += '\nYou need at least 7/9 to unlock the next level.';
    }

    quizResultModalEl.classList.remove('is-hidden');
}

function returnHome() {
    cardsView.classList.add('is-hidden');
    quizView.classList.add('is-hidden');
    btnFinish.classList.add('is-hidden');
    setTimeout(() => {
        homeView.classList.remove('is-hidden');
        renderHome();
        resetFlashcardState();
        resetQuizState();
    }, 200);
}

function returnFromQuizToHome() {
    quizResultModalEl.classList.add('is-hidden');
    returnHome();
}

function renderHome() {
    categoriesGrid.innerHTML = '';
    categoriesData.forEach(cat => {
        const unlocked = isLevelUnlocked(cat.id);
        const btn = document.createElement('button');
        btn.className = unlocked
            ? 'category-card active-bounce'
            : 'category-card category-card--locked';
        btn.type = 'button';
        btn.disabled = !unlocked;
        btn.setAttribute('aria-disabled', String(!unlocked));
        btn.style.backgroundColor = cat.color;
        btn.style.cursor = unlocked ? 'pointer' : 'not-allowed';
        
        const innerSquare = document.createElement('div');
        innerSquare.className = 'category-icon-wrapper';
        const categoryImg = document.createElement('img');
        categoryImg.src = assetPath(cat.img);
        categoryImg.alt = cat.name;
        categoryImg.className = 'category-icon-img';
        innerSquare.appendChild(categoryImg);
        
        const titleBlock = document.createElement('div');
        titleBlock.className = 'category-title-wrapper';
        titleBlock.innerHTML = `
            <span class="category-level">${cat.level}</span>
            <span class="category-name-text">${cat.name}</span>
        `;
        
        btn.appendChild(innerSquare);
        btn.appendChild(titleBlock);

        if (!unlocked) {
            const lockOverlay = document.createElement('div');
            lockOverlay.className = 'category-lock-overlay';
            lockOverlay.innerHTML = `
                <svg class="category-lock-icon" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
            `;
            btn.appendChild(lockOverlay);
        } else {
            btn.onclick = () => openCategory(cat);
        }

        categoriesGrid.appendChild(btn);
    });
}

function openCategory(category) {
    if (!isLevelUnlocked(category.id)) return;

    currentCategory = category;
    currentCardIndex = 0;
    isFlipped = false;
    resetQuizState();
    
    cardFront.style.backgroundColor = category.color;
    
    currentVocabList = vocabularyData[category.id] || vocabularyData['default']; 
    
    levelTitleEl.innerText = category.level;
    categoryNameEl.innerText = category.name;
    
    updateCardUI();
    
    homeView.classList.add('is-hidden');
    setTimeout(() => {
        cardsView.classList.remove('is-hidden');
    }, 200);
}

function goBack() {
    cardsView.classList.add('is-hidden');
    btnFinish.classList.add('is-hidden');
    setTimeout(() => {
        homeView.classList.remove('is-hidden');
        renderHome();
        resetQuizState();

        if (isFlipped) {
            flashcard.classList.remove('transition-transform-slow');
            flashcard.classList.remove('rotate-y-180');
            isFlipped = false;
        }
    }, 200);
}

function finishLevel() {
    openQuiz();
}

function updateCardUI() {
    const currentWord = currentVocabList[currentCardIndex];
    
    if(isFlipped) {
        flashcard.classList.remove('rotate-y-180');
        isFlipped = false;
        
        setTimeout(() => {
            populateCardContent(currentWord);
        }, 300); 
    } else {
        populateCardContent(currentWord);
    }
}

function populateCardContent(currentWord) {
    cardFrontText.innerText = currentWord.en;
    cardBackText.innerText = currentWord.id;
    
    cardFrontImg.src = assetPath(currentWord.img);
    cardBackImg.src = assetPath(currentWord.backImg || currentWord.img);
    
    pageIndicatorEl.innerText = `${currentCardIndex + 1} / ${currentVocabList.length}`;
    
    const isLastCard = currentCardIndex === currentVocabList.length - 1;
    const showFinish = isLastCard && currentCategory && !isComingSoonLevel(currentCategory.id);

    currentCardIndex === 0 ? btnPrev.classList.add('disabled') : btnPrev.classList.remove('disabled');
    isLastCard ? btnNext.classList.add('disabled') : btnNext.classList.remove('disabled');

    if (showFinish) {
        btnFinish.innerText = 'Start Quiz';
        btnFinish.classList.remove('is-hidden');
    } else {
        btnFinish.innerText = 'Finish';
        btnFinish.classList.add('is-hidden');
    }
    
    flashcard.classList.add('transition-transform-slow');
}

function flipCard() {
    isFlipped = !isFlipped;
    if (isFlipped) {
        flashcard.classList.add('rotate-y-180');
    } else {
        flashcard.classList.remove('rotate-y-180');
    }
}

function nextCard() {
    if (currentCardIndex < currentVocabList.length - 1) {
        currentCardIndex++;
        updateCardUI();
    }
}

function prevCard() {
    if (currentCardIndex > 0) {
        currentCardIndex--;
        updateCardUI();
    }
}

btnBack.addEventListener('click', goBack);
btnFinish.addEventListener('click', finishLevel);
btnQuizBack.addEventListener('click', () => {
    quizView.classList.add('is-hidden');
    setTimeout(() => {
        cardsView.classList.remove('is-hidden');
    }, 200);
});
btnQuizContinue.addEventListener('click', returnFromQuizToHome);
flashcardContainer.addEventListener('click', flipCard);
btnNext.addEventListener('click', (e) => { e.stopPropagation(); nextCard(); });
btnPrev.addEventListener('click', (e) => { e.stopPropagation(); prevCard(); });

document.addEventListener('keydown', (e) => {
    if (!cardsView.classList.contains('is-hidden')) {
        if (e.key === 'ArrowRight') nextCard();
        if (e.key === 'ArrowLeft') prevCard();
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            flipCard();
        }
        if (e.key === 'Escape') goBack();
        return;
    }

    if (!quizView.classList.contains('is-hidden') && e.key === 'Escape') {
        returnHome();
    }
});

renderHome();
window.addEventListener('pageshow', () => {
    renderHome();
});