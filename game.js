const namesA = ["Антон Романов", "Илья Соколов", "Максим Лебедев", "Олег Морозов", "Павел Громов", "Артём Беляев", "Денис Крылов"];
const namesB = ["Мария Лебедева", "Елена Соколова", "Анна Морозова", "Ольга Романова", "Вера Громова", "Дарья Беляева", "Ксения Крылова"];
const skins = ["#bd9e7f", "#d1b89a", "#9f7b62", "#c8aa91"];
const hairs = ["#352d27", "#171917", "#715641", "#302016", "#aaa89d"];
const shirts = ["#252923", "#56594f", "#303946", "#61584d"];
const nationalities = ["российская", "белорусская", "казахская", "армянская", "узбекская"];

let night = 1;
let score = 0;
let processed = 0;
let quota = 5;
let current = null;
let archive = [];
let started = false;

const $ = (id) => document.getElementById(id);

function randomFrom(list) { return list[Math.floor(Math.random() * list.length)]; }
function randomDate() {
  const year = 1972 + Math.floor(Math.random() * 28);
  const month = 1 + Math.floor(Math.random() * 12);
  const day = 1 + Math.floor(Math.random() * 28);
  return `${String(day).padStart(2,"0")}.${String(month).padStart(2,"0")}.${year}`;
}
function makeId() { return `${Math.floor(100000 + Math.random() * 900000)}-${String(Math.floor(10 + Math.random() * 89))}`; }
function randomPhone() {
  return `+7 ${Math.floor(900 + Math.random() * 99)} ${String(Math.floor(100 + Math.random() * 900))}-${String(Math.floor(10 + Math.random() * 89)).padStart(2,"0")}-${String(Math.floor(10 + Math.random() * 89)).padStart(2,"0")}`;
}
function randomAge() { return 21 + Math.floor(Math.random() * 38); }

function makeArchive() {
  archive = [];
  for (let i = 0; i < 6; i++) {
    archive.push({
      id: makeId(),
      a: {
        name: namesA[i],
        date: randomDate(),
        age: randomAge(),
        nationality: randomFrom(nationalities),
        phone: randomPhone(),
        sex: "М",
        skin: randomFrom(skins),
        hair: randomFrom(hairs),
        shirt: randomFrom(shirts)
      },
      b: {
        name: namesB[i],
        date: randomDate(),
        age: randomAge(),
        nationality: randomFrom(nationalities),
        phone: randomPhone(),
        sex: "Ж",
        skin: randomFrom(skins),
        hair: randomFrom(hairs),
        shirt: randomFrom(shirts)
      }
    });
  }
}

function portraitHTML(person) {
  return `<div class="portrait" style="--skin:${person.skin};--hair:${person.hair};--shirt:${person.shirt}">
    <span class="body"></span><span class="hair"></span><span class="head"></span>
  </div>`;
}

function personHTML(person, pairId) {
  return `${portraitHTML(person)}<div class="person-info">
    <small>ФИО</small><strong>${person.name}</strong>
    <small>Дата рождения · возраст</small><b>${person.date} · ${person.age} лет</b>
    <small>Национальность</small><b>${person.nationality}</b>
    <small>Телефон</small><b>${person.phone}</b>
    <small>Общий ID пары</small><b>${pairId}</b>
  </div>`;
}

function makeCase() {
  const pair = randomFrom(archive);
  const valid = Math.random() > 0.42;
  let anomaly = "";
  let submittedId = pair.id;

  const submittedA = { ...pair.a };
  const submittedB = { ...pair.b };

  if (!valid) {
    const kind = Math.floor(Math.random() * 6);
    if (kind === 0) {
      anomaly = "Имя не совпадает с картой";
      submittedB.name = "Анна " + randomFrom(["Романова", "Соколова", "Лебедева"]);
    }
    if (kind === 1) {
      anomaly = "Дата рождения не совпадает";
      submittedA.date = randomDate();
      submittedA.age = randomAge();
    }
    if (kind === 2) {
      anomaly = "Общий ID пары подменён";
      submittedId = makeId();
    }
    if (kind === 3) {
      anomaly = "Возраст указан неверно";
      submittedA.age = submittedA.age + (Math.random() > 0.5 ? 1 : -1);
    }
    if (kind === 4) {
      anomaly = "Национальность не совпадает";
      submittedB.nationality = randomFrom(nationalities.filter(value => value !== submittedB.nationality));
    }
    if (kind === 5) {
      anomaly = "Номер телефона подменён";
      submittedB.phone = randomPhone();
    }
  }

  return { a: submittedA, b: submittedB, realA: pair.a, realB: pair.b, pairId: submittedId, realPairId: pair.id, valid, anomaly };
}

function renderCase() {
  current = makeCase();
  $("personA").innerHTML = personHTML(current.a, current.pairId);
  $("personB").innerHTML = personHTML(current.b, current.pairId);
  $("pairId").textContent = current.pairId;
  $("formStatus").textContent = "НА ПРОВЕРКЕ";
  $("incomingDoc").classList.remove("exit");
  $("rejectBtn").disabled = false;
  $("stampBtn").disabled = false;
  renderQueue();
}

function renderQueue() {
  const dots = $("queueDots");
  dots.innerHTML = "";
  for (let i = 0; i < quota; i++) {
    const dot = document.createElement("i");
    if (i < processed) dot.className = "done";
    if (i === processed) dot.className = "current";
    dots.appendChild(dot);
  }
}

function renderArchive(filter = "") {
  const list = $("archiveList");
  const query = filter.trim().toLowerCase();
  const rows = archive.filter(pair => `${pair.id} ${pair.a.name} ${pair.b.name}`.toLowerCase().includes(query));
  list.innerHTML = rows.length ? rows.map(pair => `<div class="archive-pair">
    <div class="pair-head"><span>ОБЩИЙ ID ПАРЫ</span><strong>${pair.id}</strong></div>
    <div class="archive-person">
      ${portraitHTML(pair.a)}
      <div><strong>${pair.a.name}</strong>
        <small>${pair.a.sex} · ${pair.a.date} · ${pair.a.age} лет</small>
        <small>${pair.a.nationality}</small>
        <small>${pair.a.phone}</small>
      </div>
    </div>
    <div class="archive-person">
      ${portraitHTML(pair.b)}
      <div><strong>${pair.b.name}</strong>
        <small>${pair.b.sex} · ${pair.b.date} · ${pair.b.age} лет</small>
        <small>${pair.b.nationality}</small>
        <small>${pair.b.phone}</small>
      </div>
    </div>
  </div>`).join("") : `<p class="no-results">ПАРА ПО ЭТОМУ ID НЕ НАЙДЕНА</p>`;
}

function resolveCase(answer) {
  if (!started || !current) return;
  const correct = answer === current.valid;
  if (correct) {
    score++;
    showAlert(answer ? "РЕГИСТРАЦИЯ ПОДТВЕРЖДЕНА" : "ЗАЯВЛЕНИЕ ОТКЛОНЕНО КОРРЕКТНО", "good");
  } else {
    showAlert("ОШИБКА ОПЕРАТОРА · ФАЙЛ ПОМЕЧЕН", "bad");
    $("game").classList.add("flash");
    setTimeout(() => $("game").classList.remove("flash"), 450);
  }

  $("rejectBtn").disabled = true;
  $("stampBtn").disabled = true;
  $("incomingDoc").classList.add("exit");
  processed++;
  $("processed").textContent = processed;

  setTimeout(() => {
    if (processed >= quota) {
      $("endShift").disabled = false;
      showAlert("ОЧЕРЕДЬ ЗАКОНЧЕНА");
    } else {
      renderCase();
    }
  }, 700);
}

function showAlert(text) {
  const el = $("alert");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(showAlert.timer);
  showAlert.timer = setTimeout(() => el.classList.remove("show"), 1800);
}

function openArchive() {
  if (!started) return;
  if (current) $("archiveSearch").value = current.pairId;
  renderArchive($("archiveSearch").value);
  $("archiveOverlay").classList.add("open");
  $("game").classList.add("computer-view");
  $("archiveOverlay").setAttribute("aria-hidden", "false");
}
function closeArchive() {
  $("archiveOverlay").classList.remove("open");
  $("game").classList.remove("computer-view");
  $("archiveOverlay").setAttribute("aria-hidden", "true");
}

function startShift() {
  started = true;
  $("intro").classList.add("hidden");
  makeArchive();
  processed = 0;
  score = 0;
  quota = 5;
  $("processed").textContent = "0";
  $("quota").textContent = quota;
  $("nightLabel").textContent = `НОЧЬ ${night}`;
  $("endShift").disabled = true;
  renderCase();
}

function endShift() {
  started = false;
  const accuracy = Math.round(score / quota * 100);
  $("resultKicker").textContent = `ТОЧНОСТЬ ${accuracy}%`;
  $("resultTitle").textContent = accuracy >= 80 ? "УТРО" : "НЕЧТО НЕ СОГЛАСИЛОСЬ";
  $("resultText").textContent = accuracy >= 80
    ? "Смена завершена. Документы печати хранятся в ящике для утреннего отдела. За окном уже сереет."
    : "Система отмечает нарушения протокола. На входе слышны шаги — хотя служба закончилась.";
  $("resultScreen").classList.add("open");
  if (accuracy < 80) $("game").classList.add("alarm");
}

function restart() {
  night++;
  $("resultScreen").classList.remove("open");
  $("game").classList.remove("alarm","flicker");
  startShift();
}

$("startBtn").addEventListener("click", startShift);
$("restartBtn").addEventListener("click", restart);
$("openArchive").addEventListener("click", openArchive);
$("closeArchive").addEventListener("click", closeArchive);
$("archiveOverlay").addEventListener("click", (e) => { if (e.target === $("archiveOverlay")) closeArchive(); });
$("searchBtn").addEventListener("click", () => renderArchive($("archiveSearch").value));
$("archiveSearch").addEventListener("input", () => renderArchive($("archiveSearch").value));
$("rejectBtn").addEventListener("click", () => resolveCase(false));
$("stampBtn").addEventListener("click", () => resolveCase(true));
$("endShift").addEventListener("click", endShift);

document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "f") resolveCase(false);
  if (e.key.toLowerCase() === "j") resolveCase(true);
  if (e.key === "Escape") closeArchive();
});

let clockMinutes = 137;
setInterval(() => {
  if (!started) return;
  clockMinutes = (clockMinutes + 1) % 1440;
  const h = String(Math.floor(clockMinutes / 60)).padStart(2,"0");
  const m = String(clockMinutes % 60).padStart(2,"0");
  $("clock").textContent = `${h}:${m}`;
  if (Math.random() > 0.91) {
    $("game").classList.add("flicker");
    setTimeout(() => $("game").classList.remove("flicker"), 550);
  }
}, 7000);

makeArchive();
renderArchive();
