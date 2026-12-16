/* Interactive "Try it" tools + shared helpers (floating point, Boolean, RPN, BNF, Dijkstra, scheduler) */
(function () {
  const { h, $ } = App;
  const head = (kind, title) => h("div", { class: "tool-head" }, h("span", { class: "tool-kind" }, kind), h("h3", null, title));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  App.esc = esc;

  /* ================= floating point helpers ================= */
  const FP = (App.FP = {
    tc(bits) { const n = parseInt(bits, 2); return bits[0] === "1" ? n - 2 ** bits.length : n; },
    mant(bits) { let v = bits[0] === "1" ? -1 : 0; for (let i = 1; i < bits.length; i++) if (bits[i] === "1") v += 2 ** -i; return v; },
    value(m, e) { return FP.mant(m) * 2 ** FP.tc(e); },
    isNorm(m) { return m[0] !== m[1]; },
    eBits(v, ne) { return ((v + 2 ** ne) % 2 ** ne).toString(2).padStart(ne, "0"); },
    mBits(v, nm) { const k = Math.round(v * 2 ** (nm - 1)); return ((k + 2 ** nm) % 2 ** nm).toString(2).padStart(nm, "0"); },
    normalise(m, e) {
      if (/^0+$/.test(m) || /^1+$/.test(m)) return { m, e, shifts: 0, ok: false };
      let E = FP.tc(e), s = 0; const ne = e.length;
      while (m[0] === m[1]) { m = m.slice(1) + "0"; E--; s++; }
      const ok = E >= -(2 ** (ne - 1));
      return { m, e: ok ? FP.eBits(E, ne) : e, shifts: s, ok, E };
    },
    /* exact normalised representation of x, or null */
    encode(x, nm, ne) {
      for (let E = -(2 ** (ne - 1)); E < 2 ** (ne - 1); E++) {
        const mv = x / 2 ** E, k = mv * 2 ** (nm - 1);
        if (!(mv >= 0.5 && mv < 1) && !(mv >= -1 && mv < -0.5)) continue;
        if (Math.abs(k - Math.round(k)) > 1e-9) continue;
        return { m: FP.mBits(mv, nm), e: FP.eBits(E, ne), E, mv };
      }
      return null;
    },
    fmt(x) { return Number.isInteger(x) ? String(x) : String(+x.toFixed(10)); },
    frac(v) {
      const parts = []; for (let i = 1; i < 16; i++) if (v.m[i] === "1") parts.push(`1/${2 ** i}`); return parts;
    },
  });

  function bitRow(bits, onFlip, labels) {
    return h("div", { class: "bits", style: `grid-template-columns:repeat(${bits.length},minmax(0,1fr))` }, ...bits.split("").map((b, i) => h("div", { class: "bit" },
      h("span", { class: "pv" }, labels ? labels[i] : ""),
      h("button", { class: b === "1" ? "on" : "", "aria-label": `bit ${i}`, onclick: () => onFlip(i) }, b))));
  }
  function floatTool(box, opt) {
    if (!box) return;
    let m = opt.m, e = opt.e; const nm = m.length, ne = e.length;
    const mLab = ["−1"].concat(Array.from({ length: nm - 1 }, (_, i) => (i < 3 ? ["½", "¼", "⅛"][i] : `1/${2 ** (i + 1)}`)));
    const eLab = Array.from({ length: ne }, (_, i) => (i === 0 ? "−" + 2 ** (ne - 1) : String(2 ** (ne - 1 - i))));
    const body = h("div");
    box.append(head("Try it", opt.title), opt.intro ? h("p", { class: "small muted", html: opt.intro }) : "", body);
    function draw() {
      body.innerHTML = "";
      const flipM = (i) => { m = m.slice(0, i) + (m[i] === "1" ? "0" : "1") + m.slice(i + 1); draw(); };
      const flipE = (i) => { e = e.slice(0, i) + (e[i] === "1" ? "0" : "1") + e.slice(i + 1); draw(); };
      const mv = FP.mant(m), E = FP.tc(e), val = mv * 2 ** E, norm = FP.isNorm(m);
      body.append(h("div", { class: "fp-row" },
        h("div", null, h("div", { class: "small muted" }, `Mantissa (${nm} bits)`), bitRow(m, flipM, mLab)),
        h("div", null, h("div", { class: "small muted" }, `Exponent (${ne} bits)`), bitRow(e, flipE, eLab))));
      body.append(h("div", { class: "readouts" },
        h("div", { class: "readout" }, h("span", null, "Mantissa"), h("b", null, FP.fmt(mv))),
        h("div", { class: "readout" }, h("span", null, "Exponent"), h("b", null, String(E))),
        h("div", { class: "readout" }, h("span", null, "Value"), h("b", { html: `${FP.fmt(mv)} × 2<sup>${E}</sup> = ${FP.fmt(val)}` })),
        h("div", { class: "readout" }, h("span", null, "Normalised?"), h("b", { class: norm ? "okc" : "badc" }, /^0+$/.test(m) ? "zero" : norm ? "yes" : "no"))));
      if (!opt.compact) {
        const row = h("div", { class: "row", style: "margin-top:8px" });
        row.append(h("button", { class: "primary small", onclick: () => {
          const r = FP.normalise(m, e);
          if (!r.ok) { msg.innerHTML = r.shifts ? "Cannot normalise: the exponent would be too small (underflow)." : "This mantissa cannot be normalised (it is 0 or all 1s)."; return; }
          msg.innerHTML = r.shifts ? `Shifted the mantissa <b>${r.shifts}</b> place(s) left, so the exponent went down by ${r.shifts}. The value is the same: ${FP.fmt(FP.value(r.m, r.e))}.` : "It is already normalised.";
          m = r.m; e = r.e; const keep = msg.innerHTML; draw(); msg.innerHTML = keep;
        } }, "Normalise"));
        const inp = h("input", { type: "text", class: "mono", placeholder: "e.g. -7.75", style: "width:120px", "aria-label": "Denary number" });
        row.append(inp, h("button", { class: "small", onclick: () => {
          const x = App.num(inp.value); if (x === null) return;
          const enc = FP.encode(x, nm, ne);
          if (!enc) { msg.innerHTML = `${esc(inp.value)} cannot be stored exactly in ${nm}+${ne} bits — it would be rounded (approximation) or it is out of range.`; return; }
          m = enc.m; e = enc.e; draw(); msg.innerHTML = `${FP.fmt(x)} = ${FP.fmt(enc.mv)} × 2<sup>${enc.E}</sup> → mantissa <b class="mono">${m}</b>, exponent <b class="mono">${e}</b>.`;
        } }, "Encode denary"));
        body.append(row);
      }
      const msg = h("p", { class: "small", style: "margin:6px 0 0" }); body.append(msg);
    }
    draw();
  }
  floatTool($("#homeFloat"), { m: "01101000", e: "0011", title: "Floating-point toy", compact: true, intro: "Click the bits. Mantissa × 2<sup>exponent</sup> — both in two's complement." });
  floatTool($("#tool-float"), { m: "11100100", e: "0101", title: "Floating-point lab", intro: "Click bits, press <b>Normalise</b>, or type a denary number to encode it." });

  /* ================= hashing ================= */
  (function () {
    const box = $("#tool-hash"); if (!box) return;
    let size = 11, slots = [], log = [];
    const sizeSel = h("select", { "aria-label": "Number of addresses" }, ...[7, 10, 11, 13].map((n) => h("option", { value: n, selected: n === 11 }, `${n} addresses (0–${n - 1})`)));
    const keyIn = h("input", { type: "text", class: "mono", placeholder: "Key, e.g. 2045", style: "width:140px", "aria-label": "Key" });
    const tbl = h("div", { class: "hash-table" }), out = h("div", { class: "small" });
    function reset() { size = +sizeSel.value; slots = Array(size).fill(null); log = []; draw(); }
    function draw() {
      tbl.innerHTML = "";
      slots.forEach((k, i) => tbl.append(h("div", { class: "hcell" + (k !== null ? " on" : "") }, h("span", { class: "small muted" }, String(i)), h("b", { class: "mono" }, k === null ? "—" : String(k)))));
      out.innerHTML = log.slice(-4).map((l) => `<div>${l}</div>`).join("");
    }
    function insert() {
      const k = parseInt(keyIn.value, 10); if (isNaN(k) || k < 0) return;
      if (slots.every((s) => s !== null)) { log.push("The file is full."); draw(); return; }
      const home = k % size; let a = home, tried = [];
      while (slots[a] !== null) { tried.push(a); a = (a + 1) % size; }
      slots[a] = k;
      log.push(`${k} MOD ${size} = <b>${home}</b>` + (tried.length ? ` → collision at ${tried.join(", ")} → stored at <b>${a}</b> (next free)` : " → stored there"));
      keyIn.value = ""; draw();
    }
    function find() {
      const k = parseInt(keyIn.value, 10); if (isNaN(k)) return;
      let a = k % size, steps = [a], n = 0;
      while (slots[a] !== null && slots[a] !== k && n < size) { a = (a + 1) % size; steps.push(a); n++; }
      log.push(slots[a] === k ? `Find ${k}: hash → ${k % size}, checked ${steps.join(" → ")} → <b>found at ${a}</b>` : `Find ${k}: checked ${steps.join(" → ")} → <b>not in the file</b>`);
      draw();
    }
    sizeSel.addEventListener("change", reset);
    keyIn.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); insert(); } });
    box.append(head("Try it", "Hashing simulator"), h("p", { class: "small muted" }, "Address ← Key MOD n. Collisions use the next free address (open hashing)."),
      h("div", { class: "row" }, sizeSel, keyIn, h("button", { class: "primary small", onclick: insert }, "Insert"), h("button", { class: "small", onclick: find }, "Find"), h("button", { class: "small ghost", onclick: reset }, "Clear")),
      tbl, out);
    reset();
  })();

  /* ================= pipeline ================= */
  (function () {
    const box = $("#tool-pipe"); if (!box) return;
    const st = ["IF", "ID", "OF", "IE", "WB"];
    const rng = h("input", { type: "range", min: 1, max: 8, value: 4, "aria-label": "Number of instructions" });
    const lab = h("b"), tableBox = h("div", { class: "scroll" }), sum = h("p", { class: "small" });
    function draw() {
      const n = +rng.value, k = 5, T = k + n - 1; lab.textContent = n;
      let s = `<table class="t mono pipe"><tr><th>Stage</th>${Array.from({ length: T }, (_, i) => `<th>${i + 1}</th>`).join("")}</tr>`;
      st.forEach((name, r) => { s += `<tr><td><b>${name}</b></td>`; for (let c = 1; c <= T; c++) { const ins = c - r; s += ins >= 1 && ins <= n ? `<td class="one">${ins}</td>` : "<td></td>"; } s += "</tr>"; });
      tableBox.innerHTML = s + "</table>";
      sum.innerHTML = `With pipelining: ${k} + ${n} − 1 = <b>${T}</b> clock cycles. Without: ${k} × ${n} = <b>${k * n}</b> cycles.`;
    }
    rng.addEventListener("input", draw);
    box.append(head("Try it", "Pipeline table"), h("div", { class: "row small" }, "Instructions: ", rng, lab), tableBox, sum); draw();
  })();

  /* ================= flip-flops ================= */
  (function () {
    const box = $("#tool-ff"); if (!box) return;
    let kind = "SR", a = 0, b = 0, q = 0;
    const view = h("div");
    function step() {
      if (kind === "SR") { if (a && b) return "invalid"; if (a) q = 1; else if (b) q = 0; return "ok"; }
      if (a && b) q = 1 - q; else if (a) q = 1; else if (b) q = 0; return "ok";
    }
    function draw(note) {
      view.innerHTML = "";
      const tog = (name, v, set) => h("div", { class: "in-toggle" }, h("span", { class: "mono" }, name + " "), h("button", { class: v ? "on" : "", onclick: () => { set(); if (kind === "SR") { const r = step(); draw(r === "invalid" ? "S = R = 1 is the <b>invalid</b> state — Q and Q̅ would be equal." : ""); } else draw(); } }, String(v)));
      const n1 = kind === "SR" ? "S" : "J", n2 = kind === "SR" ? "R" : "K";
      view.append(h("div", { class: "row" },
        tog(n1, a, () => (a = 1 - a)), tog(n2, b, () => (b = 1 - b)),
        kind === "JK" ? h("button", { class: "primary small", onclick: () => { const old = q; step(); draw(`Clock pulse: Q ${old} → ${q}${a && b ? " (toggle)" : ""}`); } }, "Clock pulse ⏵") : "",
        h("span", { class: "lamp" + (q ? " on" : "") }, `Q = ${q}`), h("span", { class: "small muted" }, `Q̅ = ${1 - q}`)));
      view.append(h("p", { class: "small", html: note || (kind === "SR" ? "Change S or R: the output updates at once." : "Set J and K, then press the clock pulse.") }));
    }
    const sel = h("div", { class: "tabs" }, ...["SR", "JK"].map((k) => h("button", { class: k === kind ? "sel" : "", onclick: (ev) => { kind = k; a = b = 0; [...sel.children].forEach((c) => c.classList.toggle("sel", c === ev.target)); draw(); } }, k + " flip-flop")));
    box.append(head("Try it", "Flip-flop simulator"), sel, view); draw();
  })();

  /* ================= Boolean expressions ================= */
  const B = (App.bool = {
    parse(src) {
      const s = src.replace(/\s+/g, "").replace(/NOT/gi, "!").replace(/AND/gi, ".").replace(/XOR/gi, "^").replace(/OR/gi, "+").replace(/[·∙*&×]/g, ".").replace(/[|∨]/g, "+").replace(/[¬~]/g, "!").replace(/⊕/g, "^").replace(/[’‘`]/g, "'");
      let i = 0;
      const peek = () => s[i];
      function expr() { let l = xor(); while (peek() === "+") { i++; l = { op: "+", a: l, b: xor() }; } return l; }
      function xor() { let l = term(); while (peek() === "^") { i++; l = { op: "^", a: l, b: term() }; } return l; }
      function term() {
        let l = fac();
        for (;;) {
          if (peek() === ".") { i++; l = { op: ".", a: l, b: fac() }; continue; }
          if (peek() && /[A-Za-z01(!]/.test(peek())) { l = { op: ".", a: l, b: fac() }; continue; }
          return l;
        }
      }
      function fac() {
        let n;
        const c = peek();
        if (c === "!") { i++; n = { op: "!", a: fac() }; }
        else if (c === "(") { i++; n = expr(); if (peek() !== ")") throw new Error("missing )"); i++; }
        else if (c && /[A-Za-z]/.test(c)) { n = { v: c.toUpperCase() }; i++; }
        else if (c === "0" || c === "1") { n = { k: +c }; i++; }
        else throw new Error(c ? `unexpected “${c}”` : "the expression ends too early");
        while (peek() === "'" || peek() === "̅") { i++; n = { op: "!", a: n }; }
        return n;
      }
      const t = expr(); if (i < s.length) throw new Error(`unexpected “${s[i]}”`); return t;
    },
    ev(n, env) {
      if (n.v) return env[n.v] | 0; if (n.k !== undefined) return n.k;
      if (n.op === "!") return 1 - B.ev(n.a, env);
      const a = B.ev(n.a, env), b = B.ev(n.b, env);
      return n.op === "." ? a & b : n.op === "+" ? a | b : a ^ b;
    },
    vars(...ts) { const set = new Set(); const walk = (n) => { if (!n) return; if (n.v) set.add(n.v); walk(n.a); walk(n.b); }; ts.forEach(walk); return [...set].sort(); },
    rows(vs) { return Array.from({ length: 2 ** vs.length }, (_, r) => Object.fromEntries(vs.map((v, j) => [v, (r >> (vs.length - 1 - j)) & 1]))); },
    equiv(t1, t2) { const vs = B.vars(t1, t2); return B.rows(vs).every((e) => B.ev(t1, e) === B.ev(t2, e)); },
  });
  (function () {
    const box = $("#tool-bool"); if (!box) return;
    const i1 = h("input", { type: "text", class: "mono", value: "A.B + A.B' + A'.B", style: "flex:1;min-width:0", "aria-label": "Start expression" });
    const i2 = h("input", { type: "text", class: "mono", value: "A + B", style: "flex:1;min-width:0", "aria-label": "Your simplified expression" });
    const out = h("div");
    function go() {
      out.innerHTML = "";
      let t1, t2;
      try { t1 = B.parse(i1.value); } catch (e) { out.innerHTML = `<p class="fb bad">Start expression: ${esc(e.message)}</p>`; return; }
      try { t2 = i2.value.trim() ? B.parse(i2.value) : null; } catch (e) { out.innerHTML = `<p class="fb bad">Your answer: ${esc(e.message)}</p>`; return; }
      const vs = B.vars(t1, t2); if (vs.length > 5) { out.innerHTML = `<p class="fb bad">Use at most 5 variables.</p>`; return; }
      let s = `<table class="t mono"><tr>${vs.map((v) => `<th>${v}</th>`).join("")}<th>start</th>${t2 ? "<th>yours</th>" : ""}</tr>`;
      let same = true;
      B.rows(vs).forEach((e) => { const a = B.ev(t1, e), b = t2 ? B.ev(t2, e) : null; if (t2 && a !== b) same = false; s += `<tr>${vs.map((v) => `<td>${e[v]}</td>`).join("")}<td class="${a ? "one" : ""}">${a}</td>${t2 ? `<td class="${a !== b ? "wrong" : b ? "one" : ""}">${b}</td>` : ""}</tr>`; });
      out.innerHTML = (t2 ? `<p class="fb ${same ? "ok" : "bad"}">${same ? "Equivalent ✓ — the two expressions give the same output in every row." : "Not equivalent ✗ — look at the red rows."}</p>` : "") + `<div class="scroll">${s}</table></div>`;
    }
    const ex = [["A.B + A.B' + A'.B", "A + B"], ["A.B + A.B.C + A.B'", "A"], ["!(A.B) + A", "1"], ["A.(A + B)", "A"], ["!(A + B)", "A'.B'"], ["A'.B.C + A.B.C + A.B'.C", "A.C + B.C"]];
    box.append(head("Try it", "Boolean lab — check your simplification"),
      h("p", { class: "small muted", html: "Write AND as <code>.</code>, OR as <code>+</code>, NOT as <code>A'</code> or <code>!A</code> or <code>!(…)</code>. Type the start expression and your simplified answer." }),
      h("div", { class: "row" }, h("span", { class: "small" }, "Start"), i1), h("div", { class: "row", style: "margin-top:6px" }, h("span", { class: "small" }, "Yours"), i2, h("button", { class: "primary", onclick: go }, "Check")),
      h("div", { class: "row small", style: "margin-top:6px" }, "Examples: ", ...ex.map(([a, b]) => h("button", { class: "small ghost", onclick: () => { i1.value = a; i2.value = b; go(); } }, a))), out);
    go();
  })();

  /* ================= scheduler ================= */
  App.schedule = function (procs, alg, q = 2) {
    const P = procs.map((p, i) => ({ ...p, i, left: p.burst, done: null })); const gantt = []; let t = 0, ready = [], doneN = 0, cur = null, sliceLeft = 0;
    const arrive = (time) => P.filter((p) => p.arrival === time).forEach((p) => ready.push(p));
    const minArr = Math.min(...P.map((p) => p.arrival));
    for (let s = 0; s < minArr; s++) arrive(s);
    t = 0;
    let guard = 0;
    while (doneN < P.length && guard++ < 500) {
      arrive(t);
      if (cur && alg === "RR" && sliceLeft === 0) { ready.push(cur); cur = null; }
      if (!cur && ready.length) {
        let pickIdx = 0;
        if (alg === "PRI") pickIdx = ready.reduce((bi, p, j) => (p.pri < ready[bi].pri || (p.pri === ready[bi].pri && p.arrival < ready[bi].arrival) ? j : bi), 0);
        cur = ready.splice(pickIdx, 1)[0]; sliceLeft = q;
      }
      if (cur) { cur.left--; sliceLeft--; gantt.push(cur.name); } else gantt.push("");
      t++;
      if (cur && cur.left === 0) { cur.done = t; doneN++; cur = null; }
    }
    P.forEach((p) => { p.turn = p.done - p.arrival; p.wait = p.turn - p.burst; });
    return { gantt, P };
  };
  (function () {
    const box = $("#tool-sched"); if (!box) return;
    let procs = [{ name: "P1", arrival: 0, burst: 5, pri: 3 }, { name: "P2", arrival: 1, burst: 3, pri: 1 }, { name: "P3", arrival: 2, burst: 1, pri: 4 }, { name: "P4", arrival: 3, burst: 4, pri: 2 }];
    let alg = "FCFS";
    const inputs = h("div", { class: "scroll" }), out = h("div");
    const tabs = h("div", { class: "tabs" }, ...[["FCFS", "First come first served"], ["RR", "Round robin (time slice = 2)"], ["PRI", "Priority (1 = highest)"]].map(([k, t]) => h("button", { class: k === alg ? "sel" : "", onclick: (ev) => { alg = k; [...tabs.children].forEach((c) => c.classList.toggle("sel", c === ev.target)); run(); } }, t)));
    function drawInputs() {
      const t = h("table", { class: "t" }, h("tr", null, h("th", null, "Process"), h("th", null, "Arrival time"), h("th", null, "Burst time"), h("th", null, "Priority")));
      procs.forEach((p) => t.append(h("tr", null, h("td", null, p.name),
        h("td", null, h("input", { type: "number", min: 0, max: 20, value: p.arrival, style: "width:64px", "aria-label": p.name + " arrival", oninput: (e) => { p.arrival = Math.max(0, +e.target.value || 0); run(); } })),
        h("td", null, h("input", { type: "number", min: 1, max: 12, value: p.burst, style: "width:64px", "aria-label": p.name + " burst", oninput: (e) => { p.burst = Math.max(1, Math.min(12, +e.target.value || 1)); run(); } })),
        h("td", null, h("input", { type: "number", min: 1, max: 9, value: p.pri, style: "width:64px", "aria-label": p.name + " priority", oninput: (e) => { p.pri = Math.max(1, +e.target.value || 1); run(); } })))));
      inputs.innerHTML = ""; inputs.append(t);
    }
    function run() {
      const r = App.schedule(procs, alg, 2);
      const colors = { P1: "c1", P2: "c2", P3: "c3", P4: "c4" };
      let g = `<div class="gantt">${r.gantt.map((n, i) => `<div class="gc ${n ? colors[n] : "idle"}" title="time ${i}–${i + 1}">${n || "·"}</div>`).join("")}</div><div class="gantt ticks">${r.gantt.map((_, i) => `<div>${i}</div>`).join("")}<div>${r.gantt.length}</div></div>`;
      const avgW = r.P.reduce((a, p) => a + p.wait, 0) / r.P.length;
      g += `<div class="scroll"><table class="t"><tr><th>Process</th><th>Finishes</th><th>Turnaround (finish − arrival)</th><th>Waiting (turnaround − burst)</th></tr>${r.P.map((p) => `<tr><td>${p.name}</td><td>${p.done}</td><td>${p.turn}</td><td>${p.wait}</td></tr>`).join("")}</table></div><p class="small">Average waiting time: <b>${+avgW.toFixed(2)}</b></p>`;
      out.innerHTML = g;
    }
    box.append(head("Try it", "CPU scheduling simulator"), h("p", { class: "small muted" }, "Change the arrival times, burst times and priorities and compare the three algorithms from our slides: first come first served, round robin and priority-based (non-pre-emptive here)."), inputs, tabs, out);
    drawInputs(); run();
  })();

  /* ================= BNF ================= */
  App.bnf = {
    parse(text) {
      const rules = {}; let start = null;
      text.split("\n").forEach((line) => {
        const m = line.match(/^\s*<([^>]+)>\s*::=(.*)$/); if (!m) return;
        const name = m[1].trim(); if (!start) start = name;
        rules[name] = m[2].split("|").map((alt) => { const seq = []; const re = /<([^>]+)>|(\S)/g; let x; while ((x = re.exec(alt))) seq.push(x[1] !== undefined ? { nt: x[1].trim() } : { t: x[2] }); return seq; });
      });
      return { rules, start };
    },
    accepts(g, str, sym) {
      const n = str.length, R = g.rules, names = Object.keys(R);
      const missing = []; names.forEach((k) => R[k].forEach((a) => a.forEach((s) => { if (s.nt && !R[s.nt] && !missing.includes(s.nt)) missing.push(s.nt); })));
      if (missing.length) throw new Error("no rule for <" + missing[0] + ">");
      const ends = {}; names.forEach((k) => { ends[k] = Array.from({ length: n + 1 }, () => new Set()); });
      let changed = true, guard = 0;
      while (changed && guard++ < 200) {
        changed = false;
        names.forEach((k) => { for (let i = 0; i <= n; i++) R[k].forEach((alt) => {
          let pos = new Set([i]);
          for (const s of alt) { const nx = new Set(); pos.forEach((p) => { if (s.t !== undefined) { if (str[p] === s.t) nx.add(p + 1); } else ends[s.nt][p].forEach((e) => nx.add(e)); }); pos = nx; if (!pos.size) break; }
          pos.forEach((e) => { if (!ends[k][i].has(e)) { ends[k][i].add(e); changed = true; } });
        }); });
      }
      return ends[sym || g.start][0].has(n);
    },
  };
  (function () {
    const box = $("#tool-bnf"); if (!box) return;
    const G = {
      "Tags": "<tag>    ::= <symbol><letter> | <tag><letter>\n<symbol> ::= # | @\n<letter> ::= P | Q | R",
      "Variable names": "<identifier> ::= <letter> | <identifier><letter> | <identifier><digit>\n<letter> ::= A | B | C | D\n<digit> ::= 0 | 1 | 2",
      "Signed integers": "<integer> ::= <unsigned> | -<unsigned> | +<unsigned>\n<unsigned> ::= <digit> | <digit><unsigned>\n<digit> ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9",
    };
    const ta = h("textarea", { class: "mono", rows: 4, style: "width:100%", "aria-label": "BNF rules" });
    const sel = h("select", { "aria-label": "Example grammar", onchange: () => { ta.value = G[sel.value]; } }, ...Object.keys(G).map((k) => h("option", null, k)));
    ta.value = G["Tags"];
    const inp = h("input", { type: "text", class: "mono", value: "@QR", style: "width:160px", "aria-label": "String to test" });
    const out = h("p", { class: "fb", hidden: true });
    function go() {
      try {
        const g = App.bnf.parse(ta.value); if (!g.start) throw new Error("write rules like <name> ::= …");
        const ok = App.bnf.accepts(g, inp.value.replace(/\s/g, ""));
        out.hidden = false; out.className = "fb " + (ok ? "ok" : "bad"); out.innerHTML = `“${esc(inp.value)}” is ${ok ? "a <b>valid</b>" : "<b>not</b> a valid"} &lt;${esc(g.start)}&gt;.`;
      } catch (e) { out.hidden = false; out.className = "fb bad"; out.textContent = e.message; }
    }
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    box.append(head("Try it", "BNF checker"), h("p", { class: "small muted" }, "The first rule is the one that is tested. You can edit the rules."), h("div", { class: "row" }, sel), ta,
      h("div", { class: "row", style: "margin-top:6px" }, inp, h("button", { class: "primary small", onclick: go }, "Is it valid?")), out);
  })();

  /* ================= RPN ================= */
  const PREC = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  App.rpn = {
    tokens(s) { return (s.replace(/[−–]/g, "-").replace(/[×]/g, "*").replace(/÷/g, "/").match(/\d+(\.\d+)?|[A-Za-z]\w*|[-+*/^()]/g) || []); },
    toRPN(s) {
      const out = [], st = [], steps = [];
      for (const tk of App.rpn.tokens(s)) {
        if (/^[\w.]+$/.test(tk)) { out.push(tk); steps.push([tk, "output", st.join(" "), out.join(" ")]); }
        else if (tk === "(") { st.push(tk); steps.push([tk, "push", st.join(" "), out.join(" ")]); }
        else if (tk === ")") { while (st.length && st[st.length - 1] !== "(") out.push(st.pop()); if (!st.length) throw new Error("brackets do not match"); st.pop(); steps.push([tk, "pop to (", st.join(" "), out.join(" ")]); }
        else { while (st.length && st[st.length - 1] !== "(" && (PREC[st[st.length - 1]] > PREC[tk] || (PREC[st[st.length - 1]] === PREC[tk] && tk !== "^"))) out.push(st.pop()); st.push(tk); steps.push([tk, "operator", st.join(" "), out.join(" ")]); }
      }
      while (st.length) { const o = st.pop(); if (o === "(") throw new Error("brackets do not match"); out.push(o); }
      steps.push(["end", "pop all", "", out.join(" ")]);
      return { rpn: out.join(" "), steps };
    },
    evaluate(rpn, vals = {}) {
      const st = [], steps = [];
      for (const tk of rpn.trim().split(/\s+/)) {
        if (PREC[tk]) { if (st.length < 2) throw new Error("not enough operands for " + tk); const b = st.pop(), a = st.pop(); const r = tk === "+" ? a + b : tk === "-" ? a - b : tk === "*" ? a * b : tk === "/" ? a / b : a ** b; st.push(r); steps.push([tk, `${a} ${tk} ${b} = ${+r.toFixed(6)}`, st.map((x) => +x.toFixed(6)).join(" ")]); }
        else { const v = /^[\d.]+$/.test(tk) ? +tk : vals[tk]; if (v === undefined) throw new Error("no value for " + tk); st.push(v); steps.push([tk, "push " + v, st.map((x) => +x.toFixed(6)).join(" ")]); }
      }
      if (st.length !== 1) throw new Error("the expression is not complete");
      return { value: st[0], steps };
    },
  };
  (function () {
    const box = $("#tool-rpn"); if (!box) return;
    const inf = h("input", { type: "text", class: "mono", value: "a * (b + c) - d / f", style: "flex:1;min-width:0", "aria-label": "Infix expression" });
    const out1 = h("div");
    const rp = h("input", { type: "text", class: "mono", value: "9 2 - 3 4 + *", style: "flex:1;min-width:0", "aria-label": "RPN expression" });
    const out2 = h("div");
    function conv() {
      try { const r = App.rpn.toRPN(inf.value); out1.innerHTML = `<p class="big-out mono">${esc(r.rpn)}</p><details class="ans"><summary>Show the stack steps</summary><div class="ans-body scroll"><table class="t mono"><tr><th>Token</th><th>Action</th><th>Operator stack</th><th>Output</th></tr>${r.steps.map((s) => `<tr>${s.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table></div></details>`; }
      catch (e) { out1.innerHTML = `<p class="fb bad">${esc(e.message)}</p>`; }
    }
    function evalR() {
      try { const r = App.rpn.evaluate(rp.value); out2.innerHTML = `<div class="scroll"><table class="t mono"><tr><th>Token</th><th>Action</th><th>Stack after (bottom → top)</th></tr>${r.steps.map((s) => `<tr>${s.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table></div><p>Result: <b>${+r.value.toFixed(6)}</b></p>`; }
      catch (e) { out2.innerHTML = `<p class="fb bad">${esc(e.message)}. Use numbers separated by spaces.</p>`; }
    }
    box.append(head("Try it", "RPN converter and stack evaluator"),
      h("p", { class: "small" }, h("b", null, "Infix → RPN")), h("div", { class: "row" }, inf, h("button", { class: "primary small", onclick: conv }, "Convert")), out1,
      h("p", { class: "small", style: "margin-top:10px" }, h("b", null, "Evaluate RPN with a stack")), h("div", { class: "row" }, rp, h("button", { class: "primary small", onclick: evalR }, "Evaluate")), out2);
    conv(); evalR();
  })();

  /* ================= Caesar ================= */
  (function () {
    const box = $("#tool-caesar"); if (!box) return;
    const txt = h("input", { type: "text", class: "mono", value: "MEET AT NOON", style: "flex:1;min-width:0", "aria-label": "Text" });
    const key = h("input", { type: "range", min: 1, max: 25, value: 3, "aria-label": "Key" });
    const kl = h("b"), out = h("p", { class: "big-out mono" }); let dir = 1;
    const shift = (s, k) => s.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 26) % 26) + 65));
    function go() { kl.textContent = key.value; out.textContent = shift(txt.value, dir * +key.value); }
    txt.addEventListener("input", go); key.addEventListener("input", go);
    const tabs = h("div", { class: "tabs" }, h("button", { class: "sel", onclick: (e) => { dir = 1; tabs.children[0].classList.add("sel"); tabs.children[1].classList.remove("sel"); go(); } }, "Encrypt"), h("button", { onclick: () => { dir = -1; tabs.children[1].classList.add("sel"); tabs.children[0].classList.remove("sel"); go(); } }, "Decrypt"));
    box.append(head("Try it", "Caesar cipher — a symmetric cipher"), h("p", { class: "small muted" }, "The same key encrypts and decrypts — that is symmetric encryption. Try to decrypt PHHW DW QRRQ with key 3."), tabs, h("div", { class: "row" }, txt), h("div", { class: "row small" }, "Key: ", key, kl), out);
    go();
  })();

  /* ================= Dijkstra ================= */
  const GRAPH = {
    pos: { S: [40, 125], A: [170, 40], B: [330, 40], C: [170, 210], D: [330, 210], E: [460, 125], F: [590, 125] },
    edges: [["S", "A"], ["S", "C"], ["A", "B"], ["A", "C"], ["A", "D"], ["C", "D"], ["B", "D"], ["B", "E"], ["D", "E"], ["D", "F"], ["E", "F"]],
  };
  App.GRAPH = GRAPH;
  App.dijkstra = function (w, start = "S") {
    const nodes = Object.keys(GRAPH.pos), dist = {}, prev = {}, done = new Set(), steps = [];
    nodes.forEach((n) => (dist[n] = Infinity)); dist[start] = 0;
    while (done.size < nodes.length) {
      const u = nodes.filter((n) => !done.has(n)).reduce((b, n) => (dist[n] < dist[b] ? n : b));
      if (dist[u] === Infinity) break;
      done.add(u);
      GRAPH.edges.forEach(([a, b], i) => { if (w[i] == null) return; const v = a === u ? b : b === u ? a : null; if (!v || done.has(v)) return; if (dist[u] + w[i] < dist[v]) { dist[v] = dist[u] + w[i]; prev[v] = u; } });
      steps.push({ u, dist: { ...dist }, done: new Set(done) });
    }
    return { dist, prev, steps };
  };
  App.graphSVG = function (w, opt = {}) {
    const P = GRAPH.pos; let s = `<svg viewBox="0 0 620 240" class="graph" role="img" aria-label="Weighted graph">`;
    GRAPH.edges.forEach(([a, b], i) => { if (w[i] == null) return; const [x1, y1] = P[a], [x2, y2] = P[b]; const hot = opt.path && opt.path.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ge${hot ? " hot" : ""}"/><rect x="${(x1 + x2) / 2 - 11}" y="${(y1 + y2) / 2 - 10}" width="22" height="20" rx="4" class="gw"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 5}" class="gwt">${w[i]}</text>`; });
    Object.entries(P).forEach(([n, [x, y]]) => { const cls = opt.done && opt.done.has(n) ? " done" : ""; const cur = opt.cur === n ? " cur" : ""; s += `<circle cx="${x}" cy="${y}" r="19" class="gn${cls}${cur}"/><text x="${x}" y="${y + 5}" class="gnt">${n}</text>`; if (opt.dist) s += `<text x="${x}" y="${y - 25}" class="gd">${opt.dist[n] === Infinity ? "∞" : opt.dist[n]}</text>`; });
    return s + "</svg>";
  };
  App.randWeights = () => GRAPH.edges.map(() => App.rand(1, 9));
  (function () {
    const box = $("#tool-dijk"); if (!box) return;
    let w = [5, 2, 4, 6, 9, 3, 2, 7, 4, 8, 1], k = 0, res;
    const pic = h("div", { class: "circuit-box" }), tbl = h("div", { class: "scroll" }), note = h("p", { class: "small" });
    const tgt = h("select", { "aria-label": "Goal node", onchange: () => draw() }, ...["A", "B", "C", "D", "E", "F"].map((n) => h("option", { selected: n === "F" }, n)));
    function draw() {
      res = App.dijkstra(w);
      const st = k ? res.steps[k - 1] : { dist: Object.fromEntries(Object.keys(GRAPH.pos).map((n) => [n, n === "S" ? 0 : Infinity])), done: new Set(), u: null };
      let path = null;
      if (k === res.steps.length) { path = []; let n = tgt.value; while (res.prev[n]) { path.push([res.prev[n], n]); n = res.prev[n]; } }
      pic.innerHTML = App.graphSVG(w, { dist: st.dist, done: st.done, cur: st.u, path });
      const nodes = Object.keys(GRAPH.pos);
      tbl.innerHTML = `<table class="t mono"><tr><th>Step</th><th>Visit</th>${nodes.map((n) => `<th>${n}</th>`).join("")}</tr>` + res.steps.slice(0, k).map((s, i) => `<tr><td>${i + 1}</td><td><b>${s.u}</b></td>${nodes.map((n) => `<td class="${s.done.has(n) && n !== s.u ? "dim" : n === s.u ? "one" : ""}">${s.dist[n] === Infinity ? "∞" : s.dist[n]}</td>`).join("")}</tr>`).join("") + "</table>";
      note.innerHTML = k === 0 ? "Start: S = 0, every other node = ∞. Press <b>Next step</b>." : k < res.steps.length ? `Visited <b>${st.u}</b> (smallest distance not yet done) and updated its neighbours.` : `Done! Shortest route S → ${tgt.value}: <b>${(() => { const p = [tgt.value]; let n = tgt.value; while (res.prev[n]) { n = res.prev[n]; p.unshift(n); } return p.join(" → "); })()}</b>, distance <b>${res.dist[tgt.value]}</b>.`;
    }
    box.append(head("Try it", "Dijkstra step by step"), h("div", { class: "row" },
      h("button", { class: "primary small", onclick: () => { if (k < res.steps.length) { k++; draw(); } } }, "Next step"),
      h("button", { class: "small", onclick: () => { k = res.steps.length; draw(); } }, "Finish"),
      h("button", { class: "small", onclick: () => { k = 0; draw(); } }, "Reset"),
      h("button", { class: "small ghost", onclick: () => { w = App.randWeights(); k = 0; draw(); } }, "New weights"),
      h("span", { class: "small" }, "Goal:"), tgt), pic, note, tbl);
    draw();
  })();

  /* ================= neuron ================= */
  (function () {
    const box = $("#tool-neuron"); if (!box) return;
    let w1 = 1, w2 = 1, b = -1.5;
    const out = h("div");
    const sl = (label, get, set) => { const val = h("b", { class: "mono" }, String(get())); const r = h("input", { type: "range", min: -2, max: 2, step: 0.5, value: get(), "aria-label": label, oninput: (e) => { set(+e.target.value); val.textContent = e.target.value; draw(); } }); return h("div", { class: "row small" }, h("span", { style: "width:60px" }, label), r, val); };
    function draw() {
      const rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([x1, x2]) => { const s = x1 * w1 + x2 * w2 + b; return { x1, x2, s, y: s >= 0 ? 1 : 0 }; });
      const pat = rows.map((r) => r.y).join("");
      const name = { "0001": "AND", "0111": "OR", "1110": "NAND", "1000": "NOR", "0110": "XOR" }[pat];
      out.innerHTML = `<div class="scroll"><table class="t mono"><tr><th>x1</th><th>x2</th><th>x1·w1 + x2·w2 + bias</th><th>output (1 if ≥ 0)</th></tr>${rows.map((r) => `<tr><td>${r.x1}</td><td>${r.x2}</td><td>${+r.s.toFixed(2)}</td><td class="${r.y ? "one" : ""}">${r.y}</td></tr>`).join("")}</table></div><p class="small">This neuron behaves like: <b>${name || "no common gate"}</b>. Can you find weights for OR? For XOR you will fail — one neuron cannot do it; you need a hidden layer.</p>`;
    }
    box.append(head("Try it", "One artificial neuron"), sl("w1", () => w1, (v) => (w1 = v)), sl("w2", () => w2, (v) => (w2 = v)), sl("bias", () => b, (v) => (b = v)), out);
    draw();
  })();
})();
