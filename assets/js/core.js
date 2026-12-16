/* Core helpers, router, theme, progress, slides, glossary, shared drill widget */
(function () {
  const App = (window.App = {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  App.$ = $; App.$$ = $$;

  App.h = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  };
  App.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  App.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  App.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  App.num = (s) => { const v = parseFloat(String(s).replace(/[\s ,]/g, "").replace("−", "-")); return isNaN(v) ? null : v; };
  App.norm = (s) => String(s).toLowerCase().replace(/[\s.,;:!?'"()\-–—]+/g, " ").trim();

  /* safe storage */
  App.store = {
    get(k, d) { try { const v = localStorage.getItem("cs11:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("cs11:" + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
  };

  /* ------------ shared drill widget ------------
     opts: {title, kind, intro, gen() -> {q, answer, check(str)->bool, steps, choices, placeholder, answerNote}} */
  App.drill = function (container, opts) {
    if (!container) return;
    const st = { right: 0, total: 0, streak: 0 };
    container.innerHTML = "";
    const head = App.h("div", { class: "tool-head" }, App.h("span", { class: "tool-kind" }, opts.kind || "Drill"), App.h("h3", null, opts.title), App.h("span", { class: "score", style: "margin-left:auto" }, ""));
    const intro = opts.intro ? App.h("p", { class: "small muted", html: opts.intro }) : null;
    const qEl = App.h("div", { class: "drill-q" });
    const form = App.h("form", { class: "row" });
    const fb = App.h("div", { class: "fb", hidden: true });
    const stepsBox = App.h("div");
    const next = App.h("button", { type: "button", class: "small", onclick: () => newQ() }, "New question →");
    container.append(head, intro || "", qEl, form, fb, stepsBox, App.h("div", { class: "row", style: "margin-top:10px" }, next));
    let cur, answered;
    function score() { head.querySelector(".score").textContent = `${st.right}/${st.total} correct · streak ${st.streak}`; }
    function newQ() {
      cur = opts.gen(); answered = false;
      qEl.innerHTML = cur.q; fb.hidden = true; stepsBox.innerHTML = ""; form.innerHTML = "";
      if (cur.choices) {
        App.shuffle(cur.choices).forEach((c) => form.append(App.h("button", { type: "button", onclick: () => submit(c) }, c)));
      } else {
        const inp = App.h("input", { type: "text", class: "mono", placeholder: cur.placeholder || "Your answer", autocomplete: "off", "aria-label": "Your answer", style: "flex:1;min-width:0;max-width:340px" });
        form.append(inp, App.h("button", { type: "submit", class: "primary" }, "Check"));
        form.onsubmit = (e) => { e.preventDefault(); submit(inp.value); };
      }
    }
    function submit(v) {
      if (answered) return;
      if (!cur.choices && String(v).trim() === "") return;
      answered = true;
      const ok = cur.check(String(v));
      st.total++; if (ok) { st.right++; st.streak++; } else st.streak = 0;
      fb.hidden = false; fb.className = "fb " + (ok ? "ok" : "bad");
      fb.innerHTML = ok ? "Correct! " + (cur.answerNote || "") : `Not quite. The answer is <span class="mono">${cur.answer}</span>.`;
      if (cur.steps) stepsBox.innerHTML = `<p class="small muted" style="margin-bottom:0">How to solve it:</p>` + cur.steps;
      score();
    }
    score(); newQ();
  };
  App.steps = (arr) => '<ol class="steps">' + arr.map((s) => `<li>${s}</li>`).join("") + "</ol>";

  /* ------------ topics, slides ------------ */
  App.TOPICS = [
    { r: "types", term: 1, code: "DR.01–04", t: "User-defined data types", d: "Enumerated, pointer, record, set. Composite vs non-composite." },
    { r: "files", term: 1, code: "DR.05–08", t: "Files and hashing", d: "Serial, sequential, random files. Sequential vs direct access. Hashing and collisions." },
    { r: "float", term: 1, code: "DR.09–13", t: "Floating-point numbers", d: "Mantissa and exponent, converting, normalising, rounding errors." },
    { r: "network", term: 1, code: "CIT.14–19", t: "Protocols and switching", d: "TCP/IP stack, HTTP, FTP, SMTP, POP3, IMAP, BitTorrent, circuit vs packet switching." },
    { r: "cpu", term: 1, code: "HVM.20–24", t: "Processors and VMs", d: "RISC vs CISC, pipelining, Flynn's SISD/SIMD/MISD/MIMD, massively parallel, virtual machines." },
    { r: "logic", term: 1, code: "HVM.25–27", t: "Logic circuits and Boolean algebra", d: "Half and full adders, SR and JK flip-flops, Boolean laws, simplification." },
    { r: "os", term: 2, code: "SS.29–32", t: "Operating systems", d: "Resources, process states, scheduling, interrupts, paging, segmentation, virtual memory." },
    { r: "translators", term: 2, code: "SS.33–36", t: "Translators, BNF and RPN", d: "Interpreter vs compiler, compilation stages, BNF, syntax diagrams, Reverse Polish Notation." },
    { r: "security", term: 2, code: "S.37–40", t: "Encryption and certificates", d: "Symmetric and asymmetric keys, digital signatures, certificates, SSL/TLS." },
    { r: "graphs", term: 2, code: "AI.41–42", t: "Graphs, Dijkstra and A*", d: "Graphs in AI, Dijkstra's shortest path, A* with a heuristic." },
    { r: "ml", term: 2, code: "AI.43–46", t: "Machine learning", d: "Supervised, unsupervised, reinforcement, neural networks, deep learning, back propagation, regression." },
  ];
  App.SLIDES = {
    types: [["User-defined data types (Ch 16.1)", "13-data-types", false]],
    files: [["File organisation and access (Ch 16.2)", "13-file-organisation", false]],
    network: [["Protocols, TCP/IP, Ethernet, BitTorrent (Ch 17)", "14-protocols", false], ["Circuit switching and packet switching (Ch 17.1)", "14-switching", false]],
    float: [["Floating-point numbers (Ch 16.3)", "13-floating-point", true]],
    cpu: [["Processors, RISC/CISC, Flynn, VM (Ch 18)", "15-processors-vm", true]],
    logic: [["Half and full adders", "15-adders", false], ["SR and JK flip-flops", "15-flip-flops", true], ["Boolean algebra", "15-boolean-algebra", false], ["Boolean algebra cheat sheet", "15-boolean-cheat-sheet", false]],
    os: [["OS part 1: roles, I/O, scheduling", "16-os-part1", true], ["OS part 2: memory management", "16-os-part2-memory", true]],
    translators: [["Translators, BNF, RPN", "16-translators", true]],
    security: [["Cryptography, signatures, certificates, SSL/TLS", "17-cryptography", true]],
    graphs: [["Dijkstra and A* (lesson 27.11)", "18-dijkstra-astar", true], ["Graphs worksheet", "18-graphs-worksheet", false]],
    ml: [["Machine learning (lesson 02.12)", "18-machine-learning", true]],
  };
  function slideRow(title, file) {
    return App.h("div", { class: "slide-row" },
      App.h("span", { class: "slide-ico", "aria-hidden": "true" }, "▤"),
      App.h("span", { class: "slide-t" }, title),
      App.h("a", { class: "btn small", href: `slides/${file}.pdf`, target: "_blank", rel: "noopener" }, "Open PDF"),
      "");
  }
  $$(".slides[data-topic]").forEach((box) => {
    const list = App.SLIDES[box.dataset.topic] || [];
    box.append(App.h("div", { class: "tool-head" }, App.h("span", { class: "tool-kind" }, "Slides"), App.h("h3", null, "Presentations from class")));
    if (!list.length) box.append(App.h("p", { class: "small muted", style: "margin:0" }, "The presentation for this topic will be added soon. Use the notes on this page."));
    list.forEach((s) => box.append(slideRow(...s)));
  });
  (function allSlides() {
    const box = $("#allSlides"); if (!box) return;
    App.TOPICS.forEach((t) => {
      const list = App.SLIDES[t.r] || [];
      const card = App.h("div", { class: "panel" }, App.h("h3", null, App.h("a", { href: "#" + t.r }, t.t), " ", App.h("span", { class: "pill" }, t.code)));
      if (!list.length) card.append(App.h("p", { class: "small muted", style: "margin:0" }, "Coming soon — study from the topic page."));
      list.forEach((s) => card.append(slideRow(...s)));
      box.append(card);
    });
  })();

  /* ------------ router ------------ */
  const routes = ["home", ...App.TOPICS.map((t) => t.r), "practice", "slides", "sheet", "glossary"];
  const hooks = {};
  App.onShow = (r, fn) => { (hooks[r] = hooks[r] || []).push(fn); };
  function show() {
    let r = (location.hash || "#home").slice(1);
    if (!routes.includes(r)) r = "home";
    $$(".page").forEach((p) => (p.hidden = p.dataset.route !== r));
    $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.r === r));
    closeMenu();
    (hooks[r] || []).forEach((f) => f());
    window.scrollTo(0, 0);
    App.store.set("route", r);
  }
  window.addEventListener("hashchange", show);

  const rail = $("#rail"), scrim = $("#scrim"), menuBtn = $("#menuBtn");
  function closeMenu() { rail.classList.remove("open"); scrim.hidden = true; menuBtn && menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn && menuBtn.addEventListener("click", () => { rail.classList.add("open"); scrim.hidden = false; menuBtn.setAttribute("aria-expanded", "true"); });
  scrim.addEventListener("click", closeMenu);

  /* theme */
  const themeBtn = $("#themeBtn");
  const modes = ["auto", "light", "dark"];
  function applyTheme(m) {
    if (m === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", m);
    themeBtn.textContent = "Theme: " + m;
  }
  let mode = App.store.get("theme", "auto");
  applyTheme(mode);
  themeBtn.addEventListener("click", () => { mode = modes[(modes.indexOf(mode) + 1) % 3]; App.store.set("theme", mode); applyTheme(mode); });

  /* "I can" checklists + topic cards */
  const done = App.store.get("cando", {});
  function topicProgress(r) {
    const boxes = $$(`.cando[data-topic="${r}"] input`);
    const n = boxes.filter((b) => done[b.id]).length;
    return boxes.length ? n / boxes.length : 0;
  }
  function renderCards() {
    [1, 2].forEach((term) => {
      const box = $("#topicCards" + term); if (!box) return; box.innerHTML = "";
      App.TOPICS.filter((t) => t.term === term).forEach((t) => {
        const p = Math.round(topicProgress(t.r) * 100);
        box.append(App.h("a", { class: "topic-card", href: "#" + t.r },
          App.h("span", { class: "code" }, t.code), App.h("h3", null, t.t), App.h("p", null, t.d),
          App.h("span", { class: "small muted" }, p ? `${p}% of “I can…” ticked` : "Not started"),
          App.h("div", { class: "progress" }, App.h("i", { style: `width:${p}%` }))));
      });
    });
  }
  $$(".cando input").forEach((b) => {
    b.checked = !!done[b.id];
    b.addEventListener("change", () => { done[b.id] = b.checked; App.store.set("cando", done); renderCards(); });
  });
  App.onShow("home", renderCards);

  /* glossary */
  const G = [
    ["User-defined data type", "A data type designed by the programmer from built-in types.", "пользовательский тип данных"],
    ["Non-composite data type", "A type defined without reference to another type (enumerated, pointer).", "некомпозитный (простой) тип"],
    ["Composite data type", "A type that refers to at least one other type (record, set, class).", "составной тип"],
    ["Enumerated type", "A list of all possible values in order.", "перечисляемый тип"],
    ["Pointer type", "A type that stores a memory address of data of a given type.", "указатель"],
    ["Record", "A composite type with fields of different types.", "запись"],
    ["Set", "An unordered collection of unique values of one type.", "множество"],
    ["Serial file", "Records stored one after another in the order they arrive.", "последовательный (серийный) файл"],
    ["Sequential file", "Records stored in order of a key field.", "упорядоченный файл"],
    ["Random file", "Records stored at an address calculated from the key by hashing.", "файл с произвольным доступом"],
    ["Direct access", "Going straight to a record without reading the ones before it.", "прямой доступ"],
    ["Hashing algorithm", "A calculation on the key that gives the address of a record.", "алгоритм хеширования"],
    ["Collision", "Two keys hash to the same address.", "коллизия"],
    ["Mantissa", "The fractional part of a floating-point number; holds the significant digits.", "мантисса"],
    ["Exponent", "The power of 2 that the mantissa is multiplied by.", "порядок (экспонента)"],
    ["Normalisation", "Shifting the mantissa so the first two bits differ (01 or 10) for maximum precision.", "нормализация"],
    ["Overflow / Underflow", "A number too large / too small (close to 0) to be represented.", "переполнение / потеря значимости"],
    ["Rounding error", "The difference between a real number and its stored binary approximation.", "ошибка округления"],
    ["Protocol", "A set of rules for communication between devices.", "протокол"],
    ["Protocol stack", "Layers of protocols, each layer using the one below.", "стек протоколов"],
    ["Text file / Binary file", "Data stored as characters / as bytes organised in records and fields.", "текстовый / двоичный файл"],
    ["Index (file)", "A sorted list of keys with pointers to the records.", "индекс"],
    ["Port number", "Identifies the application that should receive the data.", "номер порта"],
    ["Connection-oriented / connectionless", "With / without setting up a connection and acknowledging delivery (TCP / IP).", "с установлением / без установления соединения"],
    ["Router", "Forwards packets between networks using IP addresses and routing tables.", "маршрутизатор"],
    ["MAC address", "A unique 48-bit hardware address of a network card.", "MAC-адрес"],
    ["Peer-to-peer (P2P)", "Every computer is both a client and a server.", "одноранговая сеть"],
    ["Packet switching", "Data split into packets that travel independently and are reassembled.", "коммутация пакетов"],
    ["Circuit switching", "A dedicated path is set up for the whole communication.", "коммутация каналов"],
    ["RISC / CISC", "Reduced / Complex Instruction Set Computer.", "RISC / CISC"],
    ["Pipelining", "Overlapping the stages of several instructions (instruction-level parallelism).", "конвейерная обработка"],
    ["Interrupt", "A signal that makes the CPU stop and run an interrupt service routine.", "прерывание"],
    ["Massively parallel computer", "A very large number of processors working on one problem.", "массивно-параллельный компьютер"],
    ["Virtual machine", "Software that emulates a computer; a guest OS runs on a host OS.", "виртуальная машина"],
    ["Half adder / Full adder", "Circuit that adds 2 bits / 3 bits (including carry in).", "полусумматор / полный сумматор"],
    ["Flip-flop", "Sequential circuit that stores one bit.", "триггер"],
    ["De Morgan's laws", "NOT(A.B) = A̅ + B̅ and NOT(A + B) = A̅.B̅.", "законы де Моргана"],
    ["Process", "A program that is being executed.", "процесс"],
    ["Scheduling", "Deciding which process gets the CPU next.", "планирование"],
    ["Context switching", "Saving the state of one process and loading another.", "переключение контекста"],
    ["Paging", "Memory split into equal-size pages (logical) and frames (physical).", "страничная организация"],
    ["Segmentation", "Memory split into variable-size logical segments.", "сегментация"],
    ["Virtual memory", "Secondary storage used as if it were main memory.", "виртуальная память"],
    ["Disk thrashing", "So much page swapping that the computer barely does useful work.", "пробуксовка (трешинг)"],
    ["Interpreter", "Translates and runs a program one statement at a time.", "интерпретатор"],
    ["Compiler", "Translates the whole program into object code before running.", "компилятор"],
    ["Lexical analysis", "Removing whitespace/comments and turning code into tokens.", "лексический анализ"],
    ["Syntax analysis", "Checking tokens against the grammar rules; building a parse tree.", "синтаксический анализ"],
    ["BNF", "Backus-Naur Form: a notation for the grammar of a language.", "форма Бэкуса–Наура"],
    ["RPN", "Reverse Polish Notation: operators written after operands.", "обратная польская запись"],
    ["Plaintext / Ciphertext", "Data before / after encryption.", "открытый текст / шифротекст"],
    ["Symmetric encryption", "One shared secret key encrypts and decrypts.", "симметричное шифрование"],
    ["Asymmetric encryption", "A public key and a matching private key.", "асимметричное шифрование"],
    ["Digital signature", "A hash (digest) encrypted with the sender's private key.", "цифровая подпись"],
    ["Message digest", "A fixed-length hash of a message.", "дайджест (хеш) сообщения"],
    ["Digital certificate", "An electronic document from a CA that links a public key to its owner.", "цифровой сертификат"],
    ["Certificate Authority (CA)", "A trusted organisation that issues digital certificates.", "удостоверяющий центр"],
    ["SSL / TLS", "Protocols that secure data sent between client and server.", "SSL / TLS"],
    ["Handshake", "The first stage of TLS where keys and certificates are exchanged.", "рукопожатие"],
    ["Graph", "Nodes (vertices) joined by edges, which may have weights.", "граф"],
    ["Heuristic", "An estimate of the cost from a node to the goal.", "эвристика"],
    ["Dijkstra's algorithm", "Finds the shortest path from a start node to every other node.", "алгоритм Дейкстры"],
    ["A* algorithm", "Shortest-path search that picks the smallest f = g + h.", "алгоритм A*"],
    ["Machine learning", "Algorithms that learn from data instead of fixed rules.", "машинное обучение"],
    ["Supervised learning", "Learning from labelled data.", "обучение с учителем"],
    ["Unsupervised learning", "Finding patterns in unlabelled data.", "обучение без учителя"],
    ["Reinforcement learning", "An agent learns by trial and error from rewards and penalties.", "обучение с подкреплением"],
    ["Artificial neural network", "Layers of connected neurons with weights.", "искусственная нейронная сеть"],
    ["Deep learning", "Machine learning with neural networks that have many hidden layers.", "глубокое обучение"],
    ["Back propagation", "Sending the error backwards to adjust the weights.", "обратное распространение ошибки"],
    ["Regression", "Predicting a continuous number from data.", "регрессия"],
  ];
  function renderGloss(q = "") {
    const t = $("#glT"); if (!t) return; q = q.toLowerCase();
    t.innerHTML = "<thead><tr><th class='l'>Term</th><th class='l'>Meaning</th><th class='l'>Русский</th></tr></thead>";
    const tb = App.h("tbody");
    G.filter((g) => !q || g.join(" ").toLowerCase().includes(q)).forEach((g) => tb.append(App.h("tr", null, App.h("td", { class: "l" }, g[0]), App.h("td", { class: "l" }, g[1]), App.h("td", { class: "l" }, g[2]))));
    t.append(tb);
  }
  renderGloss();
  const gq = $("#glQ"); gq && gq.addEventListener("input", (e) => renderGloss(e.target.value));

  App.start = function () {
    if (!location.hash) { const r = App.store.get("route", "home"); if (r !== "home") { location.hash = r; return; } }
    show();
  };
})();
