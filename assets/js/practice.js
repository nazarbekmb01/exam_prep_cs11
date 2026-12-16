/* Practice bank: Cambridge 9618 Paper 3 style questions with mark-scheme answers */
(function () {
  const { h, $ } = App;
  const ul = (a) => "<ul>" + a.map((x) => `<li>${x}</li>`).join("") + "</ul>";
  const BANK = {
    data: [
      { src: "Paper 3 style", title: "Purpose of user-defined types", marks: 2, q: "Describe the purpose of a user-defined data type.",
        a: ul(["Built-in data types are not suitable / not enough for the problem (1)", "the programmer creates a new type designed for the problem / that groups related data or restricts values (1)"]) },
      { src: "Paper 3 style", title: "Composite and non-composite", marks: 4, q: "(a) State what is meant by a non-composite data type and give an example. (b) State what is meant by a composite data type and give an example.",
        a: ul(["(a) a type defined without reference to another data type (1); enumerated / pointer (1)", "(b) a type defined with reference to at least one other data type (1); record / set / class / array (1)"]) },
      { src: "Paper 3 style", title: "Write the type definitions", marks: 4, q: "Write pseudocode to define: (i) an enumerated type <code>Colour</code> with values Red, Green, Blue; (ii) a pointer type <code>TColourPtr</code> to a <code>Colour</code>; (iii) a record <code>TCar</code> with a registration (string), the year (integer) and the colour.",
        a: `<pre class="code">TYPE Colour = (Red, Green, Blue)        // (1)
TYPE TColourPtr = ^Colour               // (1)
TYPE TCar                               // (1) TYPE … ENDTYPE
   DECLARE Registration : STRING
   DECLARE Year : INTEGER
   DECLARE CarColour : Colour           // (1) uses the enumerated type
ENDTYPE</pre>` },
      { src: "Paper 3 style", title: "Pointer trace", marks: 2, q: "<code>Age</code> is stored at address 5012 and holds 17. <code>MyPtr ← @Age</code>. State the value of (i) <code>MyPtr</code> (ii) <code>MyPtr^</code>.",
        a: ul(["(i) 5012 — the address (1)", "(ii) 17 — the value at that address (1)"]) },
      { src: "Paper 3 style", title: "File organisation", marks: 3, q: "Describe serial, sequential and random file organisation.",
        a: ul(["Serial: records are stored one after another in the order they are added / chronological (1)", "Sequential: records are stored in order of a key field (1)", "Random: records are stored at an address calculated from the key using a hashing algorithm (1)"]) },
      { src: "Paper 3 style", title: "Choose the file access", marks: 4, q: "A library keeps a file of its members. (a) Once a year a renewal letter is printed for every member. (b) At the desk, a librarian needs one member's record immediately. For each, state the most appropriate method of file access and justify it.",
        a: ul(["(a) sequential access (1) — every record is processed in turn, high hit rate, so direct access gives no benefit (1)", "(b) direct access (1) — the record can be found immediately without reading other records (1)"]) },
      { src: "Paper 3 style", title: "Hashing with collisions", marks: 4, q: "A random file has addresses 0 to 10. Address ← Key MOD 11. Records with keys 45, 67, 56, 34 are added in this order. Collisions are stored in the next free address. (a) State the address of each record. (b) Explain how the record with key 34 is found.",
        a: ul(["45 → 1; 67 → 1 taken → 2; 56 → 1 taken, 2 taken → 3; 34 → 1 taken … → 4 (2 for all four correct, 1 for two)", "(b) hash 34 → 1; check address 1, the key does not match (1); search the following addresses in order until key 34 is found at 4 (1)"]) },
    ],
    float: [
      { src: "Paper 3 style", title: "Binary to denary", marks: 3, q: "A floating-point number uses a 10-bit mantissa and a 6-bit exponent, both in two's complement. Mantissa <code>1001001000</code>, exponent <code>000100</code>. Calculate the denary value.",
        a: App.steps(["Exponent 000100 = 4 (1)", "Mantissa = −1 + 1/8 + 1/64 = −0.859375 (1)", "−0.859375 × 2⁴ = <b>−13.75</b> (1)"]) },
      { src: "Paper 3 style", title: "Denary to normalised", marks: 3, q: "Using the same format (10-bit mantissa, 6-bit exponent), write <b>−4.75</b> as a normalised floating-point number.",
        a: App.steps(["4.75 = 100.11 → 0.10011 × 2³ (1)", "two's complement of 0100110000 → mantissa <b>1011010000</b> (1)", "exponent 3 → <b>000011</b> (1)"]) },
      { src: "Paper 3 style", title: "Normalise", marks: 2, q: "Normalise: mantissa <code>0000101100</code>, exponent <code>000110</code> (10-bit / 6-bit).",
        a: App.steps(["Shift the mantissa left 3 places → <b>0101100000</b> (1)", "exponent 6 − 3 = 3 → <b>000011</b> (1)"]) },
      { src: "Paper 3 style", title: "Why normalise?", marks: 2, q: "Explain why floating-point numbers are normalised.",
        a: ul(["to give the maximum precision for the number of bits in the mantissa / no leading redundant bits (1)", "so that each number has only one (unique) representation (1)"]) },
      { src: "Paper 3 style", title: "Rounding errors in a loop", marks: 3, q: "A program adds 0.2 to a total ten times and then tests <code>IF Total = 2.0</code>. The test is FALSE. Explain why, and suggest how to write the test.",
        a: ul(["0.2 is a recurring fraction in binary and is stored as an approximation (1)", "the small error is added ten times, so the total is not exactly 2.0 (1)", "compare with a tolerance, e.g. <code>ABS(Total − 2.0) &lt; 0.0001</code> / use integers (1)"]) },
      { src: "Paper 3 style", title: "Simplify with Boolean algebra", marks: 3, q: "Simplify <code>Y = A.B + A.B.C + A.B̅</code>. Show every stage and name the laws.",
        a: App.steps(["A.B + A.B.C = A.B — absorption (1)", "A.B + A.B̅ = A.(B + B̅) — distributive (1)", "A.1 = <b>A</b> — inverse, identity (1)"]) },
      { src: "Paper 3 style", title: "De Morgan", marks: 2, q: "Simplify <code>W = NOT(A̅.B̅) . A̅</code>.",
        a: App.steps(["De Morgan: NOT(A̅.B̅) = A + B (1)", "(A + B).A̅ = A.A̅ + A̅.B = <b>A̅.B</b> (1)"]) },
      { src: "Paper 3 style", title: "Flip-flops", marks: 3, q: "(a) State the purpose of a flip-flop. (b) State the problem with an SR flip-flop when S = R = 1 and explain how a JK flip-flop solves it.",
        a: ul(["(a) stores one bit / acts as a memory element (1)", "(b) S = R = 1 is an invalid / undefined state — Q and Q̅ would be the same (1); the JK flip-flop toggles the output when J = K = 1, so there is no invalid state (1)"]) },
    ],
    hw: [
      { src: "Paper 3 style", title: "Why protocols?", marks: 2, q: "Explain why a protocol is essential for communication between computers.",
        a: ul(["computers can use different hardware/software/operating systems (1)", "a protocol is an agreed set of rules (format, timing, error checking) so that the receiver can understand the data sent (1)"]) },
      { src: "Paper 3 style", title: "TCP/IP layers", marks: 3, q: "Name the four layers of the TCP/IP suite in order from the top, and state one protocol that works at the application layer.",
        a: ul(["Application, Transport, Internet, Link — all in order (2), three correct (1)", "HTTP / FTP / SMTP / POP3 / IMAP / BitTorrent (1)"]) },
      { src: "Paper 3 style", title: "POP3 vs IMAP", marks: 2, q: "A student reads email on a phone and on a laptop. Explain why IMAP is more suitable than POP3.",
        a: ul(["POP3 downloads the email to one device and usually deletes it from the server (1)", "IMAP keeps the email on the server and keeps all devices synchronised (1)"]) },
      { src: "Paper 3 style", title: "Packet switching", marks: 4, q: "Explain how packet switching is used to send a message across the internet.",
        a: ul(["the message is split into packets (1)", "each packet has a header: source and destination IP address, sequence number (1)", "each packet is sent independently; routers choose the best route at that moment, so packets may take different routes (1)", "packets are reassembled in order at the destination; missing packets are requested again (1)"]) },
      { src: "Paper 3 style", title: "BitTorrent", marks: 3, q: "Describe how the BitTorrent protocol is used to download a large file.",
        a: ul(["the torrent file gives the address of a tracker (1)", "the tracker gives a list of peers in the swarm (1)", "the file is downloaded in small pieces from many peers at the same time; the downloader also uploads pieces to others (1)"]) },
      { src: "Paper 3 style", title: "RISC vs CISC", marks: 4, q: "Give four differences between RISC and CISC processors.",
        a: ul(["RISC fewer / simpler instructions; CISC many / complex", "RISC fixed-length instructions; CISC variable length", "RISC mostly one clock cycle per instruction; CISC many cycles", "RISC many registers; CISC fewer", "RISC few addressing modes; CISC many", "RISC easier to pipeline / hard-wired control unit (any 4, 1 each)"]) },
      { src: "Paper 3 style", title: "Pipelining", marks: 3, q: "A processor has a 5-stage pipeline (IF, ID, OF, IE, WB). Calculate the number of clock cycles needed for 6 instructions with and without pipelining, and explain the difference.",
        a: ul(["with pipelining 5 + 6 − 1 = 10 cycles (1)", "without 5 × 6 = 30 cycles (1)", "stages of different instructions overlap: while one is executed the next is decoded and another fetched (1)"]) },
      { src: "Paper 3 style", title: "Host and guest", marks: 2, q: "Explain the roles of the host operating system and the guest operating system in a virtual machine system.",
        a: ul(["host OS: runs directly on the real hardware and shares its resources (1)", "guest OS: runs inside the virtual machine as if it were on real hardware (1)"]) },
    ],
    os: [
      { src: "Paper 3 style", title: "More OS terms", marks: 5, q: "Match each term to its description: Medium-term scheduler, Context switching, Page table, Segmentation, Process Control Block. Descriptions: A — the data the OS keeps about each process (ID, state, registers, priority); B — saving the registers of one process and loading those of another; C — moves a process from memory back to the disk when memory is crowded; D — memory divided into variable-size logical blocks; E — maps each page to a frame in RAM.",
        a: ul(["Medium-term scheduler → C", "Context switching → B", "Page table → E", "Segmentation → D", "Process Control Block → A (1 each)"]) },
      { src: "Paper 3 style", title: "Maximising resources", marks: 3, q: "Explain how an operating system maximises the use of computer resources.",
        a: ul(["scheduling / multitasking: when one process waits for I/O another uses the CPU, so the CPU is not idle (1)", "memory management: keeps many processes in memory, virtual memory (1)", "I/O: interrupts, so the CPU does not wait for slow devices (1)"]) },
      { src: "Paper 3 style", title: "Process states", marks: 3, q: "(i) Explain what makes a process move from ready to running. (ii) Explain why a blocked process moves to ready. (iii) Explain why a blocked process cannot move straight to running.",
        a: ul(["(i) the low-level scheduler chooses it and gives it the CPU (1)", "(ii) the event / I/O operation it was waiting for has finished (1)", "(iii) another process may be using the CPU; it must wait in the ready queue until the scheduler chooses it (1)"]) },
      { src: "Paper 3 style", title: "Paging vs segmentation", marks: 3, q: "Compare paging and segmentation.",
        a: ul(["paging: fixed-size blocks; segmentation: variable-size blocks (1)", "pages are a physical division; segments are a logical division (e.g. a procedure) (1)", "paging uses a page table (page → frame); segmentation uses a segment table (base address, length) (1)"]) },
      { src: "Paper 3 style", title: "Virtual memory and page faults", marks: 3, q: "Describe how paging is used to provide virtual memory.",
        a: ul(["programs are divided into pages; only the pages that are needed are loaded into frames in RAM (1)", "the rest are kept in secondary storage; the page table records where each page is (1)", "when a page that is not in RAM is needed (page fault), it is loaded, and another page may be swapped out (1)"]) },
      { src: "C20 style", title: "Interpreter", marks: 4, q: "Explain how an interpreter executes a program without producing a complete translated version of it.",
        a: ul(["it reads / analyses one statement at a time (1)", "checks it for syntax errors and stops if there is one (1)", "executes it by calling pre-written routines / machine code (1)", "then moves on to the next statement, so no object code file is made (1)"]) },
      { src: "Paper 3 style", title: "Compilation stages", marks: 4, q: "Describe the syntax analysis and code optimisation stages of compilation.",
        a: ul(["Syntax: checks the tokens against the grammar rules of the language (1); builds a parse tree / reports syntax errors (1)", "Optimisation: changes the object code so it has fewer instructions (1); so it runs faster / uses less memory (1)"]) },
      { src: "C20 · June 2021 style", title: "RPN", marks: 5, q: "(a) Explain why RPN is used to evaluate expressions. (b) Write <code>(a − b) * (a + c) / 7</code> in RPN. (c) Evaluate <code>a b + c d / /</code> where a = 17, b = 3, c = 48, d = 12.",
        a: ul(["(a) no brackets / no precedence rules needed; it can be evaluated left to right using a stack (1)", "(b) <code>a b − a c + * 7 /</code> (2)", "(c) 17 + 3 = 20; 48 / 12 = 4; 20 / 4 = <b>5</b> (2)"]) },
      { src: "Paper 3 style", title: "BNF", marks: 3, q: "<code>&lt;digit&gt; ::= 0|1|2|3</code>, <code>&lt;letter&gt; ::= P|Q|R</code>, <code>&lt;tag&gt; ::= &lt;letter&gt;&lt;digit&gt;&lt;digit&gt; | &lt;letter&gt;&lt;tag&gt;</code>. State whether each is a valid &lt;tag&gt;: P12, QR301, R3, PQ00.",
        a: ul(["P12 valid", "QR301 invalid (three digits)", "R3 invalid (only one digit)", "PQ00 valid (3 marks for 4 correct, 2 for 3, 1 for 2)"]) },
    ],
    security: [
      { src: "C21 style", title: "Key terms", marks: 3, q: "Define plaintext, ciphertext and key.",
        a: ul(["plaintext: the original data before encryption (1)", "ciphertext: the data after encryption, unreadable without the key (1)", "key: the value used by the encryption algorithm to encrypt / decrypt the data (1)"]) },
      { src: "Paper 3 style", title: "Symmetric or asymmetric?", marks: 3, q: "Explain why asymmetric encryption is often used only to send a symmetric key, and the symmetric key is then used for the rest of the data.",
        a: ul(["symmetric encryption has the key distribution problem — the key must be sent secretly (1)", "asymmetric encryption solves this: the symmetric key is encrypted with the receiver's public key (1)", "asymmetric encryption is slow, so the large amount of data is encrypted with the faster symmetric key (1)"]) },
      { src: "C21 style", title: "Digital signature", marks: 5, q: "Describe how a digital signature is created and checked.",
        a: ul(["the sender hashes the message to make a message digest (1)", "the digest is encrypted with the sender's private key → the signature, sent with the message (1)", "the receiver decrypts the signature with the sender's public key (1)", "the receiver hashes the received message to make a new digest (1)", "if the two digests match, the message is authentic and unaltered (1)"]) },
      { src: "Paper 3 style", title: "Checking a certificate", marks: 3, q: "Explain how a browser uses a website's digital certificate to decide whether the website is genuine.",
        a: ul(["the browser uses the CA's public key to check the CA's digital signature on the certificate (1)", "it checks the certificate is still valid (not expired / not revoked) and the name matches the website (1)", "if all checks pass, it trusts that the public key in the certificate belongs to the website (1)"]) },
      { src: "Paper 3 style", title: "TLS layers", marks: 4, q: "TLS is made of two layers. Name them and describe the purpose of each. State why TLS is recommended instead of SSL.",
        a: ul(["handshake protocol (1): authenticates the server and agrees the session key / cipher (1)", "record protocol (1): encrypts the data and checks its integrity (1)", "(SSL has known security weaknesses — TLS is the newer, more secure version)"]) },
    ],
    ai: [
      { src: "C22 · June 2021 style", title: "Graphs in AI", marks: 3, q: "Explain the use of graphs to aid Artificial Intelligence.",
        a: ul(["a graph represents the problem: nodes are states / places, edges are actions / routes with weights (1)", "AI algorithms such as Dijkstra / A* search the graph to find the best / shortest path (1)", "artificial neural networks are graphs: neurons are nodes, weighted connections are edges (1)"]) },
      { src: "C22 style", title: "Dijkstra", marks: 5, q: "S–A 4, S–B 5, A–C 1, B–C 2, A–D 7, C–D 3, C–E 6, D–F 5, E–F 2. Use Dijkstra's algorithm to find the shortest distance from S to each node.",
        a: (() => { return App.steps(["S 0 → A 4, B 5", "visit A (4): C = 5, D = 11", "visit B (5): C stays 5 (5 + 2 = 7 is not shorter)", "visit C (5): D = min(11, 8) = 8, E = 11", "visit D (8): F = 13", "visit E (11): F = min(13, 13) = 13", "<b>A 4, B 5, C 5, D 8, E 11, F 13</b> (working 1, answers 4)"]); })() },
      { src: "Paper 3 style", title: "A* step", marks: 3, q: "A* is searching for node J. The open nodes are: D (g = 6, h = 9), E (g = 9, h = 3), F (g = 4, h = 12). (i) Calculate f for each node. (ii) State which node is expanded next. (iii) State the condition on h for A* to always find the shortest path.",
        a: ul(["(i) D 15, E 12, F 16 (1)", "(ii) E — the smallest f (1)", "(iii) h must never overestimate the real remaining cost (admissible) (1)"]) },
      { src: "C22 style", title: "Machine learning types", marks: 3, q: "Describe supervised, unsupervised and reinforcement learning.",
        a: ul(["supervised: trained with labelled data, i.e. inputs with the correct outputs (1)", "unsupervised: unlabelled data; finds patterns / clusters itself (1)", "reinforcement: an agent learns by trial and error from rewards and penalties in an environment (1)"]) },
      { src: "C22 · Nov 2022 style", title: "Deep learning", marks: 3, q: "Explain the use of deep learning.",
        a: ul(["uses artificial neural networks with many hidden layers (1)", "each layer learns more complex features; the features do not have to be programmed (1)", "used for complex data with lots of examples: image / speech recognition, translation (1)"]) },
      { src: "Paper 3 style", title: "Inside a neural network", marks: 3, q: "Describe the structure of an artificial neural network and the role of the weights.",
        a: ul(["an input layer, one or more hidden layers and an output layer of neurons (1)", "neurons are connected; each connection has a weight; a neuron adds its weighted inputs (+ bias) and applies an activation function (1)", "training changes the weights so that the network gives the correct outputs (1)"]) },
      { src: "C22 style", title: "Regression", marks: 2, q: "Describe regression in machine learning, with an example.",
        a: ul(["predicts a continuous value from input data by finding the relationship between variables (e.g. a line of best fit) (1)", "example: predicting a house price from its area / a travel time from the distance (1)"]) },
    ],
  };
  const TABS = [["data", "Data types & files"], ["float", "Floating point & logic"], ["hw", "Networks & hardware"], ["os", "OS & translators"], ["security", "Security"], ["ai", "AI"]];
  let cur = App.store.get("pbTab", "os");
  function render() {
    const tabs = $("#pbTabs"); tabs.innerHTML = "";
    TABS.forEach(([k, t]) => tabs.append(h("button", { class: k === cur ? "sel" : "", onclick: () => { cur = k; App.store.set("pbTab", k); render(); } }, `${t} (${BANK[k].length})`)));
    const list = $("#pbList"); list.innerHTML = "";
    BANK[cur].forEach((it, i) => {
      list.append(h("div", { class: "qitem" },
        h("div", { class: "qh" }, h("span", { class: "num" }, `Q${i + 1}`), h("h4", null, it.title), h("span", { class: "marks" }, `[${it.marks}]`), h("span", { class: "pill src" }, it.src)),
        h("div", { html: it.q }), h("details", { class: "ans" }, h("summary", null, "Show answer"), h("div", { class: "ans-body", html: it.a }))));
    });
  }
  render();
  App.start();
})();
