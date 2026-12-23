import type { Transiting } from "./transits";

type Text = [stanza: number, printed: string];

/** Brihat Jataka 20.1 to 20.9, planets in the houses. "[…]" marks blindness, disability, childlessness and similar left out. */
const SUN: Text[] = [
  [
    1,
    "If at the time of birth of a person, the Sun occupy the Ascendant, the person will be fond of fight, slow at work, […] and without mercy […]",
  ],
  [
    1,
    "If the Sun occupy the 2nd house from the Ascendant, the person will be greatly rich, will have his wealth carried away by the king […]",
  ],
  [
    2,
    "If at the time of birth, the Sun occupy the 3rd house from the Ascendant, the person will be intelligent and powerful […]",
  ],
  [2, "if he occupy the 4th house, the person will be afflicted with grief and mental sufferings […]"],
  [2, "if he occupy the 5th house, he will […] be poor […]"],
  [2, "if he occupy the 6th house, the person will be powerful and be subjugated by his enemy […]"],
  [
    3,
    "If, at the time of birth of a person, the Sun occupy the 7th house from the Ascendant, the person will suffer disgrace at the hands of women […]",
  ],
  [3, "if he occupy the 8th house, the person will […]"],
  [3, "if he occupy the 9th house, the person will have sons, wealth and comfort […]"],
  [3, "if he occupy the 10th house, the person will live in comfort and will be powerful […]"],
  [3, "if he occupy the 11th house, the person will be very rich […]"],
  [3, "if he occupy the 12th house he will become an apostate."],
];
export const HOUSES: Record<Transiting, Partial<Record<number, Text>>> = {
  Sun: Object.fromEntries(SUN.map((t, i) => [i + 1, t])),
  Moon: {
    1: [
      4,
      "if the rising sign occupied by the Moon be Cancer, Aries or Taurus the person will be rich, will have many sons or will be wealthy respectively.",
    ],
    2: [4, "If the Moon occupy the 2nd house from the ascendant, the person will be a man of a large family."],
    3: [4, "If she occupy the 3rd house, he will delight in torturing animals."],
    4: [4, "If she occupy the 4th or the 5th house, he will be in the full enjoyment of what the houses signify […]"],
    5: [4, "If she occupy the 4th or the 5th house, he will be in the full enjoyment of what the houses signify […]"],
    6: [
      4,
      "If she occupy the 6th house, the person will have numerous enemies, will be of soft body, will have a dull appetite, will be sparing in sexual union, will be cruel and will be slow at work.",
    ],
    7: [
      5,
      "If at the time of birth the Moon occupy the 7th house from the ascendant, the person will be jealous of the prosperity of other men and will be lustful.",
    ],
    8: [5, "If she occupy the 8th house, the person will be fickle-minded […]"],
    9: [5, "If she occupy the 9th house, the person will be liked by all and will have sons, friends, kinsmen and wealth."],
    10: [
      5,
      "If she occupy the 10th house, he will be successful in all places, will be virtuous, wealthy, intelligent and valorous.",
    ],
    11: [5, "If she occupy the 11th house, the person will be famous and will gain wealth and the like […]"],
    12: [5, "if she occupy the 12th house from the ascendant, the person will be wicked […]"],
  },
  Mars: {
    1: [6, "If at the time of birth of a person Mars occupy the ascendant, such person will […]"],
    2: [6, "if he occupy the 2nd house, the person will eat low meals […]"],
    9: [6, "if he occupy the 9th house, the person will be a sinner […]"],
  },
  Mercury: {
    1: [6, "if at the time of birth of a person Mercury occupy the Ascendant, such person will be learned […]"],
    2: [6, "if he occupy the 2nd house, the person will be wealthy."],
    3: [6, "If he occupy the 3rd house the person will be very wicked."],
    4: [6, "If he occupy the 4th house, the person will be learned."],
    5: [6, "If he occupy the 5th house, he will be a minister under a king […]"],
    6: [6, "if he occupy the 6th house, he will have no enemies."],
    7: [6, "If he occupy the 7th house, he will possess a knowledge of the law."],
    8: [6, "If he occupy the 8th house, the person will be renowned for his virtues."],
  },
  Jupiter: {},
  Venus: {
    1: [
      8,
      "If at the time of birth of a person Venus occupy the ascendant, such person will be skilled in acts of love and will live in great comfort […]",
    ],
    5: [8, "if Venus occupy the 5th house the person will live in comfort […]"],
    7: [8, "if Venus occupy the 7th house, the person will be fond of quarrels and of sexual union […]"],
  },
  Saturn: {},
};
/** Stanzas that send the reader to another planet's results. */
export const SAME_AS: Partial<Record<Transiting, { as: Transiting; stanza: number }>> = {
  Mars: { as: "Sun", stanza: 6 },
  Mercury: { as: "Sun", stanza: 6 },
  Venus: { as: "Jupiter", stanza: 8 },
  Saturn: { as: "Sun", stanza: 9 },
};
export const JUPITER_HOUSES: Text = [
  7,
  "If at the time of birth of a person Jupiter occupy the 12 signs from the Ascendant, such person will respectively be learned, of good speech, a niggard, will live in comfort, will be intelligent, will have no enemies, will possess virtues superior to those of his father, will do deeds unsuited to his rank in life, will be a devotee, will be possessed of wealth, will be full of gain and will be wicked.",
];
export const JUPITER_LIST = [
  "learned",
  "of good speech",
  "a niggard",
  "will live in comfort",
  "will be intelligent",
  "will have no enemies",
  "will possess virtues superior to those of his father",
  "will do deeds unsuited to his rank in life",
  "will be a devotee",
  "will be possessed of wealth",
  "will be full of gain",
  "will be wicked",
];
export const SATURN_RISING: { poor: Text; strong: Text; strongSigns: number[] } = {
  poor: [
    9,
    "If at the time of birth of a person Saturn occupy the Ascendant, such person will be poor, […] will be dirty, […] and will be of indistinct speech.",
  ],
  strong: [
    9,
    "But if the Ascendant occupied by Saturn be Libra, Sagittari, Capricorn, Aquarius or Pisces, the person will be as happy as a king, will rule over a village or a town, will be learned and will possess fine limbs.",
  ],
  strongSigns: [6, 8, 9, 10, 11],
};

/** Brihat Jataka 10.1 to 10.3, livelihood. */
export const WEALTH_FROM: Text = [
  1,
  "A person gets wealth from his father, mother, enemy, friend, brother, wife or servant according as the planet which occupies the 10th house from the Lagna or from the Moon is the Sun, or the Moon, or Mars or Mercury, or Jupiter or Venus or Saturn respectively.",
];
export const WEALTH_PERSON: Record<Transiting, string> = {
  Sun: "father",
  Moon: "mother",
  Mars: "enemy",
  Mercury: "friend",
  Jupiter: "brother",
  Venus: "wife",
  Saturn: "servant",
};
export const AVOCATION: Record<Transiting, Text> = {
  Sun: [
    2,
    "If the lord of the Navamsa be the Sun, a person will get wealth by dealing in perfumes, gold, woollen fabric, medicine and by medical treatment of patients.",
  ],
  Moon: [
    2,
    "If the lord be the Moon, he will get wealth by tilling lands, by dealing in the productions of water and through women.",
  ],
  Mars: [
    2,
    "If he be Mars, the person will get wealth by dealing in metals or minerals, fire, weapons and will also acquire wealth by acts of boldness […]",
  ],
  Mercury: [
    2,
    "if he be Mercury, the person will be a writer, an accountant, and the like and will also acquire wealth by various handicraft.",
  ],
  Jupiter: [
    3,
    "If the lord of the Navamsa be Jupiter, a person will get wealth through Brahmins, the Devas or learned men, through mines and the like and through acts of virtue […]",
  ],
  Venus: [3, "if he be Venus, the person will get wealth by dealing in gems, silver and other metals, in cows and buffaloes […]"],
  Saturn: [
    3,
    "if the lord be Saturn, the person will acquire wealth by means of hard labour, by acts of torture, by carrying burdens and by low deeds unsuited to his rank.",
  ],
};
/** The plain present-day sense of each stanza above, for display beside it. */
export const AVOCATION_PLAIN: Record<Transiting, string> = {
  Sun: "medicine, healing, gold, perfumes and textiles",
  Moon: "farming, water and its products, and work with or for women",
  Mars: "metals, minerals, fire, weapons and bold ventures",
  Mercury: "writing, accounts and skilled craft",
  Jupiter: "learning, religion, mines and charitable work",
  Venus: "gems, silver, metals and cattle",
  Saturn: "hard physical work",
};

/** Brihat Jataka 8.12 to 8.18, what a planet's period brings. */
export const PERIODS: Record<Transiting, { stanza: number; good: string; hard: string }> = {
  Sun: {
    stanza: 12,
    good: "a person will acquire wealth by dealing in perfumes or nails, tusks of elephants and the like animals, in tiger skin and the like, in gold, by acts of cruelty, by means of roads, by the king and by battle.",
    hard: "he will quarrel with his servants and will become afflicted with pain in his chest and belly and the like diseases.",
  },
  Moon: {
    stanza: 13,
    good: "he will be of patient nature; he will respect virtuous Brahmins and the Devas; he will get daughters and will acquire an increase of wisdom, wealth and renown.",
    hard: "The person will indulge in sleep and idleness, will lose his wisdom, wealth and renown and will quarrel with powerful men and with kinsmen.",
  },
  Mars: {
    stanza: 14,
    good: "the person will acquire wealth, by fighting with his enemies, through his brother, the king, lands, woollen goods and goats […]",
    hard: "He will hate his sons, friends, wife, and brothers and will dislike learned men and men of importance […]",
  },
  Mercury: {
    stanza: 15,
    good: "He will become famous and will get brass and the like mixed metals, gold, horses, lands, popularity, comfort and ease.",
    hard: "He will suffer from harsh words, will suffer from grief, imprisonment, pain of mind […]",
  },
  Jupiter: {
    stanza: 16,
    good: "He will have an increase of gold, horses, sons, elephants and cloths, and will acquire the friendship of good kings.",
    hard: "will suffer from foot journey and pain in the ear and will quarrel with wicked men.",
  },
  Venus: {
    stanza: 17,
    good: "will obtain the object of his desire, will acquire friends, will become skilled in trade and in Agriculture and will get hidden treasures and wealth.",
    hard: "He will quarrel with crowds of people, with the king, hunters and wicked men and he will suffer grief from his own friends.",
  },
  Saturn: {
    stanza: 18,
    good: "will rule over hamlets, villages or towns, and will thereby become renowned and will get grain of inferior quality.",
    hard: "He will be idle, suffer from grief and be much troubled.",
  },
};

/** Satyacharya on the rising sign, quoted by the translator after Brihat Jataka 18.20. Manner of death and illness are left out. */
export const RISING: string[] = [
  "A person born when Aries is the rising sign will […] be of irascible temper, will bring on enmity, will act inconsistently with his views, […] will be a niggard, will suffer grief, will, when young, be separated from his parents and from his preceptor, will have foolish sons, will assist his brothers and kinsmen, will be virtuous, will travel to foreign lands, will engage in useless work […]",
  "A person born when Taurus is the rising sign will have large lips, cheek, nose and forehead, […] will be liberal in gift, will be a spendthrift, will have daughters […], will ill-treat his parents, will be fond of work, will do wicked deeds, will earn much wealth, will ever be fond of his wife […]",
  "A person born when the rising sign is Gemini will […] be of sweet speech, will engage in excellent works, will be of a mixed temperament, will be of small understanding and of small body, will be liked by his preceptor and by sages, will have very few younger brothers, will not be of very active habits, will put other men to disgrace, will possess good qualities, will be anxious to engage in a number of works will be virtuous and not wicked, will earn and spend much, will possess several wives and will be free from serious diseases.",
  "A person born when the rising sign is Cancer will be a man of no fixed principles, […] will be of a timid nature, will be grateful, […] will be of firm understanding, will do sinful actions, will spend the property of other men also, will be haughty among his people, will be put to disgrace by his kinsmen, […] will engage in important works in foreign lands, will be of imperfect speech, will be a master over other men, will have an unequal wife, will suffer disgrace from his enemies and will be respected by many persons.",
  "A person born when the rising sign is Leo will be severe, fond of animal food and of bilious temperament, will dispel destruction, will support his family by engaging in various works, will be a niggard, will like people, will be a man of renown and of resignation; will annoy his kinsmen, will be able and energetic, will be of a sinful nature, will possess several wives […]",
  "A person born when the rising sign is Virgo, will be of sweet speech, of bright personal appearance, long legs and arms, will be of a mixed temperament, will be of excellent beauty, […], will be rich, will be a niggard, will be attached to his kinsmen, will have many daughters, will be in bad terms with his brothers and sisters, will be inclined to deeds of virtue, will not earn much, and will be skilled in work.",
  "A person born when Libra is the rising sign will be of a rough body, a harsh nature […] will thoughtlessly begin a work, will be of short neck, will be grateful, will acquire much wealth, will become famous by his acts of liberality, will serve under his preceptor, will be respected by his father, brothers and others, will be fond of travels, will be virtuous, will conceal himself to escape troubles from his kinsmen, […] will be fond of fight and will suffer from grief.",
  "A person born when the rising sign is Scorpio will have a broad face and a long belly, will be of a harsh nature and of a bilious temperament, will have brown eyes, will be slow and of quick pace, will be a master over others, will protect a large family, will be hated by his kinsmen, will spend much, will have many children, will not live in comfort, will have no enemies, will lose his virtues, will protect oxen, will fall into bad temper on account of his wife, will yield nothing to his enemies, will have his own men for his enemies […]",
  "A person born when the rising sign is Sagittari will have large limbs, teeth and nose, […] will be of defective nails, will be skilled in work, will be bold in fight, […] will be deprived of his property by thieves, by fire or by the king, will be learned in laws, will be respected by many people, will give trouble to his brothers, will work in foreign lands, will be liked by the king, will be indifferent to deeds of virtue, will quarrel with his wives […]",
  "A person born when the rising sign is Capricorn will have a small nose, long face, arms and legs; […] of a timid nature, will thoughtlessly engage in work, will suffer imprisonment, will have a small family, and small wealth, will be a niggard, will have daughters, will have no kinsmen, will live in plenty, will acquire wealth by his valour through the king and by forest, will observe fasting […]",
  "A person born when the rising sign is Aquarius, will be of inactive habits and of harsh nature, will be the eldest in the family, […] will waste his wealth, will have many servants, will be hated by his kinsmen, preceptors, enemies and friends; be fond of deeds of wickedness, will acquire much property, will never spend money on charity, will assume a show of virtue, will worship the Devas […]",
  "A person born when the rising sign is Pisces will have thick lips, fish-like eye and large nose, […] will be a sage, will be of disfigured skins and of active habits, will be remarkable for his gain and loss, will have good servants and kinsmen, will be disposed to deeds of virtue, will have a good wife, will help his father […]",
];
