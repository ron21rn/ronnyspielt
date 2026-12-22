/* Ronnyspielt – Entwurf. Kein fremder Code, nichts wird nachgeladen. */

(function () {
  "use strict";

  /* ---- Kopfleiste einfärben, sobald gescrollt wird ---- */
  var kopf = document.getElementById("kopf");
  function kopfPruefen() {
    kopf.classList.toggle("gescrollt", window.scrollY > 24);
  }
  kopfPruefen();
  window.addEventListener("scroll", kopfPruefen, { passive: true });

  /* ---- Menü auf dem Handy ---- */
  var knopf = document.getElementById("menue-knopf");
  var nav = document.getElementById("nav");
  knopf.addEventListener("click", function () {
    var offen = nav.classList.toggle("offen");
    knopf.setAttribute("aria-expanded", offen ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      nav.classList.remove("offen");
      knopf.setAttribute("aria-expanded", "false");
    }
  });

  /* ---- Beim Scrollen einblenden ---- */
  var teile = document.querySelectorAll(".gleitet");
  if ("IntersectionObserver" in window) {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e, i) {
        if (!e.isIntersecting) return;
        var el = e.target;
        // Karten im selben Raster leicht versetzt einblenden
        var geschwister = el.parentElement ? el.parentElement.children : [];
        var platz = Array.prototype.indexOf.call(geschwister, el);
        el.style.transitionDelay = Math.min(platz, 5) * 70 + "ms";
        el.classList.add("sichtbar");
        beobachter.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    teile.forEach(function (t) { beobachter.observe(t); });
  } else {
    teile.forEach(function (t) { t.classList.add("sichtbar"); });
  }

  /* ---- Navigation: aktuellen Abschnitt markieren ---- */
  var punkte = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var ziele = punkte
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && ziele.length) {
    var navBeobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        punkte.forEach(function (a) {
          a.classList.toggle("aktiv", a.getAttribute("href") === "#" + e.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ziele.forEach(function (z) { navBeobachter.observe(z); });
  }

  /* ---- Video erst auf Klick laden ----
     So nimmt die Seite von sich aus keine Verbindung zu YouTube auf.      */
  document.querySelectorAll(".video-rahmen").forEach(function (rahmen) {
    var knopf = rahmen.querySelector(".video-knopf");
    if (!knopf) return;
    knopf.addEventListener("click", function () {
      var id = rahmen.getAttribute("data-video");
      var titel = rahmen.getAttribute("data-titel") || "Video";
      var rahmenElement = document.createElement("iframe");
      rahmenElement.src = "https://www.youtube-nocookie.com/embed/" + id +
                          "?autoplay=1&rel=0&modestbranding=1";
      rahmenElement.title = titel;
      rahmenElement.allow = "accelerometer; autoplay; clipboard-write; " +
                            "encrypted-media; gyroscope; picture-in-picture";
      rahmenElement.allowFullscreen = true;
      rahmenElement.loading = "lazy";
      rahmen.innerHTML = "";
      rahmen.appendChild(rahmenElement);
    });
  });

})();
