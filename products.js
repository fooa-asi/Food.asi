/* ==========================================================================
   food.asi — каталог товаров
   --------------------------------------------------------------------------
   Как редактировать:
   • Цена/единица: правьте поле options у нужного товара.
   • Фото: впишите в поле image прямую ссылку на картинку (https://...)
     или имя файла из папки assets/images/. Если фото нет (пустая строка) —
     рамка с фото у товара не показывается.
   • Цена "уточнить": o(0, "кг", "", false, true) — вместо цены кнопка WhatsApp.
   • Новый товар: скопируйте любую строку p(...) и измените значения.
   • from: true — цена показывается как «от ...».
   Единицы: "кг" (шаг 0,5), "шт", "порция", "200 г", "банка" (шаг 1).
   ========================================================================== */

window.WHATSAPP_NUMBER = "77471892548";

window.CATEGORIES = [
  { id: "manty",    name: "Манты и хошаны",           emoji: "🥟", tone: ["#F6E7CC", "#E8CFA4"] },
  { id: "pelmeni",  name: "Пельмени",                 emoji: "🍥", tone: ["#F1E6D6", "#DCC7A8"] },
  { id: "samsy",    name: "Самсы и выпечка",          emoji: "🥐", tone: ["#F4E1BF", "#E2BF88"] },
  { id: "vareniki", name: "Вареники",                 emoji: "🥟", tone: ["#EFE6D2", "#D8CCA6"] },
  { id: "nacional", name: "Национальная кухня",       emoji: "🍲", tone: ["#F2DFC6", "#DDB98F"] },
  { id: "bliny",    name: "Блины и тесто",            emoji: "🥞", tone: ["#F7EAD3", "#EBCF9F"] },
  { id: "myaso",    name: "Мясные полуфабрикаты",     emoji: "🍖", tone: ["#EFDAC8", "#D6AF92"] },
  { id: "ovoshi",   name: "Овощные котлеты",          emoji: "🥦", tone: ["#E9EBD3", "#C9CF9E"] },
  { id: "salaty",   name: "Салаты",                   emoji: "🥗", tone: ["#E7EBD6", "#BFC995"] },
  { id: "pirogi",   name: "Выпечка и пироги",         emoji: "🥧", tone: ["#F5E3C8", "#E3BD8A"] },
  { id: "sousy",    name: "Соусы и молочные продукты", emoji: "🥛", tone: ["#F5EFE2", "#E1D5BC"] }
];

/* o(цена, единица, [подпись], [от]) — вариант покупки */
function o(price, unit, label, from, ask) {
  return { price: price, unit: unit, label: label || "", from: !!from, ask: !!ask };
}
/* p(id, категория, название, описание, фото, варианты) */
function p(id, cat, name, desc, image, options) {
  return { id: id, cat: cat, name: name, desc: desc, image: image || "", options: options };
}

/* Ссылки на фото */
var IMG = {
  mantyKlassika: "https://grizly.club/uploads/posts/2023-02/1675306864_grizly-club-p-manti-klipart-28.jpg",
  mantyDrozh: "https://grizly.club/uploads/posts/2023-02/thumbs/1675306877_grizly-club-p-manti-klipart-49.png",
  hoshan: "https://png.klev.club/uploads/posts/2024-05/thumbs/png-klev-club-zsnt-p-zharenie-manti-png-7.png",
  pelmeni: "https://abrakadabra.fun/uploads/posts/2022-01/thumbs/1643501538_5-abrakadabra-fun-p-pelmen-na-belom-fone-odin-21.jpg",
  pelmeniSr: "https://tse3.mm.bing.net/th/id/OIP.caBBk2BU5F9cJyy_Ll8eRAHaE8?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  pelmeniRub: "https://static.vecteezy.com/system/resources/previews/048/110/223/non_2x/plate-of-dumplings-on-transparent-background-ai-generative-free-png.png",
  samsy: "https://i.pinimg.com/736x/dc/4f/8d/dc4f8d66b05187ed9bc85c3dd27050b0.jpg",
  vareniki: "https://t3.ftcdn.net/jpg/03/22/36/78/360_F_322367813_GEv0aEKp3rDNep4gKEAIQdczbpK7w072.jpg",
  hinkali: "https://tse1.explicit.bing.net/th/id/OIP.iAQsVJD43833FzMSGUWjRQAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  bliny: "https://t4.ftcdn.net/jpg/01/38/43/01/360_F_138430109_VTyTPmznNHpVXJ8panTISjXMq9IwIWDe.jpg",
  sanza: "https://i.ytimg.com/vi/RRwi0L9xF3E/maxresdefault.jpg",
  chebureki: "https://grizly.club/uploads/posts/2022-12/1671071089_grizly-club-p-cheburek-png-6.jpg",
  baursaki: "https://png.klev.club/uploads/posts/2024-05/png-klev-club-a05u-p-bauirsak-png-19.png",
  kotlety: "https://tse1.mm.bing.net/th/id/OIP.IQ774eBeWsJoqzMkA4pTVAHaHa?r=0&w=980&h=980&rs=1&pid=ImgDetMain&o=7&rm=3",
  frikadelki: "https://tse2.mm.bing.net/th/id/OIP.s0Q0pGx2RbggPav1nTetTgHaHa?r=0&w=980&h=980&rs=1&pid=ImgDetMain&o=7&rm=3",
  tefteli: "https://tse4.mm.bing.net/th/id/OIP.9-q9OvKyZC7gQNLpjoNg-AHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  perchiki: "https://tse2.mm.bing.net/th/id/OIP.eQuyNmRwfy_5JI8Kcx973gHaE7?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  salaty: "https://ibb.co.com/mrk8QMV6",
  lagman: "https://tse2.mm.bing.net/th/id/OIP.K2_Ote7LGw8L_0OZH8dzswHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
  katlama: "https://cdn.tveda.ru/thumbs/921/921c32b02efb809592de0debb7eff0bc/e7df3942293ca48a20e54ae2d22c560a.jpg"
};

window.PRODUCTS = [
  /* ---------- МАНТЫ И ХОШАНЫ ---------- */
  p("manty-myaso-luk", "manty", "Манты мясо + лук",
    "Манты с начинкой из мяса и лука.", IMG.mantyKlassika,
    [o(5000, "кг"), o(350, "шт")]),
  p("manty-myaso-tykva", "manty", "Манты мясо + тыква",
    "Манты с начинкой из мяса и тыквы.", IMG.mantyKlassika,
    [o(4000, "кг"), o(350, "шт")]),
  p("manty-drozh-luk", "manty", "Манты дрожжевые мясо + лук",
    "Манты на дрожжевом тесте с мясом и луком.", IMG.mantyDrozh,
    [o(4000, "кг")]),
  p("manty-drozh-dzhusai", "manty", "Манты дрожжевые джусай + мясо",
    "Манты на дрожжевом тесте с джусаем и мясом.", IMG.mantyDrozh,
    [o(4000, "кг")]),
  p("hoshan", "manty", "Хошан",
    "Жареный хошан.", IMG.hoshan,
    [o(350, "шт")]),

  /* ---------- ПЕЛЬМЕНИ ---------- */
  p("pelmeni-melkie", "pelmeni", "Пельмени мелкие",
    "Пельмени мелкого размера.", IMG.pelmeni,
    [o(3500, "кг")]),
  p("pelmeni-srednie", "pelmeni", "Пельмени средние",
    "Пельмени среднего размера.", IMG.pelmeniSr,
    [o(3700, "кг")]),
  p("pelmeni-krupnye", "pelmeni", "Пельмени крупные",
    "Пельмени крупного размера.", IMG.pelmeniSr,
    [o(3800, "кг")]),
  p("pelmeni-rublenye", "pelmeni", "Пельмени из рубленого мяса",
    "Пельмени с начинкой из рубленого мяса.", IMG.pelmeniRub,
    [o(4500, "кг")]),
  p("pelmeni-klever", "pelmeni", "Пельмени с клевером",
    "Пельмени с клевером.", IMG.pelmeni,
    [o(3000, "кг")]),

  /* ---------- САМСЫ И ВЫПЕЧКА ---------- */
  p("samsy", "samsy", "Самсы",
    "Самсы. Выберите нужный вариант цены.", IMG.samsy,
    [o(300, "шт"), o(330, "шт"), o(350, "шт"), o(400, "шт")]),
  p("sanza", "samsy", "Санза",
    "Домашняя санза.", IMG.sanza,
    [o(600, "шт")]),
  p("zhuvava", "samsy", "Жувава",
    "Жувава. Два варианта цены.", IMG.pelmeni,
    [o(3600, "кг"), o(3800, "кг")]),
  p("goshnan", "samsy", "Гошнан",
    "Гошнан. Два варианта цены.", "",
    [o(1000, "шт"), o(2000, "шт")]),
  p("chebureki", "samsy", "Чебуреки",
    "Чебуреки: поштучно или на вес.", IMG.chebureki,
    [o(350, "шт"), o(450, "шт"), o(3000, "кг")]),
  p("baursaki", "samsy", "Баурсаки",
    "Домашние баурсаки.", IMG.baursaki,
    [o(2200, "кг")]),
  p("katlama", "samsy", "Катлама",
    "Катлама. Два варианта цены.", IMG.katlama,
    [o(1000, "шт"), o(1200, "шт")]),
  p("zhuta", "samsy", "Жута",
    "Жута. Два варианта цены.", "",
    [o(800, "шт"), o(1200, "шт")]),

  /* ---------- ВАРЕНИКИ ---------- */
  p("vareniki-tvorog", "vareniki", "Вареники с творогом",
    "Вареники с творожной начинкой.", IMG.vareniki,
    [o(2600, "кг")]),
  p("vareniki-brynza", "vareniki", "Вареники с брынзой",
    "Вареники с брынзой.", IMG.vareniki,
    [o(2800, "кг")]),
  p("vareniki-kartoshka", "vareniki", "Вареники с картошкой",
    "Вареники с картофельной начинкой.", IMG.vareniki,
    [o(2200, "кг")]),

  /* ---------- НАЦИОНАЛЬНАЯ КУХНЯ ---------- */
  p("hinkali", "nacional", "Хинкали",
    "Хинкали с мясной начинкой.", IMG.hinkali,
    [o(3700, "кг")]),
  p("lagman", "nacional", "Лагман",
    "Домашний лагман.", IMG.lagman,
    [o(1400, "порция")]),
  p("lazhzhan", "nacional", "Лазжан",
    "Лазжан, порция 200 г.", "",
    [o(1000, "200 г")]),
  p("dolma", "nacional", "Долма",
    "Долма ручной работы.", "",
    [o(5500, "кг")]),
  p("opkya-esip", "nacional", "Опкя есип",
    "Национальное блюдо. Два варианта цены.", "",
    [o(4000, "кг"), o(17000, "кг")]),
  p("pachak-sai", "nacional", "Пачак сай",
    "Национальное блюдо домашней кухни.", "",
    [o(4000, "кг")]),
  p("kerin-sai", "nacional", "Керин сай",
    "Национальное блюдо домашней кухни.", "",
    [o(3500, "кг")]),

  /* ---------- БЛИНЫ И ТЕСТО ---------- */
  p("bliny", "bliny", "Блины",
    "Домашние блины.", IMG.bliny,
    [o(2200, "кг")]),
  p("testo-lyuboe", "bliny", "Тесто любое",
    "Любое тесто: 0,5 кг или 1 кг.", "",
    [o(1400, "шт")]),
  p("testo-sloenoe", "bliny", "Слоёное тесто",
    "Слоёное тесто: 0,5 кг или 1 кг.", "",
    [o(1800, "шт", "0,5 кг — 1 800 ₸"), o(2500, "шт", "1 кг — 2 500 ₸")]),

  /* ---------- МЯСНЫЕ ПОЛУФАБРИКАТЫ ---------- */
  p("kotlety", "myaso", "Котлеты",
    "Мясные котлеты.", IMG.kotlety,
    [o(4800, "кг")]),
  p("frikadelki", "myaso", "Фрикадельки",
    "Мясные фрикадельки.", IMG.frikadelki,
    [o(5000, "кг")]),
  p("tefteli", "myaso", "Тефтели",
    "Мясные тефтели.", IMG.tefteli,
    [o(4800, "кг")]),
  p("perchiki", "myaso", "Перчики",
    "Фаршированные перчики.", IMG.perchiki,
    [o(4800, "кг")]),

  /* ---------- ОВОЩНЫЕ КОТЛЕТЫ ---------- */
  p("ovoshnye-kotlety", "ovoshi", "Овощные котлеты",
    "Овощные котлеты. Цену уточняйте в WhatsApp.", "",
    [o(0, "кг", "", false, true)]),
  p("brokkoli-syr", "ovoshi", "Брокколи с сыром",
    "Котлеты из брокколи с сыром.", "",
    [o(4800, "кг")]),
  p("kabachok", "ovoshi", "Кабачковые котлеты",
    "Котлеты из кабачков.", "",
    [o(3000, "кг")]),
  p("cvetnaya-kapusta", "ovoshi", "Котлеты из цветной капусты",
    "Котлеты из цветной капусты.", "",
    [o(3000, "кг")]),

  /* ---------- САЛАТЫ ---------- */
  p("salaty", "salaty", "Салаты",
    "Салаты на выбор. Цена от — уточняйте состав в WhatsApp.", IMG.salaty,
    [o(4800, "кг", "", true)]),

  /* ---------- ВЫПЕЧКА И ПИРОГИ ---------- */
  p("pirog-tvorozhnyj", "pirogi", "Творожный пирог",
    "Пирог с творожной начинкой.", "",
    [o(4000, "шт")]),
  p("pirog-vostochnyj", "pirogi", "Восточный пирог",
    "Пирог в восточном стиле.", "",
    [o(4500, "шт")]),
  p("pirog-fistashkovyj", "pirogi", "Фисташковый пирог",
    "Пирог с фисташками.", "",
    [o(3500, "шт")]),
  p("smetannik", "pirogi", "Сметанник",
    "Домашний сметанник.", "",
    [o(3500, "шт")]),
  p("sharlotka", "pirogi", "Шарлотка",
    "Домашняя шарлотка.", "",
    [o(3500, "шт")]),
  p("pirog-kurinyj", "pirogi", "Куриный пирог",
    "Пирог с курицей.", "",
    [o(4500, "шт")]),
  p("pirog-myasnoj", "pirogi", "Мясной пирог",
    "Пирог с мясной начинкой.", "",
    [o(6000, "шт")]),

  /* ---------- СОУСЫ И МОЛОЧНЫЕ ПРОДУКТЫ ---------- */
  p("kajmak", "sousy", "Каймак",
    "Домашний каймак.", "",
    [o(2300, "кг")])
];
