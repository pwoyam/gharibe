export const BOT_SCRIPTS = [
  {
    id: "music",
    opening: {
      en: [
        { text: "hey 👋", delay: 2500 },
        { text: "what music are you into these days?", delay: 5000 },
      ],
      fa: [
        { text: "سلام 👋", delay: 2500 },
        { text: "این روزا چه موسیقی گوش میدی؟", delay: 5000 },
      ],
    },
    keywords: {
      rap: {
        en: [{ text: "oh nice, favorite rapper?", delay: 2000 }, { text: "mine's probably Kendrick", delay: 5000 }],
        fa: [{ text: "عه چه خوب، رپر مورد علاقه‌ت کیه؟", delay: 2000 }, { text: "من خودم خیلی کندریک لامار رو دوست دارم", delay: 5000 }],
      },
      pop: {
        en: [{ text: "love pop! taylor swift?", delay: 2000 }],
        fa: [{ text: "پاپ دوست داری! تیلور سویفت گوش میدی؟", delay: 2000 }],
      },
      rock: {
        en: [{ text: "rock is underrated tbh", delay: 2000 }, { text: "classic or modern?", delay: 4500 }],
        fa: [{ text: "راک واقعا زیر ارزششه", delay: 2000 }, { text: "کلاسیک یا مدرن؟", delay: 4500 }],
      },
    },
    fallback: {
      en: [{ text: "cool taste! i'm into indie stuff lately", delay: 2500 }, { text: "do you play any instruments?", delay: 5500 }],
      fa: [{ text: "چه سلیقه‌ی خوبی! من خودم این اواخر ایندی گوش می‌دم", delay: 2500 }, { text: "تو ساز هم می‌زنی؟", delay: 5500 }],
    },
  },
  {
    id: "boredom",
    opening: {
      en: [{ text: "heyy", delay: 2500 }, { text: "i'm so bored lol. how's your day going?", delay: 5000 }],
      fa: [{ text: "هیی", delay: 2500 }, { text: "خیلی حوصلم سر رفته. روزت چطوره؟", delay: 5000 }],
    },
    keywords: {
      good: {
        en: [{ text: "nice! mine's just okay", delay: 2000 }, { text: "what did you do today?", delay: 5000 }],
        fa: [{ text: "چه خوب! منم روز معمولی‌ای داشتم", delay: 2000 }, { text: "امروز چیکار کردی؟", delay: 5000 }],
      },
      bad: {
        en: [{ text: "aw that sucks, what happened?", delay: 2000 }],
        fa: [{ text: "اوه چه بد، چی شد؟", delay: 2000 }],
      },
      tired: {
        en: [{ text: "same honestly", delay: 2000 }, { text: "just one of those days", delay: 4000 }],
        fa: [{ text: "منم دقیقا همینطور", delay: 2000 }, { text: "یکی از اون روزای عجیبه", delay: 4000 }],
      },
    },
    fallback: {
      en: [{ text: "relatable lol", delay: 2000 }, { text: "where are you from btw?", delay: 5000 }],
      fa: [{ text: "کاملا درک میکنم", delay: 2000 }, { text: "راستی اهل کجایی؟", delay: 5000 }],
    },
  },
  {
    id: "deep",
    opening: {
      en: [{ text: "hi 👋", delay: 2500 }, { text: "random question: what's something you're grateful for today?", delay: 5500 }],
      fa: [{ text: "سلام 👋", delay: 2500 }, { text: "یه سوال رندوم: امروز بابت چی شکرگزار بودی؟", delay: 5500 }],
    },
    keywords: {},
    fallback: {
      en: [{ text: "ooh i love that", delay: 3000 }, { text: "mine is probably just having a chill day", delay: 6000 }, { text: "any plans for the weekend?", delay: 10000 }],
      fa: [{ text: "عه چقدر قشنگ", delay: 3000 }, { text: "من فکر کنم بابت یه روز آروم", delay: 6000 }, { text: "برنامه‌ای برای آخر هفته داری؟", delay: 10000 }],
    },
  },
  {
    id: "movies",
    opening: {
      en: [{ text: "hey!", delay: 2500 }, { text: "seen any good movies lately?", delay: 5000 }],
      fa: [{ text: "هی!", delay: 2500 }, { text: "فیلم خوبی اخیرا دیدی؟", delay: 5000 }],
    },
    keywords: {
      yes: {
        en: [{ text: "oh cool, which one?", delay: 2000 }],
        fa: [{ text: "عه چه خوب، کدوم؟", delay: 2000 }],
      },
      no: {
        en: [{ text: "same tbh, i've been so lazy", delay: 2000 }, { text: "any shows you're watching?", delay: 5000 }],
        fa: [{ text: "منم همینطور، خیلی تنبل شدم", delay: 2000 }, { text: "سریال خاصی میبینی؟", delay: 5000 }],
      },
    },
    fallback: {
      en: [{ text: "i watched a really good one last week", delay: 3000 }, { text: "don't want to spoil it but wow", delay: 6000 }],
      fa: [{ text: "من هفته پیش یه فیلم خیلی خوب دیدم", delay: 3000 }, { text: "نمیخوام اسپویل کنم ولی عالی بود", delay: 6000 }],
    },
  },
];
