(function () {
  var progress = document.getElementById("progress");
  var toTop = document.getElementById("toTop");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var sections = links.map(function (a) {
    return document.querySelector(a.getAttribute("href"));
  }).filter(Boolean);

  function onScroll() {
    var scrolled = window.scrollY || document.documentElement.scrollTop;
    var height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (height > 0 ? (scrolled / height) * 100 : 0) + "%";
    toTop.classList.toggle("is-on", scrolled > 700);
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop - 120 <= scrolled) current = section;
    });
    links.forEach(function (link) {
      link.classList.toggle("is-active", current && link.getAttribute("href") === "#" + current.id);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var mapFrame = document.querySelector(".map-card iframe");
  if (mapFrame) {
    mapFrame.addEventListener("load", function () {
      // Рекламный баннер Яндекс.Карт находится внизу виджета и живёт внутри
      // кросс-доменного iframe, поэтому достать его из родительской страницы нельзя.
      // После отрисовки увеличиваем высоту iframe: его нижняя часть (с баннером)
      // выходит за границы карточки и обрезается overflow: hidden у .map-card.
      // Значение 64px подгоняется под высоту баннера.
      mapFrame.style.top = "0";
      mapFrame.style.height = "calc(100% + 64px)";
    });
  }

  var figures = Array.prototype.slice.call(document.querySelectorAll(".frame img"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = lightbox.querySelector("img");
  var index = 0;

  function openAt(i) {
    index = (i + figures.length) % figures.length;
    lightboxImg.src = figures[index].src;
    lightboxImg.alt = figures[index].alt;
    lightbox.hidden = false;
    lightbox.classList.add("is-open");
  }
  function closeLb() {
    lightbox.classList.remove("is-open");
    lightbox.hidden = true;
    lightboxImg.src = "";
  }
  figures.forEach(function (img, i) {
    img.addEventListener("click", function () { openAt(i); });
  });
  lightbox.querySelector(".lb-close").addEventListener("click", closeLb);
  lightbox.querySelector(".lb-prev").addEventListener("click", function () { openAt(index - 1); });
  lightbox.querySelector(".lb-next").addEventListener("click", function () { openAt(index + 1); });
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLb();
  });
  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLb();
    if (event.key === "ArrowLeft") openAt(index - 1);
    if (event.key === "ArrowRight") openAt(index + 1);
  });

  function formatTime(seconds) {
    if (!isFinite(seconds)) return "0:00";
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-player]"), function (player) {
    var video = player.querySelector("video");
    var play = player.querySelector(".play");
    var seek = player.querySelector(".seek");
    var time = player.querySelector(".time");
    var mute = player.querySelector(".mute");
    var seeking = false;

    function paint() {
      play.textContent = video.paused ? "▶" : "❚❚";
      mute.textContent = video.muted ? "×" : "♪";
      if (!seeking && video.duration) {
        seek.value = String(Math.round((video.currentTime / video.duration) * 1000));
      }
      time.textContent = formatTime(video.currentTime);
    }

    play.addEventListener("click", function () {
      if (video.paused) {
        Array.prototype.forEach.call(document.querySelectorAll("video"), function (other) {
          if (other !== video) other.pause();
        });
        video.play();
      } else {
        video.pause();
      }
    });
    video.addEventListener("click", function () { play.click(); });
    video.addEventListener("play", paint);
    video.addEventListener("pause", paint);
    video.addEventListener("timeupdate", paint);
    seek.addEventListener("input", function () {
      seeking = true;
      if (video.duration) video.currentTime = (Number(seek.value) / 1000) * video.duration;
    });
    seek.addEventListener("change", function () { seeking = false; });
    mute.addEventListener("click", function () {
      video.muted = !video.muted;
      paint();
    });
    paint();
  });
})();
