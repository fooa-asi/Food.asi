/* ==========================================================================
   food.asi — логика сайта: каталог, поиск, фильтры, корзина, заказ в WhatsApp
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var WA = window.WHATSAPP_NUMBER || "77471892548";
  var STORAGE_KEY = "foodasi_cart_v1";
  var CATS = window.CATEGORIES || [];
  var PRODUCTS = window.PRODUCTS || [];

  var catById = {};
  CATS.forEach(function (c) { catById[c.id] = c; });
  var prodById = {};
  PRODUCTS.forEach(function (p) { prodById[p.id] = p; });

  /* ---------- Утилиты ---------- */
  function money(n) { return Math.round(n).toLocaleString("ru-RU") + " ₸"; }
  function stepOf(unit) { return unit === "кг" ? 0.5 : 1; }
  function defQty(unit) { return unit === "кг" ? 1 : 1; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function numStr(n) { return String(round2(n)).replace(".", ","); }
  function unitShort(u) { return u === "порция" ? "порц." : u; }
  function qtyLabel(q, unit) {
    if (/^\d/.test(unit)) return numStr(q) + " × " + unit;
    return numStr(q) + " " + unitShort(unit);
  }
  function optLabel(o) {
    return o.label || (money(o.price) + "/" + unitShort(o.unit));
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Состояние ---------- */
  var state = { cat: "all", q: "", cart: loadCart() };

  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (l) {
        return l && prodById[l.id] && prodById[l.id].options[l.opt] && l.qty > 0;
      });
    } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); } catch (e) { /* приватный режим */ }
  }

  /* ---------- WhatsApp ссылки ---------- */
  function waLink(text) {
    return "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : "");
  }
  $$(".js-wa").forEach(function (a) {
    a.href = waLink("Здравствуйте! Хочу заказать еду на food.asi.");
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- Тост ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* ---------- Каталог ---------- */
  var chipsEl = $("#chips"), gridEl = $("#grid"), emptyEl = $("#empty"), countEl = $("#count"), searchEl = $("#search");

  function renderChips() {
    var counts = {};
    PRODUCTS.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var html = '<button class="chip' + (state.cat === "all" ? " active" : "") + '" data-cat="all" role="tab">Все<em>' + PRODUCTS.length + "</em></button>";
    CATS.forEach(function (c) {
      html += '<button class="chip' + (state.cat === c.id ? " active" : "") + '" data-cat="' + c.id + '" role="tab">' +
        esc(c.name) + "<em>" + (counts[c.id] || 0) + "</em></button>";
    });
    chipsEl.innerHTML = html;
  }

  function cardHTML(p) {
    var c = catById[p.cat] || { name: "", emoji: "🍽️", tone: ["#F4EDE0", "#E6D8BF"] };
    var o = p.options[0];
    var optsHtml = "";
    if (p.options.length > 1) {
      optsHtml = '<div class="opts" role="group" aria-label="Вариант">' + p.options.map(function (op, i) {
        return '<button type="button" class="opt' + (i === 0 ? " active" : "") + '" data-opt="' + i + '">' + esc(optLabel(op)) + "</button>";
      }).join("") + "</div>";
    }
    var img = "";
    if (p.image) {
      var src = /^https?:\/\//i.test(p.image) ? p.image : "assets/images/" + p.image;
      img = '<img src="' + esc(src) + '" alt="' + esc(p.name) + '" loading="lazy" referrerpolicy="no-referrer" onerror="var m=this.closest(\'.card__media\');if(m){m.parentNode.classList.remove(\'card--photo\');m.remove();}">';
    }
    var media = p.image
      ? '<div class="card__media" style="--t1:' + c.tone[0] + ";--t2:" + c.tone[1] + '">' + img + "</div>"
      : "";
    var foot;
    if (o.ask) {
      var askUrl = waLink("Здравствуйте! Подскажите, пожалуйста, цену: " + p.name);
      foot = '<div class="card__foot"><div class="price"><b>Цена по запросу</b></div>' +
        '<div class="buy"><a class="btn btn--primary" href="' + askUrl + '" target="_blank" rel="noopener">Уточнить в WhatsApp</a></div></div>';
    } else {
      foot = '<div class="card__foot">' +
        '<div class="price"><b data-price>' + (o.from ? "от " : "") + money(o.price) + '</b><span data-unit>/ ' + unitShort(o.unit) + "</span></div>" +
        "</div>";
    }
    return '<article class="card reveal' + (p.image ? " card--photo" : "") + '" data-id="' + p.id + '" data-opt="0" data-qty="' + defQty(o.unit) + '">' +
      media +
      '<div class="card__body">' +
        '<span class="tag">' + esc(c.name) + "</span>" +
        "<h3>" + esc(p.name) + "</h3>" +
        '<p class="card__desc">' + esc(p.desc) + "</p>" +
        optsHtml +
        foot +
      "</div></article>";
  }

  function filtered() {
    var q = state.q.trim().toLowerCase().replace(/ё/g, "е");
    return PRODUCTS.filter(function (p) {
      if (state.cat !== "all" && p.cat !== state.cat) return false;
      if (!q) return true;
      var hay = (p.name + " " + p.desc + " " + (catById[p.cat] ? catById[p.cat].name : "")).toLowerCase().replace(/ё/g, "е");
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }

  function renderGrid() {
    var list = filtered();
    gridEl.innerHTML = list.map(cardHTML).join("");
    emptyEl.hidden = list.length > 0;
    countEl.textContent = list.length ? "Найдено позиций: " + list.length : "";
    observeReveal();
  }

  chipsEl.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    state.cat = b.dataset.cat;
    renderChips();
    renderGrid();
    var active = $(".chip.active", chipsEl);
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  });

  var searchTimer;
  searchEl.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.q = searchEl.value; renderGrid(); }, 120);
  });
  $("#reset").addEventListener("click", function () {
    state.cat = "all"; state.q = ""; searchEl.value = "";
    renderChips(); renderGrid();
  });

  /* Действия внутри карточки */
  function syncCard(card) {
    var p = prodById[card.dataset.id];
    var o = p.options[+card.dataset.opt];
    $("[data-price]", card).textContent = (o.from ? "от " : "") + money(o.price);
    $("[data-unit]", card).textContent = "/ " + unitShort(o.unit);
    var qEl = $("[data-qty]", card);
    if (qEl) qEl.textContent = qtyLabel(+card.dataset.qty, o.unit);
    $$(".opt", card).forEach(function (b) { b.classList.toggle("active", b.dataset.opt === card.dataset.opt); });
  }

  gridEl.addEventListener("click", function (e) {
    var card = e.target.closest(".card");
    if (!card) return;
    var p = prodById[card.dataset.id];
    var optBtn = e.target.closest(".opt");
    if (optBtn) {
      card.dataset.opt = optBtn.dataset.opt;
      card.dataset.qty = defQty(p.options[+optBtn.dataset.opt].unit);
      syncCard(card);
      return;
    }
    var act = e.target.closest("[data-act]");
    if (!act) return;
    var o = p.options[+card.dataset.opt];
    var step = stepOf(o.unit), q = +card.dataset.qty;
    if (act.dataset.act === "plus") { card.dataset.qty = round2(q + step); syncCard(card); }
    if (act.dataset.act === "minus") { card.dataset.qty = Math.max(step, round2(q - step)); syncCard(card); }
    if (act.dataset.act === "add") {
      addToCart(p.id, +card.dataset.opt, +card.dataset.qty);
      card.dataset.qty = defQty(o.unit);
      syncCard(card);
      toast("Добавлено: " + p.name);
      openCart();
    }
  });

  /* ---------- Корзина ---------- */
  var badge = $("#cartBadge"), listEl = $("#cartList"), totalEl = $("#cartTotal"), noteEl = $("#cartNote");
  var checkoutBtn = $("#checkoutBtn"), clearBtn = $("#clearCart");

  function addToCart(id, opt, qty) {
    var found = state.cart.filter(function (l) { return l.id === id && l.opt === opt; })[0];
    if (found) found.qty = round2(found.qty + qty);
    else state.cart.push({ id: id, opt: opt, qty: qty });
    saveCart();
    renderCart(true);
  }

  function lineInfo(l) {
    var p = prodById[l.id], o = p.options[l.opt];
    return { p: p, o: o, sum: o.price * l.qty };
  }
  function cartTotal() {
    return state.cart.reduce(function (s, l) { return s + lineInfo(l).sum; }, 0);
  }
  function hasFrom() {
    return state.cart.some(function (l) { return lineInfo(l).o.from; });
  }
  function lineTitle(p, o) {
    return p.name + (p.options.length > 1 ? " (" + optLabel(o) + ")" : "");
  }

  function renderCart(bump) {
    var count = state.cart.length;
    badge.hidden = count === 0;
    badge.textContent = count;
    if (bump && count) { badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); }

    if (!count) {
      listEl.innerHTML = '<div class="cart-empty"><div>🧺</div><p>В корзине пока пусто.<br>Добавьте что-нибудь вкусное из каталога.</p><button class="btn btn--ghost" data-close>Перейти в каталог</button></div>';
    } else {
      listEl.innerHTML = state.cart.map(function (l, i) {
        var li = lineInfo(l);
        return '<div class="line" data-i="' + i + '">' +
          '<div class="line__name">' + esc(li.p.name) + "<small>" + esc(optLabel(li.o)) + (li.o.from ? " (цена от)" : "") + "</small></div>" +
          '<div class="line__sum">' + money(li.sum) + "</div>" +
          '<div class="line__ctrl"><div class="stepper"><button type="button" data-act="minus" aria-label="Меньше">−</button><output>' + qtyLabel(l.qty, li.o.unit) + '</output><button type="button" data-act="plus" aria-label="Больше">+</button></div>' +
          '<button type="button" class="line__del" data-act="del">Удалить</button></div></div>';
      }).join("");
    }
    totalEl.textContent = money(cartTotal());
    noteEl.hidden = !(count && hasFrom());
    checkoutBtn.disabled = count === 0;
    clearBtn.hidden = count === 0;
  }

  listEl.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) { closeCart(); location.hash = "#catalog"; return; }
    var row = e.target.closest(".line");
    var act = e.target.closest("[data-act]");
    if (!row || !act) return;
    var l = state.cart[+row.dataset.i];
    if (!l) return;
    var step = stepOf(lineInfo(l).o.unit);
    if (act.dataset.act === "plus") l.qty = round2(l.qty + step);
    if (act.dataset.act === "minus") {
      if (l.qty - step <= 0) state.cart.splice(+row.dataset.i, 1);
      else l.qty = round2(l.qty - step);
    }
    if (act.dataset.act === "del") state.cart.splice(+row.dataset.i, 1);
    saveCart();
    renderCart();
  });

  clearBtn.addEventListener("click", function () {
    if (confirm("Очистить корзину?")) { state.cart = []; saveCart(); renderCart(); }
  });

  /* Открытие / закрытие корзины */
  var drawer = $("#drawer"), overlay = $("#overlay");
  function openCart() {
    closeNav();
    overlay.hidden = false;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("lock");
  }
  function closeCart() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    document.body.classList.remove("lock");
  }
  $("#cartOpen").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  /* ---------- Покупка: сразу в WhatsApp (способ получения выбирается в корзине) ---------- */
  function receiveValue() {
    var r = $('input[name="receive"]:checked');
    return r ? r.value : "Заберу сам (самовывоз)";
  }
  function buildOrderMessage() {
    var lines = state.cart.map(function (l, i) {
      var li = lineInfo(l);
      var price = (li.o.from ? "от " : "") + money(li.o.price);
      return (i + 1) + ". " + lineTitle(li.p, li.o) + " — " + qtyLabel(l.qty, li.o.unit) +
        " × " + price + " = " + (li.o.from ? "от " : "") + money(li.sum) +
        (li.o.from ? " (уточнить цену)" : "");
    });
    return "Здравствуйте! Хочу сделать заказ на food.asi 🍽️\n\n" +
      "*Заказ:*\n" + lines.join("\n") + "\n\n" +
      "*Итого: " + (hasFrom() ? "от " : "") + money(cartTotal()) + "*" +
      (hasFrom() ? "\nЦену по позициям «от» прошу уточнить." : "") +
      "\n\nПолучение: " + receiveValue();
  }

  checkoutBtn.addEventListener("click", function () {
    if (!state.cart.length) return;
    var url = waLink(buildOrderMessage());
    var w = window.open(url, "_blank");
    if (!w) window.location.href = url;
    toast("Открываем WhatsApp — нажмите «Отправить»");
  });

  /* ---------- Навигация ---------- */
  var nav = $("#nav"), burger = $("#burger"), header = $("#header");
  function closeNav() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", closeNav); });

  window.addEventListener("scroll", function () {
    header.classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  /* Подсветка активного раздела */
  if ("IntersectionObserver" in window) {
    var links = {};
    $$(".nav__link").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          $$(".nav__link").forEach(function (a) { a.classList.remove("active"); });
          links[en.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["home", "catalog", "about", "contacts"].forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (drawer.classList.contains("open")) closeCart();
    else closeNav();
  });

  /* ---------- Анимации при прокрутке ---------- */
  var io = null;
  function observeReveal() {
    var els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    }
    els.forEach(function (el, i) {
      el.style.setProperty("--d", ((i % 4) * 0.06) + "s");
      io.observe(el);
    });
  }

  /* ---------- Старт ---------- */
  $("#year").textContent = new Date().getFullYear();
  renderChips();
  renderGrid();
  renderCart();
  observeReveal();
})();
