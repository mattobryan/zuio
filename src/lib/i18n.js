// src/lib/i18n.js
// ─────────────────────────────────────────────────────────────────────────────
// Internationalization — English & Swahili
// ─────────────────────────────────────────────────────────────────────────────

export const TRANSLATIONS = {
  en: {
    // Home
    'play': 'CHEZA — PLAY',
    'howToPlay': '📖 JINSI YA KUCHEZA — HOW TO PLAY',
    'admin': '🔐 ADMIN',
    'subtitle': 'Sema bila maneno marufuku.',
    'deck': 'Kenyan word game',

    // Setup
    'teamName': 'Team Name',
    'team1': 'Team 1',
    'team2': 'Team 2',
    'targetScore': 'Target Score',
    'category': 'Category (Optional)',
    'allCategories': 'All Categories',
    'start': 'START GAME',

    // PreTurn
    'turnFor': 'ZAMU YA — TURN FOR',
    'anza': 'ANZA ZAMU — START TURN',
    'round': 'Round',
    'winCondition': 'First to {{target}} points wins',
    'passPhone': 'Pass phone to {{team}}',
    'ready': 'NIKO TAYARI — I\'M READY →',

    // ActiveTurn
    'correct': '✓ SAHIHI — CORRECT',
    'buzz': '✗ JINGA — WRONG (said taboo)',
    'skip': '⏭️ SKIP',
    'points': 'Points',

    // Rules
    'rule1': 'Describe the Kenyan word without saying the 5 forbidden words',
    'rule2': '✓ Checkmark: Team guessed correctly (+1)',
    'rule3': '✗ X-button: You said a forbidden word (-1)',
    'rule4': '⏭️ Skip: Skip to next card (0 penalty)',
    'rule5': 'First team to {{target}} wins!',

    // GameOver
    'gameOver': 'MCHEZO UMEKWISHA — GAME OVER',
    'winner': '{{team}} WINS!',
    'finalScore': 'Final Score',
    'playAgain': 'CHEZA TENA — PLAY AGAIN',

    // Admin
    'adminPassword': 'Admin Password',
    'login': 'LOGIN',
    'wordBank': 'Word Bank',
    'addWord': 'Add Word',
    'logout': 'LOGOUT',
  },
  sw: {
    // Home
    'play': 'CHEZA — CHEZA',
    'howToPlay': '📖 JINSI YA KUCHEZA',
    'admin': '🔐 ADMIN',
    'subtitle': 'Sema bila maneno marufuku.',
    'deck': 'Mchezo wa maneno Kenyan',

    // Setup
    'teamName': 'Jina la Timu',
    'team1': 'Timu 1',
    'team2': 'Timu 2',
    'targetScore': 'Alama za Lengo',
    'category': 'Kategoria (Si Lazima)',
    'allCategories': 'Kategoria Zote',
    'start': 'ANZA MCHEZO',

    // PreTurn
    'turnFor': 'ZAMU YA',
    'anza': 'ANZA ZAMU — ANZA TURN',
    'round': 'Raundi',
    'winCondition': 'Timu ya kwanza kufika {{target}} pointi huvuta',
    'passPhone': 'Pasha simu kwa {{team}}',
    'ready': 'NIKO TAYARI → ',

    // ActiveTurn
    'correct': '✓ SAHIHI — SAWA',
    'buzz': '✗ JINGA — KOSA (ukaita maneno marufuku)',
    'skip': '⏭️ SKIP',
    'points': 'Pointi',

    // Rules
    'rule1': 'Eleza neno la Kenyan bila kusema maneno 5 marufuku',
    'rule2': '✓ Alama: Timu ilihesabu sawa (+1)',
    'rule3': '✗ X-kitufe: Ulisema neno marufuku (-1)',
    'rule4': '⏭️ Skip: Ruka kwa kadi inayofuata (bila adhabu)',
    'rule5': 'Timu ya kwanza kufika {{target}} huvuta!',

    // GameOver
    'gameOver': 'MCHEZO UMEKWISHA',
    'winner': '{{team}} HUVUTA!',
    'finalScore': 'Alama za Mwisho',
    'playAgain': 'CHEZA TENA',

    // Admin
    'adminPassword': 'Neno la Siri la Admin',
    'login': 'INGIA',
    'wordBank': 'Benki ya Maneno',
    'addWord': 'Ongeza Neno',
    'logout': 'TOKA',
  },
}

export const t = (key, lang = 'en', vars = {}) => {
  let text = TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key
  
  // Replace variables: {{target}} → value
  Object.entries(vars).forEach(([k, v]) => {
    text = text.replace(`{{${k}}}`, v)
  })
  
  return text
}
