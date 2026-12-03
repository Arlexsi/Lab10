
let payouts = { "⭐": 8, "🌙": 12, "🔮": 16, "💎": 20 };
let pictures = Object.keys(payouts);

let balance = 500;    // гривні
let bet = 10;         // ставка (10 - 100)
let spinning = false;
let player = "";
let current = [];     // що зараз видно на барабанах

let rows = 26;                          // скільки картинок у стрічці барабана
let end = ((rows - 3) / rows) * 100;    // на скільки % зсунути стрічку


function $(id) {
  return document.getElementById(id);
}

let strips = document.querySelectorAll(".strip");
let message = $("message");
let spinBtn = $("spinBtn");
let resetBtn = $("resetBtn");
let betMinus = $("betMinus");
let betPlus = $("betPlus");



//імя
function askName() {
  let text = prompt("Введіть ваше ім'я (2-15 літер):");
  while (text !== null && !/^[A-Za-zА-Яа-яІіЇїЄєҐґ' -]{2,15}$/.test(text.trim())) {
    text = prompt("Помилка! Лише літери, від 2 до 15 символів. Спробуйте ще раз:");
  }
  if (text === null) {
    return "Гостя";
  }
  return text.trim();
}




// ---------- картинки ----------

function pick(a, b) {
  let p = pictures[Math.floor(Math.random() * pictures.length)];
  while (p === a || p === b) {
    p = pictures[Math.floor(Math.random() * pictures.length)];
  }
  return p;
}




function makeColumn() {
  let mid = pick();
  let top = pick(mid);
  let bottom = pick(mid, top);
  return [top, mid, bottom];
}



function fillStrip(col, old, now) {
  let html = "";
  for (let i = 0; i < rows; i++) {
    let symbol = pick();
    if (i < 3) {
      symbol = old[i];
    }
    if (i >= rows - 3) {
      symbol = now[i - (rows - 3)];
    }
    html = html + '<div class="sym">' + symbol + "</div>";
  }
  strips[col].innerHTML = html;
  strips[col].style.height = (rows / 3) * 100 + "%";
}


// показати слоти
function showStart() {
  for (let col = 0; col < 3; col++) {
    current[col] = makeColumn();
    fillStrip(col, current[col], current[col]);
    strips[col].style.transition = "none";
    strips[col].style.transform = "translateY(-" + end + "%)";
  }
}




// гроші 
function updateScreen() {
  while (bet > balance && bet > 10) {
    bet = bet - 10;
  }

  $("balance").textContent = balance + " ₴";
  $("bet").textContent = bet;





  //стоп кнопки
  spinBtn.disabled = spinning;
  betMinus.disabled = spinning;
  betPlus.disabled = spinning;

  localStorage.setItem("casino_" + player, balance);
}

function changeBet(step) {
  let newBet = bet + step;
  if (!spinning && newBet >= 10 && newBet <= 100 && newBet <= balance) {
    bet = newBet;
    updateScreen();
  }
}

function checkGameOver() {
  if (balance < 10) {
    message.textContent = "💔 Гривні закінчились, " + player + "!";
    spinBtn.classList.add("hidden");
    resetBtn.classList.remove("hidden");
  }
}




//деп
function spin() {
  if (spinning || bet > balance) {
    return;
  }

  balance = balance - bet;
  spinning = true;
  $("lastWin").textContent = "0";
  message.textContent = "Крутимо... 🎰";
  updateScreen();

  let result = [makeColumn(), makeColumn(), makeColumn()];
  let win = bet;   // запам'ятовуємо ставку для виграшу

  for (let col = 0; col < 3; col++) {
    let strip = strips[col];
    let seconds = 2 + col * 0.6;   

    fillStrip(col, current[col], result[col]);
    strip.style.transition = "none";
    strip.style.transform = "translateY(0)";
    strip.offsetHeight;  

    strip.classList.add("blur");
    strip.style.transition = "transform " + seconds + "s cubic-bezier(0.2, 0.8, 0.25, 1)";
    strip.style.transform = "translateY(-" + end + "%)";
    strip.ontransitionend = function () {
      strip.classList.remove("blur");
    };

    current[col] = result[col];
  }

  setTimeout(function () {
    finishSpin(result, win);
  }, 3300);
}

function finishSpin(result, usedBet) {
  spinning = false;





  // перевірка 
  let a = result[0][1];
  let b = result[1][1];
  let c = result[2][1];

  if (a === b && b === c) {
    let prize = usedBet * payouts[a];
    balance = balance + prize;
    $("lastWin").textContent = prize;
    message.textContent = "🎉 " + player + ", перемога! +" + prize + " ₴";
    for (let col = 0; col < 3; col++) {
      strips[col].children[rows - 2].classList.add("win");
    }
  } else if (a === b || b === c || a === c) {
    message.textContent = "Майже! 😮 Спробуй ще раз";
  } else {
    message.textContent = "Не пощастило... Крути ще 💫";
  }

  updateScreen();
  checkGameOver();
}





// знову
function resetGame() {
  balance = 500;
  bet = 10;

  resetBtn.classList.add("hidden");
  spinBtn.classList.remove("hidden");
  message.textContent = "Нова гра! Обери ставку";
  $("lastWin").textContent = "0";
  showStart();
  updateScreen();
}



// початок

player = askName();
$("hello").textContent = "Привіт, " + player + "! 🎰";









// таблиця
let text = "Ряд по центру: ";
for (let i = 0; i < pictures.length; i++) {
  text = text + pictures[i] + " ×" + payouts[pictures[i]] + "  ";
}
$("note").textContent = text;

let saved = Number(localStorage.getItem("casino_" + player));
if (saved >= 10) {
  balance = saved;
}

showStart();
updateScreen();
checkGameOver();

spinBtn.onclick = spin;
resetBtn.onclick = resetGame;
betMinus.onclick = function () { changeBet(-10); };
betPlus.onclick = function () { changeBet(10); };