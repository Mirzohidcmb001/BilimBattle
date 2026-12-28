
let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let answered = false;
let currentCategory = "";

let player = JSON.parse(localStorage.getItem("bb_player") || "null");

function startQuiz(category) {
    if (!questionData[category]) return;

    currentCategory = category;

    const age = player?.age || 18;

    let pool = questionData[category].filter(q => {
        if (age <= 12) return q[3] === "easy";
        if (age <= 15) return q[3] !== "hard";
        return true;
    });

    if (pool.length < 20) pool = questionData[category];

    currentQuestions = [...pool]
        .sort(() => Math.random() - 0.5)
        .slice(0, 20);

    currentIndex = 0;
    score = 0;

    document.getElementById("quiz").style.display = "block";
    showQuestion();

    document.getElementById("quiz").scrollIntoView({
        behavior: "smooth"
    });
}

function showQuestion() {
    answered = false;

    const q = currentQuestions[currentIndex];

    document.getElementById("quiz-category").textContent =
        currentCategory.toUpperCase();

    document.getElementById("quiz-counter").textContent =
        `${currentIndex + 1} / 20`;

    document.getElementById("quiz-progress").style.width =
        `${((currentIndex + 1) / 20) * 100}%`;

    document.getElementById("quiz-question").textContent = q[0];

    document.getElementById("quiz-feedback").textContent = "";

    document.getElementById("quiz-points").textContent =
        `🏆 ${score} ochko`;

    const container = document.getElementById("quiz-answers");
    container.innerHTML = "";

    q[1].forEach((answer, index) => {
        const button = document.createElement("button");

        button.textContent = `${String.fromCharCode(65 + index)}. ${answer}`;

        button.onclick = () => checkAnswer(index);

        container.appendChild(button);
    });

    document.getElementById("next-question").hidden = true;
}

function checkAnswer(selected) {
    if (answered) return;

    answered = true;

    const q = currentQuestions[currentIndex];
    const buttons = document.querySelectorAll(".quiz-answers button");

    const points = {
        easy: 10,
        medium: 20,
        hard: 30
    };

    buttons.forEach((button, index) => {
        button.disabled = true;

        if (index === q[2]) {
            button.classList.add("correct");
        } else if (index === selected) {
            button.classList.add("wrong");
        }
    });

    if (selected === q[2]) {
        score += points[q[3]];

        document.getElementById("quiz-feedback").textContent =
            `✅ To‘g‘ri javob! +${points[q[3]]} ochko`;
    } else {
        document.getElementById("quiz-feedback").textContent =
            `❌ Noto‘g‘ri. To‘g‘ri javob: ${q[1][q[2]]}`;
    }

    document.getElementById("quiz-points").textContent =
        `🏆 ${score} ochko`;

    document.getElementById("next-question").hidden = false;
}

function nextQuestion() {
    currentIndex++;

    if (currentIndex < 20) {
        showQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    const percentage = Math.round(
        score / 600 * 100
    );

    document.getElementById("quiz-category").textContent =
        "BELLASHUV YAKUNLANDI";

    document.getElementById("quiz-counter").textContent = "20 / 20";

    document.getElementById("quiz-question").textContent =
        "🏆 Bellashuv tugadi!";

    document.getElementById("quiz-answers").innerHTML = "";

    document.getElementById("quiz-feedback").textContent =
        `Natijangiz: ${score} ochko. To‘g‘ri javoblar foizi: ${percentage}%`;

    document.getElementById("next-question").hidden = true;

    if (player) {
        player.totalPoints = (player.totalPoints || 0) + score;
        player.games = (player.games || 0) + 1;
        player.lastPercentage = percentage;

        localStorage.setItem("bb_player", JSON.stringify(player));
    }
}

function showLogin() {
    openModal("Kirish", `
        <form class="auth-form" onsubmit="loginPlayer(event)">
            <input name="email" type="email" placeholder="Email" required>
            <input name="password" type="password" placeholder="Parol" required>
            <button type="submit">Kirish</button>
        </form>
    `);
}

function showRegister() {
    openModal("Ro‘yxatdan o‘tish", `
        <form class="auth-form" onsubmit="registerPlayer(event)">
            <input name="name" placeholder="Ismingiz" required>
            <input name="email" type="email" placeholder="Email" required>
            <input name="password" type="password" minlength="8" placeholder="Parol (kamida 8 belgi)" required>
            <input name="age" type="number" min="10" max="50" placeholder="Yoshingiz" required>
            <button type="submit">Akkaunt yaratish</button>
        </form>
    `);
}

function openModal(title, content) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = content;
    document.getElementById("auth-modal").style.display = "flex";
}

function closeModal() {
    document.getElementById("auth-modal").style.display = "none";
}

function registerPlayer(event) {
    event.preventDefault();

    const data = new FormData(event.target);

    const email = data.get("email").trim().toLowerCase();

    let accounts = JSON.parse(
        localStorage.getItem("bb_accounts") || "[]"
    );

    if (accounts.some(a => a.email === email)) {
        alert("Bu email allaqachon ro‘yxatdan o‘tgan!");
        return;
    }

    const account = {
        name: data.get("name").trim(),
        email,
        password: data.get("password"),
        age: Number(data.get("age")),
        totalPoints: 0,
        games: 0,
        role: "player"
    };

    accounts.push(account);

    localStorage.setItem("bb_accounts", JSON.stringify(accounts));

    player = account;

    localStorage.setItem("bb_player", JSON.stringify(player));

    closeModal();
    alert("Akkaunt yaratildi!");
}

function loginPlayer(event) {
    event.preventDefault();

    const data = new FormData(event.target);

    const email = data.get("email").trim().toLowerCase();

    const accounts = JSON.parse(
        localStorage.getItem("bb_accounts") || "[]"
    );

    const account = accounts.find(a =>
        a.email === email && a.password === data.get("password")
    );

    if (!account) {
        alert("Email yoki parol noto‘g‘ri!");
        return;
    }

    player = account;

    localStorage.setItem("bb_player", JSON.stringify(player));

    closeModal();
    alert(`Xush kelibsiz, ${player.name}!`);
}

function updateRanking() {
    const accounts = JSON.parse(
        localStorage.getItem("bb_accounts") || "[]"
    );

    accounts.sort((a, b) =>
        (b.totalPoints || 0) - (a.totalPoints || 0)
    );

    const list = document.getElementById("ranking-list");

    if (!accounts.length) return;

    list.innerHTML = "";

    accounts.slice(0, 10).forEach((account, index) => {
        const row = document.createElement("div");

        row.className = "ranking-row";

        [index + 1, account.name, "—", account.totalPoints || 0]
            .forEach(value => {
                const cell = document.createElement("span");
                cell.textContent = value;
                row.appendChild(cell);
            });

        list.appendChild(row);
    });
}

updateRanking();
