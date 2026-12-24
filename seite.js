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

  /* ---- Bildergalerie: Klick öffnet die Bilder gross ----
     Ohne JavaScript führen die Vorschaubilder direkt zum grossen Bild.    */
  var galerien = document.querySelectorAll(".galerie");
  if (galerien.length && window.HTMLDialogElement) {
    var fenster = document.createElement("dialog");
    fenster.className = "betrachter";
    fenster.setAttribute("aria-label", "Bilder gross ansehen");
    fenster.innerHTML = '<figure><img alt=""></figure><p aria-live="polite"></p>' +
      '<button type="button" class="zurueck" aria-label="Voriges Bild">&#8249;</button>' +
      '<button type="button" class="weiter" aria-label="Nächstes Bild">&#8250;</button>' +
      '<button type="button" class="zu" aria-label="Schliessen">&#215;</button>';
    document.body.appendChild(fenster);
    var gross = fenster.querySelector("img");
    var zeile = fenster.querySelector("p");
    var liste = [], stelle = 0, spielname = "", startX = null, gewischt = false;

    var zeigen = function (n) {
      stelle = (n + liste.length) % liste.length;
      gross.src = liste[stelle].src;
      gross.alt = spielname + ": " + liste[stelle].text;
      zeile.textContent = "";
      var name = document.createElement("strong");
      name.textContent = spielname;
      var zaehler = document.createElement("span");
      zaehler.textContent = (stelle + 1) + " von " + liste.length;
      zeile.append(name, " – " + liste[stelle].text, zaehler);
      new Image().src = liste[(stelle + 1) % liste.length].src;
    };
    var oeffnen = function (galerie, n) {
      var haupt = galerie.parentElement.querySelector(".karte-bild");
      spielname = galerie.getAttribute("data-galerie");
      liste = [{ src: haupt.querySelector("img").src, text: haupt.getAttribute("data-gross") }];
      galerie.querySelectorAll("a").forEach(function (a) {
        liste.push({ src: a.href, text: a.getAttribute("data-text") });
      });
      zeigen(n);
      fenster.showModal();
      document.documentElement.style.overflow = "hidden";
    };

    galerien.forEach(function (galerie) {
      galerie.querySelectorAll("a").forEach(function (a, i) {
        a.addEventListener("click", function (e) {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          oeffnen(galerie, i + 1);
        });
      });
      galerie.parentElement.querySelector(".karte-bild").addEventListener("click", function () {
        oeffnen(galerie, 0);
      });
    });

    fenster.querySelector(".zurueck").addEventListener("click", function () { zeigen(stelle - 1); });
    fenster.querySelector(".weiter").addEventListener("click", function () { zeigen(stelle + 1); });
    fenster.querySelector(".zu").addEventListener("click", function () { fenster.close(); });
    fenster.querySelector("figure").addEventListener("click", function (e) {
      if (e.target !== gross && !gewischt) fenster.close();
    });
    fenster.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
    fenster.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") zeigen(stelle - 1);
      if (e.key === "ArrowRight") zeigen(stelle + 1);
    });
    fenster.addEventListener("touchstart", function (e) {
      gewischt = false;
      startX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    fenster.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var weg = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(weg) > 45) { gewischt = true; zeigen(stelle + (weg < 0 ? 1 : -1)); }
    }, { passive: true });
  }

})();
