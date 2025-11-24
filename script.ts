// script.ts (โค้ดสุดท้าย: Global Script ที่สะอาดและทำงานได้)

// 1. ประกาศ Global Interface เพื่อให้ VS Code (TypeScript) รู้จักฟังก์ชันเหล่านี้ (กำจัดสีแดง)
declare global {
    interface Window {
        backToMenu: () => void;
        showCreditsPage: () => void;
        updateMaxQuestions: () => void;
        showGameMenu: () => void;
        showGamePage: () => void;
        nextQuestion: () => void;
        showAnswer: (fromTimer?: boolean) => void;
    }
}

// Define the structure for a question object
interface Question {
    q: string; // Path to question image
    a: string; // Path to answer image
}

// Type definitions for the question sets
interface QuestionSets {
    easy: Question[];
    medium: Question[];
    hard: Question[];
    [key: string]: Question[]; 
}

// Global Variables
let current: number = 0;
let total: number = 0;
let shuffled: Question[] = [];
let timer: number = 180; // 3 minutes in seconds
let timerInterval: number | null = null; 

const difficultyNames: { [key: string]: string } = {
    'easy': 'ง่าย',
    'medium': 'ปานกลาง',
    'hard': 'ยาก',
    'mixed': 'สุ่ม (ทั้งหมด)'
};

// โจทย์เฉพาะ "คณิตศาสตร์"
const questionSets: QuestionSets = {
  easy:[
    {q:"MeQimages/math/easy/q1.png",a:"MeQimages/math/easy/a1.png"},
    {q:"MeQimages/math/easy/q2.png",a:"MeQimages/math/easy/a2.png"},
    {q:"MeQimages/math/easy/q3.png",a:"MeQimages/math/easy/a3.png"}
  ],
  medium:[
    {q:"MeQimages/math/medium/q1.png",a:"MeQimages/math/medium/a1.png"},
    {q:"MeQimages/math/medium/q2.png",a:"MeQimages/math/medium/a2.png"},
    {q:"MeQimages/math/medium/q3.png",a:"MeQimages/math/medium/a3.png"}
  ],
  
  hard:[
    {q:"MeQimages/math/hard/q1.png",a:"MeQimages/math/hard/a1.png"},
  ]
  
};

// Helper function เพื่อให้การเข้าถึง Element ปลอดภัยขึ้นด้วย TypeScript
function getElement<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Element with ID "${id}" not found.`);
    }
    return element as T;
}

function hideAll(): void {
    getElement('mainMenu').style.display='none';
    getElement('creditsPage').style.display='none';
    getElement('gameMenuPage').style.display='none';
    getElement('gamePage').style.display='none';
}

// กำหนดฟังก์ชันเข้าสู่ Global Scope โดยใช้ window.functionName โดยตรง
window.backToMenu = function(): void {
    hideAll(); 
    getElement('mainMenu').style.display='block'; 
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

window.showCreditsPage = function(): void {
    hideAll(); 
    getElement('creditsPage').style.display='block';
}

// ฟังก์ชันสำหรับอัปเดตค่า Max ของจำนวนคำถาม และแสดงข้อความ Error
window.updateMaxQuestions = function(): void {
    const difficultySelect = getElement<HTMLSelectElement>('difficulty');
    const numInput = getElement<HTMLInputElement>('numQuestions');
    const errorMsg = getElement<HTMLDivElement>('errorMsg');
    
    const difficulty: string = difficultySelect.value;
    let pool: Question[] = [];

    if (difficulty === 'mixed') {
        pool = [...questionSets.easy, ...questionSets.medium, ...questionSets.hard];
    } else {
        pool = questionSets[difficulty] || [];
    }
    
    let maxQuestions: number = pool.length;
    
    // กำหนดค่า max และ min ให้กับช่อง input
    numInput.setAttribute('max', String(maxQuestions));
    numInput.setAttribute('min', '1');

    const currentValue: number = parseInt(numInput.value);
    
    // ตรวจสอบและแสดงข้อความผิดพลาด
    if (currentValue > maxQuestions) {
        const levelName: string = difficultyNames[difficulty] || difficulty;
        const errorMessage: string = `ไม่สามารถทำตามคำร้องของคุณได้เนื่องจาก โจทย์ในระดับ <b>${levelName}</b> มีเพียงแค่ <b>${maxQuestions}</b> ข้อในตอนนี้`;
        errorMsg.innerHTML = errorMessage;
        numInput.value = String(maxQuestions); // บังคับปรับค่าใน Input ให้เป็นค่า Max
    } else if (currentValue < 1 || isNaN(currentValue)) {
        errorMsg.innerHTML = 'จำนวนคำถามต้องมีอย่างน้อย 1 ข้อ';
    } else {
        errorMsg.innerHTML = '';
    }
}

window.showGameMenu = function(): void {
    hideAll(); 
    getElement('gameMenuPage').style.display='block';
    window.updateMaxQuestions(); 
}

function shuffle(array: Question[]): Question[] {
  for(let i = array.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function startTimer(): void {
  if (timerInterval !== null) {
      clearInterval(timerInterval);
  }
  timer = 180;
  updateTimerDisplay();
  
  // Use Type assertion for setInterval return value
  timerInterval = setInterval(() => {
    timer--;
    updateTimerDisplay();
    if(timer <= 0){
      if (timerInterval !== null) {
          clearInterval(timerInterval);
      }
      alert("⏰ หมดเวลา!");
      window.showAnswer(true);
    }
  }, 1000) as unknown as number; 
}

function updateTimerDisplay(): void {
  let minutes: number = Math.floor(timer / 60);
  let seconds: number = timer % 60;
  getElement<HTMLDivElement>('timer').textContent = `เวลา: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

window.showGamePage = function(): void {
  
  const numInput = getElement<HTMLInputElement>('numQuestions');
  const difficulty = getElement<HTMLSelectElement>('difficulty').value;
  let pool: Question[] = [];

  if(difficulty === 'mixed'){
    pool = [...questionSets.easy, ...questionSets.medium, ...questionSets.hard];
  } else {
    pool = questionSets[difficulty] || [];
  }
  let maxQuestions: number = pool.length;
  let selectedNum: number = parseInt(numInput.value);

  // **** ส่วนที่แก้ไข: ลบ alert() ออก ****
  if (selectedNum > maxQuestions || selectedNum < 1 || isNaN(selectedNum)) {
      window.updateMaxQuestions(); 
      return; 
  }
  // **********************************
  
  hideAll();
  getElement('gamePage').style.display='block';
  total = selectedNum;
  
  shuffled = shuffle(pool).slice(0, total);
  current = -1; // เริ่มที่ -1 เพราะ nextQuestion จะเพิ่มเป็น 0 ในการเรียกครั้งแรก
  window.nextQuestion();
}

window.nextQuestion = function(): void {
  
  current++; // เพิ่มจำนวนข้อที่นี่เท่านั้น
  
  if(current >= total){
    if (timerInterval !== null) {
        clearInterval(timerInterval); 
    }
    alert(`🎉 จบเกม!`);
    window.backToMenu();
    return;
  }
  
  const q: Question = shuffled[current];
  getElement<HTMLImageElement>('questionImg').src = q.q;
  getElement<HTMLDivElement>('question').style.display = 'block';
  getElement<HTMLDivElement>('answer').style.display = 'none';
  getElement<HTMLButtonElement>('showAnswerBtn').style.display = 'inline-block';
  getElement<HTMLButtonElement>('nextBtn').style.display = 'none';
  getElement<HTMLDivElement>('progress').textContent = `ข้อที่ ${current + 1}/${total}`;
  startTimer();
}

window.showAnswer = function(fromTimer: boolean = false): void {
  const q: Question = shuffled[current];
  getElement<HTMLImageElement>('answerImg').src = q.a;
  getElement<HTMLDivElement>('question').style.display = 'none';
  getElement<HTMLDivElement>('answer').style.display = 'block';
  getElement<HTMLButtonElement>('showAnswerBtn').style.display = 'none';
  getElement<HTMLButtonElement>('nextBtn').style.display = 'inline-block';
  
  if (timerInterval !== null) {
      clearInterval(timerInterval);
  }
}

// ** ส่วนสุดท้าย: ต้องมีการ export ว่างเปล่า เพื่อให้ declare global ทำงานได้ **
export {}; // <- **สำคัญมากสำหรับ VS Code**