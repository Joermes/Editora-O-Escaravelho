// O Escaravelho — movimento do site. Sem dependências.
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- quem veio do vídeo: #n03 destaca o livro
  const marcarVindo = () => {
    $$(".livro.veio-do-video").forEach((l) => l.classList.remove("veio-do-video"));
    const alvo = location.hash && document.querySelector(location.hash + ".livro");
    if (alvo) alvo.classList.add("veio-do-video");
  };
  marcarVindo();
  addEventListener("hashchange", marcarVindo);

  // ---- revelação ao rolar
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("on"), io.unobserve(e.target))),
    { threshold: 0.18 },
  );
  $$(".obs").forEach((el) => io.observe(el));

  // ---- número atual na barra
  const chips = new Map($$(".numeros a").map((a) => [a.getAttribute("href").slice(1), a]));
  const barra = document.querySelector(".numeros");
  const ioNum = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        chips.forEach((c) => c.classList.remove("atual"));
        chips.get(e.target.id)?.classList.add("atual");
      }),
    { rootMargin: "-45% 0px -45% 0px" },
  );
  $$(".livro").forEach((l) => ioNum.observe(l));

  // ---- rolagem: progresso, livros que giram, número em parallax
  const livros = $$(".livro").map((sec) => ({
    sec,
    b3: sec.querySelector(".b3"),
    num: sec.querySelector(".numerao"),
    par: sec.matches(":nth-of-type(even)") ? -1 : 1,
    mx: 0,
    my: 0,
  }));
  const abre = document.querySelector(".abre");
  let pedido = false;
  const quadro = () => {
    pedido = false;
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    document.documentElement.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
    barra.classList.toggle("on", scrollY > vh * 0.6);
    if (calmo) return;
    for (const l of livros) {
      const r = l.sec.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      // u: -1 (entrando por baixo) → 0 (no centro) → 1 (saindo por cima)
      const u = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
      const ry = l.par * (30 - u * 34) + l.mx * 16;
      const rx = 5 + u * 4 - l.my * 10;
      l.b3.style.setProperty("--ry", ry.toFixed(2) + "deg");
      l.b3.style.setProperty("--rx", rx.toFixed(2) + "deg");
      l.b3.style.setProperty("--brilho", (50 + u * 120 + l.mx * 40).toFixed(1) + "%");
      l.num.style.setProperty("--py", (u * -70).toFixed(1) + "px");
      // perto do centro da tela o livro entreabre sozinho (no celular não há ponteiro)
      l.b3.style.setProperty("--abre", Math.abs(u) < 0.22 ? "34deg" : "0deg");
    }
  };
  const pedir = () => pedido || ((pedido = true), requestAnimationFrame(quadro));
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  quadro();

  // ---- ponteiro inclina o livro da seção
  if (!calmo && matchMedia("(hover: hover)").matches) {
    for (const l of livros) {
      const palco = l.sec.querySelector(".palco");
      palco.addEventListener("pointermove", (e) => {
        const r = palco.getBoundingClientRect();
        l.mx = ((e.clientX - r.left) / r.width - 0.5) * -2;
        l.my = ((e.clientY - r.top) / r.height - 0.5) * 2;
        pedir();
      });
      palco.addEventListener("pointerleave", () => ((l.mx = l.my = 0), pedir()));
    }
    // leque da abertura acompanha o ponteiro
    const leque = document.querySelector(".leque");
    abre.addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      $$(".b3", leque).forEach((b, i) => {
        b.style.setProperty("--ry", (28 - x * 26 - i * 6).toFixed(1) + "deg");
        b.style.setProperty("--rx", (5 - y * 10).toFixed(1) + "deg");
        b.style.setProperty("--brilho", (50 + x * 160).toFixed(0) + "%");
      });
    });
  }

  // ---- poeira dourada na abertura
  const cv = abre.querySelector("canvas");
  if (cv && !calmo) {
    const ctx = cv.getContext("2d");
    let W, H, dpr;
    const medir = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = abre.clientWidth * dpr;
      H = cv.height = abre.clientHeight * dpr;
    };
    medir();
    addEventListener("resize", medir);
    const N = innerWidth < 820 ? 45 : 90;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const ps = Array.from({ length: N }, () => ({ x: rnd(0, 1), y: rnd(0, 1), z: rnd(0, 1), vx: rnd(-0.008, 0.008), vy: rnd(-0.014, -0.003), f: rnd(0, 6.28) }));
    let visivel = true;
    new IntersectionObserver(([e]) => ((visivel = e.isIntersecting), visivel && requestAnimationFrame(passo))).observe(abre);
    let antes = performance.now();
    const passo = (agora) => {
      if (!visivel) return;
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const p of ps) {
        const prof = 0.3 + p.z * 1.4;
        p.x = (p.x + p.vx * dt * prof + 1) % 1;
        p.y = (p.y + p.vy * dt * prof + 1) % 1;
        const t = agora / 1000;
        const x = p.x * W + Math.sin(t * 0.7 + p.f) * 14 * prof * dpr;
        const y = p.y * H;
        const r = (1 + p.z * p.z * 6) * dpr;
        const a = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.3 + p.f))) * (0.2 + 0.5 * (1 - Math.abs(p.z - 0.45)));
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
        g.addColorStop(0, `rgba(241,215,166,${a})`);
        g.addColorStop(1, "rgba(241,215,166,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.2, 0, 6.2832);
        ctx.fill();
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
})();
