const state = {
  questions: [],
  searchTerm: "",
  selectedQuizId: "",
};

const app = document.getElementById("app");
const countPill = document.getElementById("countPill");
const quizFilter = document.getElementById("quizFilter");

function esc(t) {
  const d = document.createElement("div");
  d.textContent = t;
  return d.innerHTML;
}

function getFiltered() {
  const s = state.searchTerm.trim().toLowerCase();
  return state.questions.filter((q) => {
    const matchesQuiz = !state.selectedQuizId || q.quizId === state.selectedQuizId;
    if (!matchesQuiz) return false;
    if (!s) return true;
    const qt = (q.questionText || "").toLowerCase();
    const at = (q.correctAnswers || []).map((a) => (a.choiceText || "")).join(" ").toLowerCase();
    return qt.includes(s) || at.includes(s);
  });
}

function populateQuizFilterOptions() {
  const quizIds = [...new Set(state.questions.map((q) => q.quizId).filter(Boolean))];
  quizIds.sort();
  quizFilter.innerHTML = '<option value="">All quizzes</option>'
    + quizIds.map((id) => `<option value="${esc(id)}">${esc(id)}</option>`).join("");
  quizFilter.value = state.selectedQuizId;
}

function renderCard(q, index, realIndex) {
  const answers = Array.isArray(q.correctAnswers) ? q.correctAnswers : [];
  const multi = q.questionType === "multiple-choice" || answers.length > 1;
  const lessonUrl = q.lessonUrl || "";

  return `
    <article
      class="card-glass card-hover-border group relative rounded-2xl border border-slate-200/70 dark:border-slate-700/40 shadow-md shadow-black/[0.03] dark:shadow-black/20 hover:shadow-xl hover:shadow-indigo-500/[0.04] dark:hover:shadow-indigo-500/[0.06] transition-all duration-300 animate-fade-in flex flex-col"
      style="animation-delay: ${Math.min(index * 30, 300)}ms"
      data-index="${realIndex}"
    >
      <div class="p-4 sm:p-5 flex flex-col flex-1">
        <div class="flex items-start justify-between gap-2 mb-3">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="inline-flex items-center text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 rounded-lg px-2 py-0.5">Q${realIndex + 1}</span>
            <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 rounded-lg px-2 py-0.5">${multi ? "Multiple" : "Single"}</span>
            <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 rounded-lg px-2 py-0.5">ID: ${esc(q.questionId || "N/A")}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${lessonUrl
              ? `<a href="${esc(lessonUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-all duration-200" aria-label="Open lesson" title="Open lesson"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6m4-3h6v6m-11 5L21 3"/></svg></a>`
              : `<span class="text-[11px] text-slate-400">No lesson URL</span>`}
          </div>
        </div>

        <p class="text-[0.95rem] sm:text-base font-semibold leading-relaxed text-slate-800 dark:text-slate-100 flex-1">${esc(q.questionText || "Untitled question")}</p>
      </div>

      <div id="answer-${realIndex}" class="answer-panel border-t border-emerald-200/40 dark:border-emerald-500/10 bg-emerald-50/50 dark:bg-emerald-500/[0.05] px-4 sm:px-5 py-3.5" role="region">
        <div class="flex items-center gap-2 mb-2">
          <svg class="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Answer${answers.length > 1 ? "s" : ""}</span>
        </div>
        ${answers.map((a) => `
          <p class="text-sm leading-relaxed text-emerald-800 dark:text-emerald-200 pl-5.5 mb-1 last:mb-0">${esc(a.choiceText || "Unknown")}</p>
        `).join("")}
      </div>
    </article>
  `;
}

function render() {
  const filtered = getFiltered();
  countPill.textContent = `${filtered.length} / ${state.questions.length}`;
  countPill.classList.toggle("hidden", false);

  if (!filtered.length && state.searchTerm) {
    app.innerHTML = `
      <div class="col-span-full flex flex-col items-center justify-center py-20 gap-3 text-slate-400 dark:text-slate-500">
        <svg class="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path stroke-linecap="round" d="m21 21-4.35-4.35"/></svg>
        <p class="text-sm font-medium">No questions match your search</p>
      </div>
    `;
    return;
  }

  if (!filtered.length) {
    app.innerHTML = `
      <div class="col-span-full flex items-center justify-center py-20 text-slate-400 dark:text-slate-500">
        <p class="text-sm font-medium">No questions found.</p>
      </div>
    `;
    return;
  }

  app.innerHTML = filtered.map((q, i) => {
    const realIndex = state.questions.indexOf(q);
    return renderCard(q, i, realIndex);
  }).join("");
}

// Theme toggle
document.getElementById("themeToggle").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  localStorage.setItem("quiz_theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
});

// Search
let searchTimer;
document.getElementById("searchInput").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.searchTerm = e.target.value;
    render();
  }, 150);
});

quizFilter.addEventListener("change", (e) => {
  state.selectedQuizId = e.target.value;
  render();
});

// Theme init
const savedTheme = localStorage.getItem("quiz_theme");
if (savedTheme === "light") document.documentElement.classList.remove("dark");

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.getElementById("searchInput").blur();
  }
  if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
    e.preventDefault();
    document.getElementById("searchInput").focus();
  }
});

// Init
async function init() {
  try {
    const res = await fetch("./quiz_answers.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load questions.");
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Invalid format");
    state.questions = data;
    populateQuizFilterOptions();
    render();
  } catch (err) {
    app.innerHTML = `
      <div class="col-span-full">
        <div class="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl p-5 text-sm text-red-600 dark:text-red-400">
          ${esc(err.message || "Failed to load quiz.")}
        </div>
      </div>
    `;
  }
}

init();

