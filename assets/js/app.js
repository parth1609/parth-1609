/* Parth Patil — portfolio behaviour
   - Reveal-on-scroll for static markup
   - React: project grid with filters (Work section)
   - React + Canvas: "Token Runner" mini game + recruiter reward (Play section)
*/

(function () {
  "use strict";

  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;

  var RESUME_URL = "assets/Parth_Patil_Resume.pdf";
  var GITHUB_URL = "https://github.com/parth1609";
  var LINKEDIN_URL = "https://www.linkedin.com/in/parth-patil-029790250/";
  var EMAIL = "parth24.work@gmail.com";

  function Icon(props) {
    return h("i", { className: "bi " + props.name, "aria-hidden": "true" });
  }

  /* ======================================================================
     WORK — project data (from the resume and the repositories)
     ====================================================================== */

  var PROJECTS = [
    {
      id: "vocaliz",
      title: "VocaliZ",
      subtitle: "AI Voice Assistant & Document RAG Backend",
      category: "backend",
      featured: true,
      icon: "bi-mic",
      tag: "Flagship · Voice AI & RAG",
      blurb:
        "A voice assistant backend that answers customer calls, retrieves facts from company documents and replies in the caller's language. I designed and built the backend for document ingestion, embeddings, retrieval and conversation flow.",
      bullets: [
        "Modular FastAPI backend split into nine domain modules (document, embedding, retrieval, pipeline, conversation and more), with Pytest coverage.",
        "LangGraph RAG pipelines with guardrails: answers stay tied to retrieved context to limit hallucination.",
        "Async speech-chunk embedding lets the LLM answer in about 2 seconds while vectors are still being computed.",
        "Sarvam AI translation replaced Groq OSS translation: observed latency dropped from seconds to milliseconds over 50+ trials and live call tests.",
      ],
      metrics: [
        { value: "~2s", label: "LLM engagement while embeddings run async" },
        { value: "s → ms", label: "Translation latency after the Sarvam switch" },
        { value: "9", label: "Modular backend domains" },
      ],
      stack: ["Python", "FastAPI", "LangGraph", "LangChain", "Pinecone", "PostgreSQL", "Supabase", "Sarvam AI", "Pydantic", "Pytest"],
      links: [
        { label: "Source code", url: "https://github.com/parth1609/VocaliZ", icon: "bi-github" },
        { label: "Research paper", url: "https://doi.org/10.47392/IRJAEH.2026.0435", icon: "bi-journal-text" },
      ],
    },
    {
      id: "langchain-sarvam",
      title: "langchain-sarvam",
      subtitle: "Open-source LangChain integration · PyPI",
      category: "oss",
      icon: "bi-box-seam",
      tag: "Open source · PyPI",
      blurb:
        "A LangChain integration for Sarvam AI models. I started it on my own. Sarvam AI recognised the work, moved it into their repository and published it on PyPI. I co-maintain it with their DevRel team.",
      bullets: [
        "Built the Sarvam Translate and Transliterate integrations, with test coverage.",
        "Added dictionary-message conversion to sarvam-chat so LangChain base messages work with Sarvam models.",
        "Installable package: pip install langchain-sarvam.",
      ],
      stack: ["Python", "LangChain", "Sarvam AI", "Pytest", "PyPI"],
      links: [
        { label: "PyPI package", url: "https://pypi.org/project/langchain-sarvam/", icon: "bi-box" },
        { label: "Sarvam AI repo", url: "https://github.com/sarvamai/langchain-sarvam", icon: "bi-github" },
      ],
    },
    {
      id: "ramayana",
      title: "Ramayana Text Analysis",
      subtitle: "NLP pipeline & statement verification",
      category: "ml",
      icon: "bi-book",
      tag: "NLP · Hackathon",
      blurb:
        "An NLP pipeline that checks statements about the Valmiki Ramayana against the source text. I built it solo across two editions of the IYD Hackathon.",
      bullets: [
        "Scraped and structured 10,000+ shlokas with English translations into a clean dataset.",
        "Semantic search with all-MiniLM-L6-v2 embeddings; PCA for feature reduction before training.",
        "True/false verification reached 80% accuracy in the first edition. The second added retrieved evidence and reasoning output, and reached the final round.",
      ],
      stack: ["Python", "Hugging Face", "all-MiniLM-L6-v2", "PCA", "Pandas", "NumPy"],
      links: [{ label: "Source code", url: "https://github.com/parth1609/Ramayana", icon: "bi-github" }],
    },
    {
      id: "routeiq",
      title: "RouteIQ",
      subtitle: "Automatic IT ticket routing experiment",
      category: "ml",
      icon: "bi-signpost-split",
      tag: "Experiment · NLP",
      blurb:
        "An experiment in automatic IT ticket routing: classify a support ticket and send it to the right department.",
      bullets: [
        "Created and published an IT ticket dataset on Hugging Face.",
        "Fine-tuned GPT-2 on a laptop (about 7 hours) for ticket classification.",
        "Honest result: the model underfit and did not route reliably. The lesson: measure before you trust a model.",
      ],
      stack: ["Python", "FastAPI", "GPT-2", "Hugging Face", "NLP"],
      links: [
        { label: "Source code", url: "https://github.com/parth1609/RouteIQ", icon: "bi-github" },
        { label: "Model", url: "https://huggingface.co/parth1609/gpt2-it-ticket-classifier", icon: "bi-cpu" },
        { label: "Dataset", url: "https://huggingface.co/datasets/parth1609/IT_ticket_dataset", icon: "bi-database" },
      ],
    },
    {
      id: "vibefm",
      title: "VibeFm",
      subtitle: "AI personal radio station",
      category: "apps",
      icon: "bi-music-note-beamed",
      tag: "Audio · Mobile",
      blurb:
        "Give VibeFm a YouTube playlist and it plays a weighted shuffle, with an AI radio jockey talking between tracks. A backend does the audio work; an Expo app plays it on iOS, Android and web.",
      bullets: [
        "yt-dlp audio engine with a 45-minute stream cache and prefetch of the next two tracks.",
        "Range-aware audio proxy so seeking works, plus a weighted shuffle that favours songs not played recently.",
        "LLM + TTS radio-jockey segments, containerised for Render.",
      ],
      stack: ["Python", "FastAPI", "yt-dlp", "Expo / React Native", "Gemini", "ffmpeg", "Docker"],
      links: [{ label: "Source code", url: "https://github.com/parth1609/VibeFm", icon: "bi-github" }],
    },
  ];

  var FILTERS = [
    { id: "all", label: "All" },
    { id: "backend", label: "Backend & RAG" },
    { id: "oss", label: "Open Source" },
    { id: "ml", label: "ML & NLP" },
    { id: "apps", label: "Apps" },
  ];

  function ProjectCard(props) {
    var p = props.project;
    return h(
      "article",
      { className: "col-12 " + (p.featured ? "" : "col-lg-6") },
      h(
        "div",
        { className: "project-card glass h-100 reveal in" + (p.featured ? " featured" : "") },
        h(
          "div",
          { className: "card-top" },
          h("div", { className: "card-icon" }, h(Icon, { name: p.icon })),
          h("span", { className: "tag" + (p.featured ? " live" : "") }, p.tag)
        ),
        h("h3", null, p.title),
        h("span", { className: "project-sub" }, p.subtitle),
        h("p", null, p.blurb),
        p.bullets && p.bullets.length
          ? h(
              "ul",
              null,
              p.bullets.map(function (b, i) {
                return h("li", { key: i }, b);
              })
            )
          : null,
        p.metrics && p.metrics.length
          ? h(
              "div",
              { className: "metrics-row" },
              p.metrics.map(function (m, i) {
                return h(
                  "div",
                  { className: "metric", key: i },
                  h("b", null, m.value),
                  h("span", null, m.label)
                );
              })
            )
          : null,
        h(
          "div",
          { className: "chips bordered" },
          p.stack.map(function (s) {
            return h("span", { className: "chip", key: s }, s);
          })
        ),
        p.links && p.links.length
          ? h(
              "div",
              { className: "card-links" },
              p.links.map(function (l) {
                return h(
                  "a",
                  { key: l.url, href: l.url, target: "_blank", rel: "noopener noreferrer" },
                  h(Icon, { name: l.icon }),
                  l.label,
                  " ",
                  h(Icon, { name: "bi-arrow-up-right" })
                );
              })
            )
          : null
      )
    );
  }

  function Work() {
    var state = useState("all");
    var filter = state[0];
    var setFilter = state[1];

    var shown = filter === "all"
      ? PROJECTS
      : PROJECTS.filter(function (p) {
          return p.category === filter;
        });

    return h(
      React.Fragment,
      null,
      h(
        "div",
        { className: "filter-row", role: "tablist", "aria-label": "Filter projects" },
        FILTERS.map(function (f) {
          return h(
            "button",
            {
              key: f.id,
              type: "button",
              role: "tab",
              "aria-selected": filter === f.id,
              className: "filter-btn" + (filter === f.id ? " active" : ""),
              onClick: function () {
                setFilter(f.id);
              },
            },
            f.label
          );
        })
      ),
      h(
        "div",
        { className: "row g-4 mt-2" },
        shown.map(function (p) {
          return h(ProjectCard, { key: p.id, project: p });
        })
      )
    );
  }

  /* ======================================================================
     SOUND — tiny WebAudio blips (created on first user gesture)
     ====================================================================== */

  var audioCtx = null;

  function beep(freq, dur, type) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t0 = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(70, freq * 1.4), t0 + dur);
      gain.gain.setValueAtTime(0.045, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (err) {
      /* sound is optional */
    }
  }

  /* ======================================================================
     GAME — "Token Runner"
     A tiny Mario-style runner. PP-Bot runs to the right. Jump over pipes,
     stomp bugs, collect 10 gold tokens. 3 lives. Win = recruiter kit.
     ====================================================================== */

  var TARGET_TOKENS = 10;
  var START_LIVES = 3;

  function TokenRunner() {
    var phaseState = useState("idle"); // idle | playing | won | lost
    var phase = phaseState[0];
    var setPhase = phaseState[1];

    var runState = useState(0);
    var runId = runState[0];
    var setRunId = runState[1];

    var tokensState = useState(0);
    var tokens = tokensState[0];
    var setTokens = tokensState[1];

    var livesState = useState(START_LIVES);
    var lives = livesState[0];
    var setLives = livesState[1];

    var canvasRef = useRef(null);

    function startGame() {
      setTokens(0);
      setLives(START_LIVES);
      setRunId(runId + 1);
      setPhase("playing");
    }

    // One engine per round (and one quiet demo loop for the idle screen).
    useEffect(
      function () {
        var canvas = canvasRef.current;
        if (!canvas) return undefined;
        if (phase !== "idle" && phase !== "playing") return undefined;

        var playing = phase === "playing";
        var ctx = canvas.getContext("2d");
        if (!ctx) return undefined;

        var W = 640;
        var H = 420;
        var dpr = 1;

        function fit() {
          var rect = canvas.getBoundingClientRect();
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          W = Math.max(300, rect.width);
          H = Math.max(240, rect.height);
          canvas.width = Math.round(W * dpr);
          canvas.height = Math.round(H * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        fit();

        function groundY() {
          return H - 58;
        }
        function playerX() {
          return Math.max(62, W * 0.2);
        }

        var world = {
          t: 0,
          speed: playing ? 285 : 80,
          scroll: 0,
          score: 0,
          hearts: START_LIVES,
          invuln: 0,
          shake: 0,
          stars: [],
          coins: [],
          bugs: [],
          pipes: [],
          parts: [],
          spawn: { coin: 0.7, bug: 1.7, pipe: 2.7 },
          player: { y: groundY(), vy: 0, onGround: true, jumps: 0, run: 0, blink: 0, squash: 0 },
        };

        for (var si = 0; si < 46; si++) {
          world.stars.push({
            x: Math.random() * W,
            y: Math.random() * H * 0.58,
            r: 0.6 + Math.random() * 1.3,
            ph: Math.random() * 6.28,
            sp: 5 + Math.random() * 16,
          });
        }

        /* ---------- particles ---------- */

        function addParts(x, y, n, color, power) {
          for (var i = 0; i < n; i++) {
            var a = Math.random() * Math.PI * 2;
            var v = (0.3 + Math.random() * 0.7) * power;
            world.parts.push({
              x: x,
              y: y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v - power * 0.35,
              g: 900,
              life: 0.35 + Math.random() * 0.3,
              max: 0.65,
              color: color,
              size: 1.6 + Math.random() * 2.4,
            });
          }
          if (world.parts.length > 220) world.parts.splice(0, world.parts.length - 220);
        }

        function dust(x, y) {
          for (var i = 0; i < 5; i++) {
            world.parts.push({
              x: x + (Math.random() - 0.5) * 14,
              y: y,
              vx: -40 - Math.random() * 90,
              vy: -20 - Math.random() * 50,
              g: 160,
              life: 0.3 + Math.random() * 0.2,
              max: 0.5,
              color: "#94a3b8",
              size: 1.6 + Math.random() * 2,
            });
          }
        }

        function updateParts(dt) {
          for (var i = world.parts.length - 1; i >= 0; i--) {
            var q = world.parts[i];
            q.life -= dt;
            if (q.life <= 0) {
              world.parts.splice(i, 1);
              continue;
            }
            q.vy += q.g * dt;
            q.x += q.vx * dt;
            q.y += q.vy * dt;
          }
        }

        /* ---------- score / hurt / jump ---------- */

        function addScore(n, x, y) {
          world.score += n;
          setTokens(world.score);
          addParts(x, y, 12, "#fde047", 190);
          beep(760 + world.score * 42, 0.09, "triangle");
        }

        function hurt() {
          if (world.invuln > 0) return;
          world.hearts -= 1;
          world.invuln = 1.7;
          world.shake = 0.4;
          setLives(world.hearts);
          addParts(playerX(), world.player.y - 22, 10, "#f87171", 200);
          beep(120, 0.28, "sawtooth");
        }

        function jump() {
          if (!playing) return;
          var p = world.player;
          if (p.onGround) {
            p.vy = -830;
            p.onGround = false;
            p.jumps = 1;
            dust(playerX(), p.y);
            beep(480, 0.09, "square");
          } else if (p.jumps < 2) {
            p.vy = -710;
            p.jumps = 2;
            addParts(playerX(), p.y - 22, 6, "#7dd3fc", 120);
            beep(620, 0.08, "square");
          }
        }

        /* ---------- update ---------- */

        function update(dt) {
          var gy = groundY();
          var p = world.player;
          world.t += dt;
          world.shake = Math.max(0, world.shake - dt);
          world.invuln = Math.max(0, world.invuln - dt);
          p.squash = Math.max(0, p.squash - dt * 6);
          p.run += dt * (4 + world.speed / 70);
          if (p.blink > 0) p.blink -= dt;
          else if (Math.random() < dt * 0.3) p.blink = 0.12;

          if (playing) world.speed = Math.min(520, world.speed + 9 * dt);
          world.scroll += world.speed * dt;

          for (var i = 0; i < world.stars.length; i++) {
            var s = world.stars[i];
            s.x -= s.sp * dt * 0.25;
            if (s.x < -3) {
              s.x = W + 3;
              s.y = Math.random() * H * 0.55;
            }
          }

          // Demo / idle: PP-Bot runs in place, coins float nearby.
          if (!playing) {
            p.y = gy;
            p.vy = 0;
            p.onGround = true;
            updateParts(dt);
            return 0;
          }

          var prevY = p.y;
          p.vy += 2350 * dt;
          p.y += p.vy * dt;

          if (p.y >= gy) {
            if (!p.onGround && p.vy > 380) {
              p.squash = 0.16;
              dust(playerX(), gy);
            }
            p.y = gy;
            p.vy = 0;
            p.onGround = true;
            p.jumps = 0;
          } else {
            p.onGround = false;
          }

          var px = playerX();
          var halfW = 13;
          var left = px - halfW;
          var right = px + halfW;
          var bottom = p.y;
          var cy = p.y - 22;
          var i2;

          /* spawns */
          world.spawn.pipe -= dt;
          world.spawn.bug -= dt;
          world.spawn.coin -= dt;

          if (world.spawn.pipe <= 0) {
            world.pipes.push({ x: W + 40, w: 50, h: 60 + Math.random() * 54 });
            world.spawn.pipe = 3.2 + Math.random() * 1.9;
          }
          if (world.spawn.bug <= 0) {
            var nearPipe = world.pipes.some(function (pp) {
              return Math.abs(pp.x - (W + 46)) < 96;
            });
            if (!nearPipe) world.bugs.push({ x: W + 46, dead: 0 });
            world.spawn.bug = 1.9 + Math.random() * 1.3;
          }
          if (world.spawn.coin <= 0) {
            var count = 2 + (Math.random() < 0.5 ? 1 : 0);
            var baseY = gy - (72 + Math.random() * 84);
            for (var c0 = 0; c0 < count; c0++) {
              world.coins.push({ x: W + 60 + c0 * 54, y: baseY, ph: Math.random() * 6 });
            }
            world.spawn.coin = 1.5 + Math.random() * 1.2;
          }

          /* pipes (ground obstacles you can also stand on) */
          for (i2 = world.pipes.length - 1; i2 >= 0; i2--) {
            var pp = world.pipes[i2];
            pp.x -= world.speed * dt;
            if (pp.x + pp.w < -20) {
              world.pipes.splice(i2, 1);
              continue;
            }
            var ptop = gy - pp.h;
            if (right > pp.x && left < pp.x + pp.w) {
              if (p.vy >= 0 && prevY <= ptop + 8) {
                p.y = ptop;
                p.vy = 0;
                p.onGround = true;
                p.jumps = 0;
              } else if (bottom > ptop + 10) {
                hurt();
              }
            }
          }

          /* bugs (stomp from above, or lose a life) */
          for (i2 = world.bugs.length - 1; i2 >= 0; i2--) {
            var b = world.bugs[i2];
            if (b.dead > 0) {
              b.dead -= dt;
              if (b.dead <= 0) world.bugs.splice(i2, 1);
              continue;
            }
            b.x -= (world.speed + 26) * dt;
            if (b.x + 36 < -20) {
              world.bugs.splice(i2, 1);
              continue;
            }
            var bTop = gy - 30;
            if (right > b.x && left < b.x + 36 && bottom > bTop) {
              if (p.vy > 0 && prevY <= bTop + 10) {
                b.dead = 0.28;
                p.vy = -620;
                p.jumps = 1;
                addScore(1, b.x + 18, bTop);
                beep(700, 0.1, "square");
              } else {
                hurt();
              }
            }
          }

          /* coins */
          for (i2 = world.coins.length - 1; i2 >= 0; i2--) {
            var c = world.coins[i2];
            c.x -= world.speed * dt;
            if (c.x < -30) {
              world.coins.splice(i2, 1);
              continue;
            }
            var cyy = c.y + Math.sin(world.t * 3 + c.ph) * 4;
            var dx = c.x - px;
            var dy = cyy - cy;
            if (dx * dx + dy * dy < 34 * 34) {
              world.coins.splice(i2, 1);
              addScore(1, c.x, cyy);
            }
          }

          updateParts(dt);

          if (world.hearts <= 0) return 2;
          if (world.score >= TARGET_TOKENS) return 1;
          return 0;
        }

        /* ---------- drawing helpers ---------- */

        function rr(x, y, w, hh, r) {
          ctx.beginPath();
          ctx.roundRect(x, y, w, hh, r);
        }

        function drawHills(baseY, amp, wave, offset, color) {
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (var x = 0; x <= W + 10; x += 10) {
            var y =
              baseY +
              Math.sin((x + offset) / wave) * amp +
              Math.sin((x + offset) / (wave * 0.41)) * amp * 0.4;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(W + 10, H);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
        }

        function drawPipe(pp, gy) {
          var x = pp.x;
          var top = gy - pp.h;
          var w = pp.w;
          var bg = ctx.createLinearGradient(x, 0, x + w, 0);
          bg.addColorStop(0, "#15803d");
          bg.addColorStop(0.35, "#4ade80");
          bg.addColorStop(0.65, "#22c55e");
          bg.addColorStop(1, "#14532d");

          ctx.fillStyle = bg;
          ctx.fillRect(x + 5, top + 22, w - 10, pp.h - 22);
          rr(x, top, w, 24, 5);
          ctx.fill();

          ctx.fillStyle = "rgba(6, 40, 22, 0.45)";
          ctx.fillRect(x + 10, top + 36, w - 20, 3);
          ctx.fillRect(x + 10, top + 50, w - 20, 3);

          ctx.strokeStyle = "rgba(6, 40, 22, 0.85)";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 5, top + 22, w - 10, pp.h - 23);
          rr(x, top, w, 24, 5);
          ctx.stroke();

          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(x + w - 14, top + 12, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        function drawBug(b, gy) {
          var x = b.x + 18;
          if (b.dead > 0) {
            var k = b.dead / 0.28;
            ctx.fillStyle = "rgba(248, 113, 113, " + (0.8 * k).toFixed(2) + ")";
            ctx.beginPath();
            ctx.ellipse(x, gy - 4, 24, 4 + 5 * k, 0, 0, Math.PI * 2);
            ctx.fill();
            return;
          }
          var wig = Math.sin(world.t * 14 + b.x * 0.05) * 2;

          ctx.strokeStyle = "#7f1d1d";
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          for (var l = -1; l <= 1; l++) {
            ctx.beginPath();
            ctx.moveTo(x + l * 10, gy - 8);
            ctx.lineTo(x + l * 12 + (l === 0 ? wig : -wig), gy);
            ctx.stroke();
          }

          var bg = ctx.createLinearGradient(0, gy - 32, 0, gy - 4);
          bg.addColorStop(0, "#f87171");
          bg.addColorStop(1, "#b91c1c");
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.ellipse(x, gy - 16, 18, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(69, 10, 10, 0.9)";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(x - 6, gy - 19, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x + 6, gy - 19, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#111827";
          ctx.beginPath();
          ctx.arc(x - 5, gy - 19, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x + 7, gy - 19, 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#450a0a";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(x - 11, gy - 26);
          ctx.lineTo(x - 3, gy - 23);
          ctx.moveTo(x + 11, gy - 26);
          ctx.lineTo(x + 3, gy - 23);
          ctx.stroke();

          ctx.strokeStyle = "#fca5a5";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x - 6, gy - 29);
          ctx.lineTo(x - 10, gy - 35);
          ctx.moveTo(x + 6, gy - 29);
          ctx.lineTo(x + 10, gy - 35);
          ctx.stroke();
        }

        function drawCoin(x, y, ph) {
          var rx = Math.max(3, 12 * Math.abs(Math.cos(world.t * 3.4 + ph)));
          ctx.fillStyle = "rgba(251, 191, 36, 0.14)";
          ctx.beginPath();
          ctx.arc(x, y, 20, 0, Math.PI * 2);
          ctx.fill();

          var cg = ctx.createLinearGradient(x - rx, y - 12, x + rx, y + 12);
          cg.addColorStop(0, "#fde68a");
          cg.addColorStop(0.5, "#fbbf24");
          cg.addColorStop(1, "#d97706");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(x, y, rx, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(120, 53, 15, 0.85)";
          ctx.lineWidth = 2;
          ctx.stroke();

          if (rx > 6) {
            ctx.fillStyle = "rgba(120, 53, 15, 0.5)";
            ctx.beginPath();
            ctx.ellipse(x, y, rx * 0.55, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fef3c7";
            ctx.fillRect(x - 1.5, y - 4, 3, 8);
          }
        }

        function drawPlayer(gy) {
          var p = world.player;
          var px = playerX();

          // soft ground shadow
          var gap = Math.max(0, gy - p.y);
          ctx.fillStyle = "rgba(0, 0, 0, " + Math.max(0.08, 0.3 - gap / 800).toFixed(2) + ")";
          ctx.beginPath();
          ctx.ellipse(px, gy + 7, Math.max(8, 21 - gap * 0.03), 5, 0, 0, Math.PI * 2);
          ctx.fill();

          if (world.invuln > 0 && Math.floor(world.t * 20) % 2 === 0) return;

          ctx.save();
          ctx.translate(px, p.y);
          var stretch = p.onGround ? 1 : Math.max(0.9, Math.min(1.14, 1 - p.vy / 5200));
          ctx.rotate(p.onGround ? 0 : Math.max(-0.12, Math.min(0.12, p.vy / 7000)));
          ctx.scale(1 / Math.sqrt(stretch), stretch * (1 - p.squash));

          // legs
          var run = p.onGround && playing ? Math.sin(p.run * 2.6) : 0;
          var lift = p.onGround ? 0 : 4;
          ctx.fillStyle = "#0f766e";
          rr(-10, -10 - Math.max(0, run) * 4 - lift, 7, 10 + lift, 3);
          ctx.fill();
          rr(3, -10 - Math.max(0, -run) * 4 - lift, 7, 10 + lift, 3);
          ctx.fill();

          // arms (behind the body edge)
          ctx.fillStyle = "#34d399";
          var swing = p.onGround && playing ? run * 5 : -6;
          rr(-21, -34 + swing, 6, 14, 3);
          ctx.fill();
          rr(15, -34 - swing, 6, 14, 3);
          ctx.fill();

          // body
          var bodyGrad = ctx.createLinearGradient(-16, -42, 16, -8);
          bodyGrad.addColorStop(0, "#86efac");
          bodyGrad.addColorStop(0.55, "#4ade80");
          bodyGrad.addColorStop(1, "#22d3ee");
          ctx.fillStyle = bodyGrad;
          rr(-16, -42, 32, 33, 10);
          ctx.fill();
          ctx.strokeStyle = "rgba(4, 30, 20, 0.85)";
          ctx.lineWidth = 2;
          ctx.stroke();

          // visor
          ctx.fillStyle = "#06121c";
          rr(-12, -36, 24, 13, 6);
          ctx.fill();

          // eyes (blink now and then)
          if (p.blink > 0) {
            ctx.strokeStyle = "#7dd3fc";
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-8, -29.5);
            ctx.lineTo(-3, -29.5);
            ctx.moveTo(3, -29.5);
            ctx.lineTo(8, -29.5);
            ctx.stroke();
          } else {
            ctx.fillStyle = "#7dd3fc";
            ctx.beginPath();
            ctx.arc(-5.5, -29.5, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(5.5, -29.5, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }

          // antenna
          ctx.strokeStyle = "#86efac";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -42);
          ctx.quadraticCurveTo(3, -48, 4, -52);
          ctx.stroke();
          ctx.fillStyle = "rgba(253, 224, 71, 0.25)";
          ctx.beginPath();
          ctx.arc(4, -53, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(4, -53, 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        function drawParticles() {
          for (var i = 0; i < world.parts.length; i++) {
            var q = world.parts[i];
            ctx.globalAlpha = Math.max(0, q.life / q.max);
            ctx.fillStyle = q.color;
            ctx.beginPath();
            ctx.arc(q.x, q.y, q.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        function draw() {
          var gy = groundY();
          ctx.save();
          if (world.shake > 0) {
            ctx.translate(
              (Math.random() - 0.5) * world.shake * 16,
              (Math.random() - 0.5) * world.shake * 12
            );
          }

          // sky
          var sky = ctx.createLinearGradient(0, 0, 0, H);
          sky.addColorStop(0, "#070d1c");
          sky.addColorStop(0.55, "#0b1c2b");
          sky.addColorStop(1, "#0a1a18");
          ctx.fillStyle = sky;
          ctx.fillRect(-20, -20, W + 40, H + 40);

          // moon glow
          var mx = W * 0.78;
          var my = H * 0.24;
          var mg = ctx.createRadialGradient(mx, my, 4, mx, my, 150);
          mg.addColorStop(0, "rgba(125, 211, 252, 0.34)");
          mg.addColorStop(1, "rgba(125, 211, 252, 0)");
          ctx.fillStyle = mg;
          ctx.fillRect(mx - 160, my - 160, 320, 320);
          ctx.fillStyle = "#dbeafe";
          ctx.beginPath();
          ctx.arc(mx, my, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(11, 28, 43, 0.32)";
          ctx.beginPath();
          ctx.arc(mx - 7, my - 5, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(mx + 8, my + 6, 7, 0, Math.PI * 2);
          ctx.fill();

          // stars
          for (var i = 0; i < world.stars.length; i++) {
            var s = world.stars[i];
            var a = 0.35 + 0.55 * Math.abs(Math.sin(world.t * 1.8 + s.ph));
            ctx.fillStyle = "rgba(226, 232, 240, " + a.toFixed(2) + ")";
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // parallax hills
          drawHills(gy - 128, 26, 150, world.scroll * 0.15, "#0b1a26");
          drawHills(gy - 64, 18, 96, world.scroll * 0.32, "#0d2130");

          // ground
          ctx.fillStyle = "#08120f";
          ctx.fillRect(0, gy, W, H - gy);
          var gg = ctx.createLinearGradient(0, gy, 0, gy + 12);
          gg.addColorStop(0, "#34d399");
          gg.addColorStop(1, "#0f766e");
          ctx.fillStyle = gg;
          ctx.fillRect(0, gy, W, 10);

          // scrolling ground marks (speed feel)
          var off = world.scroll % 56;
          ctx.fillStyle = "rgba(52, 211, 153, 0.16)";
          for (var gx = -off; gx < W + 56; gx += 56) {
            ctx.fillRect(gx, gy + 22, 26, 4);
            ctx.fillRect(gx + 14, gy + 36, 18, 3);
          }

          // pipes, bugs, coins
          var pi;
          for (pi = 0; pi < world.pipes.length; pi++) drawPipe(world.pipes[pi], gy);
          for (pi = 0; pi < world.bugs.length; pi++) drawBug(world.bugs[pi], gy);
          for (pi = 0; pi < world.coins.length; pi++) {
            drawCoin(
              world.coins[pi].x,
              world.coins[pi].y + Math.sin(world.t * 3 + world.coins[pi].ph) * 4,
              world.coins[pi].ph
            );
          }

          // demo coins on the idle screen
          if (!playing) {
            drawCoin(W * 0.58, gy - 104 + Math.sin(world.t * 3) * 4, 0);
            drawCoin(W * 0.68, gy - 130 + Math.sin(world.t * 3 + 1.4) * 4, 1.4);
            drawCoin(W * 0.78, gy - 104 + Math.sin(world.t * 3 + 2.8) * 4, 2.8);
          }

          drawPlayer(gy);
          drawParticles();
          ctx.restore();
        }

        /* ---------- input + loop ---------- */

        function onKey(e) {
          if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
            if (!playing) return;
            e.preventDefault();
            if (!e.repeat) jump();
          }
        }

        function onPointer(e) {
          if (!playing) return;
          e.preventDefault();
          jump();
        }

        window.addEventListener("keydown", onKey, { passive: false });
        window.addEventListener("resize", fit);
        canvas.addEventListener("pointerdown", onPointer);

        var last = performance.now();
        var raf = 0;

        function frame(now) {
          var dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
          last = now;
          var res = update(dt);
          draw();
          if (res === 1) {
            setPhase("won");
            return;
          }
          if (res === 2) {
            setPhase("lost");
            return;
          }
          raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);

        return function () {
          cancelAnimationFrame(raf);
          window.removeEventListener("keydown", onKey);
          window.removeEventListener("resize", fit);
          canvas.removeEventListener("pointerdown", onPointer);
        };
      },
      [phase, runId]
    );

    var targetPct = Math.min(100, (tokens / TARGET_TOKENS) * 100);

    return h(
      "div",
      { className: "game-shell glass" },
      h(
        "div",
        { className: "game-hud" },
        h(
          "div",
          { className: "hud-item" },
          h("span", { className: "hud-label" }, "Tokens"),
          h("b", null, h(Icon, { name: "bi-coin" }), " " + tokens + " / " + TARGET_TOKENS)
        ),
        h(
          "div",
          { className: "hud-item" },
          h("span", { className: "hud-label" }, "Lives"),
          h(
            "b",
            { className: "hearts", "aria-label": lives + " lives left" },
            [0, 1, 2].map(function (i) {
              return h(Icon, { key: i, name: i < lives ? "bi-heart-fill" : "bi-heart" });
            })
          )
        ),
        h(
          "div",
          { className: "hud-item ms-auto" },
          phase === "playing"
            ? h(
                "button",
                { type: "button", className: "btn btn-ghost btn-sm", onClick: startGame },
                h(Icon, { name: "bi-arrow-clockwise" }),
                "Restart"
              )
            : null
        )
      ),
      h(
        "div",
        {
          className: "progress game-progress",
          role: "progressbar",
          "aria-label": "Token progress",
          "aria-valuenow": tokens,
          "aria-valuemin": 0,
          "aria-valuemax": TARGET_TOKENS,
        },
        h("div", { className: "progress-bar", style: { width: targetPct + "%" } })
      ),
      h(
        "div",
        { className: "game-field" },
        h("canvas", {
          ref: canvasRef,
          className: "game-canvas",
          "aria-label": "Token Runner game canvas. Press Space or click to jump.",
        }),

        // Start screen
        phase === "idle"
          ? h(
              "div",
              { className: "game-overlay" },
              h(
                "div",
                null,
                h("span", { className: "reward-badge" }, h(Icon, { name: "bi-joystick" }), " Mini game · Mario-style runner"),
                h("h3", null, "Token Runner"),
                h(
                  "p",
                  null,
                  "Meet PP-Bot. Jump over the server pipes, stomp the red bugs and grab 10 gold tokens. You have 3 lives. Win, and the recruiter kit is yours."
                ),
                h(
                  "div",
                  { className: "controls" },
                  h("span", { className: "key" }, "Space"),
                  h("span", { className: "key" }, "↑"),
                  h("span", { className: "key" }, "Click / Tap"),
                  h("span", { className: "muted" }, "jump · press twice for a double jump")
                ),
                h(
                  "div",
                  null,
                  h(
                    "button",
                    { type: "button", className: "btn btn-accent", onClick: startGame },
                    h(Icon, { name: "bi-play-fill" }),
                    "Start the game"
                  )
                )
              )
            )
          : null,

        // Win screen — the reward
        phase === "won"
          ? h(
              "div",
              { className: "game-overlay" },
              h(
                "div",
                { className: "reward" },
                h("span", { className: "reward-badge" }, h(Icon, { name: "bi-unlock2" }), " Recruiter kit unlocked"),
                h("h3", null, "Fast-track unlocked. You got everything."),
                h("p", null, "Here is what a recruiter needs, in one place."),
                h(
                  "div",
                  { className: "d-flex flex-wrap gap-2 justify-content-center" },
                  h(
                    "a",
                    { className: "btn btn-accent", href: RESUME_URL, download: "Parth_Patil_Resume.pdf" },
                    h(Icon, { name: "bi-file-earmark-arrow-down" }),
                    "Download resume (PDF)"
                  ),
                  h(
                    "a",
                    { className: "btn btn-ghost", href: RESUME_URL, target: "_blank", rel: "noopener noreferrer" },
                    h(Icon, { name: "bi-eye" }),
                    "View resume"
                  ),
                  h(
                    "button",
                    { type: "button", className: "btn btn-ghost", onClick: startGame },
                    h(Icon, { name: "bi-arrow-clockwise" }),
                    "Play again"
                  )
                ),
                h(
                  "ul",
                  { className: "reward-list" },
                  h(
                    "li",
                    null,
                    h(
                      "a",
                      { href: "mailto:" + EMAIL + "?subject=Fast-track%20%E2%80%94%20backend%20role" },
                      h(Icon, { name: "bi-envelope" }),
                      EMAIL
                    )
                  ),
                  h(
                    "li",
                    null,
                    h(
                      "a",
                      { href: LINKEDIN_URL, target: "_blank", rel: "noopener noreferrer" },
                      h(Icon, { name: "bi-linkedin" }),
                      "linkedin.com/in/parth-patil-029790250"
                    )
                  )
                ),
                h(
                  "p",
                  { className: "reward-tip" },
                  "Tip: put ",
                  h("code", null, "Fast-track"),
                  " in the subject line and I will reply first. ",
                  h("a", { href: "#work", style: { color: "var(--accent)" } }, "Back to the work")
                )
              )
            )
          : null,

        // Lose screen
        phase === "lost"
          ? h(
              "div",
              { className: "game-overlay" },
              h(
                "div",
                null,
                h("span", { className: "reward-badge" }, h(Icon, { name: "bi-heartbreak" }), " Game over"),
                h("h3", null, "PP-Bot ran out of lives."),
                h(
                  "p",
                  null,
                  "You collected ",
                  h("b", null, tokens + " / " + TARGET_TOKENS),
                  " tokens. Tip: land on top of a bug to stomp it, and press jump again in the air to reach higher coins."
                ),
                h(
                  "div",
                  { className: "d-flex flex-wrap gap-2 justify-content-center" },
                  h(
                    "button",
                    { type: "button", className: "btn btn-accent", onClick: startGame },
                    h(Icon, { name: "bi-arrow-clockwise" }),
                    "Try again"
                  ),
                  h(
                    "a",
                    { className: "btn btn-ghost", href: RESUME_URL, download: "Parth_Patil_Resume.pdf" },
                    h(Icon, { name: "bi-file-earmark-arrow-down" }),
                    "Resume PDF"
                  )
                )
              )
            )
          : null
      )
    );
  }

  /* ======================================================================
     MOUNT
     ====================================================================== */

  var workRoot = document.getElementById("work-root");
  if (workRoot) {
    ReactDOM.createRoot(workRoot).render(h(Work));
  }

  var gameRoot = document.getElementById("game-root");
  if (gameRoot) {
    ReactDOM.createRoot(gameRoot).render(h(TokenRunner));
  }

  /* ======================================================================
     Reveal on scroll (static sections) + nav shadow
     ====================================================================== */

  var revealEls = document.querySelectorAll(".reveal:not(.in)");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  var nav = document.getElementById("mainNav");
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
