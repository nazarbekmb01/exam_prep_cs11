/* Drills: a new question every time */
(function () {
  const { $, rand, pick, shuffle, FP } = App;
  const eqText = (a) => (v) => App.norm(v) === App.norm(a);

  /* ---------- data types ---------- */
  const TYPES = [
    ["the months of the year: Jan … Dec", "enumerated"], ["the sizes of a T-shirt: S, M, L, XL", "enumerated"], ["the four suits in a pack of cards", "enumerated"],
    ["the address in memory of the next node in a linked list", "pointer"], ["a reference to a record stored in dynamic memory", "pointer"],
    ["all details of one employee: name, salary, start date", "record"], ["one flight: number, destination, departure time, seats free", "record"], ["one product in a shop: barcode, name, price, quantity", "record"],
    ["the different subjects a student takes (no repeats, order not important)", "set"], ["the colours used in a flag, each listed once", "set"], ["the vowels A, E, I, O, U, to test if a letter is a vowel", "set"],
  ];
  App.drill($("#drill-types"), { title: "Which user-defined type?", intro: "Choose the most appropriate type.", gen() {
    const [s, a] = pick(TYPES);
    return { q: `<p>${s}</p>`, choices: ["enumerated", "pointer", "record", "set"], answer: a, check: (v) => v === a,
      steps: `<p class="small">${{ enumerated: "A small fixed list of named values in order.", pointer: "It stores a memory address.", record: "Several related fields of different types.", set: "Unique values, order does not matter; you can test membership." }[a]}</p>` };
  } });

  /* ---------- hashing ---------- */
  App.drill($("#drill-hash"), { title: "Hashing: where is it stored?", intro: "Records are written in the order shown. A collision goes to the next free address (wrap round to 0).", gen() {
    const n = pick([7, 11, 13]), keys = [];
    const home = rand(0, n - 1);
    keys.push(home + n * rand(20, 200));
    while (keys.length < 3) { const k = rand(100, 3000); if (!keys.includes(k)) keys.push(k); }
    keys.push(home + n * rand(201, 400)); // collides with the first
    const slots = Array(n).fill(null); const where = {};
    keys.forEach((k) => { let a = k % n; while (slots[a] !== null) a = (a + 1) % n; slots[a] = k; where[k] = a; });
    const last = keys[3];
    return { q: `<p>Address ← Key MOD ${n} (addresses 0–${n - 1}). Keys in order: <b class="mono">${keys.join(", ")}</b>.</p><p>At which address is <b class="mono">${last}</b> stored?</p>`,
      answer: String(where[last]), check: (v) => App.num(v) === where[last], placeholder: "address",
      steps: App.steps(keys.map((k) => `${k} MOD ${n} = ${k % n}${where[k] !== k % n ? ` → taken → stored at <b>${where[k]}</b>` : ""}`)) };
  } });

  /* ---------- floating point ---------- */
  const NM = 8, NE = 4;
  function randomNorm() {
    for (;;) {
      const neg = Math.random() < 0.4, k = neg ? -rand(65, 128) : rand(64, 127); // normalised mantissa * 128
      const E = rand(-3, 5), x = (k / 128) * 2 ** E;
      if (Math.abs(x) < 0.05 || x === -2.5 || x === -6.5 || x === 6.5) continue;
      const enc = FP.encode(x, NM, NE); if (enc) return { x, ...enc };
    }
  }
  App.drill($("#drill-f2d"), { kind: "Drill", title: "Floating point → denary", intro: "8-bit mantissa, 4-bit exponent, both two's complement.", gen() {
    const r = randomNorm();
    return { q: `<p>Mantissa <b class="mono">${r.m}</b> &nbsp; Exponent <b class="mono">${r.e}</b></p>`, answer: FP.fmt(r.x), check: (v) => App.num(v) !== null && Math.abs(App.num(v) - r.x) < 1e-9, placeholder: "denary",
      steps: App.steps([`Exponent ${r.e} = ${r.E}`, `Mantissa = ${r.m[0] === "1" ? "−1 + " : ""}${FP.frac(r).join(" + ") || "0"} = ${FP.fmt(r.mv)}`, `${FP.fmt(r.mv)} × 2<sup>${r.E}</sup> = <b>${FP.fmt(r.x)}</b>`]) };
  } });
  App.drill($("#drill-d2f"), { kind: "Drill", title: "Denary → normalised floating point", intro: "Answer as mantissa and exponent separated by a space, e.g. <code>01001110 0100</code>.", gen() {
    const r = randomNorm();
    return { q: `<p>Write <b>${FP.fmt(r.x)}</b> as a normalised number (8-bit mantissa, 4-bit exponent).</p>`, answer: `${r.m} ${r.e}`, placeholder: "mantissa exponent",
      check: (v) => { const p = v.replace(/[^01 ]/g, " ").trim().split(/\s+/); return p.length === 2 && p[0] === r.m && p[1] === r.e; },
      steps: App.steps([`${FP.fmt(r.x)} = ${FP.fmt(r.mv)} × 2<sup>${r.E}</sup> (mantissa between ${r.x < 0 ? "−1 and −0.5" : "0.5 and 1"})`, `Mantissa ${FP.fmt(r.mv)} → <b class="mono">${r.m}</b>${r.x < 0 ? " (two's complement)" : ""}`, `Exponent ${r.E} → <b class="mono">${r.e}</b>`]) };
  } });
  App.drill($("#drill-norm"), { kind: "Drill", title: "Normalise it", intro: "Answer as mantissa and exponent separated by a space.", gen() {
    for (;;) {
      const r = randomNorm(); const s = rand(1, 3); if (r.x === 5.5 || r.x === 3.5) continue;
      const newE = r.E + s; if (newE > 7) continue;
      const k = Math.round(r.mv * 128);
      if (k % 2 ** s !== 0) continue; // shifting right must not lose bits
      const m = FP.mBits(r.mv / 2 ** s, NM), e = FP.eBits(newE, NE);
      return { q: `<p>Mantissa <b class="mono">${m}</b> &nbsp; Exponent <b class="mono">${e}</b></p><p>Normalise this number.</p>`, answer: `${r.m} ${r.e}`, placeholder: "mantissa exponent",
        check: (v) => { const p = v.replace(/[^01 ]/g, " ").trim().split(/\s+/); return p.length === 2 && p[0] === r.m && p[1] === r.e; },
        steps: App.steps([`${r.x < 0 ? "Negative: must start 10" : "Positive: must start 01"} → shift the mantissa ${s} place(s) left → <b class="mono">${r.m}</b>`, `Exponent ${newE} − ${s} = ${r.E} → <b class="mono">${r.e}</b>`, `Check: both give ${FP.fmt(r.x)}`]) };
    }
  } });

  /* ---------- protocols ---------- */
  const PRO = [
    ["transferring web pages from a web server to a browser", "HTTP"], ["uploading files to a web server", "FTP"],
    ["downloading email to one device and removing it from the server", "POP3"], ["reading email on a phone and a laptop, kept on the server and in sync", "IMAP"],
    ["peer-to-peer sharing of a large file in small pieces", "BitTorrent"], ["sending email between mail servers", "SMTP"],
  ];
  const LAYER = [["HTTP", "Application"], ["SMTP", "Application"], ["TCP", "Transport"], ["IP", "Internet"], ["Ethernet", "Link"], ["IMAP", "Application"], ["adds port numbers and checks every segment arrived", "Transport"], ["adds source and destination IP addresses, routing", "Internet"], ["sends frames using MAC addresses", "Link"]];
  App.drill($("#drill-proto"), { title: "Protocols and layers", gen() {
    if (Math.random() < 0.55) { const [u, a] = pick(PRO); return { q: `<p>Which protocol is used for <b>${u}</b>?</p>`, choices: ["HTTP", "FTP", "SMTP", "POP3", "IMAP", "BitTorrent"], answer: a, check: (v) => v === a }; }
    const [u, a] = pick(LAYER); return { q: `<p>Which TCP/IP layer: <b>${u}</b>?</p>`, choices: ["Application", "Transport", "Internet", "Link"], answer: a, check: (v) => v === a };
  } });

  /* ---------- CPU ---------- */
  const FLY = [["a GPU applying the same filter to every pixel of a photo", "SIMD"], ["a quad-core laptop running a browser, a game and music at once", "MIMD"], ["an old computer with one single-core processor", "SISD"], ["several processors running different checks on the same sensor reading in a flight computer", "MISD"], ["a supercomputer where thousands of processors run different parts of a weather model", "MIMD"], ["a vector processor adding 64 pairs of numbers in one instruction", "SIMD"]];
  const RC = [["most instructions take one clock cycle", "RISC"], ["variable-length instructions", "CISC"], ["many general-purpose registers", "RISC"], ["many complex addressing modes", "CISC"], ["easier to pipeline", "RISC"], ["a single instruction can do a complex task, so programs are shorter", "CISC"], ["only LOAD and STORE instructions access memory", "RISC"], ["usually a microprogrammed control unit", "CISC"]];
  App.drill($("#drill-cpu"), { title: "Flynn, RISC or CISC?", gen() {
    if (Math.random() < 0.5) { const [s, a] = pick(FLY); return { q: `<p>${s}</p>`, choices: ["SISD", "SIMD", "MISD", "MIMD"], answer: a, check: (v) => v === a }; }
    if (Math.random() < 0.5) { const [s, a] = pick(RC); return { q: `<p>Which processor type: <b>${s}</b>?</p>`, choices: ["RISC", "CISC"], answer: a, check: (v) => v === a }; }
    const n = rand(3, 12), k = pick([4, 5]); return { q: `<p>A ${k}-stage pipeline runs <b>${n}</b> instructions. How many clock cycles are needed?</p>`, answer: String(k + n - 1), check: (v) => App.num(v) === k + n - 1, placeholder: "cycles", steps: `<p class="small">${k} + ${n} − 1 = ${k + n - 1} (without pipelining ${k} × ${n} = ${k * n})</p>` };
  } });

  /* ---------- Boolean ---------- */
  const SIMP = [
    ["A.B + A.B'", "A"], ["A + A.B", "A"], ["A.(A + B)", "A"], ["A + A'.B", "A + B"], ["A.B + A.B' + A'.B", "A + B"], ["!(A + B)", "A'.B'"], ["!(A.B)", "A' + B'"],
    ["A.B + A.B.C + A.B'", "A"], ["A'.B.C + A.B.C", "B.C"], ["A.C + A.B.C'", "A.C + A.B"], ["(A + B).(A + B')", "A"], ["A'.B' + A'.B", "A'"], ["A.B + A'.C + B.C", "A.B + A'.C"], ["!(!A + B)", "A.B'"],
  ];
  const POOL = ["A", "B", "A'", "B'", "A + B", "A.B", "A'.B", "A.B'", "A' + B'", "A'.B'", "A + B'", "A.C + B.C", "A.B + A'.C", "C", "A.C", "B.C", "A.C + A.B", "1", "0"];
  App.drill($("#drill-bool"), { title: "Simplify the expression", intro: "Pick the simplest equivalent expression. Check with the Boolean lab if you are not sure.", gen() {
    const [e, a] = pick(SIMP); const B = App.bool, te = B.parse(e);
    const wrong = shuffle(POOL.filter((p) => p !== a && !B.equiv(B.parse(p), te))).slice(0, 3);
    return { q: `<p class="mono big-out" style="font-size:1.2rem">${e}</p>`, choices: [a, ...wrong], answer: a, check: (v) => v === a };
  } });
  App.drill($("#drill-adder"), { title: "Full adder outputs", intro: "Answer as two digits: S then Cout, e.g. <code>1 0</code>.", gen() {
    const a = rand(0, 1), b = rand(0, 1), c = rand(0, 1), s = a ^ b ^ c, co = (a & b) | (c & (a ^ b));
    return { q: `<p>A = ${a}, B = ${b}, Cin = ${c}</p>`, answer: `${s} ${co}`, placeholder: "S Cout", check: (v) => v.replace(/\D/g, "") === `${s}${co}`, steps: `<p class="small">Number of 1s = ${a + b + c} → S = ${s} (odd → 1), Cout = ${co} (2 or more → 1)</p>` };
  } });

  /* ---------- OS ---------- */
  const OSQ = [
    ["The scheduler gives a ready process the CPU. Which state does it move to?", "running", ["blocked", "ready", "running"]],
    ["A process has just been loaded into memory. Which state is it in?", "ready", ["blocked", "ready", "running"]],
    ["The disk data a blocked process waited for has arrived. Which state now?", "ready", ["blocked", "ready", "running"]],
    ["Memory divided into fixed-size blocks that map to frames", "paging", ["paging", "segmentation", "virtual memory", "disk thrashing"]],
    ["Memory divided into variable-size logical blocks, like a procedure or an array", "segmentation", ["paging", "segmentation", "virtual memory", "disk thrashing"]],
    ["Using secondary storage as if it were main memory", "virtual memory", ["paging", "segmentation", "virtual memory", "disk thrashing"]],
    ["The table that maps each page to a frame in RAM", "page table", ["page table", "segment table", "process control block", "interrupt vector"]],
    ["The record the OS keeps for each process: ID, state, registers, priority", "process control block", ["page table", "segment table", "process control block", "interrupt vector"]],
    ["Saving the registers of one process and loading another", "context switching", ["context switching", "paging", "scheduling", "multitasking"]],
    ["Moves a process from memory back to the disk when memory is crowded", "medium-term scheduler", ["high-level scheduler", "medium-term scheduler", "low-level scheduler", "context switching"]],
    ["Deciding which ready process gets the CPU next", "scheduling", ["context switching", "paging", "scheduling", "multitasking"]],
    ["Each process gets the CPU for a fixed time slice in turn", "round robin", ["round robin", "first come first served", "priority-based"]],
    ["The process with the highest priority runs first", "priority-based", ["round robin", "first come first served", "priority-based"]],
  ];
  App.drill($("#drill-os"), { title: "OS quick quiz", gen() { const [q, a, ch] = pick(OSQ); return { q: `<p>${q}</p>`, choices: ch, answer: a, check: (v) => v === a }; } });

  /* ---------- RPN ---------- */
  const V = ["a", "b", "c", "d", "e"];
  function randInfix() {
    const ops = ["+", "-", "*", "/"];
    const forms = [
      (x) => `(${x[0]} + ${x[1]}) * ${x[2]}`, (x) => `${x[0]} + ${x[1]} * ${x[2]}`, (x) => `${x[0]} - ${x[1]} * (${x[2]} + ${x[3]})`,
      (x) => `${x[0]} * ${x[1]} - ${x[2]} / ${x[3]}`, (x) => `(${x[0]} + ${x[1]} * ${x[2]}) / ${x[3]}`, (x) => `${x[0]} / (${x[1]} - ${x[2]}) + ${x[3]}`,
      (x) => `${x[0]} * ${x[1]} + ${x[2]} * ${x[3]} - ${x[4]}`,
    ];
    return pick(forms)(shuffle(V));
  }
  App.drill($("#drill-rpn"), { title: "Infix → RPN", intro: "Separate tokens with spaces, e.g. <code>a b + c *</code>.", gen() {
    const s = randInfix(), r = App.rpn.toRPN(s).rpn;
    return { q: `<p class="mono big-out" style="font-size:1.2rem">${s}</p>`, answer: r, placeholder: "RPN", check: (v) => App.rpn.tokens(v).join(" ") === r };
  } });
  App.drill($("#drill-rpneval"), { title: "Evaluate RPN", intro: "Use a stack. Pop the top item as the second operand.", gen() {
    for (;;) {
      const s = randInfix(), r = App.rpn.toRPN(s).rpn, vals = {}; V.forEach((v) => (vals[v] = rand(1, 12)));
      const res = App.rpn.evaluate(r, vals);
      if (!Number.isInteger(res.value) || Math.abs(res.value) > 500) continue;
      return { q: `<p class="mono">${r}</p><p class="small">where ${V.filter((v) => r.includes(v)).map((v) => `${v} = ${vals[v]}`).join(", ")}</p>`, answer: String(res.value), placeholder: "value", check: (v) => App.num(v) === res.value,
        steps: App.steps(res.steps.filter((s) => !s[1].startsWith("push")).map((s) => `${s[1]} → stack: ${s[2]}`)) };
    }
  } });

  /* ---------- keys ---------- */
  const KEYS = [
    ["Alice sends Bob a secret message. Which key encrypts it?", "Bob's public key"], ["Bob receives the secret message from Alice. Which key decrypts it?", "Bob's private key"],
    ["Alice signs a message. Which key encrypts the digest?", "Alice's private key"], ["Bob checks Alice's signature. Which key decrypts the digest?", "Alice's public key"],
    ["Which key is inside Alice's digital certificate?", "Alice's public key"], ["Bob sends Alice a secret reply. Which key encrypts it?", "Alice's public key"],
  ];
  App.drill($("#drill-keys"), { title: "Which key?", gen() { const [q, a] = pick(KEYS); return { q: `<p>${q}</p>`, choices: ["Alice's public key", "Alice's private key", "Bob's public key", "Bob's private key"], answer: a, check: (v) => v === a }; } });

  /* ---------- A* ---------- */
  App.drill($("#drill-astar"), { title: "A*: which node next?", intro: "Work out f = g + h for each open node and pick the smallest.", gen() {
    const names = shuffle(["B", "C", "D", "E", "F", "G"]).slice(0, 3);
    let rows; do { rows = names.map((n) => ({ n, g: rand(2, 14), h: rand(0, 12) })); } while (new Set(rows.map((r) => r.g + r.h)).size < 3);
    const best = rows.reduce((b, r) => (r.g + r.h < b.g + b.h ? r : b));
    return { q: `<table class="t mono"><tr><th>Node</th><th>g (travelled)</th><th>h (estimate left)</th></tr>${rows.map((r) => `<tr><td>${r.n}</td><td>${r.g}</td><td>${r.h}</td></tr>`).join("")}</table>`, choices: names, answer: best.n, check: (v) => v === best.n,
      steps: App.steps(rows.map((r) => `${r.n}: f = ${r.g} + ${r.h} = ${r.g + r.h}`).concat([`Smallest f → <b>${best.n}</b>. (Dijkstra would choose the smallest g: ${rows.reduce((b, r) => (r.g < b.g ? r : b)).n})`])) };
  } });

  /* ---------- ML ---------- */
  const MLQ = [
    ["A spam filter learns from 10 000 emails that people marked “spam” or “not spam”.", "supervised"], ["A shop groups its customers by shopping habits; nobody names the groups beforehand.", "unsupervised"],
    ["A drone learns to land: + points for a soft landing, − for a crash.", "reinforcement"], ["Predicting the price of a flat from its area, using past sales with prices.", "supervised"],
    ["Google News puts thousands of articles about the same event together.", "unsupervised"], ["A game AI plays millions of games against itself and is rewarded for winning.", "reinforcement"],
    ["Recognising handwritten digits from thousands of labelled examples.", "supervised"], ["A self-driving car in a simulator learns which actions avoid crashes.", "reinforcement"],
  ];
  const MLT = [["Data goes through the layers to give an output.", "forward pass"], ["The error is sent backwards and every weight is adjusted a little.", "back propagation"], ["Predicting a continuous number, e.g. a travel time.", "regression"], ["Predicting a category, e.g. spam or not spam.", "classification"], ["A neural network with many hidden layers.", "deep learning"]];
  App.drill($("#drill-ml"), { title: "Which method?", gen() {
    if (Math.random() < 0.65) { const [q, a] = pick(MLQ); return { q: `<p>${q}</p>`, choices: ["supervised", "unsupervised", "reinforcement"], answer: a, check: (v) => v === a }; }
    const [q, a] = pick(MLT); return { q: `<p>${q}</p>`, choices: MLT.map((x) => x[1]), answer: a, check: (v) => v === a };
  } });
  void eqText;
})();
