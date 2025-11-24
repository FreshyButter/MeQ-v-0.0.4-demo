"use strict";
// script.ts (ไฟล์ที่แก้ไขแล้ว)
let current = 0;
let total = 0;
let shuffled = [];
let timer = 180; // 3 minutes in seconds
let timerInterval = null;
const difficultyNames = {
    'easy': 'ง่าย',
    'medium': 'ปานกลาง',
    'hard': 'ยาก',
    'mixed': 'สุ่ม (ทั้งหมด)'
};
// โจทย์เฉพาะ "คณิตศาสตร์"
const questionSets = {
    easy: [
        { q: "MeQimages/math/easy/q1.png", a: "MeQimages/math/easy/a1.png" },
        { q: "MeQimages/math/easy/q2.png", a: "MeQimages/math/easy/a2.png" },
        { q: "MeQimages/math/easy/q3.png", a: "MeQimages/math/easy/a3.png" },

    ],
    medium: [
        { q: "MeQimages/math/medium/q1.png", a: "MeQimages/math/medium/a1.png" },
        { q: "MeQimages/math/medium/q2.png", a: "MeQimages/math/medium/a2.png" },
        { q: "MeQimages/math/medium/q3.png", a: "MeQimages/math/medium/a3.png" },
    ],
    hard: [
        { q: "MeQimages/math/hard/q1.png", a: "MeQimages/math/hard/a1.png" },
    ]
};
// Helper function เพื่อให้การเข้าถึง Element ปลอดภัยขึ้นด้วย TypeScript
function getElement(id) {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Element with ID "${id}" not found.`);
    }
    return element;
}
function hideAll() {
    getElement('mainMenu').style.display = 'none';
    getElement('creditsPage').style.display = 'none';
    getElement('gameMenuPage').style.display = 'none';
    getElement('gamePage').style.display = 'none';
}
// 2. ใช้ window.functionName โดยตรง (แทน window as any)
window.backToMenu = function () {
    hideAll();
    getElement('mainMenu').style.display = 'block';
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
};
window.showCreditsPage = function () {
    hideAll();
    getElement('creditsPage').style.display = 'block';
};
// ฟังก์ชันสำหรับอัปเดตค่า Max ของจำนวนคำถาม และแสดงข้อความ Error
window.updateMaxQuestions = function () {
    const difficultySelect = getElement('difficulty');
    const numInput = getElement('numQuestions');
    const errorMsg = getElement('errorMsg');
    const difficulty = difficultySelect.value;
    let pool = [];
    if (difficulty === 'mixed') {
        pool = [...questionSets.easy, ...questionSets.medium, ...questionSets.hard];
    }
    else {
        pool = questionSets[difficulty] || [];
    }
    let maxQuestions = pool.length;
    // 2. กำหนดค่า max และ min ให้กับช่อง input
    numInput.setAttribute('max', String(maxQuestions));
    numInput.setAttribute('min', '1');
    const currentValue = parseInt(numInput.value);
    // 3. ตรวจสอบและแสดงข้อความผิดพลาด
    if (currentValue > maxQuestions) {
        const levelName = difficultyNames[difficulty] || difficulty;
        const errorMessage = `ไม่สามารถทำตามคำร้องของคุณได้เนื่องจาก โจทย์ในระดับ <b>${levelName}</b> มีเพียงแค่ <b>${maxQuestions}</b> ข้อในตอนนี้`;
        errorMsg.innerHTML = errorMessage;
        numInput.value = String(maxQuestions); // บังคับปรับค่าใน Input ให้เป็นค่า Max
    }
    else if (currentValue < 1 || isNaN(currentValue)) {
        errorMsg.innerHTML = 'จำนวนคำถามต้องมีอย่างน้อย 1 ข้อ';
    }
    else {
        errorMsg.innerHTML = '';
    }
};
window.showGameMenu = function () {
    hideAll();
    getElement('gameMenuPage').style.display = 'block';
    window.updateMaxQuestions();
};
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
function startTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
    }
    timer = 180;
    updateTimerDisplay();
    // Use Type assertion for setInterval return value
    timerInterval = setInterval(() => {
        timer--;
        updateTimerDisplay();
        if (timer <= 0) {
            if (timerInterval !== null) {
                clearInterval(timerInterval);
            }
            alert("⏰ หมดเวลา!");
            window.showAnswer(true);
        }
    }, 1000);
}
function updateTimerDisplay() {
    let minutes = Math.floor(timer / 60);
    let seconds = timer % 60;
    getElement('timer').textContent = `เวลา: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}
window.showGamePage = function () {
    const numInput = getElement('numQuestions');
    const difficulty = getElement('difficulty').value;
    let pool = [];
    if (difficulty === 'mixed') {
        pool = [...questionSets.easy, ...questionSets.medium, ...questionSets.hard];
    }
    else {
        pool = questionSets[difficulty] || [];
    }
    let maxQuestions = pool.length;
    let selectedNum = parseInt(numInput.value);
    // **** ส่วนที่แก้ไข: ลบ alert() ออก ****
    if (selectedNum > maxQuestions || selectedNum < 1 || isNaN(selectedNum)) {
        window.updateMaxQuestions();
        return;
    }
    // **********************************
    hideAll();
    getElement('gamePage').style.display = 'block';
    total = selectedNum;
    shuffled = shuffle(pool).slice(0, total);
    current = -1; // เริ่มที่ -1 เพราะ nextQuestion จะเพิ่มเป็น 0 ในการเรียกครั้งแรก
    window.nextQuestion();
};
window.nextQuestion = function () {
    current++; // เพิ่มจำนวนข้อที่นี่เท่านั้น
    if (current >= total) {
        if (timerInterval !== null) {
            clearInterval(timerInterval);
        }
        alert(`🎉 จบเกม!`);
        window.backToMenu();
        return;
    }
    const q = shuffled[current];
    getElement('questionImg').src = q.q;
    getElement('question').style.display = 'block';
    getElement('answer').style.display = 'none';
    getElement('showAnswerBtn').style.display = 'inline-block';
    getElement('nextBtn').style.display = 'none';
    getElement('progress').textContent = `ข้อที่ ${current + 1}/${total}`;
    startTimer();
};
window.showAnswer = function (fromTimer = false) {
    const q = shuffled[current];
    getElement('answerImg').src = q.a;
    getElement('question').style.display = 'none';
    getElement('answer').style.display = 'block';
    getElement('showAnswerBtn').style.display = 'none';
    getElement('nextBtn').style.display = 'inline-block';
    if (timerInterval !== null) {
        clearInterval(timerInterval);
    }
};
