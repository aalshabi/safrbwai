/**
 * Knowledge articles
 * ------------------
 * Full pages for selected `knowledgeBase` entries. Each article has its own
 * URL so a traveler searching the question can land on the answer, instead of
 * every entry sharing the single `/knowledge` route.
 *
 * Scope rule: an article here states a *method* the reader can apply — how to
 * check, what to compare, which question to ask. It carries no price, no fee,
 * no visa rule and no carrier-specific policy, because those change and would
 * need re-verification on a schedule. Anything of that kind belongs in a
 * separate, dated entry that the fact-checker owns.
 */

import type { Locale } from "@/lib/i18n/config";

type Bi = { ar: string; en: string };

export interface ArticleSection {
  h: string;
  p?: string;
  list?: string[];
}

export interface ArticleSource {
  label: Bi;
  href: string;
}

export interface KnowledgeArticle {
  /** URL segment under /knowledge */
  slug: string;
  /** id of the matching entry in `knowledgeBase` */
  entryId: string;
  title: Bi;
  /** meta description; kept close to 150 characters */
  summary: Bi;
  /** the short answer, before any detail */
  answer: Bi;
  sections: Record<Locale, ArticleSection[]>;
  sources: ArticleSource[];
  /** last reviewed, ISO date */
  updated: string;
}

export const knowledgeArticles: KnowledgeArticle[] = [
  {
    slug: "fake-hotel-reviews",
    entryId: "h1",
    title: {
      ar: "كيف تفحص مراجعات الفندق قبل الحجز",
      en: "How to evaluate hotel reviews before booking",
    },
    summary: {
      ar: "التقييم العام لا يكفي. ست إشارات تستحق الفحص، وطريقة لمقارنة المراجعات قبل الحجز دون الجزم بأنها مزيفة.",
      en: "The overall score is not enough. Six signals worth checking, and a way to compare reviews without claiming certainty about fakes.",
    },
    answer: {
      ar: "اقرأ التعليقات الحديثة والسلبية والإيجابية من أكثر من منصة، وقارن الشكاوى المتكررة بتفاصيلها. لا تكفي علامة واحدة لإثبات أن مراجعة مزيفة أو أن مشكلة عامة في الفندق.",
      en: "Read recent, negative and positive reviews across more than one platform, and compare repeated complaints in context. No single signal proves a review fake or a hotel-wide problem.",
    },
    sections: {
      ar: [
        {
          h: "لماذا يخدعك الرقم العام",
          p: "التقييم العام متوسط، والمتوسط يخفي الطرفين. فندق تقييمه 9.2 قد يكون ممتازاً في الغرف وسيئاً في العزل الصوتي، والرقم الواحد لا يفرّق. والمسافر يحجز بناءً على الرقم، ثم يكتشف المشكلة ليلة الوصول.",
        },
        {
          h: "ست إشارات تستحق الفحص",
          list: [
            "تركّز التواريخ: عشرات المراجعات الممتازة في أيام متقاربة، ثم صمت طويل.",
            "لغة عامة متكررة بلا وصف لتجربة الإقامة؛ غياب التفاصيل وحده ليس دليل تزوير.",
            "مديح للفندق كاسم تجاري لا كتجربة: تكرار الاسم الكامل للفندق داخل نص المراجعة.",
            "سجل حساب محدود أو نمط مراجعات متشابه؛ افحصه في سياق المنصة.",
            "ردود إدارة متطابقة على شكاوى مختلفة؛ قد تدل على ضعف معالجة الشكاوى.",
            "تناقض بين النجوم والنص: خمس نجوم مع نص يذكر مشكلة لم تُحل.",
          ],
        },
        {
          h: "اقرأ السلبي والحديث — وبهذا الترتيب",
          list: [
            "اقرأ المراجعات الحديثة ثم السلبية والإيجابية، ولا تكتفِ بالتقييم العام.",
            "سجّل الشكاوى التي تهم نوع غرفتك وتواريخ رحلتك.",
            "احذف ما يخص الذوق الشخصي (لون الأثاث، نوع الإفطار).",
            "قارن الشكوى المتكررة بتواريخ الإقامة ونوع الغرفة ومراجعات منصات أخرى؛ التكرار إشارة للفحص وليس إثباتًا.",
            "اسأل نفسك: هل أحتمل هذه الحقيقة سبع ليالٍ؟",
          ],
        },
        {
          h: "الشكاوى التي لا تُحتمل عادةً",
          p: "الضجيج وضعف ضغط الماء وقرب بعض الغرف من المصعد أو الشارع قد تؤثر في راحتك. تحقق من نوع الغرفة وموقعها؛ أحيانًا يمكن معالجة المشكلة بتغيير الغرفة، وأحيانًا لا.",
        },
        {
          h: "قبل أن تدفع",
          p: "لو وجدت شكوى متكررة تخصّ غرفاً بعينها، اكتب للفندق قبل الحجز واسأل عن موقع الغرفة في المبنى. الرد — أو غيابه — معلومة بحد ذاته.",
        },
      ],
      en: [
        {
          h: "Why the overall number misleads",
          p: "The overall score is an average, and an average hides both ends. A hotel at 9.2 can be excellent in the rooms and poor at sound insulation, and a single figure will not tell them apart. Travelers book on the number, then meet the problem on arrival night.",
        },
        {
          h: "Six signals worth checking",
          list: [
            "Clustered dates: dozens of glowing reviews within days of each other, then a long silence.",
            "Repeated generic praise without a description of the stay; lack of detail alone does not prove a fake.",
            "Praise for the brand rather than the stay: the hotel's full name repeated inside the review text.",
            "Limited account history or similar review patterns; assess them in the platform's context.",
            "Identical management replies to different complaints; these may indicate poor complaint handling.",
            "Stars that contradict the text: five stars alongside an unresolved problem.",
          ],
        },
        {
          h: "Read recent and negative reviews, in context",
          list: [
            "Read recent, negative and positive reviews, not just the overall score.",
            "Note complaints relevant to your room type and travel dates.",
            "Strike out anything that is personal taste (furniture colour, breakfast style).",
            "Compare repeated complaints against stay dates, room types and other platforms; repetition is a prompt to check, not proof.",
            "Ask yourself: can I live with this fact for seven nights?",
          ],
        },
        {
          h: "Complaints that usually cannot be lived with",
          p: "Noise, weak water pressure and rooms near a lift or busy street may affect your stay. Check the room type and location; a room change may help in some cases but not others.",
        },
        {
          h: "Before you pay",
          p: "If a repeated complaint concerns specific rooms, write to the hotel before booking and ask where your room sits in the building. The answer — or its absence — is information in itself.",
        },
      ],
    },
    sources: [
      { label: { ar: "وزارة التجارة: أحكام نظام حماية المستهلك", en: "Saudi Ministry of Commerce: consumer protection provisions" }, href: "https://mc.gov.sa/ar/cps/Pages/new-provisions.aspx" },
      { label: { ar: "لجنة التجارة الفيدرالية: تقييم المراجعات", en: "FTC: how to evaluate online reviews" }, href: "https://consumer.ftc.gov/articles/how-evaluate-online-reviews" },
    ],
    updated: "2026-12-31",
  },
  {
    slug: "hidden-hotel-fees",
    entryId: "h3",
    title: {
      ar: "الرسوم المخفية في حجز الفندق",
      en: "The hidden fees in a hotel booking",
    },
    summary: {
      ar: "سعر الليلة ليس ما ستدفعه. الرسوم التي تُضاف عند المغادرة، وأين تجدها قبل أن تضغط «احجز».",
      en: "The nightly rate is not what you will pay. The charges added at checkout, and where to find them before you press book.",
    },
    answer: {
      ar: "قارن التكلفة الكلية للإقامة، لا سعر الليلة. راجع الإجمالي والشروط وما يُدفع في الفندق، واسأل عن أي رسم لا يظهر بوضوح قبل الدفع.",
      en: "Compare the total stay cost, not just the nightly rate. Check the total, terms and charges payable at the property, and ask about any unclear fee before paying.",
    },
    sections: {
      ar: [
        {
          h: "لماذا يختلف ما تدفعه عمّا رأيته",
          p: "الرقم المعروض في نتائج البحث مصمم للمقارنة، لا للدفع. وبعض الرسوم تُحسب لكل ليلة، وبعضها لكل شخص، وبعضها يُجمع عند المغادرة لا عند الحجز — فيكبر الفرق مع طول الإقامة وعدد المسافرين.",
        },
        {
          h: "البنود التي تُضاف عادة",
          list: [
            "رسم يومي مقابل مرافق قد لا تستخدمها أصلاً.",
            "ضرائب ورسوم بلدية تُحسب لكل ليلة ولكل شخص.",
            "الإفطار حين يكون معروضاً كأنه مشمول وهو خيار منفصل.",
            "رسوم الطفل الإضافي أو السرير الإضافي.",
            "مواقف السيارات، وأحياناً الإنترنت في الفئات الأدنى.",
            "تأمين أو مبلغ محجوز على البطاقة يُفرج عنه بعد أيام.",
          ],
        },
        {
          h: "كيف تحسب الرقم الحقيقي في دقيقتين",
          list: [
            "اختر التواريخ وعدد الأشخاص الفعلي، لا الافتراضي.",
            "اذهب إلى الخطوة الأخيرة قبل الدفع — هناك يظهر الإجمالي.",
            "اجمع: الإجمالي + ما هو مكتوب أنه «يُدفع في الفندق».",
            "اقسم على عدد الليالي لتعرف سعر الليلة الحقيقي.",
            "كرّرها للفندق المنافس. الآن فقط صارت المقارنة عادلة.",
          ],
        },
        {
          h: "سطر واحد يغيّر كل شيء",
          p: "«غير قابل للاسترداد» شرط مهم عند مقارنة الأسعار. قد يترتب على تغيير التاريخ مبلغ إضافي أو خسارة قيمة الحجز بحسب السياسة. اقرأ شروط السعر نفسها قبل الدفع، أينما عُرضت.",
        },
        {
          h: "ماذا تفعل عند المغادرة",
          p: "اطلب الفاتورة مفصّلة بالبنود، وراجعها قبل توقيع الخروج. تصحيح بند في اللحظة أسهل من مطالبة بعد العودة.",
        },
      ],
      en: [
        {
          h: "Why the amount paid differs from the one seen",
          p: "The figure in search results is built for comparison, not for payment. Some charges are per night, some per person, and some are collected at checkout rather than at booking — so the gap widens with a longer stay and more travelers.",
        },
        {
          h: "What usually gets added",
          list: [
            "A daily charge for facilities you may never use.",
            "Taxes and city levies counted per night and per person.",
            "Breakfast, shown as if included when it is a separate option.",
            "Extra-child or extra-bed charges.",
            "Parking, and in lower room classes sometimes internet.",
            "A deposit or hold placed on the card and released days later.",
          ],
        },
        {
          h: "How to reach the real number in two minutes",
          list: [
            "Set your real dates and real headcount, not the defaults.",
            "Go to the last step before payment — the total appears there.",
            "Add the total to anything marked payable at the property.",
            "Divide by the number of nights for the true nightly rate.",
            "Repeat for the competing hotel. Only now is the comparison fair.",
          ],
        },
        {
          h: "One line that changes everything",
          p: "Non-refundable is an important condition when comparing rates. A date change may add a charge or forfeit the booking value, depending on the policy. Read the rate terms wherever they are shown before paying.",
        },
        {
          h: "At checkout",
          p: "Ask for an itemised bill and check it before you sign out. Correcting a line while standing there is easier than disputing it after you are home.",
        },
      ],
    },
    sources: [
      { label: { ar: "وزارة السياحة: حقوق السائح ومستند الحجز", en: "Saudi Ministry of Tourism: booking document and tourist rights" }, href: "https://cdn.mt.gov.sa/files/A360/TouristsRights-EN.pdf" },
      { label: { ar: "وزارة التجارة: أحكام نظام حماية المستهلك", en: "Saudi Ministry of Commerce: consumer protection provisions" }, href: "https://mc.gov.sa/ar/cps/Pages/new-provisions.aspx" },
    ],
    updated: "2026-12-31",
  },
  {
    slug: "fake-transit-trick",
    entryId: "f1",
    title: {
      ar: "الحجز المنفصل في الترانزيت: احسب التكلفة والمخاطرة",
      en: "Separate tickets in transit: count the cost and risk",
    },
    summary: {
      ar: "السعر المعروض ليس سعر رحلتك. أربعة بنود تحوّل أرخص تذكرة إلى الأغلى، وكيف تحسبها قبل أن تقارن.",
      en: "The advertised price is not the price of your trip. Four items that turn the cheapest ticket into the most expensive, and how to count them before comparing.",
    },
    answer: {
      ar: "اجمع أربعة بنود قبل المقارنة: سعر التذكرة، والأمتعة، واختيار المقعد، والانتقال إذا كان الترانزيت في مطار آخر. أرخص تذكرة في الشاشة ليست بالضرورة أرخص رحلة.",
      en: "Add four items before comparing: the fare, the bags, seat selection, and ground transfer if the connection is at a different airport. The cheapest ticket on screen is not necessarily the cheapest trip.",
    },
    sections: {
      ar: [
        {
          h: "من أين يأتي الفرق",
          p: "قد لا يشمل السعر المعروض ما تحتاجه من أمتعة أو اختيار مقاعد أو انتقال بين مطارين. افحص تفاصيل كل خيار وشروطه قبل مقارنة الإجمالي.",
        },
        {
          h: "البنود الأربعة",
          list: [
            "الأمتعة: المحسوبة والمحمولة. بعض الأسعار لا تشمل حتى حقيبة الكابينة الكبيرة.",
            "اختيار المقعد: يصير بنداً إلزامياً عملياً إذا كنتم عائلة وتريدون الجلوس معاً.",
            "الانتقال بين مطارين في مدينة الترانزيت: أجرة ووقت وخطر تأخير.",
            "التغيير والإلغاء: التذاكر الأرخص غالباً أقساها شروطاً.",
          ],
        },
        {
          h: "فخ المطارين",
          p: "بعض المدن فيها أكثر من مطار. تغيير المطار قد يتطلب نقلًا بريًا وإجراءات دخول بحسب المسار والجواز. تحقق أيضًا هل الرحلتان على حجز واحد أم حجزين منفصلين؛ تغيير المطار وحده لا يحدد ذلك.",
        },
        {
          h: "اختبار التذكرة الواحدة",
          list: [
            "اسأل: هل القطعتان على تذكرة واحدة أم حجزين منفصلين؟",
            "إذا كان الربط ضمن حجز واحد، اطلب من الناقل تحديد خيارات إعادة الحجز عند فوات الربط؛ الحقوق تختلف بحسب المسار والنظام المعمول به.",
            "إذا كانا حجزين منفصلين، تحقق من سياسة كل ناقل واترك وقتًا كافيًا؛ قد تحتاج إلى تذكرة جديدة إذا فاتتك الرحلة الثانية.",
            "تحقق من اسم المطار، لا اسم المدينة، في كل قطعة.",
          ],
        },
        {
          h: "القاعدة",
          p: "احسب الأربعة، واكتبها بجانب سعر الخيار المباشر. قارن الرقمين النهائيين. أحياناً يكون الفرق صغيراً جداً مقابل ساعات ومخاطرة كثيرة.",
        },
      ],
      en: [
        {
          h: "Where the gap comes from",
          p: "The displayed fare may exclude bags, seat selection or a transfer between airports that you need. Check each option's details and conditions before comparing totals.",
        },
        {
          h: "The four items",
          list: [
            "Bags, checked and carry-on. Some fares do not even include a full cabin bag.",
            "Seat selection, which becomes effectively compulsory for a family that wants to sit together.",
            "Ground transfer between two airports in the connecting city: fare, time and delay risk.",
            "Change and cancellation terms — the cheapest fares usually carry the harshest.",
          ],
        },
        {
          h: "The two-airport trap",
          p: "Some cities have more than one airport. Changing airports may require ground transport and entry formalities depending on your route and passport. Also check whether the flights are on one reservation or separate bookings; the airport change alone does not determine this.",
        },
        {
          h: "The single-ticket test",
          list: [
            "Ask: are both legs on one ticket, or two separate bookings?",
            "On one reservation, ask the carrier about rebooking options after a missed connection; rights vary by route and applicable rules.",
            "On separate bookings, check each carrier's terms and leave enough time; a missed second flight may require a new ticket.",
            "Check the airport name, not the city name, on every leg.",
          ],
        },
        {
          h: "The rule",
          p: "Count the four, and write the figure beside the direct option's price. Compare the two final numbers. Sometimes the gap turns out to be small, bought with many hours and much risk.",
        },
      ],
    },
    sources: [
      { label: { ar: "الاتحاد الأوروبي: حقوق المسافر عند فوات رحلة ربط ضمن حجز واحد", en: "Your Europe: missed connecting flights on a single reservation" }, href: "https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm" },
      { label: { ar: "IATA: إرشادات الأمتعة بين الناقلين والحجوزات المنفصلة", en: "IATA: interline baggage guidance and separate tickets" }, href: "https://www.iata.org/contentassets/e7a533819be440edbb1e49da96e0f2a8/guidance-document-on-baggage-standards-for-interline.pdf" },
    ],
    updated: "2026-12-31",
  },
  {
    slug: "seat-and-baggage-rules",
    entryId: "f4",
    title: {
      ar: "المقعد والأمتعة: ما يجب التأكد منه قبل الإقلاع",
      en: "Seats and baggage: what to confirm before you fly",
    },
    summary: {
      ar: "حدود الأمتعة ليست رقماً واحداً، واختيار المقعد ليس رفاهية دائماً. ما تتحقق منه قبل يوم السفر، لا في الطابور.",
      en: "Baggage limits are not one number, and seat selection is not always a luxury. What to confirm before travel day, not in the queue.",
    },
    answer: {
      ar: "تحقق من ثلاثة: الوزن والمقاس المسموحان لكل قطعة، وهل تختلف الحدود بين قطع رحلتك، وهل مقاعدكم مثبتة فعلاً. الطابور ليس مكان اكتشاف أي منها.",
      en: "Confirm three things: the weight and size allowed per piece, whether the limits differ between the legs of your trip, and whether your seats are actually assigned. The queue is not the place to discover any of them.",
    },
    sections: {
      ar: [
        {
          h: "الوزن ليس القيد الوحيد",
          p: "لكل قطعة حدّ وزن وحدّ مقاس، ويُرفض تجاوز أيٍّ منهما. وبعض الأنظمة تحسب مجموع الأطوال الثلاثة لا الطول الأكبر وحده. وقياس الحقيبة في البيت أرخص من اكتشاف المشكلة عند البوابة.",
        },
        {
          h: "اختلاف الحدود داخل الرحلة نفسها",
          list: [
            "رحلة بقطعتين على شركتين قد يكون لكل قطعة نظام أمتعة مختلف.",
            "قد تختلف حدود القطعة الداخلية عن الدولية بحسب الناقل والتذكرة.",
            "استخدم حدود كل مقطع عند التخطيط، واسأل الناقل عن تطبيق قواعد الأمتعة على رحلتك كاملة.",
            "تحقق من كل قطعة على حدة، لا من الحجز كاملاً.",
          ],
        },
        {
          h: "متى يكون المقعد بنداً إلزامياً",
          p: "إذا كنتم عائلة وفيكم طفل، فالجلوس معاً ليس اختيارياً عملياً. وبعض الأسعار لا تخصص مقاعد إلا عند تسجيل الدخول، أي أنها قد تفرّقكم. احسب تكلفة تثبيت المقاعد ضمن سعر التذكرة من البداية، أو اختر سعراً يشملها.",
        },
        {
          h: "ما تتحقق منه قبل 24 ساعة",
          list: [
            "افتح الحجز وتأكد أن لكل مسافر رقم مقعد، لا كلمة «يُخصص لاحقاً».",
            "تأكد أن الاسم في التذكرة مطابق للجواز حرفاً بحرف.",
            "صوّر حدود الأمتعة من صفحة شركتك — هي مرجعك إذا اختلفت الأرقام.",
            "زن الحقائب في البيت، وأبقِ هامشاً لمشتريات العودة.",
          ],
        },
        {
          h: "داخل الحقيبة المحمولة",
          p: "ضع فيها ما لا تحتمل فقدانه: الأدوية، والمستندات، والشواحن، وتبديلاً واحداً. الحقيبة المحسوبة قد تتأخر عنك يوماً أو أكثر، وهذا وحده يقرر ما يدخلها.",
        },
      ],
      en: [
        {
          h: "Weight is not the only limit",
          p: "Each piece has a weight limit and a size limit, and exceeding either gets it refused. Some systems count the sum of the three dimensions rather than the longest alone. Measuring the bag at home is cheaper than finding out at the gate.",
        },
        {
          h: "Limits differ within one trip",
          list: [
            "A trip with two legs on two carriers can carry two different baggage systems.",
            "Domestic and international legs may have different limits depending on carrier and ticket.",
            "Plan for each leg's limits, and ask the carrier which baggage rules apply to the full itinerary.",
            "Check each leg on its own, not the booking as a whole.",
          ],
        },
        {
          h: "When the seat is not optional",
          p: "Travelling as a family with a child, sitting together is not really a choice. Some fares assign no seats until check-in, which means they may split you up. Count the cost of assigning seats inside the ticket price from the start, or pick a fare that includes it.",
        },
        {
          h: "What to confirm 24 hours out",
          list: [
            "Open the booking and check every traveler has a seat number, not the words assigned later.",
            "Check the name on the ticket matches the passport letter for letter.",
            "Screenshot your carrier's baggage limits — that page is your reference if the numbers differ.",
            "Weigh the bags at home, leaving room for what you buy on the way back.",
          ],
        },
        {
          h: "Inside the cabin bag",
          p: "Carry what you cannot afford to lose: medication, documents, chargers, one change of clothes. A checked bag can arrive a day or more after you do, and that alone settles what goes in the cabin.",
        },
      ],
    },
    sources: [
      { label: { ar: "الهيئة العامة للطيران المدني: حقوق المسافرين والأمتعة", en: "GACA: passenger rights and baggage" }, href: "https://gaca.gov.sa/-/media/Files/PDF/LawsAndRegulation/Consumer-Protection/Passenger-Rights-Protection-Regulations-EN.pdf" },
      { label: { ar: "IATA: مركز السفر", en: "IATA Travel Centre" }, href: "https://www.iata.org/en/travel-centre/" },
    ],
    updated: "2026-12-31",
  },
  {
    slug: "esim-abroad-checklist",
    entryId: "t4",
    title: {
      ar: "شريحة الإنترنت في الخارج: خمسة أسئلة قبل الشراء",
      en: "An eSIM abroad: five questions before you buy",
    },
    summary: {
      ar: "أغلب مشاكل الاتصال في السفر تُحسم بخمسة أسئلة قبل الشراء، لا بعد الهبوط. اسألها وأنت في بيتك.",
      en: "Most connectivity problems on a trip are settled by five questions asked before buying, not after landing. Ask them while you are still home.",
    },
    answer: {
      ar: "اسأل خمسة: هل جهازك يدعم eSIM؟ وهل الباقة تغطي كل دولة ستمر بها؟ وما الشبكة المحلية التي تعمل عليها؟ ومتى تبدأ الصلاحية؟ وهل «غير المحدودة» تخضع لسياسة استخدام عادل؟",
      en: "Ask five: does your device support eSIM? does the plan cover every country you pass through? which local network does it run on? when does validity start? and is unlimited subject to a fair-use policy?",
    },
    sections: {
      ar: [
        {
          h: "١ — هل الجهاز يدعم eSIM؟",
          p: "ليست كل الأجهزة تدعمها، وبعض النسخ المباعة في أسواق بعينها لا تدعمها وإن كان الطراز نفسه يدعمها في أسواق أخرى. تحقق من إعدادات جهازك قبل الشراء، لا من اسم الطراز.",
        },
        {
          h: "٢ — هل التغطية تشمل مسار رحلتك كله؟",
          list: [
            "عدّ الدول التي ستطأها فعلاً، ومنها دولة الترانزيت إذا كنت ستخرج من المطار.",
            "باقة «أوروبا» لا تعني كل أوروبا — اقرأ قائمة الدول نفسها.",
            "رحلة برية بين دولتين تحتاج تغطية الاثنتين، لا الوجهة وحدها.",
          ],
        },
        {
          h: "٣ — على أي شبكة محلية تعمل؟",
          p: "الباقة تستأجر شبكة مشغّل محلي. والفرق بين مشغّل ومشغّل في المناطق الجبلية والقرى والطرق السريعة كبير، حتى داخل الدولة نفسها. إذا كانت وجهتك خارج المدن، فهذا السؤال أهم من السعر.",
        },
        {
          h: "٤ — متى تبدأ الصلاحية وكم تستمر؟",
          list: [
            "بعض الباقات تبدأ عند التفعيل، وبعضها عند أول اتصال بالشبكة في الوجهة.",
            "لو بدأت عند الشراء، فأيام ما قبل السفر تُحتسب عليك.",
            "ثبّت الشريحة في البيت إذا سمحت تعليمات المزوّد، وتحقق متى تبدأ صلاحيتها؛ أجّل تشغيل بياناتها حتى الوصول إذا كانت الصلاحية تبدأ عند التفعيل.",
          ],
        },
        {
          h: "٥ — ماذا تعني «غير محدودة» هنا؟",
          p: "غالباً تعني سرعة كاملة حتى حدّ معيّن، ثم سرعة أبطأ بكثير. اسأل عن الحدّ نفسه، لا عن الكلمة. وإن كنت تنوي رفع فيديو أو استخدام الخرائط طول اليوم، فالحدّ هو ما يهمك.",
        },
        {
          h: "قبل أن تغادر البيت",
          p: "تأكد من تثبيت الشريحة وظهورها في إعدادات جهازك وأنت متصل بالإنترنت. لا تبدأ صلاحية الباقة مبكرًا لمجرد اختبارها؛ اتبع تعليمات المزوّد، وأبقِ شريحتك الأصلية للمكالمات والرسائل إن احتجت رموز التحقق، مع مراجعة رسوم التجوال وإيقاف بياناتها عند عدم الحاجة.",
        },
      ],
      en: [
        {
          h: "1 — Does the device support eSIM?",
          p: "Not every device does, and some units sold in particular markets do not, even where the same model does elsewhere. Check your device's settings before buying, not the model name.",
        },
        {
          h: "2 — Does coverage span the whole route?",
          list: [
            "Count every country you will actually set foot in, including a connecting one if you leave the airport.",
            "A Europe plan does not mean all of Europe — read the country list itself.",
            "An overland trip between two countries needs both covered, not just the destination.",
          ],
        },
        {
          h: "3 — Which local network does it use?",
          p: "The plan rents a local operator's network. The difference between operators in mountains, villages and on highways is large, even inside one country. If your destination is outside the cities, this question matters more than the price.",
        },
        {
          h: "4 — When does validity start, and how long does it run?",
          list: [
            "Some plans start at activation, others at first connection in the destination.",
            "If it starts at purchase, the days before you travel are counted against you.",
            "Install at home if the provider permits it, check when validity starts, and delay travel-data use until arrival if activation starts the validity clock.",
          ],
        },
        {
          h: "5 — What does unlimited mean here?",
          p: "Usually full speed up to a threshold, then a much slower one. Ask about the threshold, not the word. If you plan to upload video or run maps all day, the threshold is the part that matters.",
        },
        {
          h: "Before you leave the house",
          p: "Check that the eSIM is installed and visible in your device settings while you still have internet. Do not start the plan's validity early just to test it; follow the provider's instructions. Keep your home line for calls and verification messages if needed, check roaming charges, and turn off its data when unnecessary.",
        },
      ],
    },
    sources: [
      { label: { ar: "Apple: استخدام eSIM أثناء السفر", en: "Apple: use eSIM while traveling" }, href: "https://support.apple.com/en-gb/118227" },
      { label: { ar: "Apple: إعداد الخدمة الخلوية على iPhone", en: "Apple: set up cellular service on iPhone" }, href: "https://support.apple.com/en-sa/guide/iphone/iph3f11fba92/ios" },
    ],
    updated: "2026-12-31",
  },
];

export function getArticleBySlug(slug: string): KnowledgeArticle | undefined {
  return knowledgeArticles.find((article) => article.slug === slug);
}

export function getArticleByEntryId(entryId: string): KnowledgeArticle | undefined {
  return knowledgeArticles.find((article) => article.entryId === entryId);
}

export const articleSlugs: string[] = knowledgeArticles.map((article) => article.slug);
