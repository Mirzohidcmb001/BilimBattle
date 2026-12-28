
const pages = document.querySelectorAll(".admin-page");
const navButtons = document.querySelectorAll(".nav-item");

function openPage(pageId) {
    pages.forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    navButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    const titles = {
        dashboard: "Dashboard",
        users: "Foydalanuvchilar",
        questions: "Savollar",
        categories: "Kategoriyalar",
        results: "Natijalar"
    };

    document.getElementById("page-title").textContent =
        titles[pageId] || "Dashboard";

    refreshAdmin();
}

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.open);
    });
});

function getAccounts() {
    return JSON.parse(localStorage.getItem("bb_accounts") || "[]");
}

function getCustomQuestions() {
    return JSON.parse(localStorage.getItem("bb_custom_questions") || "[]");
}

function refreshAdmin() {
    const accounts = getAccounts();

    document.getElementById("total-users").textContent =
        accounts.length;

    document.getElementById("total-games").textContent =
        accounts.reduce((sum, user) => sum + (user.games || 0), 0);

    document.getElementById("total-questions").textContent =
        Object.values(questionData).reduce(
            (sum, list) => sum + list.length, 0
        ) + getCustomQuestions().length;

    document.getElementById("total-categories").textContent =
        Object.keys(questionData).length;

    renderUsers(accounts);
    renderResults(accounts);
    renderQuestions();
    renderCategories();
}

function renderUsers(accounts) {
    const search = document.getElementById("user-search");
    const term = search ? search.value.toLowerCase() : "";

    const filtered = accounts.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
    );

    document.getElementById("users-table").innerHTML =
        filtered.map(user => `
            <tr>
                <td>${escapeHTML(user.name)}</td>
                <td>${escapeHTML(user.email)}</td>
                <td>${user.age}</td>
                <td>${user.totalPoints || 0}</td>
                <td>${user.games || 0}</td>
            </tr>
        `).join("") || `
            <tr><td colspan="5">Foydalanuvchilar topilmadi.</td></tr>
        `;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

document.getElementById("user-search").addEventListener("input", () => {
    renderUsers(getAccounts());
});

document.getElementById("question-form").addEventListener("submit", event => {
    event.preventDefault();

    const question = {
        category: document.getElementById("question-category").value,
        text: document.getElementById("question-text").value.trim(),
        answers: [0, 1, 2, 3].map(i =>
            document.getElementById(`answer-${i}`).value.trim()
        ),
        correct: Number(document.getElementById("correct-answer").value),
        level: document.getElementById("question-level").value
    };

    const questions = getCustomQuestions();

    questions.push(question);

    localStorage.setItem(
        "bb_custom_questions",
        JSON.stringify(questions)
    );

    event.target.reset();

    alert("Savol saqlandi!");

    refreshAdmin();
});

function renderQuestions() {
    const questions = getCustomQuestions();
    const container = document.getElementById("custom-questions");

    container.innerHTML = questions.map((question, index) => `
        <div class="question-item">
            <p><strong>${index + 1}. ${escapeHTML(question.text)}</strong></p>
            <small>${question.category} | ${question.level}</small>
            <button class="delete-btn" data-delete="${index}">O‘chirish</button>
        </div>
    `).join("") || "<p>Hozircha yangi savollar yo‘q.</p>";

    container.querySelectorAll("[data-delete]").forEach(button => {
        button.addEventListener("click", () => {
            const updated = getCustomQuestions();
            updated.splice(Number(button.dataset.delete), 1);

            localStorage.setItem(
                "bb_custom_questions",
                JSON.stringify(updated)
            );

            refreshAdmin();
        });
    });
}

function renderCategories() {
    const names = {
        it: "💻 IT va dasturlash",
        sport: "⚽ Sport",
        math: "🧮 Matematika",
        english: "🇬🇧 Ingliz tili",
        languages: "🌍 Xorijiy tillar",
        science: "🔬 Fan va tabiat",
        history: "📜 Tarix",
        logic: "🧩 Mantiq"
    };

    document.getElementById("category-list").innerHTML =
        Object.entries(questionData).map(([key, questions]) => `
            <div class="category-item">
                <strong>${names[key]}</strong>
                <span>${questions.length + getCustomQuestions().filter(q => q.category === key).length} ta savol</span>
            </div>
        `).join("");
}

function renderResults(accounts) {
    document.getElementById("results-table").innerHTML =
        accounts.map(user => `
            <tr>
                <td>${escapeHTML(user.name)}</td>
                <td>${user.totalPoints || 0}</td>
                <td>${user.games || 0}</td>
                <td>${user.lastPercentage ?? 0}%</td>
            </tr>
        `).join("") || `
            <tr><td colspan="4">Hozircha natijalar mavjud emas.</td></tr>
        `;
}

refreshAdmin();
