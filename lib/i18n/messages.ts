// UI strings. Question content lives in the job banks, not here.
import type { Locale } from "./locales";

const en = {
  switcher: {
    label: "Language",
  },
  home: {
    title: "Practice for the interview you actually have.",
    intro:
      "Pick a job offer, choose your topics, and answer questions written from it. Every answer explains why, so you learn from the ones you miss and the ones you guess right.",
    offersHeading: "Job offers",
    // The folder name is rendered as code between these two.
    emptyBefore: "No job offers yet. Add a question bank to ",
    emptyAfter: " to see it here.",
    topicsCovered: "Topics covered",
    questions: "Questions",
    topics: "Topics",
    startPractice: "Start practice",
    disclaimer:
      "Questions are written from each job posting by an AI model. Check anything that surprises you against the official docs.",
  },
  practice: {
    allOffers: "All job offers",
  },
  difficulty: {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    mixed: "Mixed",
  },
  setup: {
    topics: "Topics",
    allTopics: "All topics",
    count: "Number of questions",
    difficulty: "Difficulty",
    noMatch:
      "No questions match these filters. Choose other topics or another difficulty.",
    onlyMatch: (n: number) =>
      `Only ${n} ${n === 1 ? "question matches" : "questions match"} these filters, so the session will use all of them.`,
    match: (n: number) =>
      `${n} ${n === 1 ? "question matches" : "questions match"} these filters.`,
    start: "Start",
  },
  question: {
    srQuestion: "Question ",
    details: "Question details",
    srCorrectAnswer: " (correct answer)",
    srWrongAnswer: " (your answer, incorrect)",
    keyboardHint: "Press 1–4 or A–D to answer, then Enter for the next question.",
    correct: "Correct",
    notQuite: "Not quite",
    whyWrong: "Why your answer doesn't work",
    whyRight: "Why it works",
    correctAnswer: "The correct answer",
    seeResults: "See results",
    next: "Next",
    orPressEnter: "or press Enter",
  },
  summary: {
    score: (correct: number, total: number) =>
      `You got ${correct} of ${total} right`,
    practiceAgain: "Practice again",
    changeSettings: "Change settings",
    byTopic: "By topic",
    toReview: "Questions to review",
    allCorrect:
      "You answered every question correctly. Practice again with a harder difficulty or other topics to keep learning.",
    yourAnswer: "Your answer",
    correctAnswer: "Correct answer",
  },
  notFound: {
    title: "Page not found",
    body: "This page doesn't exist or the job offer is no longer available.",
    back: "All job offers",
  },
};

export type Messages = typeof en;

const es: Messages = {
  switcher: {
    label: "Idioma",
  },
  home: {
    title: "Practica para la entrevista que de verdad tienes.",
    intro:
      "Elige una oferta laboral, escoge tus temas y responde preguntas escritas a partir de ella. Cada respuesta explica el porqué, así aprendes de las que fallas y de las que aciertas adivinando.",
    offersHeading: "Ofertas laborales",
    emptyBefore: "Todavía no hay ofertas. Agrega un banco de preguntas en ",
    emptyAfter: " para verlo aquí.",
    topicsCovered: "Temas incluidos",
    questions: "Preguntas",
    topics: "Temas",
    startPractice: "Empezar práctica",
    disclaimer:
      "Un modelo de IA escribe las preguntas a partir de cada oferta. Si algo te sorprende, compruébalo en la documentación oficial.",
  },
  practice: {
    allOffers: "Todas las ofertas",
  },
  difficulty: {
    beginner: "Básico",
    intermediate: "Intermedio",
    advanced: "Avanzado",
    mixed: "Mixto",
  },
  setup: {
    topics: "Temas",
    allTopics: "Todos los temas",
    count: "Cantidad de preguntas",
    difficulty: "Dificultad",
    noMatch:
      "Ninguna pregunta coincide con estos filtros. Elige otros temas u otra dificultad.",
    onlyMatch: (n: number) =>
      n === 1
        ? "Solo 1 pregunta coincide con estos filtros, así que la sesión la usará."
        : `Solo ${n} preguntas coinciden con estos filtros, así que la sesión las usará todas.`,
    match: (n: number) =>
      `${n} ${n === 1 ? "pregunta coincide" : "preguntas coinciden"} con estos filtros.`,
    start: "Empezar",
  },
  question: {
    srQuestion: "Pregunta ",
    details: "Detalles de la pregunta",
    srCorrectAnswer: " (respuesta correcta)",
    srWrongAnswer: " (tu respuesta, incorrecta)",
    keyboardHint:
      "Pulsa 1–4 o A–D para responder y Enter para pasar a la siguiente.",
    correct: "Correcto",
    notQuite: "No exactamente",
    whyWrong: "Por qué tu respuesta no es correcta",
    whyRight: "Por qué es correcta",
    correctAnswer: "La respuesta correcta",
    seeResults: "Ver resultados",
    next: "Siguiente",
    orPressEnter: "o pulsa Enter",
  },
  summary: {
    score: (correct: number, total: number) =>
      `Acertaste ${correct} de ${total}`,
    practiceAgain: "Practicar de nuevo",
    changeSettings: "Cambiar ajustes",
    byTopic: "Por tema",
    toReview: "Preguntas para repasar",
    allCorrect:
      "Respondiste todo correctamente. Practica de nuevo con más dificultad u otros temas para seguir aprendiendo.",
    yourAnswer: "Tu respuesta",
    correctAnswer: "Respuesta correcta",
  },
  notFound: {
    title: "Página no encontrada",
    body: "Esta página no existe o la oferta ya no está disponible.",
    back: "Todas las ofertas",
  },
};

export const MESSAGES: Record<Locale, Messages> = { en, es };
