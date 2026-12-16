/* Explanatory diagrams (inline SVG, theme-aware via CSS classes) */
(function () {
  const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs>`;
  const svg = (w, hgt, body, label) => `<svg viewBox="0 0 ${w} ${hgt}" class="dg" role="img" aria-label="${label}">${defs}${body}</svg>`;
  const txt = (x, y, t, cls = "t") => { const ls = String(t).split("\n"); const y0 = y - ((ls.length - 1) * 15) / 2; return `<text x="${x}" y="${y0}" class="${cls}">${ls.map((l, i) => `<tspan x="${x}" dy="${i ? 15 : 0}">${l}</tspan>`).join("")}</text>`; };
  const box = (x, y, w, hh, t, cls = "") => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="7" class="b ${cls}"/>` + txt(x + w / 2, y + hh / 2 + 4, t, "t" + (cls.includes("acc") ? " tb" : ""));
  const oval = (x, y, w, hh, t) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${hh / 2}" class="b acc"/>` + txt(x + w / 2, y + hh / 2 + 4, t);
  const arr = (x1, y1, x2, y2, lab, dx = 0, dy = -6) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln" marker-end="url(#ah)"/>` + (lab ? txt((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, lab, "lab") : "");
  const path = (d, lab, lx, ly) => `<path d="${d}" class="ln" fill="none" marker-end="url(#ah)"/>` + (lab ? txt(lx, ly, lab, "lab") : "");
  const cap = (x, y, t) => txt(x, y, t, "cap");

  const D = {
    pointer: () => svg(640, 190, cap(320, 20, "A pointer stores an ADDRESS, not the data") +
      box(30, 70, 150, 54, "MyPointer\n3427", "acc") + cap(105, 145, "address 5000") +
      [3425, 3426, 3427, 3428].map((a, i) => box(330 + i * 72, 70, 64, 54, a === 3427 ? "25" : "…", a === 3427 ? "acc" : "") + cap(362 + i * 72, 145, String(a))).join("") +
      path("M182 86 Q330 26 455 66", "", 0, 0) + cap(560, 58, "MyPointer^ = 25") + cap(470, 178, "Number is stored at address 3427"), "Pointer diagram"),

    files: () => svg(640, 270, cap(320, 18, "Three ways to organise the same records") +
      txt(70, 62, "Serial", "tb") + ["K31", "K07", "K52", "K18"].map((k, i) => box(140 + i * 80, 40, 70, 40, k)).join("") + cap(530, 64, "order of arrival") +
      txt(70, 132, "Sequential", "tb") + ["K07", "K18", "K31", "K52"].map((k, i) => box(140 + i * 80, 110, 70, 40, k)).join("") + cap(530, 134, "sorted by key") +
      txt(70, 212, "Random", "tb") + box(140, 190, 70, 40, "K52") + arr(212, 210, 262, 210) + box(264, 190, 96, 40, "52 MOD 7", "acc") + arr(362, 210, 412, 210) +
      [0, 1, 2, 3, 4, 5, 6].map((a) => `<rect x="${414 + a * 30}" y="190" width="28" height="40" rx="4" class="b ${a === 3 ? "acc" : ""}"/>` + txt(428 + a * 30, 245, String(a), "lab")).join("") + cap(520, 182, "address 3"), "File organisation diagram"),

    float: () => svg(640, 200, cap(320, 18, "Normalised positive number: 0.1101000 × 2³ = 6.5") +
      "01101000".split("").map((b, i) => box(40 + i * 44, 50, 40, 44, b, i === 0 ? "acc" : "")).join("") +
      `<circle cx="${40 + 42}" cy="${92}" r="4" class="dot"/>` +
      "0011".split("").map((b, i) => box(440 + i * 44, 50, 40, 44, b)).join("") +
      cap(60, 118, "sign (−1)") + cap(84, 135, "binary point") + cap(220, 160, "mantissa: 8 bits, two's complement") + cap(526, 118, "exponent = +3") +
      cap(200, 185, "first two bits 0 1 → normalised") + cap(526, 160, "move the point 3 right"), "Floating-point format"),

    tcpip: () => svg(640, 260, cap(320, 18, "Each layer adds its own header on the way down") +
      [["Application", "HTTP, SMTP, FTP…"], ["Transport", "TCP: segment"], ["Internet", "IP: packet"], ["Link", "Ethernet / Wi-Fi: frame"]].map(([n, s], i) => box(20, 36 + i * 54, 170, 46, n + "\n" + s, i === 0 ? "acc" : "")).join("") +
      (() => { let s = ""; const rows = [[["Data", 180]], [["TCP", 60], ["Data", 180]], [["IP", 50], ["TCP", 60], ["Data", 180]], [["Frame", 60], ["IP", 50], ["TCP", 60], ["Data", 180], ["CRC", 50]]];
        rows.forEach((r, i) => { let x = 230; r.forEach(([t, w]) => { s += box(x, 40 + i * 54, w - 4, 38, t, t === "Data" ? "acc" : ""); x += w; }); }); return s; })(), "TCP/IP stack and encapsulation"),

    packets: () => svg(640, 230, cap(320, 18, "Packets of one message can take different routes") +
      box(10, 95, 90, 44, "Sender") + box(540, 95, 90, 44, "Receiver") +
      [["R1", 170, 50], ["R2", 170, 160], ["R3", 330, 50], ["R4", 330, 160], ["R5", 440, 105]].map(([n, x, y]) => oval(x, y, 70, 36, n)).join("") +
      arr(100, 108, 168, 72, "1, 3") + arr(100, 128, 168, 172, "2") + arr(240, 68, 328, 68, "1") + arr(240, 178, 328, 178, "2") + arr(240, 76, 330, 168, "3", 30, 0) +
      arr(400, 76, 446, 106) + arr(400, 172, 446, 134) + arr(510, 123, 538, 118) + cap(320, 222, "Receiver puts packets back in order using sequence numbers"), "Packet switching"),

    flynn: () => svg(640, 230, cap(320, 18, "Flynn's taxonomy") + cap(265, 48, "Single data") + cap(475, 48, "Multiple data") +
      txt(80, 100, "Single\ninstruction", "tb") + txt(80, 180, "Multiple\ninstruction", "tb") +
      box(170, 60, 190, 70, "SISD\none old single-core CPU") + box(380, 60, 190, 70, "SIMD\nGPU, vector processor", "acc") +
      box(170, 140, 190, 70, "MISD\nrare: fault-tolerant") + box(380, 140, 190, 70, "MIMD\nmulti-core, supercomputer", "acc"), "Flynn's taxonomy"),

    adder: () => svg(640, 230, cap(320, 18, "Full adder = two half adders + an OR gate") +
      txt(30, 66, "A", "tb") + txt(30, 106, "B", "tb") + txt(30, 186, "Cin", "tb") +
      arr(46, 62, 118, 62) + arr(46, 102, 118, 102) + box(120, 44, 110, 76, "Half adder 1", "acc") +
      path("M232 104 H290 V140 H318", "S1", 262, 98) + arr(56, 182, 318, 182) + box(320, 116, 110, 82, "Half adder 2", "acc") +
      arr(232, 60, 468, 60, "C1", 30, -6) + path("M432 132 H450 V88 H468", "C2", 466, 124) + box(470, 44, 60, 58, "OR") + arr(532, 73, 600, 73, "Cout") + arr(432, 184, 600, 184, "S", 70, -6), "Full adder"),

    states: () => svg(640, 250, cap(320, 18, "Process states") +
      box(20, 100, 90, 44, "New") + box(170, 100, 100, 44, "Ready", "acc") + box(370, 100, 100, 44, "Running", "acc") + box(530, 100, 96, 44, "Terminated") + box(270, 195, 100, 44, "Blocked") +
      arr(112, 122, 168, 122, "admitted") + path("M272 110 Q320 74 368 110", "scheduler gives CPU", 320, 70) + path("M368 134 Q320 170 272 134", "time slice ends", 320, 172) +
      arr(472, 122, 528, 122, "exits") + path("M420 146 L360 196", "waits for I/O", 430, 178) + path("M300 194 L240 146", "I/O done", 236, 178), "Process state diagram"),

    paging: () => svg(640, 250, cap(320, 18, "Paging: logical pages → page table → physical frames") +
      [0, 1, 2, 3].map((p) => box(20, 40 + p * 48, 110, 40, "Page " + p)).join("") +
      `<rect x="200" y="40" width="150" height="184" rx="7" class="b"/>` + txt(275, 58, "Page table", "tb") +
      ["0 → frame 5", "1 → disk", "2 → frame 1", "3 → frame 3"].map((r, i) => txt(275, 92 + i * 36, r, "t")).join("") +
      [0, 1, 2, 3, 4, 5].map((f) => box(450, 34 + f * 34, 110, 30, `Frame ${f}`, [1, 3, 5].includes(f) ? "acc" : "")).join("") +
      arr(132, 60, 198, 90) + arr(352, 90, 448, 200) + arr(352, 160, 448, 84) + arr(352, 196, 448, 152) + cap(275, 244, "Page 1 is on the disk → page fault → it is loaded when needed"), "Paging"),

    compile: () => svg(640, 200, cap(320, 18, "Stages of compilation") +
      box(8, 50, 86, 50, "Source\ncode") + box(112, 50, 96, 50, "Lexical\nanalysis", "acc") + box(226, 50, 96, 50, "Syntax\nanalysis", "acc") + box(340, 50, 96, 50, "Code\ngeneration", "acc") + box(454, 50, 96, 50, "Optimi-\nsation", "acc") + box(566, 50, 68, 50, "Object\ncode") +
      arr(96, 75, 110, 75) + arr(210, 75, 224, 75) + arr(324, 75, 338, 75) + arr(438, 75, 452, 75) + arr(552, 75, 564, 75) +
      box(160, 140, 160, 40, "Symbol table") + arr(160, 102, 200, 138) + arr(274, 102, 260, 138) + cap(160, 125, "tokens") + cap(480, 155, "front end: language") + cap(480, 172, "back end: processor"), "Compilation stages"),

    syntax: () => svg(640, 150, cap(320, 18, "Syntax diagram for &lt;tag&gt; ::= &lt;symbol&gt;&lt;letter&gt; | &lt;tag&gt;&lt;letter&gt;") +
      arr(20, 85, 90, 85) + box(92, 62, 120, 46, "&lt;symbol&gt;") + arr(214, 85, 300, 85) + box(302, 62, 120, 46, "&lt;letter&gt;") + arr(424, 85, 600, 85) +
      path("M450 85 V128 H285 V90", "repeat: one or more letters", 368, 142) + cap(320, 46, "rectangle = non-terminal · follow the arrows"), "Syntax diagram"),

    asym: () => svg(640, 220, cap(320, 18, "Confidential message: encrypt with the RECEIVER's public key") +
      box(10, 70, 100, 50, "Alice:\nplaintext") + box(150, 70, 120, 50, "Encrypt\nBob's PUBLIC key", "acc") + box(310, 70, 100, 50, "ciphertext") + box(450, 70, 120, 50, "Decrypt\nBob's PRIVATE key", "acc") + box(590, 70, 46, 50, "Bob") +
      arr(112, 95, 148, 95) + arr(272, 95, 308, 95) + arr(412, 95, 448, 95) + arr(572, 95, 588, 95) +
      box(300, 160, 120, 44, "Eve", "") + path("M360 158 L360 124", "has the public key — cannot decrypt", 360, 214), "Asymmetric encryption"),

    sign: () => svg(640, 290, cap(320, 18, "Digital signature: made with the sender's PRIVATE key, checked with the sender's PUBLIC key") +
      txt(320, 40, "SENDER", "tb") + box(10, 52, 90, 40, "Message") + arr(102, 72, 148, 72, "hash") + box(150, 52, 90, 40, "Digest") + arr(242, 72, 288, 72) + box(290, 48, 170, 48, "Encrypt with\nsender's PRIVATE key", "acc") + arr(462, 72, 508, 72) + box(510, 52, 110, 40, "Signature") +
      path("M565 94 V122 H55 V160", "sent with the message", 320, 116) + txt(320, 150, "RECEIVER", "tb") +
      box(10, 162, 90, 40, "Signature") + arr(102, 182, 148, 182) + box(150, 158, 170, 48, "Decrypt with\nsender's PUBLIC key", "acc") + arr(322, 182, 368, 182) + box(370, 162, 90, 40, "Digest A") +
      box(10, 226, 90, 40, "Message") + arr(102, 246, 368, 246, "hash") + box(370, 226, 90, 40, "Digest B") +
      arr(462, 182, 508, 206) + arr(462, 246, 508, 222) + box(510, 184, 124, 64, "Same? →\nauthentic and\nunchanged"), "Digital signature"),

    tls: () => svg(640, 300, cap(320, 18, "SSL/TLS handshake") + txt(130, 46, "Browser (client)", "tb") + txt(510, 46, "Web server", "tb") +
      `<line x1="130" y1="56" x2="130" y2="290" class="lifeline"/><line x1="510" y1="56" x2="510" y2="290" class="lifeline"/>` +
      arr(132, 80, 508, 80, "1. request a secure connection") + arr(508, 122, 132, 122, "2. digital certificate + server's public key") +
      txt(130, 158, "3. check the certificate", "lab") + arr(132, 196, 508, 196, "4. session key, encrypted with the server's public key") +
      `<line x1="132" y1="250" x2="508" y2="250" class="ln acc" marker-end="url(#ah)" marker-start="url(#ah)"/>` + txt(320, 240, "5. data encrypted with the SYMMETRIC session key", "lab"), "TLS handshake"),

    nn: () => { let s = cap(320, 18, "Artificial neural network"); const L = [[3, 90], [4, 250], [4, 410], [2, 570]]; const pos = L.map(([n, x]) => Array.from({ length: n }, (_, i) => [x, 60 + (i + 0.5) * (200 / n)]));
      for (let l = 0; l < 3; l++) pos[l].forEach(([x1, y1]) => pos[l + 1].forEach(([x2, y2]) => { s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="wl"/>`; }));
      pos.forEach((col, l) => col.forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="15" class="nd${l === 1 || l === 2 ? " acc" : ""}"/>`; }));
      s += cap(90, 280, "input layer") + cap(330, 280, "hidden layers (many = deep learning)") + cap(570, 280, "output layer") + txt(170, 76, "weight", "lab");
      return svg(640, 295, s, "Neural network"); },

    rl: () => svg(640, 200, cap(320, 18, "Reinforcement learning loop") + box(60, 70, 160, 60, "Agent\n(the learner)", "acc") + box(420, 70, 160, 60, "Environment\n(game / world)") +
      path("M222 84 H418", "action", 320, 76) + path("M418 118 H222", "", 0, 0) + txt(320, 136, "reward (+) / penalty (−) and new state", "lab") + cap(320, 180, "repeated thousands of times → learns the actions with the most reward"), "Reinforcement learning"),
  };
  document.querySelectorAll(".diagram[data-d]").forEach((el) => { const f = D[el.dataset.d]; if (f) { const id = "ah-" + el.dataset.d; el.innerHTML = f().replace(/id="ah"/g, `id="${id}"`).replace(/url\(#ah\)/g, `url(#${id})`); } });
})();
