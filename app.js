/* app.js - logika aplikasi belajar membaca Al-Qur'an */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const LS_KEY = "bacaquran.v1";
  const DAY = 24 * 60 * 60 * 1000;
  const REVIEW_INTERVALS = [1, 3, 7, 21, 45]; // hari: setelah selesai, ulangi berkala

  /* ---------------- penyimpanan ---------------- */

  function loadProgress() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        return {
          completed: data.completed || {},
          lastLesson: data.lastLesson || null,
          scale: typeof data.scale === "number" ? data.scale : 1,
          reviews: data.reviews || {},
          letterStats: data.letterStats || {},
        };
      }
    } catch (err) {
      /* abaikan */
    }
    return { completed: {}, lastLesson: null, scale: 1, reviews: {}, letterStats: {} };
  }

  function saveProgress() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(progress));
    } catch (err) {
      /* abaikan */
    }
  }

  let progress = loadProgress();
  let view = { screen: "home" };
  let session = null;
  let practice = null;

  // pelajaran lama yang sudah selesai tetapi belum punya jadwal ulangan
  if (Object.keys(progress.completed).some(function (id) { return !progress.reviews[id]; })) {
    Object.keys(progress.completed).forEach(function (id) {
      if (!progress.reviews[id]) progress.reviews[id] = { stage: 0, lastAt: Date.now() };
    });
    saveProgress();
  }

  document.documentElement.style.setProperty("--fs-scale", String(progress.scale));

  /* ---------------- alat bantu ---------------- */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function sample(list, count) {
    return shuffle(list).slice(0, count);
  }

  function rnd(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function parseLetters(chars) {
    return Array.from(chars)
      .map(function (ch) {
        return HIJAIYAH.find(function (l) {
          return l.ar === ch;
        });
      })
      .filter(Boolean);
  }

  function consonants() {
    return HIJAIYAH.filter(function (l) {
      return l.base !== "a";
    });
  }

  function updateLetterStat(letterAr, right) {
    if (!letterAr) return;
    const stat = progress.letterStats[letterAr] || { right: 0, wrong: 0 };
    if (right) stat.right += 1;
    else stat.wrong += 1;
    progress.letterStats[letterAr] = stat;
    saveProgress();
  }

  function weightedLetterPool() {
    const pool = [];
    HIJAIYAH.forEach(function (letter) {
      const stat = progress.letterStats[letter.ar] || { right: 0, wrong: 0 };
      const weight = Math.max(1, Math.round(1 + stat.wrong * 3 - Math.min(stat.right, stat.wrong * 2) * 0.5));
      for (let i = 0; i < weight; i += 1) pool.push(letter);
    });
    return pool;
  }

  function toTop() {
    window.scrollTo(0, 0);
  }

  /* ---------------- suara: huruf (suara perangkat) ---------------- */

  let cachedArabicVoice = null;

  function findArabicVoice() {
    if (cachedArabicVoice) return cachedArabicVoice;
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    for (let i = 0; i < voices.length; i += 1) {
      if (voices[i].lang.toLowerCase().indexOf("ar") === 0) {
        cachedArabicVoice = voices[i];
        return cachedArabicVoice;
      }
    }
    return null;
  }

  function speak(text) {
    const voice = findArabicVoice();
    if (!voice || !text) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = voice;
    utter.lang = voice.lang;
    utter.rate = 0.75;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  function speakButton(text, label) {
    if (!text || !findArabicVoice()) return "";
    return '<button type="button" class="speak-btn" data-action="speak" data-text="' + esc(text) + '">' + esc(label || "▶ Dengar") + "</button>";
  }

  function audioButton(url, label) {
    if (!url) return "";
    return '<button type="button" class="audio-btn" data-action="play-clip" data-url="' + esc(url) + '">' + esc(label || "▶ Dengar") + "</button>";
  }

  function letterAudio(letter) {
    return "audio/huruf/" + String(HIJAIYAH.indexOf(letter) + 1).padStart(2, "0") + ".wav";
  }

  function wordAudio(index) {
    return "audio/kata/" + String(index + 1).padStart(2, "0") + ".wav";
  }

  /* ---------------- suara: klip audio ---------------- */

  let clipAudio = null;

  function ayahUrl(surah, ayah) {
    return "audio/ayat/" + String(surah).padStart(3, "0") + String(ayah).padStart(3, "0") + ".mp3";
  }

  function resetAudioButtons() {
    document.querySelectorAll('[data-action="play-clip"]').forEach(function (btn) {
      btn.removeAttribute("data-playing");
      if (btn.dataset.defaultLabel) btn.textContent = btn.dataset.defaultLabel;
    });
  }

  function getClipAudio() {
    if (!clipAudio) {
      clipAudio = new Audio();
      clipAudio.preload = "none";
      clipAudio.addEventListener("ended", function () { resetAudioButtons(); });
      clipAudio.addEventListener("error", function () {
        const btn = document.querySelector('[data-action="play-clip"][data-playing="1"]');
        if (btn) {
          btn.removeAttribute("data-playing");
          btn.textContent = "Suara gagal dimuat";
        }
      });
    }
    return clipAudio;
  }

  function playClip(btn) {
    const audio = getClipAudio();
    if (btn.getAttribute("data-playing") === "1") {
      audio.pause();
      resetAudioButtons();
      return;
    }
    resetAudioButtons();
    if (!btn.dataset.defaultLabel) btn.dataset.defaultLabel = btn.textContent;
    btn.setAttribute("data-playing", "1");
    btn.textContent = "■ Berhenti";
    audio.src = btn.getAttribute("data-url");
    audio.play().catch(function () {
      btn.removeAttribute("data-playing");
      btn.textContent = "Suara gagal dimuat";
    });
  }

  /* ---------------- pembuat soal ---------------- */

  function finalizeQuestion(q) {
    const options = shuffle(q.options.slice());
    return Object.assign({}, q, {
      options: options,
      answerIndex: options.indexOf(q.answer),
      optionLang: q.optionLang || "latin",
    });
  }

  function qName(pool, forced) {
    const letter = forced || rnd(pool);
    const uniqueOthers = Array.from(
      new Set(
        pool
          .filter(function (l) { return l.name !== letter.name; })
          .map(function (l) { return l.name; })
      )
    );
    let names = uniqueOthers;
    if (names.length < 2) {
      names = Array.from(
        new Set(
          HIJAIYAH.filter(function (l) { return l.name !== letter.name; }).map(function (l) { return l.name; })
        )
      );
    }
    return {
      prompt: "Huruf ini bernama apa?",
      arabic: letter.ar,
      options: [letter.name].concat(sample(names, 2)),
      answer: letter.name,
      explain: "Namanya " + letter.name + ".",
      focusLetter: letter.ar,
    };
  }

  function qPick(pool, forced) {
    const letter = forced || rnd(pool);
    const others = pool.filter(function (l) {
      return l !== letter && l.name !== letter.name;
    });
    return {
      prompt: "Pilih huruf “" + letter.name + "”",
      arabic: null,
      options: [letter.ar].concat(sample(others, 2).map(function (l) { return l.ar; })),
      answer: letter.ar,
      optionLang: "ar",
      explain: letter.name + " ditulis " + letter.ar + ".",
      focusLetter: letter.ar,
    };
  }

  function qDots(pool, forced) {
    const letter = forced || rnd(pool);
    const labels = ["tanpa titik", "1 titik", "2 titik", "3 titik"];
    const correct = labels[letter.dots];
    return {
      prompt: "Berapa titik huruf ini?",
      arabic: letter.ar,
      options: [correct].concat(sample(labels.filter(function (l) { return l !== correct; }), 2)),
      answer: correct,
      explain: "Huruf " + letter.name + ": " + correct + ".",
      focusLetter: letter.ar,
    };
  }

  function qMakhraj(pool, forced) {
    const letter = forced || rnd(pool);
    const groups = Array.from(new Set(HIJAIYAH.map(function (l) { return l.makhrajGroup; })));
    const correct = letter.makhrajGroup;
    return {
      prompt: "Dari mana huruf ini keluar?",
      arabic: letter.ar,
      options: [correct].concat(sample(groups.filter(function (g) { return g !== correct; }), 2)),
      answer: correct,
      explain: letter.name + ": " + letter.makhraj + " (" + correct.toLowerCase() + ").",
      focusLetter: letter.ar,
    };
  }

  function qHarakat(pool, keys, forced) {
    const available = pool.filter(function (l) { return l.base !== "a"; });
    const letter = forced && forced.base !== "a" ? forced : rnd(available);
    const key = rnd(keys);
    const mark = HARAKAT[key];
    const vowels = ["a", "i", "u"];
    return {
      prompt: "Bagaimana cara membacanya?",
      arabic: letter.ar + mark.mark,
      options: vowels.map(function (v) { return letter.base + v; }),
      answer: letter.base + mark.vowel,
      explain: "Tanda " + mark.name + " dibaca “" + mark.vowel + "”.",
      focusLetter: letter.ar,
    };
  }

  function qSukun() {
    const pool = consonants();
    const first = rnd(pool);
    const others = pool.filter(function (l) {
      return l.base !== first.base;
    });
    const second = rnd(others);
    const third = rnd(others.filter(function (l) { return l.base !== second.base; }));
    const vowelKeys = ["fathah", "kasrah", "dhammah"];
    const key = rnd(vowelKeys);
    const mark = HARAKAT[key];
    const otherKey = rnd(vowelKeys.filter(function (k) { return k !== key; }));
    return {
      prompt: "Bagaimana cara membacanya?",
      arabic: first.ar + mark.mark + second.ar + "\u0652",
      options: [
        first.base + mark.vowel + second.base,
        first.base + HARAKAT[otherKey].vowel + second.base,
        first.base + mark.vowel + third.base,
      ],
      answer: first.base + mark.vowel + second.base,
      explain: second.name + " bersukun, jadi dibaca “" + second.base + "” tanpa vokal.",
    };
  }

  const TANWIN = {
    fathah: { mark: "\u064B", tail: "ا", end: "an", name: "tanwin fathah" },
    kasrah: { mark: "\u064D", tail: "", end: "in", name: "tanwin kasrah" },
    dhammah: { mark: "\u064C", tail: "", end: "un", name: "tanwin dhammah" },
  };

  function qTanwin() {
    const letter = rnd(consonants());
    const keys = Object.keys(TANWIN);
    const key = rnd(keys);
    const t = TANWIN[key];
    return {
      prompt: "Bagaimana cara membacanya?",
      arabic: letter.ar + t.mark + t.tail,
      options: keys.map(function (k) { return letter.base + TANWIN[k].end; }),
      answer: letter.base + t.end,
      explain: t.name + " dibaca “" + t.end + "”.",
    };
  }

  function qMad() {
    const letter = rnd(consonants());
    const keys = ["fathah", "kasrah", "dhammah"];
    const key = rnd(keys);
    const mark = HARAKAT[key];
    const longLetter = { fathah: "ا", kasrah: "ي", dhammah: "و" }[key];
    const otherKey = rnd(keys.filter(function (k) { return k !== key; }));
    return {
      prompt: "Bagaimana cara membacanya?",
      arabic: letter.ar + mark.mark + longLetter,
      options: [
        letter.base + mark.vowel + mark.vowel,
        letter.base + mark.vowel,
        letter.base + HARAKAT[otherKey].vowel,
      ],
      answer: letter.base + mark.vowel + mark.vowel,
      explain: "Ada huruf panjang (mad), jadi bunyinya ditahan dua kali lebih lama.",
    };
  }

  function mutateTranslit(tr) {
    const vowels = "aiu";
    const out = [];
    for (let i = 0; i < tr.length; i += 1) {
      if (vowels.indexOf(tr[i]) !== -1) {
        vowels.split("").forEach(function (v) {
          if (v !== tr[i]) out.push(tr.slice(0, i) + v + tr.slice(i + 1));
        });
      }
    }
    return Array.from(new Set(out)).filter(function (x) { return x !== tr; });
  }

  function qWord(words) {
    const word = rnd(words);
    return {
      prompt: "Kata ini dibaca apa?",
      arabic: word.ar,
      options: [word.tr].concat(sample(mutateTranslit(word.tr), 2)),
      answer: word.tr,
      explain: word.tr + " - artinya “" + word.arti + "”.",
    };
  }

  function buildQuestions(step) {
    if (step.bank) {
      return step.bank.map(function (q) { return finalizeQuestion(Object.assign({}, q)); });
    }
    const pool = step.letters ? parseLetters(step.letters) : [];
    const count = step.count || 6;
    const questions = [];
    let lastArabic = "";
    for (let i = 0; i < count; i += 1) {
      let q = null;
      let guard = 0;
      do {
        if (step.kind === "name") q = qName(pool);
        else if (step.kind === "pick") q = qPick(pool);
        else if (step.kind === "dots") q = qDots(pool);
        else if (step.kind === "makhraj") q = qMakhraj(pool);
        else if (step.kind === "harakat") q = qHarakat(pool, step.harakat || ["fathah", "kasrah", "dhammah"]);
        else if (step.kind === "sukun") q = qSukun();
        else if (step.kind === "tanwin") q = qTanwin();
        else if (step.kind === "mad") q = qMad();
        else if (step.kind === "word") q = qWord(step.words.map(function (idx) { return WORDS[idx]; }));
        guard += 1;
      } while (q && q.arabic === lastArabic && guard < 10);
      if (!q) break;
      lastArabic = q.arabic || "";
      questions.push(finalizeQuestion(q));
    }
    return questions;
  }

  /* ---------------- tampilan: beranda ---------------- */

  function getContinueLesson() {
    if (progress.lastLesson) {
      const last = LESSONS.find(function (l) { return l.id === progress.lastLesson; });
      if (last && !progress.completed[last.id]) return last;
    }
    return LESSONS.find(function (l) { return !progress.completed[l.id]; }) || null;
  }

  function dueReviews() {
    const now = Date.now();
    return LESSONS.filter(function (lesson) {
      const review = progress.reviews[lesson.id];
      if (!review || !progress.completed[lesson.id]) return false;
      const interval = REVIEW_INTERVALS[Math.min(review.stage, REVIEW_INTERVALS.length - 1)];
      return now >= review.lastAt + interval * DAY;
    });
  }

  function groupLessons() {
    const groups = [];
    LESSONS.forEach(function (lesson) {
      let group = groups.find(function (g) { return g.name === lesson.group; });
      if (!group) {
        group = { name: lesson.group, lessons: [] };
        groups.push(group);
      }
      group.lessons.push(lesson);
    });
    return groups;
  }

  function lessonRow(lesson) {
    const index = LESSONS.indexOf(lesson) + 1;
    const done = !!progress.completed[lesson.id];
    return (
      '<button type="button" class="lesson-row' + (done ? " done" : "") + '" data-action="start-lesson" data-id="' + esc(lesson.id) + '">' +
        '<span class="lesson-num">' + (done ? "✓" : index) + "</span>" +
        '<span class="lesson-text"><strong>' + esc(lesson.title) + "</strong><small>" + esc(lesson.subtitle) + "</small></span>" +
        '<span class="lesson-chevron" aria-hidden="true">›</span>' +
      "</button>"
    );
  }

  function renderHome() {
    const total = LESSONS.length;
    const done = LESSONS.filter(function (l) { return progress.completed[l.id]; }).length;
    const pct = Math.round((done / total) * 100);
    const nextLesson = getContinueLesson();
    const due = dueReviews();

    const reviewHtml = due.length
      ? '<section class="card review-card">' +
          "<h2>Waktunya mengulang</h2>" +
          '<p class="muted">Mengulang di waktu yang tepat membuat pelajaran lebih tahan lama diingat.</p>' +
          '<div class="review-list">' +
            due
              .map(function (l) {
                return '<button type="button" class="review-btn" data-action="start-lesson" data-id="' + esc(l.id) + '">↻ ' + esc(l.title) + "</button>";
              })
              .join("") +
          "</div>" +
        "</section>"
      : "";

    const groupsHtml = groupLessons()
      .map(function (group) {
        return (
          '<section class="group">' +
            '<h2 class="group-title">' + esc(group.name) + "</h2>" +
            '<div class="lesson-list">' + group.lessons.map(lessonRow).join("") + "</div>" +
          "</section>"
        );
      })
      .join("");

    app.innerHTML =
      '<section class="hero card">' +
        '<p class="arabic hero-bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>' +
        '<p class="eyebrow">Assalamu’alaikum</p>' +
        "<h1>Belajar membaca Al-Qur’an</h1>" +
        '<p class="hero-text">Pelan-pelan, satu langkah setiap hari. Dari mengenal huruf sampai membaca ayat.</p>' +
        (nextLesson
          ? '<button type="button" class="btn primary big" data-action="start-lesson" data-id="' + esc(nextLesson.id) + '">' +
              (done > 0 ? "Lanjutkan" : "Mulai") + ": " + esc(nextLesson.title) +
            "</button>"
          : '<p class="all-done">Alhamdulillah, semua pelajaran sudah selesai. Silakan ulangi kapan saja.</p>') +
        '<div class="progress-line">' +
          '<div class="progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
          '<p class="muted small">' + done + " dari " + total + " pelajaran selesai</p>" +
        "</div>" +
      "</section>" +
      reviewHtml +
      groupsHtml +
      '<section class="card practice-card">' +
        "<h2>Latihan bebas</h2>" +
        '<p class="muted">Ingin latihan tanpa mengikuti pelajaran? Pilih salah satu:</p>' +
        '<div class="chips">' +
          '<button type="button" class="chip" data-action="practice" data-cat="huruf">Huruf</button>' +
          '<button type="button" class="chip" data-action="practice" data-cat="harakat">Harakat</button>' +
          '<button type="button" class="chip" data-action="practice" data-cat="kata">Kata</button>' +
          '<button type="button" class="chip" data-action="practice" data-cat="hafalan">Hafalan</button>' +
          '<button type="button" class="chip" data-action="speech">Bersuara</button>' +
          '<button type="button" class="chip" data-action="writing">Menulis</button>' +
          '<button type="button" class="chip" data-action="makhraj">Makhraj</button>' +
        "</div>" +
      "</section>" +
      '<section class="card soft-note">' +
        "<h2>Belajar dengan tenang</h2>" +
        "<p>Tidak ada batas waktu dan tidak ada nilai yang harus dikejar. Anda boleh mengulang pelajaran sesuka hati.</p>" +
        "<p>Sebaiknya tetap belajar membaca Al-Qur’an bersama guru atau mendengarkan qari, agar pelafalan Anda benar.</p>" +
        "<p>Suara huruf dan kata memakai rekaman yang tersimpan di aplikasi. Suara ayat memakai rekaman qari.</p>" +
        "<p>Tips: cukup 10–15 menit setiap hari, pilih waktu tenang, dan tempel huruf besar di dinding untuk dibaca sambil lalu.</p>" +
      "</section>";
  }

  /* ---------------- tampilan: pelajaran ---------------- */

  function startLesson(id) {
    const lesson = LESSONS.find(function (l) { return l.id === id; });
    if (!lesson) return;
    session = {
      lesson: lesson,
      stepIndex: 0,
      questions: null,
      qIndex: 0,
      answered: null,
      correctCount: 0,
      revealed: false,
    };
    progress.lastLesson = id;
    saveProgress();
    view.screen = "lesson";
    toTop();
    render();
  }

  function goHome() {
    if (view.screen === "speech") leaveSpeech();
    view.screen = "home";
    session = null;
    practice = null;
    writingView = null;
    makhrajView = null;
    toTop();
    render();
  }

  function renderLesson() {
    if (!session) {
      goHome();
      return;
    }
    const lesson = session.lesson;
    const step = lesson.steps[session.stepIndex];
    if (!step) {
      completeLesson();
      return;
    }
    const pct = Math.round((session.stepIndex / lesson.steps.length) * 100);
    let body = "";
    if (step.type === "note") body = noteMarkup(step);
    else if (step.type === "teach") body = teachMarkup(step);
    else if (step.type === "quiz") body = quizMarkup(step);
    else if (step.type === "read") body = readMarkup(step);
    else if (step.type === "map") body = makhrajMapMarkup(step);

    app.innerHTML =
      '<div class="lesson-top">' +
        '<button type="button" class="link-btn" data-action="home">← Daftar pelajaran</button>' +
        '<span class="lesson-top-title">' + esc(lesson.title) + "</span>" +
      "</div>" +
      '<div class="progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      body;
  }

  function noteMarkup(step) {
    const paragraphs = step.text
      .split("\n\n")
      .map(function (p) { return "<p>" + esc(p) + "</p>"; })
      .join("");
    return (
      '<section class="card">' +
        '<h2 class="step-title">' + esc(step.title) + "</h2>" +
        '<div class="step-text">' + paragraphs + "</div>" +
        '<button type="button" class="btn primary" data-action="next-step">Mengerti, lanjut</button>' +
      "</section>"
    );
  }

  function teachItems(step) {
    if (step.kind === "letters") {
      return parseLetters(step.letters).map(function (l) {
        return {
          arabic: l.ar,
          main: l.name,
          sub: l.note || (l.base !== "'" ? "bunyi “" + l.base + "”" : ""),
          speak: l.spoken,
          audio: letterAudio(l),
        };
      });
    }
    if (step.kind === "syllables") {
      const h = HARAKAT[step.harakat];
      const codes = { fathah: "a", kasrah: "i", dhammah: "u" };
      return parseLetters(step.letters).map(function (l) {
        return {
          arabic: l.ar + h.mark,
          main: l.base + h.vowel,
          sub: "",
          speak: l.ar + h.mark,
          audio: "audio/harakat/" + String(HIJAIYAH.indexOf(l) + 1).padStart(2, "0") + "-" + codes[step.harakat] + ".wav",
        };
      });
    }
    if (step.kind === "words") {
      return step.words.map(function (i) {
        const w = WORDS[i];
        return { arabic: w.ar, main: w.tr, sub: w.arti, speak: w.ar, audio: wordAudio(i) };
      });
    }
    return (step.items || []).map(function (it) {
      return Object.assign({}, it, {
        speak: it.arabic.indexOf("ـ") === -1 ? it.arabic : "",
      });
    });
  }

  function teachMarkup(step) {
    const items = teachItems(step);
    return (
      '<section class="card">' +
        '<h2 class="step-title">' + esc(step.title || "Perhatikan baik-baik") + "</h2>" +
        (step.note ? '<p class="muted">' + esc(step.note) + "</p>" : "") +
        '<div class="teach-grid">' +
          items
            .map(function (it) {
              return (
                '<div class="teach-item">' +
                  '<span class="arabic" lang="ar" dir="rtl">' + esc(it.arabic) + "</span>" +
                  '<span class="teach-main">' + esc(it.main) + "</span>" +
                  (it.sub ? '<span class="teach-sub">' + esc(it.sub) + "</span>" : "") +
                  (it.audio ? audioButton(it.audio) : speakButton(it.speak)) +
                "</div>"
              );
            })
            .join("") +
        "</div>" +
        '<button type="button" class="btn primary" data-action="next-step">Sudah saya lihat, lanjut</button>' +
      "</section>"
    );
  }

  function ensureQuestions(step) {
    if (session.questions) return;
    session.questions = buildQuestions(step);
    session.qIndex = 0;
    session.answered = null;
    session.correctCount = 0;
  }

  function optionsMarkup(q, answered, answerAction) {
    return q.options
      .map(function (opt, i) {
        let cls = "option";
        if (answered !== null) {
          if (i === q.answerIndex) cls += " correct";
          else if (i === answered) cls += " wrong";
          else cls += " dim";
        }
        const inner =
          q.optionLang === "ar"
            ? '<span class="arabic option-ar" lang="ar" dir="rtl">' + esc(opt) + "</span>"
            : "<span>" + esc(opt) + "</span>";
        return (
          '<button type="button" class="' + cls + '"' +
            (answered !== null ? " disabled" : ' data-action="' + answerAction + '" data-index="' + i + '"') +
          ">" + inner + "</button>"
        );
      })
      .join("");
  }

  function quizMarkup(step) {
    ensureQuestions(step);
    const questions = session.questions;
    const q = questions[session.qIndex];
    if (!q) {
      return noteMarkup({ title: "Selesai", text: "Semua soal sudah dikerjakan." });
    }
    const answered = session.answered;
    const isLast = session.qIndex === questions.length - 1;
    let feedback = "";
    if (answered !== null) {
      const right = answered === q.answerIndex;
      const correctText = q.options[q.answerIndex] || "";
      const correctHtml =
        q.optionLang === "ar"
          ? '<span class="arabic" lang="ar" dir="rtl">' + esc(correctText) + "</span>"
          : esc(correctText);
      feedback =
        '<div class="feedback ' + (right ? "ok" : "bad") + '" role="status">' +
          '<p class="feedback-title">' + (right ? "Benar!" : "Belum tepat") + "</p>" +
          (right ? "" : "<p>Jawaban yang benar: <strong>" + correctHtml + "</strong></p>") +
          (q.explain ? '<p class="explain">' + esc(q.explain) + "</p>" : "") +
          (isLast ? '<p class="quiz-summary">Benar ' + session.correctCount + " dari " + questions.length + " soal.</p>" : "") +
          '<button type="button" class="btn primary" data-action="next-question">' +
            (isLast ? "Lanjut" : "Soal berikutnya") +
          "</button>" +
        "</div>";
    }
    return (
      '<section class="card quiz-card">' +
        '<p class="eyebrow">Latihan ' + (session.qIndex + 1) + " dari " + questions.length + "</p>" +
        '<h2 class="prompt">' + esc(q.prompt) + "</h2>" +
        (q.arabic ? '<div class="arabic arabic-display" lang="ar" dir="rtl">' + esc(q.arabic) + "</div>" : "") +
        '<div class="options ' + (q.optionLang === "ar" ? "options-ar" : "") + '">' +
          optionsMarkup(q, answered, "answer") +
        "</div>" +
        feedback +
      "</section>"
    );
  }

  function readMarkup(step) {
    const revealed = session.revealed;
    return (
      '<section class="card">' +
        '<h2 class="step-title">' + esc(step.title) + "</h2>" +
        (step.note ? '<p class="muted">' + esc(step.note) + "</p>" : "") +
        '<div class="verses">' +
          step.verses
            .map(function (v, i) {
              const audioBtn = step.surah
                ? audioButton(ayahUrl(step.surah, step.startAyah + i), "▶ Dengarkan")
                : "";
              return (
                '<div class="verse">' +
                  '<p class="arabic verse-ar" lang="ar" dir="rtl">' + esc(v.ar) + "</p>" +
                  audioBtn +
                  (revealed ? '<p class="verse-tr">' + esc(v.tr) + "</p>" : "") +
                  (revealed && v.arti ? '<p class="verse-arti">' + esc(v.arti) + "</p>" : "") +
                "</div>"
              );
            })
            .join("") +
        "</div>" +
        (step.surah
          ? '<p class="muted small">Suara ayat oleh Syaikh Mahmoud Khalil Al-Husary.</p>'
          : "") +
        '<div class="row">' +
          '<button type="button" class="btn secondary" data-action="reveal">' +
            (revealed ? "Sembunyikan cara baca" : "Tampilkan cara membaca") +
          "</button>" +
          '<button type="button" class="btn primary" data-action="next-step">Lanjut</button>' +
        "</div>" +
      "</section>"
    );
  }

  function answerQuestion(index) {
    if (!session || session.answered !== null) return;
    const q = session.questions[session.qIndex];
    if (!q) return;
    session.answered = index;
    if (index === q.answerIndex) session.correctCount += 1;
    updateLetterStat(q.focusLetter, index === q.answerIndex);
    renderLesson();
  }

  function nextQuestion() {
    if (!session) return;
    if (session.qIndex < session.questions.length - 1) {
      session.qIndex += 1;
      session.answered = null;
      toTop();
      renderLesson();
    } else {
      nextStep();
    }
  }

  function nextStep() {
    if (!session) return;
    session.stepIndex += 1;
    session.questions = null;
    session.qIndex = 0;
    session.answered = null;
    session.correctCount = 0;
    session.revealed = false;
    toTop();
    renderLesson();
  }

  function completeLesson() {
    const lesson = session.lesson;
    const review = progress.reviews[lesson.id];
    progress.completed[lesson.id] = true;
    if (review) {
      review.stage = Math.min(review.stage + 1, REVIEW_INTERVALS.length - 1);
      review.lastAt = Date.now();
    } else {
      progress.reviews[lesson.id] = { stage: 0, lastAt: Date.now() };
    }
    const next = LESSONS[LESSONS.indexOf(lesson) + 1] || null;
    progress.lastLesson = next ? next.id : lesson.id;
    saveProgress();
    view.screen = "done";
    toTop();
    render();
  }

  function renderDone() {
    if (!session) {
      goHome();
      return;
    }
    const lesson = session.lesson;
    const next = LESSONS[LESSONS.indexOf(lesson) + 1] || null;
    app.innerHTML =
      '<section class="card done-card">' +
        '<div class="done-mark" aria-hidden="true">✓</div>' +
        '<p class="eyebrow">Alhamdulillah</p>' +
        "<h1>Pelajaran selesai</h1>" +
        '<p class="muted">' + esc(lesson.title) + " sudah Anda selesaikan.</p>" +
        '<div class="done-actions">' +
          (next
            ? '<button type="button" class="btn primary" data-action="start-lesson" data-id="' + esc(next.id) + '">Pelajaran berikutnya: ' + esc(next.title) + "</button>"
            : '<button type="button" class="btn primary" data-action="home">Kembali ke daftar</button>') +
          '<button type="button" class="btn secondary" data-action="start-lesson" data-id="' + esc(lesson.id) + '">Ulangi pelajaran</button>' +
          '<button type="button" class="btn ghost" data-action="home">Daftar pelajaran</button>' +
        "</div>" +
      "</section>";
  }

  /* ---------------- tampilan: latihan bebas ---------------- */

  function practiceLabel(cat) {
    if (cat === "huruf") return "Huruf";
    if (cat === "harakat") return "Harakat";
    if (cat === "hafalan") return "Hafalan";
    return "Kata";
  }

  function makePracticeQuestion(cat) {
    if (cat === "huruf") {
      const roll = Math.random();
      if (roll < 0.25) return finalizeQuestion(qDots(HIJAIYAH));
      return finalizeQuestion(roll < 0.6 ? qName(HIJAIYAH) : qPick(HIJAIYAH));
    }
    if (cat === "harakat") {
      return finalizeQuestion(qHarakat(consonants(), ["fathah", "kasrah", "dhammah"]));
    }
    if (cat === "hafalan") {
      const letter = rnd(weightedLetterPool());
      const kinds = ["name", "pick", "dots", "makhraj"];
      if (letter.base !== "a") kinds.push("harakat");
      const kind = rnd(kinds);
      if (kind === "name") return finalizeQuestion(qName(HIJAIYAH, letter));
      if (kind === "pick") return finalizeQuestion(qPick(HIJAIYAH, letter));
      if (kind === "dots") return finalizeQuestion(qDots(HIJAIYAH, letter));
      if (kind === "makhraj") return finalizeQuestion(qMakhraj(HIJAIYAH, letter));
      return finalizeQuestion(qHarakat(consonants(), ["fathah", "kasrah", "dhammah"], letter));
    }
    return finalizeQuestion(qWord(WORDS));
  }

  function startPractice(cat) {
    practice = { cat: cat, q: makePracticeQuestion(cat), answered: null, correct: 0, total: 0 };
    view.screen = "practice";
    toTop();
    render();
  }

  function practiceAnswer(index) {
    if (!practice || practice.answered !== null) return;
    practice.answered = index;
    practice.total += 1;
    if (index === practice.q.answerIndex) practice.correct += 1;
    updateLetterStat(practice.q.focusLetter, index === practice.q.answerIndex);
    renderPractice();
  }

  function practiceNext() {
    if (!practice) return;
    practice.q = makePracticeQuestion(practice.cat);
    practice.answered = null;
    toTop();
    renderPractice();
  }

  function renderPractice() {
    if (!practice) {
      goHome();
      return;
    }
    const p = practice;
    const q = p.q;
    const answered = p.answered;
    const right = answered !== null && answered === q.answerIndex;
    const correctText = q.options[q.answerIndex] || "";
    const correctHtml =
      q.optionLang === "ar"
        ? '<span class="arabic" lang="ar" dir="rtl">' + esc(correctText) + "</span>"
        : esc(correctText);
    const feedback =
      answered === null
        ? ""
        : '<div class="feedback ' + (right ? "ok" : "bad") + '" role="status">' +
            '<p class="feedback-title">' + (right ? "Benar!" : "Belum tepat") + "</p>" +
            (right ? "" : "<p>Jawaban yang benar: <strong>" + correctHtml + "</strong></p>") +
            (q.explain ? '<p class="explain">' + esc(q.explain) + "</p>" : "") +
            '<button type="button" class="btn primary" data-action="practice-next">Soal berikutnya</button>' +
          "</div>";

    app.innerHTML =
      '<div class="lesson-top">' +
        '<button type="button" class="link-btn" data-action="home">← Daftar pelajaran</button>' +
        '<span class="lesson-top-title">Latihan bebas</span>' +
      "</div>" +
      '<section class="card quiz-card">' +
        '<div class="practice-head">' +
          '<p class="eyebrow">Latihan ' + practiceLabel(p.cat) + "</p>" +
          '<p class="muted small">Benar ' + p.correct + " dari " + p.total + "</p>" +
        "</div>" +
        (p.cat === "hafalan" ? '<p class="muted small">Huruf yang pernah salah akan lebih sering muncul.</p>' : "") +
        '<h2 class="prompt">' + esc(q.prompt) + "</h2>" +
        (q.arabic ? '<div class="arabic arabic-display" lang="ar" dir="rtl">' + esc(q.arabic) + "</div>" : "") +
        '<div class="options ' + (q.optionLang === "ar" ? "options-ar" : "") + '">' +
          optionsMarkup(q, answered, "practice-answer") +
        "</div>" +
        feedback +
      "</section>" +
      '<div class="chips practice-chips">' +
        ["huruf", "harakat", "kata", "hafalan"]
          .map(function (c) {
            return '<button type="button" class="chip' + (c === p.cat ? " active" : "") + '" data-action="practice" data-cat="' + c + '">' + practiceLabel(c) + "</button>";
          })
          .join("") +
      "</div>";
  }

  /* ---------------- latihan bersuara ---------------- */

  let speechView = null;
  let mediaRecorder = null;
  let mediaChunks = [];
  let mediaStream = null;
  let recordTimer = null;
  let recognition = null;

  function speechAyatList() {
    const list = [];
    FATIHAH.slice(0, 3).forEach(function (v, i) {
      list.push({ ar: v.ar, tr: v.tr, arti: v.arti, surah: 1, ayah: i + 1 });
    });
    IKHLAS.forEach(function (v, i) {
      list.push({ ar: v.ar, tr: v.tr, arti: v.arti, surah: 112, ayah: i + 1 });
    });
    ANNAS.slice(0, 2).forEach(function (v, i) {
      list.push({ ar: v.ar, tr: v.tr, arti: v.arti, surah: 114, ayah: i + 1 });
    });
    return list;
  }

  function currentSpeechItem() {
    if (speechView.material === "kata") {
      const idx = speechView.index % WORDS.length;
      const w = WORDS[idx];
      return { ar: w.ar, tr: w.tr, arti: w.arti, type: "kata", audioIndex: idx };
    }
    const list = speechAyatList();
    const v = list[speechView.index % list.length];
    return { ar: v.ar, tr: v.tr, arti: v.arti, surah: v.surah, ayah: v.ayah, type: "ayat" };
  }

  function resetSpeechAttempt() {
    if (!speechView) return;
    cancelRecognition();
    if (speechView.recordingUrl) URL.revokeObjectURL(speechView.recordingUrl);
    speechView.recordingUrl = null;
    speechView.transcript = "";
    speechView.interim = "";
    speechView.checked = false;
    toTop();
    renderSpeech();
  }

  function openSpeech() {    leaveSpeech();
    speechView = {
      material: "kata",
      index: 0,
      recordingUrl: null,
      recordingNow: false,
      recordingStart: 0,
      error: "",
      recognizing: false,
      transcript: "",
      interim: "",
      checked: false,
    };
    view.screen = "speech";
    toTop();
    render();
  }

  function stopMediaStream() {
    if (recordTimer) {
      clearInterval(recordTimer);
      recordTimer = null;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach(function (track) { track.stop(); });
      mediaStream = null;
    }
  }

  function cancelRecognition() {
    if (recognition) {
      try {
        recognition.onend = null;
        recognition.onerror = null;
        recognition.onresult = null;
        recognition.abort();
      } catch (err) { /* abaikan */ }
      recognition = null;
    }
    if (speechView) {
      speechView.recognizing = false;
      speechView.interim = "";
    }
  }

  function leaveSpeech() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.stop(); } catch (err) { /* abaikan */ }
    }
    stopMediaStream();
    mediaRecorder = null;
    cancelRecognition();
    if (speechView && speechView.recordingUrl) URL.revokeObjectURL(speechView.recordingUrl);
    speechView = null;
  }

  function formatTime(seconds) {
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  function updateRecordTimer() {
    const el = document.getElementById("rec-timer");
    if (!el || !speechView || !speechView.recordingStart) return;
    el.textContent = formatTime(Math.floor((Date.now() - speechView.recordingStart) / 1000));
  }

  function startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      speechView.error = "Perekam suara tidak didukung di browser ini.";
      renderSpeech();
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      mediaStream = stream;
      mediaChunks = [];
      let mime = "";
      ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].forEach(function (m) {
        if (!mime && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) mime = m;
      });
      let recorder;
      try {
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch (err) {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorder = recorder;
      recorder.addEventListener("dataavailable", function (event) {
        if (event.data && event.data.size) mediaChunks.push(event.data);
      });
      recorder.addEventListener("stop", function () {
        const blob = new Blob(mediaChunks, { type: recorder.mimeType || "audio/webm" });
        stopMediaStream();
        if (!speechView) return;
        const url = URL.createObjectURL(blob);
        if (speechView.recordingUrl) URL.revokeObjectURL(speechView.recordingUrl);
        speechView.recordingNow = false;
        speechView.recordingUrl = url;
        speechView.error = "";
        renderSpeech();
      });
      recorder.start();
      speechView.recordingNow = true;
      speechView.recordingStart = Date.now();
      speechView.error = "";
      renderSpeech();
      recordTimer = setInterval(updateRecordTimer, 500);
    }).catch(function () {
      speechView.error = "Mikrofon tidak bisa dipakai. Izinkan akses mikrofon di browser, lalu coba lagi.";
      renderSpeech();
    });
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
  }

  function recognitionSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function startRecognition() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec || !speechView) return;
    cancelRecognition();
    recognition = new Rec();
    recognition.lang = "ar-SA";
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    recognition.continuous = false;
    speechView.recognizing = true;
    speechView.checked = false;
    speechView.transcript = "";
    speechView.interim = "";
    speechView.error = "";
    recognition.onresult = function (event) {
      let finalText = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript + " ";
        else interim += event.results[i][0].transcript + " ";
      }
      if (finalText) speechView.transcript += finalText;
      speechView.interim = interim;
      renderSpeech();
    };
    recognition.onerror = function (event) {
      speechView.recognizing = false;
      speechView.error = event.error === "not-allowed"
        ? "Izinkan akses mikrofon untuk memeriksa bacaan."
        : "Pemeriksa otomatis gagal (" + event.error + "). Coba lagi.";
      renderSpeech();
    };
    recognition.onend = function () {
      speechView.recognizing = false;
      speechView.checked = true;
      renderSpeech();
    };
    try {
      recognition.start();
      renderSpeech();
    } catch (err) {
      speechView.recognizing = false;
      speechView.error = "Pemeriksa otomatis tidak bisa dijalankan.";
      renderSpeech();
    }
  }

  function normalizeArabic(text) {
    return String(text)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speechComparison() {
    const item = currentSpeechItem();
    const expected = item.ar.split(/\s+/).filter(Boolean);
    const spoken = normalizeArabic(speechView.transcript).split(/\s+/).filter(Boolean);
    const used = [];
    return expected.map(function (word) {
      const norm = normalizeArabic(word);
      let found = -1;
      for (let i = 0; i < spoken.length; i += 1) {
        if (used.indexOf(i) !== -1) continue;
        if (spoken[i] === norm || spoken[i].indexOf(norm) !== -1 || norm.indexOf(spoken[i]) !== -1) {
          found = i;
          break;
        }
      }
      if (found !== -1) used.push(found);
      return { word: word, ok: found !== -1 };
    });
  }

  function lettersIn(text) {
    const seen = [];
    Array.from(text).forEach(function (ch) {
      const letter = HIJAIYAH.find(function (l) { return l.ar === ch; });
      if (letter && seen.indexOf(letter) === -1) seen.push(letter);
    });
    return seen;
  }

  function makhrajListMarkup(letters) {
    return (
      '<ul class="makhraj-list">' +
      letters
        .map(function (l) {
          return (
            "<li>" +
              '<span class="arabic makhraj-ar" lang="ar" dir="rtl">' + esc(l.ar) + "</span>" +
              "<span><strong>" + esc(l.name) + "</strong> - " + esc(l.makhraj) +
              ' <span class="muted">(' + esc(l.makhrajGroup.toLowerCase()) + ")</span></span>" +
            "</li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }

  function renderSpeech() {
    if (!speechView) {
      goHome();
      return;
    }
    const s = speechView;
    const item = currentSpeechItem();
    const letters = lettersIn(item.ar);
    const isAyat = item.type === "ayat";

    let reference = "";
    if (isAyat) {
      reference = audioButton(ayahUrl(item.surah, item.ayah), "▶ Contoh qari");
    } else {
      reference = audioButton(wordAudio(item.audioIndex), "▶ Contoh suara") || speakButton(item.ar, "▶ Contoh suara");
    }

    let checkBlock = "";
    if (recognitionSupported()) {
      let resultBlock = "";
      if (s.transcript) {
        const comparison = speechComparison();
        const bad = comparison.filter(function (r) { return !r.ok; });
        resultBlock =
          '<p class="muted small">Yang terdengar komputer: “' + esc(s.transcript.trim()) + "”</p>" +
          '<div class="word-chips">' +
            comparison
              .map(function (r) {
                return '<span class="word-chip ' + (r.ok ? "ok" : "bad") + '" lang="ar" dir="rtl">' + esc(r.word) + "</span>";
              })
              .join("") +
          "</div>";
        if (bad.length) {
          const badLetters = [];
          bad.forEach(function (r) {
            lettersIn(r.word).forEach(function (l) {
              if (badLetters.indexOf(l) === -1) badLetters.push(l);
            });
          });
          resultBlock +=
            '<div class="feedback bad correction">' +
              '<p class="feedback-title">Bagian yang perlu diperhatikan</p>' +
              "<p>" + bad.length + " kata belum dikenali dengan tepat. Periksa tempat keluar hurufnya:</p>" +
              makhrajListMarkup(badLetters) +
            "</div>";
        } else {
          resultBlock +=
            '<div class="feedback ok">' +
              '<p class="feedback-title">Semua kata dikenali</p>' +
              "<p>Bagus! Cocokkan lagi dengan suara qari untuk memastikan panjang-pendeknya.</p>" +
            "</div>";
        }
      } else if (s.interim) {
        resultBlock = '<p class="muted small">Yang terdengar komputer: “' + esc(s.interim.trim()) + "”</p>";
      }
      checkBlock =
        '<div class="check-block">' +
          '<button type="button" class="btn secondary" data-action="speech-check"' + (s.recognizing ? " disabled" : "") + ">" +
            (s.recognizing ? "Mendengarkan…" : "Periksa bacaan (otomatis)") +
          "</button>" +
          '<p class="muted small">Pemeriksa otomatis hanya membandingkan kata yang dikenali komputer - bukan menilai tajwid atau makhraj. Hasilnya bisa kurang tepat.</p>' +
          resultBlock +
        "</div>";
    }

    let playback = "";
    if (s.recordingUrl) {
      playback =
        '<div class="playback">' +
          '<p class="muted small">Dengarkan rekaman Anda, lalu bandingkan dengan contoh.</p>' +
          '<audio controls src="' + esc(s.recordingUrl) + '"></audio>' +
          '<button type="button" class="btn ghost" data-action="speech-clear">Hapus rekaman</button>' +
        "</div>";
    }

    const recordArea = s.recordingNow
      ? '<button type="button" class="btn danger" data-action="speech-stop">■ Selesai merekam</button>' +
        '<span class="rec-timer" id="rec-timer">0:00</span>'
      : '<button type="button" class="btn primary" data-action="speech-record">● Rekam suara</button>';

    app.innerHTML =
      '<div class="lesson-top">' +
        '<button type="button" class="link-btn" data-action="home">← Daftar pelajaran</button>' +
        '<span class="lesson-top-title">Latihan bersuara</span>' +
      "</div>" +
      '<div class="chips">' +
        ["kata", "ayat"].map(function (m) {
          return '<button type="button" class="chip' + (s.material === m ? " active" : "") + '"' + (s.recordingNow ? " disabled" : "") + ' data-action="speech-material" data-material="' + m + '">' +
            (m === "kata" ? "Kata" : "Ayat pendek") + "</button>";
        }).join("") +
      "</div>" +
      '<section class="card speech-card">' +
        '<p class="eyebrow">Latihan bersuara</p>' +
        '<p class="arabic speech-ar' + (isAyat ? " speech-ar-ayat" : "") + '" lang="ar" dir="rtl">' + esc(item.ar) + "</p>" +
        '<p class="speech-hint">' + esc(item.tr) + (isAyat ? " · ayat " + item.ayah : " · " + esc(item.arti)) + "</p>" +
        (reference ? '<div class="row">' + reference + "</div>" : "") +
        '<div class="record-row">' + recordArea + "</div>" +
        (s.error ? '<p class="notice bad">' + esc(s.error) + "</p>" : "") +
        playback +
        checkBlock +
        '<details class="makhraj-box">' +
          "<summary>Tempat keluar huruf pada bacaan ini</summary>" +
          makhrajListMarkup(letters) +
        "</details>" +
        '<div class="row">' +
          '<button type="button" class="btn secondary" data-action="speech-next"' + (s.recordingNow ? " disabled" : "") + '>Bacaan lain ↻</button>' +
        "</div>" +
        '<p class="muted small">Rekaman hanya tersimpan sementara di perangkat Anda dan tidak dikirim ke mana-mana. Latihan ini alat bantu - tetap utamakan bimbingan guru.</p>' +
      "</section>";
  }

  /* ---------------- latihan menulis ---------------- */

  let writingView = null;
  let writingCanvas = null;
  let writingCtx = null;
  let writingStroke = null;

  function openWriting() {
    writingView = { index: 0, guideOn: true, strokes: [] };
    view.screen = "writing";
    toTop();
    render();
  }

  function renderWriting() {
    const letter = HIJAIYAH[writingView.index];
    app.innerHTML =
      '<div class="lesson-top">' +
        '<button type="button" class="link-btn" data-action="home">← Daftar pelajaran</button>' +
        '<span class="lesson-top-title">Latihan menulis</span>' +
      "</div>" +
      '<section class="card writing-card">' +
        '<p class="eyebrow">Latihan menulis</p>' +
        '<div class="writing-head">' +
          '<p class="writing-name" id="writing-name">' + esc(letter.name) + "</p>" +
          '<label class="writing-select-label">Pilih huruf' +
            '<select id="writing-select">' +
              HIJAIYAH.map(function (l, i) {
                return '<option value="' + i + '">' + esc(l.name) + "</option>";
              }).join("") +
            "</select>" +
          "</label>" +
        "</div>" +
        '<p class="muted">Tebalkan huruf contoh dengan jari atau mouse. Setelah terbiasa, sembunyikan contoh dan coba dari ingatan.</p>' +
        '<div class="writing-stage"><canvas id="writing-canvas" aria-label="Kanvas menulis huruf"></canvas></div>' +
        '<div class="row">' +
          '<button type="button" class="btn secondary" data-action="writing-guide">' + (writingView.guideOn ? "Sembunyikan contoh" : "Tampilkan contoh") + "</button>" +
          '<button type="button" class="btn secondary" data-action="writing-clear">Hapus tulisan</button>' +
        "</div>" +
        '<div class="row">' +
          '<button type="button" class="btn ghost" data-action="writing-prev">← Huruf sebelumnya</button>' +
          '<button type="button" class="btn primary" data-action="writing-next">Huruf berikutnya →</button>' +
        "</div>" +
        '<p class="muted small">Tips: tulis 3 kali sambil melihat contoh, lalu sekali tanpa contoh. Ucapkan nama hurufnya saat menulis.</p>' +
      "</section>";
    initWritingCanvas();
  }

  function initWritingCanvas() {
    writingCanvas = document.getElementById("writing-canvas");
    if (!writingCanvas) return;
    const stage = writingCanvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(280, stage.clientWidth);
    const height = Math.round(Math.min(420, Math.max(300, width * 0.68)));
    writingCanvas.style.width = width + "px";
    writingCanvas.style.height = height + "px";
    writingCanvas.width = Math.round(width * dpr);
    writingCanvas.height = Math.round(height * dpr);
    writingCtx = writingCanvas.getContext("2d");
    writingCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    writingCtx.lineCap = "round";
    writingCtx.lineJoin = "round";
    writingCtx.lineWidth = 14;
    writingCtx.strokeStyle = "#0f5a47";
    writingCanvas.onpointerdown = onWritingDown;
    writingCanvas.onpointermove = onWritingMove;
    writingCanvas.onpointerup = onWritingUp;
    writingCanvas.onpointercancel = onWritingUp;

    const select = document.getElementById("writing-select");
    if (select) {
      select.value = String(writingView.index);
      select.onchange = function () {
        writingView.index = Number(select.value);
        writingView.strokes = [];
        updateWritingName();
        drawWriting();
      };
    }
    drawWriting();
  }

  function updateWritingName() {
    const el = document.getElementById("writing-name");
    if (el) el.textContent = HIJAIYAH[writingView.index].name;
  }

  function writingPoint(event) {
    const rect = writingCanvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onWritingDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    try { writingCanvas.setPointerCapture(event.pointerId); } catch (err) { /* abaikan */ }
    writingStroke = { points: [writingPoint(event)] };
    writingView.strokes.push(writingStroke);
    drawWritingDot(writingStroke.points[0]);
  }

  function onWritingMove(event) {
    if (!writingStroke) return;
    event.preventDefault();
    const pt = writingPoint(event);
    const prev = writingStroke.points[writingStroke.points.length - 1];
    writingStroke.points.push(pt);
    writingCtx.beginPath();
    writingCtx.moveTo(prev.x, prev.y);
    writingCtx.lineTo(pt.x, pt.y);
    writingCtx.stroke();
  }

  function onWritingUp(event) {
    if (writingStroke && writingStroke.points.length === 1) drawWritingDot(writingStroke.points[0]);
    writingStroke = null;
    if (event && event.pointerId !== undefined && writingCanvas) {
      try { writingCanvas.releasePointerCapture(event.pointerId); } catch (err) { /* abaikan */ }
    }
  }

  function drawWritingDot(pt) {
    writingCtx.beginPath();
    writingCtx.arc(pt.x, pt.y, writingCtx.lineWidth / 2, 0, Math.PI * 2);
    writingCtx.fillStyle = writingCtx.strokeStyle;
    writingCtx.fill();
  }

  function drawWriting() {
    if (!writingCtx || !writingCanvas || !writingView) return;
    const w = writingCanvas.clientWidth;
    const h = writingCanvas.clientHeight;
    writingCtx.clearRect(0, 0, w, h);
    if (writingView.guideOn) {
      writingCtx.save();
      writingCtx.fillStyle = "#d9cebd";
      writingCtx.textAlign = "center";
      writingCtx.textBaseline = "middle";
      writingCtx.font = '700 ' + Math.round(Math.min(w, h) * 0.72) + 'px "Amiri", "Geeza Pro", "Al Bayan", serif';
      writingCtx.fillText(HIJAIYAH[writingView.index].ar, w / 2, h / 2);
      writingCtx.restore();
    }
    writingView.strokes.forEach(function (stroke) {
      if (stroke.points.length === 1) {
        drawWritingDot(stroke.points[0]);
        return;
      }
      for (let i = 1; i < stroke.points.length; i += 1) {
        writingCtx.beginPath();
        writingCtx.moveTo(stroke.points[i - 1].x, stroke.points[i - 1].y);
        writingCtx.lineTo(stroke.points[i].x, stroke.points[i].y);
        writingCtx.stroke();
      }
    });
  }

  function toggleWritingGuide() {
    writingView.guideOn = !writingView.guideOn;
    const btn = document.querySelector('[data-action="writing-guide"]');
    if (btn) btn.textContent = writingView.guideOn ? "Sembunyikan contoh" : "Tampilkan contoh";
    drawWriting();
  }

  function clearWriting() {
    writingView.strokes = [];
    drawWriting();
  }

  function writingChange(delta) {
    writingView.index = (writingView.index + delta + HIJAIYAH.length) % HIJAIYAH.length;
    writingView.strokes = [];
    updateWritingName();
    const select = document.getElementById("writing-select");
    if (select) select.value = String(writingView.index);
    drawWriting();
  }

  /* ---------------- peta makhraj ---------------- */

  function makhrajBadge(n, x, y) {
    return (
      '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#ffffff" stroke="#4a4133" stroke-width="2"/>' +
      '<text x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="#2b2823">' + n + "</text>"
    );
  }

  function makhrajMapMarkup(step) {
    const svg =
      '<svg viewBox="0 0 360 300" role="img" aria-label="Bagan sederhana mulut, tenggorokan, dan hidung">' +
        '<ellipse cx="180" cy="132" rx="112" ry="120" fill="#faf1e3" stroke="#d9c7ac" stroke-width="2"/>' +
        '<ellipse cx="180" cy="62" rx="40" ry="22" fill="#cfe4f6" stroke="#9bc0dd" stroke-width="2"/>' +
        '<path d="M136 106 q12 -11 24 0" fill="none" stroke="#8a7a63" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M200 106 q12 -11 24 0" fill="none" stroke="#8a7a63" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="180" cy="168" rx="62" ry="38" fill="#fbe9e4" stroke="#d9a79b" stroke-width="2"/>' +
        '<ellipse cx="180" cy="168" rx="68" ry="44" fill="none" stroke="#c97c6b" stroke-width="3"/>' +
        '<path d="M134 186 C150 164 210 164 226 186 C210 199 150 199 134 186 Z" fill="#e59a94" stroke="#c97c6b" stroke-width="1.5"/>' +
        '<rect x="158" y="203" width="44" height="45" rx="20" fill="#d8cbf0" stroke="#b3a2db" stroke-width="2"/>' +
        makhrajBadge(1, 180, 146) +
        makhrajBadge(2, 180, 181) +
        makhrajBadge(3, 258, 168) +
        makhrajBadge(4, 180, 226) +
        makhrajBadge(5, 180, 62) +
      "</svg>";

    const legend = [
      { color: "#fbe9e4", name: "Rongga mulut", desc: "huruf panjang (mad): ا و ي" },
      { color: "#e59a94", name: "Lidah", desc: "huruf terbanyak: ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث" },
      { color: "#c97c6b", name: "Bibir", desc: "ف dari bibir bawah + gigi atas; ب م و dari dua bibir" },
      { color: "#d8cbf0", name: "Tenggorokan", desc: "pangkal: ء ه · tengah: ع ح · ujung: غ خ" },
      { color: "#cfe4f6", name: "Rongga hidung", desc: "ghunnah pada ن م, terutama saat bertasydid" },
    ];

    return (
      '<section class="card makhraj-map-card">' +
        '<h2 class="step-title">' + esc(step.title) + "</h2>" +
        '<div class="makhraj-map">' + svg + "</div>" +
        '<ol class="map-legend">' +
          legend
            .map(function (item, i) {
              return (
                "<li>" +
                  '<span class="legend-dot" style="background:' + item.color + '"></span>' +
                  "<div><strong>" + (i + 1) + ". " + esc(item.name) + "</strong>" +
                  "<p>" + esc(item.desc) + "</p></div>" +
                "</li>"
              );
            })
            .join("") +
        "</ol>" +
        '<button type="button" class="btn primary" data-action="next-step">Mengerti, lanjut</button>' +
      "</section>"
    );
  }

  /* ---------------- latihan makhraj ---------------- */

  let makhrajView = null;

  function makhrajGroups() {
    return ["Tenggorokan", "Lidah", "Bibir", "Rongga"];
  }

  function openMakhraj() {
    makhrajView = { filter: "Semua", index: 0, repeats: 0 };
    view.screen = "makhraj";
    toTop();
    render();
  }

  function makhrajLetters() {
    if (makhrajView.filter === "Semua") return HIJAIYAH;
    return HIJAIYAH.filter(function (l) { return l.makhrajGroup === makhrajView.filter; });
  }

  function renderMakhraj() {
    const letters = makhrajLetters();
    const letter = letters[makhrajView.index % letters.length];
    const dots = [0, 1, 2]
      .map(function (i) {
        return '<span class="repeat-dot' + (i < makhrajView.repeats ? " done" : "") + '"></span>';
      })
      .join("");
    app.innerHTML =
      '<div class="lesson-top">' +
        '<button type="button" class="link-btn" data-action="home">← Daftar pelajaran</button>' +
        '<span class="lesson-top-title">Latihan makhraj</span>' +
      "</div>" +
      '<div class="chips">' +
        ["Semua"].concat(makhrajGroups())
          .map(function (g) {
            return '<button type="button" class="chip' + (makhrajView.filter === g ? " active" : "") + '" data-action="makhraj-filter" data-group="' + g + '">' + g + "</button>";
          })
          .join("") +
      "</div>" +
      '<section class="card makhraj-drill">' +
        '<p class="eyebrow">Latihan makhraj</p>' +
        '<p class="arabic arabic-display" lang="ar" dir="rtl">' + esc(letter.ar) + "</p>" +
        '<p class="makhraj-drill-name">' + esc(letter.name) + ' <span class="muted">· ' + esc(letter.makhrajGroup.toLowerCase()) + "</span></p>" +
        '<div class="makhraj-guide">' +
          '<p class="eyebrow">Tempat keluar</p>' +
          "<p>" + esc(letter.makhraj) + "</p>" +
        "</div>" +
        audioButton(letterAudio(letter), "▶ Dengar nama huruf") +
        '<div class="repeat-box">' +
          '<p class="repeat-title">Ucapkan 3 kali dengan jelas</p>' +
          '<div class="repeat-dots" aria-hidden="true">' + dots + "</div>" +
          (makhrajView.repeats < 3
            ? '<button type="button" class="btn secondary" data-action="makhraj-repeat">Sudah diucapkan</button>'
            : '<p class="repeat-done">Bagus! Lanjut ke huruf berikutnya.</p>') +
        "</div>" +
        '<div class="row">' +
          '<button type="button" class="btn ghost" data-action="makhraj-prev">← Huruf sebelumnya</button>' +
          '<button type="button" class="btn primary" data-action="makhraj-next">Huruf berikutnya →</button>' +
        "</div>" +
        '<p class="muted small">Ulangi pelan-pelan. Lebih baik 3 kali dengan benar daripada 10 kali terburu-buru.</p>' +
      "</section>";
  }

  /* ---------------- pengatur ukuran tulisan ---------------- */

  function changeScale(delta) {
    progress.scale = Math.min(1.4, Math.max(0.8, Math.round((progress.scale + delta) * 10) / 10));
    document.documentElement.style.setProperty("--fs-scale", String(progress.scale));
    saveProgress();
  }

  /* ---------------- acara ---------------- */

  app.addEventListener("click", function (event) {
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const action = el.getAttribute("data-action");
    if (action === "home") goHome();
    else if (action === "start-lesson") startLesson(el.getAttribute("data-id"));
    else if (action === "next-step") nextStep();
    else if (action === "answer") answerQuestion(Number(el.getAttribute("data-index")));
    else if (action === "next-question") nextQuestion();
    else if (action === "reveal") {
      if (session) {
        session.revealed = !session.revealed;
        renderLesson();
      }
    } else if (action === "speak") speak(el.getAttribute("data-text"));
    else if (action === "play-clip") playClip(el);
    else if (action === "practice") startPractice(el.getAttribute("data-cat"));
    else if (action === "practice-answer") practiceAnswer(Number(el.getAttribute("data-index")));
    else if (action === "practice-next") practiceNext();
    else if (action === "speech") openSpeech();
    else if (action === "speech-material") {
      if (speechView) {
        speechView.material = el.getAttribute("data-material");
        speechView.index = 0;
        resetSpeechAttempt();
      }
    } else if (action === "speech-next") {
      if (speechView) {
        speechView.index += 1;
        resetSpeechAttempt();
      }
    } else if (action === "speech-record") startRecording();
    else if (action === "speech-stop") stopRecording();
    else if (action === "speech-clear") {
      if (speechView) {
        if (speechView.recordingUrl) URL.revokeObjectURL(speechView.recordingUrl);
        speechView.recordingUrl = null;
        renderSpeech();
      }
    } else if (action === "speech-check") startRecognition();
    else if (action === "writing") openWriting();
    else if (action === "writing-guide") toggleWritingGuide();
    else if (action === "writing-clear") clearWriting();
    else if (action === "writing-next") writingChange(1);
    else if (action === "writing-prev") writingChange(-1);
    else if (action === "makhraj") openMakhraj();
    else if (action === "makhraj-filter") {
      if (makhrajView) {
        makhrajView.filter = el.getAttribute("data-group");
        makhrajView.index = 0;
        makhrajView.repeats = 0;
        renderMakhraj();
      }
    } else if (action === "makhraj-next") {
      if (makhrajView) {
        makhrajView.index += 1;
        makhrajView.repeats = 0;
        renderMakhraj();
      }
    } else if (action === "makhraj-prev") {
      if (makhrajView) {
        makhrajView.index -= 1;
        makhrajView.repeats = 0;
        renderMakhraj();
      }
    } else if (action === "makhraj-repeat") {
      if (makhrajView) {
        makhrajView.repeats = Math.min(3, makhrajView.repeats + 1);
        renderMakhraj();
      }
    }
  });

  document.getElementById("brand").addEventListener("click", goHome);
  document.getElementById("fontMinus").addEventListener("click", function () { changeScale(-0.1); });
  document.getElementById("fontPlus").addEventListener("click", function () { changeScale(0.1); });

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = function () {
      cachedArabicVoice = null;
      if (view.screen === "lesson" && session) {
        const step = session.lesson.steps[session.stepIndex];
        if (step && step.type === "teach") renderLesson();
      }
    };
  }

  window.addEventListener("resize", function () {
    if (view.screen === "writing" && writingView) initWritingCanvas();
  });

  /* ---------------- mulai ---------------- */

  function render() {
    if (view.screen === "home") renderHome();
    else if (view.screen === "lesson") renderLesson();
    else if (view.screen === "done") renderDone();
    else if (view.screen === "practice") renderPractice();
    else if (view.screen === "speech") renderSpeech();
    else if (view.screen === "writing") renderWriting();
    else if (view.screen === "makhraj") renderMakhraj();
  }

  render();
})();
