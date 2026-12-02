// Detalles compartidos de la web de Domio:
// - la línea bajo la barra al bajar y las secciones que aparecen suavemente al llegar a ellas;
// - el idioma (español o inglés): sale el del navegador y se puede cambiar con «ES | EN»;
// - la temporada (Navidad, Año nuevo…): la misma que la app, leída de Supabase.
(function () {
  // Quien llegue por la dirección vieja pasa a la nueva, a la misma página y con su código.
  if (location.hostname === "jonnier197.github.io") {
    location.replace(
      "https://domio.lumoranexora.com" + location.pathname + location.search + location.hash
    );
    return;
  }

  // ---------------------------------------------------------------------------
  // Idioma. El español está escrito en la página; el inglés va en atributos:
  //   data-en="…"            el contenido del elemento en inglés
  //   data-en-content="…"    el content de un <meta>
  //   data-en-aria-label="…" el aria-label
  //   data-en-href="…"       el enlace (por ejemplo, un mailto con el asunto en inglés)
  // ---------------------------------------------------------------------------
  var KEY = "domio_lang";
  var saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch (e) {
    saved = null;
  }
  var browser = ((navigator.languages && navigator.languages[0]) || navigator.language || "es")
    .toLowerCase();
  var lang = saved === "es" || saved === "en" ? saved : browser.indexOf("en") === 0 ? "en" : "es";

  var ATTRS = ["content", "aria-label", "href"];
  var originals = new WeakMap();

  function remember(el) {
    if (originals.has(el)) return originals.get(el);
    var o = { html: el.innerHTML };
    ATTRS.forEach(function (a) {
      if (el.hasAttribute("data-en-" + a)) o[a] = el.getAttribute(a);
    });
    originals.set(el, o);
    return o;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(function (el) {
      var o = remember(el);
      el.innerHTML = lang === "en" ? el.getAttribute("data-en") : o.html;
    });
    ATTRS.forEach(function (a) {
      document.querySelectorAll("[data-en-" + a + "]").forEach(function (el) {
        var o = remember(el);
        el.setAttribute(a, lang === "en" ? el.getAttribute("data-en-" + a) : o[a]);
      });
    });
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    paintSeason();
    document.dispatchEvent(new CustomEvent("domio:lang", { detail: lang }));
  }

  // Para los textos que arman los scripts de cada página (versión, tamaño de la APK…).
  window.domioLang = function () {
    return lang;
  };

  function setLang(next) {
    lang = next;
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {
      // sin almacenamiento: dura mientras esté abierta la página
    }
    apply();
  }

  // El selector «ES | EN», a la derecha de la barra.
  var barWrap = document.querySelector(".topbar .wrap");
  if (barWrap) {
    var group = document.createElement("div");
    group.className = "lang-switch";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Idioma / Language");
    [
      ["es", "ES", "Español"],
      ["en", "EN", "English"],
    ].forEach(function (item) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = item[1];
      b.title = item[2];
      b.setAttribute("data-lang", item[0]);
      b.addEventListener("click", function () {
        setLang(item[0]);
      });
      group.appendChild(b);
    });
    var nav = barWrap.querySelector("nav");
    if (nav) nav.insertBefore(group, nav.firstChild);
    else barWrap.appendChild(group);
  }

  // ---------------------------------------------------------------------------
  // Temporada: la misma que la app (active_season en Supabase, sin sesión).
  // Se prende y se apaga sola con las fechas que se cargan allá (docs/TEMPORADAS.md).
  // ---------------------------------------------------------------------------
  var SUPABASE_URL = "https://qtbqfjehjijvgafcvkqp.supabase.co";
  var SUPABASE_KEY = "sb_publishable___lZMTBQJ8C7RadyKFN2sQ_uLoLa-2h";
  var SEASONS = {
    navidad: {
      es: "🎄 ¡Felices fiestas!",
      en: "🎄 Happy holidays!",
      lights: ["#E8B931", "#D9473B", "#3FA06A", "#4F8FE0"],
      flake: "❄",
      flakeColors: ["#9DB8DD", "#C2D4EC", "#86A6D2"],
      logo: "/logo-navidad.svg",
    },
    "anio-nuevo": {
      es: "✨ ¡Feliz año nuevo!",
      en: "✨ Happy New Year!",
      lights: ["#E5BE4C", "#F2D27A", "#C9C9D6"],
      flake: "✦",
      flakeColors: ["#E5BE4C", "#F2D27A", "#B8B8C8", "#E8457F", "#7A63DE"],
    },
    amor: {
      es: "💗 ¡Feliz amor y amistad!",
      en: "💗 Happy Love & Friendship Day!",
      lights: ["#E8457F", "#F6A9C6", "#F27BA8"],
      flake: "♥",
      flakeColors: ["#F27BA8", "#E8457F", "#F6A9C6"],
    },
    halloween: {
      es: "🎃 ¡Feliz Halloween!",
      en: "🎃 Happy Halloween!",
      lights: ["#F08A3C", "#8E5BD6", "#F2C14E"],
      flake: "🍂",
      flakeColors: ["#E0732A"],
    },
  };
  var season = null;
  var isHome = location.pathname === "/" || location.pathname === "/index.html";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function paintSeason() {
    var greeting = document.querySelector(".season-greeting");
    if (greeting && season) greeting.textContent = SEASONS[season][lang];
  }

  function dressUp(name) {
    var s = SEASONS[name];
    if (!s) return;
    season = name;
    document.documentElement.setAttribute("data-season", name);

    // El logo de la barra y del pie (Navidad: rojo y verde con estrella, como el ícono).
    if (s.logo) {
      document.querySelectorAll('img[src="/logo.svg"]').forEach(function (img) {
        img.src = s.logo;
      });
    }

    // Guirnalda de luces bajo la barra, en todas las páginas.
    var bar = document.querySelector(".topbar");
    if (bar && !bar.querySelector(".garland")) {
      var garland = document.createElement("div");
      garland.className = "garland";
      garland.setAttribute("aria-hidden", "true");
      for (var i = 0; i < 40; i++) {
        var bulb = document.createElement("i");
        bulb.style.background = s.lights[i % s.lights.length];
        bulb.style.animationDelay = (i % 5) * 0.35 + "s";
        garland.appendChild(bulb);
      }
      bar.appendChild(garland);
    }

    // Saludo y nieve: solo en la portada.
    if (!isHome) return;
    var hero = document.querySelector(".hero");
    var title = hero && hero.querySelector("h1");
    if (title && !hero.querySelector(".season-greeting")) {
      var tag = document.createElement("span");
      tag.className = "season-greeting";
      title.parentNode.insertBefore(tag, title);
    }
    if (hero && !hero.querySelector(".flakes")) {
      var flakes = document.createElement("div");
      flakes.className = "flakes";
      flakes.setAttribute("aria-hidden", "true");
      var count = calm ? 10 : 22;
      for (var j = 0; j < count; j++) {
        var f = document.createElement("span");
        f.textContent = s.flake;
        // Repartidos de forma fija (sin azar), igual que en la app.
        var x = (j * 37) % 100;
        var size = 10 + ((j * 7) % 9);
        f.style.left = x + "%";
        f.style.fontSize = size + "px";
        f.style.color = s.flakeColors[j % s.flakeColors.length];
        f.style.animationDuration = 9 + ((j * 5) % 8) + "s";
        f.style.animationDelay = -((j * 13) % 17) + "s";
        if (calm) f.style.top = ((j * 23) % 90) + "%";
        flakes.appendChild(f);
      }
      hero.insertBefore(flakes, hero.firstChild);
    }
    paintSeason();
  }

  if (SUPABASE_URL.indexOf("http") === 0) {
    fetch(SUPABASE_URL + "/rest/v1/rpc/active_season", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY,
        "Content-Type": "application/json",
      },
      body: "{}",
    })
      .then(function (res) {
        return res.ok ? res.json() : [];
      })
      .then(function (rows) {
        var row = Array.isArray(rows) ? rows[0] : rows;
        if (row && row.season) dressUp(row.season);
      })
      .catch(function () {
        // Sin temporada: la página queda como siempre.
      });
  }

  apply();

  // ---------------------------------------------------------------------------
  // La barra al bajar y las secciones que aparecen.
  // ---------------------------------------------------------------------------
  var topbar = document.querySelector(".topbar");
  if (topbar) {
    var onScroll = function () {
      topbar.classList.toggle("scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("shown");
    });
    return;
  }
  var seen = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("shown");
        seen.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach(function (el) {
    seen.observe(el);
  });
})();
