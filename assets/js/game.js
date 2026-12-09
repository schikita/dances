(function () {
  var canvas = document.getElementById("danceCanvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("score");
  var comboEl = document.getElementById("combo");
  var judgeEl = document.getElementById("judge");
  var startBtn = document.getElementById("startBtn");
  var hitBtn = document.getElementById("hitBtn");
  var bestLine = document.getElementById("bestLine");

  var audio = null;
  var running = false;
  var raf = 0;
  var bpm = 96;
  var nextBeat = 0;
  var beatSerial = 0;
  var beats = [];
  var score = 0;
  var combo = 0;
  var misses = 0;
  var sway = 0;
  var flare = 0;
  var coins = [];
  var judge = "—";
  var judgeUntil = 0;
  var best = 0;

  try { best = Number(localStorage.getItem("sb-dance-ovacii") || 0); } catch (e) { best = 0; }
  paintBest();

  function paintBest() {
    bestLine.textContent = best ? "Лучшие овации: " + best : "";
  }

  function ensureAudio() {
    if (!audio) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      audio = new Ctx();
    }
    if (audio.state === "suspended") audio.resume();
    return audio;
  }

  function clickAt(time, accent) {
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "square";
    osc.frequency.value = accent ? 740 : 480;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.08 : 0.05, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(time);
    osc.stop(time + 0.08);
  }

  function now() {
    return audio ? audio.currentTime : 0;
  }

  function setJudge(text) {
    judge = text;
    judgeUntil = performance.now() + 700;
    judgeEl.textContent = text;
  }

  function spawnCoins() {
    for (var i = 0; i < 10; i++) {
      coins.push({
        x: 460 + (Math.random() - 0.5) * 80,
        y: 250,
        vx: (Math.random() - 0.5) * 180,
        vy: -80 - Math.random() * 140,
        life: 0.8 + Math.random() * 0.4
      });
    }
  }

  function finish() {
    running = false;
    if (score > best) {
      best = score;
      try { localStorage.setItem("sb-dance-ovacii", String(best)); } catch (e) {}
      paintBest();
    }
    startBtn.textContent = "Ещё раз";
    setJudge(misses >= 6 ? "Пауза" : "Поклон");
  }

  function start() {
    ensureAudio();
    running = true;
    bpm = 96;
    score = 0;
    combo = 0;
    misses = 0;
    beats = [];
    beatSerial = 0;
    nextBeat = audio.currentTime + 0.6;
    scoreEl.textContent = "0";
    comboEl.textContent = "0";
    startBtn.textContent = "Заново";
    setJudge("Слушайте");
  }

  function schedule() {
    var horizon = audio.currentTime + 0.18;
    while (nextBeat < horizon && beatSerial < 48) {
      var index = beatSerial % 4;
      beats.push({ time: nextBeat, index: index, judged: false });
      clickAt(nextBeat, index === 3);
      nextBeat += 60 / bpm;
      beatSerial += 1;
    }
  }

  function hit() {
    if (!running) {
      start();
      return;
    }
    var t = now();
    var nearest = null;
    var gap = 1;
    beats.forEach(function (beat) {
      if (beat.judged) return;
      var d = Math.abs(beat.time - t);
      if (d < gap) {
        gap = d;
        nearest = beat;
      }
    });
    if (!nearest || gap > 0.18) {
      combo = 0;
      misses += 1;
      comboEl.textContent = "0";
      setJudge("Мимо");
      if (misses >= 6) finish();
      return;
    }
    nearest.judged = true;
    var perfect = gap < 0.08;
    combo += 1;
    var gain = (perfect ? 100 : 55) + Math.min(combo, 16) * 8;
    if (nearest.index === 3) {
      gain += 40;
      flare = 1;
      spawnCoins();
    }
    score += gain;
    scoreEl.textContent = String(score);
    comboEl.textContent = String(combo);
    setJudge(perfect ? "Точно" : "Есть");
    if (combo > 0 && combo % 8 === 0 && bpm < 132) bpm += 4;
  }

  startBtn.addEventListener("click", function () {
    if (running) finish();
    start();
  });
  hitBtn.addEventListener("click", hit);
  document.addEventListener("keydown", function (event) {
    if (event.key !== " " && event.code !== "Space") return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (!document.getElementById("schet")) return;
    var rect = canvas.getBoundingClientRect();
    var inView = rect.bottom > 0 && rect.top < window.innerHeight;
    if (!inView && !running) return;
    event.preventDefault();
    hit();
  });

  function drawDancer() {
    sway += 0.03;
    flare *= 0.9;
    var step = Math.sin(sway) * 10;
    var lift = flare * 34;
    ctx.save();
    ctx.translate(460 + step, 268);
    ctx.fillStyle = "#7c2436";
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.quadraticCurveTo(-78 - lift, 36, -86 - lift, 78);
    ctx.quadraticCurveTo(0, 96 + lift * 0.3, 86 + lift, 78);
    ctx.quadraticCurveTo(78 + lift, 36, 16, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#e7d3a4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-84 - lift, 76);
    ctx.quadraticCurveTo(0, 96 + lift * 0.35, 84 + lift, 76);
    ctx.stroke();
    ctx.strokeStyle = "#f3e6d4";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-4, -62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -48);
    ctx.quadraticCurveTo(-36, -28, -58 - lift * 0.25, -6);
    ctx.moveTo(-2, -48);
    ctx.quadraticCurveTo(36, -78, 62 + lift * 0.35, -30);
    ctx.stroke();
    ctx.fillStyle = "#f3e6d4";
    ctx.beginPath();
    ctx.arc(-4, -78, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(ts) {
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var floor = ctx.createLinearGradient(0, 180, 0, h);
    floor.addColorStop(0, "#2a1c16");
    floor.addColorStop(1, "#120d0b");
    ctx.fillStyle = floor;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(231, 211, 164, 0.18)";
    for (var i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(80, 200 + i * 28);
      ctx.lineTo(w - 80, 200 + i * 28);
      ctx.stroke();
    }

    drawDancer();

    var t = now();
    var upcoming = beats.filter(function (b) { return b.time > t - 0.25 && b.time < t + 2.2; }).slice(0, 4);
    if (!upcoming.length) {
      for (var n = 0; n < 4; n++) upcoming.push({ time: t + 0.4 + n * 0.5, index: n, judged: false, ghost: true });
    }
    upcoming.forEach(function (beat, i) {
      var x = 250 + i * 140;
      var y = 78;
      var delta = beat.time - t;
      var ring = Math.max(18, 18 + delta * 70);
      ctx.beginPath();
      ctx.strokeStyle = beat.index === 3 ? "#e7d3a4" : "rgba(246,240,230,0.7)";
      ctx.lineWidth = 2;
      ctx.arc(x, y, Math.min(ring, 46), 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = beat.judged ? "#b5813a" : (beat.index === 3 ? "#e7d3a4" : "#f6f0e6");
      ctx.globalAlpha = beat.ghost ? 0.35 : 1;
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#1a120f";
      ctx.font = "600 14px Manrope, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(beat.index + 1), x, y + 5);
    });

    coins = coins.filter(function (coin) { return coin.life > 0; });
    coins.forEach(function (coin) {
      coin.life -= 0.016;
      coin.x += coin.vx * 0.016;
      coin.y += coin.vy * 0.016;
      coin.vy += 180 * 0.016;
      ctx.globalAlpha = Math.max(coin.life, 0);
      ctx.fillStyle = "#e7d3a4";
      ctx.beginPath();
      ctx.arc(coin.x, coin.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    if (running) {
      schedule();
      var clock = now();
      beats.forEach(function (beat) {
        if (!beat.judged && clock - beat.time > 0.18) {
          beat.judged = true;
          combo = 0;
          misses += 1;
          comboEl.textContent = "0";
          setJudge("Мимо");
        }
      });
      var lastBeat = beats[beats.length - 1];
      if (misses >= 6 || (beatSerial >= 48 && lastBeat && clock > lastBeat.time + 0.25)) finish();
      if (performance.now() > judgeUntil && judge === "Мимо" && misses >= 6) judgeEl.textContent = "Пауза";
    }

    raf = requestAnimationFrame(draw);
  }

  raf = requestAnimationFrame(draw);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && running) finish();
  });
})();
