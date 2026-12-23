import type { Graha } from "../jyotish";

export type Transiting = Exclude<Graha, "Rahu" | "Ketu">;
/** [stanza, printed text, plain summary] for the 1st to 12th sign from the birth Moon. */
type Row = [number, string, string];

/** Brihat Samhita, "On the effects of planetary motions", stanzas 5 to 45. "[…]" marks severe illness, violence or bereavement left out. */
export const TRANSITS: Record<Transiting, Row[]> = {
  Sun: [
    [
      5,
      "such person will suffer from fatigue, from loss of wealth; […] and foot journey.",
      "Tiring, with expenses and running around",
    ],
    [
      5,
      "the person will suffer from loss of wealth; discomfort; eye-diseases and deceit.",
      "Guard your money and check what you are told",
    ],
    [
      5,
      "the person will return to his place; will become rich; happy and free from diseases and will destroy his enemies.",
      "Gains, good health and the upper hand",
    ],
    [
      5,
      "the person will suffer from diseases and will be hindered from enjoying the company of an excellent wife.",
      "Low energy, and less ease at home",
    ],
    [6, "the person will suffer from diseases and from enemies.", "Low energy and some opposition"],
    [6, "the person will be freed from diseases, from enemies and from grief.", "Relief from worry, illness and rivals"],
    [6, "the person will suffer from the fatigues of foot-journey, […] from humility […]", "Tiring travel and a dented pride"],
    [6, "the person’s own beautiful wife will not be of use to him.", "Distance between partners"],
    [
      7,
      "the person will suffer from accidents, humility, diseases, mental pains and opposition.",
      "Go carefully; expect opposition and stress",
    ],
    [7, "the person will achieve great success and will gain his object.", "Success in what you set out to do"],
    [
      7,
      "the person will achieve success, will return to his place, will be respected, will become prosperous and will be freed from diseases.",
      "Success, respect and better health",
    ],
    [
      7,
      "the person will gain his object only by the adoption of just and proper means and not otherwise […]",
      "You get there only by fair means",
    ],
  ],
  Moon: [
    [8, "such person will get meals, excellent bed and clothes.", "Comfort, good food and rest"],
    [
      8,
      "the person will suffer loss of respectability and of wealth and will also suffer from obstacles.",
      "Obstacles; go easy on spending",
    ],
    [8, "the person will get clothes, women, and wealth in abundance.", "Gains and good company"],
    [8, "the person will have no liking for mountains and will be as cruel as a serpent.", "Short temper; watch your words"],
    [
      9,
      "such person will suffer from humility, diseases, pain of mind and obstacles in his path.",
      "Low mood and things in the way",
    ],
    [
      9,
      "the person will enjoy wealth, comfort and the ruin of his enemies and will be freed from diseases.",
      "Comfort, gains and wins over rivals",
    ],
    [
      9,
      "the person will enjoy a carriage, respectability, a good bed, good meals and wealth.",
      "Respect, comfort and pleasant travel",
    ],
    [9, "the person will live in fear of evils.", "Uneasy; avoid big risks"],
    [10, "such person will suffer from imprisonment, pain of mind, fatigue of body […]", "Feeling stuck, tired or worried"],
    [10, "the person’s orders will be carried out and he will succeed in his work.", "Work goes your way"],
    [10, "the person will enjoy prosperity, will get new friends and wealth.", "Gains and new friends"],
    [10, "he will suffer from injuries received from a bullock […]", "Take care of yourself; small injuries"],
  ],
  Mars: [
    [11, "such person will suffer from troubles.", "Troubles and friction"],
    [
      11,
      "the person will suffer from the king, from quarrels, from enemies and from disgrace.",
      "Arguments, and trouble with authority",
    ],
    [
      12,
      "his orders will be carried into effect, he will get wealth, blankets, metals, gems and the like.",
      "Your word carries; gains come",
    ],
    [13, "he will also suffer miseries through association with wicked men.", "Choose your company with care"],
    [
      14,
      "the person will suffer from enemies, diseases, fears and troublesome children and his appearance will become less bright.",
      "Opposition, worry and trouble with children",
    ],
    [
      15,
      "the person will be freed from enemies and quarrels; he will obtain gold, corals and copper and will lead an independent life.",
      "Free of quarrels; money and independence",
    ],
    [
      16,
      "the person will suffer from a quarrelsome wife, from diseases of the eye and from belly-ache.",
      "Arguments with your partner",
    ],
    [16, "there will be […] loss of wealth and of respectability […]", "Losses; protect your name and money"],
    [
      16,
      "the person will suffer disgrace and loss of wealth and the like; his gait will be slow and he will become weak.",
      "Slow going, with losses",
    ],
    [17, "the person will obtain much wealth […]", "Good for earning"],
    [17, "he will obtain success and renown and will rule over a province.", "Success and recognition"],
    [
      18,
      "the person will suffer from various expenses, troubles, diseases of the eye, from an angry wife […]",
      "Many expenses and tempers at home",
    ],
  ],
  Mercury: [
    [
      19,
      "such person will suffer loss of wealth caused by the advice of wicked men, by tale bearers, by imprisonment and quarrels.",
      "Bad advice and gossip can cost you",
    ],
    [20, "the person will suffer disgrace and gain success and wealth.", "Money comes, along with some embarrassment"],
    [
      20,
      "the person will get friends and will be afraid of troubles from the king and from his enemies […]",
      "New friends, but nervous about rivals",
    ],
    [21, "a person’s kinsmen and family will increase and there will be much gain.", "Family grows and gains come"],
    [
      21,
      "the person will quarrel with his wife and sons and will not enjoy the company of an excellent wife.",
      "Arguments with those close to you",
    ],
    [22, "the person will be liked by all and will gain renown.", "People like you; recognition"],
    [22, "person’s appearance will become less bright and there will be quarrels.", "Quarrels, and not at your best"],
    [
      22,
      "the person will get sons, success, cloths and wealth and will become happy and powerful.",
      "Success, money and happiness",
    ],
    [23, "the person will meet with obstacles to his work.", "Obstacles at work"],
    [
      23,
      "the person’s enemies will meet with ruin and the person will get wealth, will enjoy the company of his wife […]",
      "Rivals fall away; money and closeness",
    ],
    [
      24,
      "the person will get wealth, comfort, sons, women, friends and conveyance, will be happy and will receive good intelligence.",
      "Good news, friends and gains",
    ],
    [
      24,
      "the person will suffer disgrace from his enemies, will suffer from diseases and will not enjoy the company of a good wife.",
      "Rivals get the better of you; rest",
    ],
  ],
  Jupiter: [
    [
      25,
      "such person will lose his wealth and intelligence, will quit his place and will suffer from many quarrels.",
      "Poor judgment, moves and quarrels",
    ],
    [25, "the person will have no enemies and will enjoy wealth and women.", "Money, love and no rivals"],
    [26, "the person will quit his place and will meet with obstacles in his work.", "A change of place; work is blocked"],
    [
      26,
      "the person will suffer from troubles caused by his kinsmen, will become patient and resigned and will delight in nothing.",
      "Family troubles test your patience",
    ],
    [
      27,
      "the person will get servants, prosperity, sons, elephants, horses, bullocks, gold, towns, houses, women, cloths, gems and good qualities.",
      "A prosperous stretch: home, family and gains",
    ],
    [
      28,
      "the person will be so much afflicted at heart that he will take no delight in the agreeable faces of beautiful women, in the music of the peacock and the cuckoo […]",
      "Heavy-hearted; little gives joy",
    ],
    [
      29,
      "the person will enjoy a good bed, the company of an excellent woman, wealth, good meals, flowers, conveyance and the like and he will be of good speech and intelligence.",
      "Love, comfort and speaking well",
    ],
    [
      30,
      "the person will suffer from imprisonment, diseases, heavy grief, the fatigue of journey […]",
      "A heavy, tiring stretch",
    ],
    [
      30,
      "the person will become efficient at work and influential and he will get sons, success in work, wealth and grain.",
      "Success and influence at work",
    ],
    [31, "the person will quit his place and suffer loss of health and wealth.", "Changes at work; watch money and health"],
    [31, "the person will return to his country and will recover his health and wealth.", "Recovery of health and money"],
    [31, "the person will suffer grief in his return journey.", "Sorrow connected with travel"],
  ],
  Venus: [
    [
      32,
      "such person will enjoy excellent perfumes, flowers, cloths, houses, bed, meals and women.",
      "Pleasure, comfort and romance",
    ],
    [
      32,
      "the person will get sons, wealth, grain and presents from the king; will have a prosperous family, will enjoy flowers and gems and will be of bright appearance.",
      "Money, gifts and a happy family",
    ],
    [
      34,
      "the person will become influential, wealthy and respectable and will return to his place and will get cloths.",
      "Influence, respect and money",
    ],
    [34, "the person will get friends and will become greatly powerful.", "Friends and influence"],
    [
      35,
      "the person will become happy, will get kinsmen, sons, wealth and friends and will not suffer defeat by the enemy.",
      "Happiness, family and friends",
    ],
    [
      36,
      "the person will suffer disgrace, will be afflicted with diseases and will be exposed to danger.",
      "Embarrassment; take care",
    ],
    [36, "the person will suffer injuries through women.", "Trouble in relationships"],
    [36, "the person will get houses, articles of luxury and beautiful women.", "Property, luxuries and romance"],
    [37, "the person will become virtuous, happy and wealthy, and he will get plenty of cloths.", "Happy and well off"],
    [37, "the person will suffer disgrace and will also suffer from quarrels.", "Quarrels and embarrassment"],
    [38, "the person will get the wealth of his friends and will also get perfumes and cloths.", "Friends bring gains"],
    [38, "the person will get very few cloths.", "Small gains only"],
  ],
  Saturn: [
    [
      39,
      "will travel to foreign lands and live with his friends there; will suffer miseries, loss of wealth […] will suffer also from the fatigues of foot-journey and from humiliation […]",
      "Hard going: distance, losses and fatigue",
    ],
    [
      40,
      "the person will suffer loss of beauty and comfort, will become weak and will get wealth from other men and he will not enjoy this wealth long.",
      "Less comfort; money does not stay",
    ],
    [
      41,
      "He will become influential, happy, free from diseases and will become greatly powerful and will defeat his enemies in fight.",
      "A strong stretch: influence and wins",
    ],
    [
      42,
      "the person will be separated from his friends, wealth and wife and ever suspecting evil in everything will never feel happy.",
      "Distance from loved ones; suspicion",
    ],
    [
      43,
      "the person will be separated from his sons and wealth and will suffer from quarrels.",
      "Quarrels, and money slips away",
    ],
    [
      43,
      "the person will be freed from his enemies and diseases and will enjoy the company of women.",
      "Free of rivals and illness",
    ],
    [
      44,
      "the person will be separated from his wife and sons and will travel on foot in a pitiable condition.",
      "Time apart from family; hard travel",
    ],
    [
      44,
      "the person will be separated from his wife and sons and will travel on foot in a pitiable condition.",
      "Time apart from family; hard travel",
    ],
    [
      44,
      "will besides suffer from hatred, […] and in consequence will not properly observe the daily duties.",
      "Ill will; routines slip",
    ],
    [45, "the person will get work and will suffer loss of wealth, learning and fame.", "Work comes, but it costs you"],
    [45, "the person will become cruel and will get women and wealth.", "Gains, but a harder heart"],
    [45, "the person will suffer much grief.", "A sorrowful stretch"],
  ],
};

/** Stanza 4, with its closing line that every planet is benefic in the 11th. Venus is given there by its malefic signs. */
export const FAVOURABLE: Record<Transiting, number[]> = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
};

type From = Transiting | "Lagna";
/** Brihat Jataka 9.1 to 9.7: the good places of each planet, counted from each birth position. */
export const ASHTAKAVARGA: Record<Transiting, Record<From, number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Venus: [6, 7, 12],
    Jupiter: [5, 6, 9, 11],
    Moon: [3, 6, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Lagna: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Lagna: [3, 6, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Sun: [3, 6, 7, 8, 10, 11],
    Saturn: [3, 5, 6, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Lagna: [1, 3, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 11],
    Venus: [6, 8, 11, 12],
    Jupiter: [6, 10, 11, 12],
  },
  Mercury: {
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Jupiter: [6, 8, 11, 12],
    Sun: [5, 6, 9, 11, 12],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Saturn: [3, 5, 6, 12],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Lagna: [1, 2, 3, 4, 5, 8, 9, 11],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Sun: [8, 11, 12],
    Jupiter: [5, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 11],
    Mars: [3, 5, 6, 9, 11, 12],
  },
  Saturn: {
    Saturn: [3, 5, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Lagna: [1, 3, 4, 6, 10, 11],
    Mercury: [6, 8, 9, 10, 11, 12],
    Moon: [3, 6, 11],
    Venus: [6, 11, 12],
    Jupiter: [5, 6, 11, 12],
  },
};
