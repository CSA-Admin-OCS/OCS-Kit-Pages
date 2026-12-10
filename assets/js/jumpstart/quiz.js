import { mountMcqRunner, parseMcqPicks, scoreMcq } from "./mcq-runner.js";

const course = document.querySelector("[data-jumpstart-scope]");
const container = course.querySelector(".mcq-runner-container");
const prefix = "ocs-jumpstart:" + course.dataset.jumpstartScope;
container.dataset.storageKey = prefix + ":" + container.dataset.storageKey;

const memory = new Map();
const storage = {
    getItem(key) {
        if (memory.has(key)) return memory.get(key);
        try { return localStorage.getItem(key); } catch { return null; }
    },
    setItem(key, value) {
        memory.set(key, value);
        try { localStorage.setItem(key, value); } catch { /* Keep the quiz usable on this page. */ }
    },
};
const questions = JSON.parse(container.querySelector("[data-mcq-questions]").textContent);
const report = () => {
    const picks = parseMcqPicks(storage.getItem(container.dataset.storageKey + "_picks"), questions);
    const { correct } = scoreMcq(questions, picks);
    course.dispatchEvent(new CustomEvent("jumpstart:score", {
        detail: { slug: container.dataset.slug, correct, total: questions.length },
    }));
};

mountMcqRunner(container, questions, storage);
container.addEventListener("submit", report);
report();
