// src/components/HowToPlay.jsx
import { COLORS, CATEGORIES } from '../lib/design'
import { t } from '../lib/i18n'
import { BackBtn, Btn } from './Shared'

export default function HowToPlay({ onBack, lang = 'en' }) {

  // The example card shown in the guide
  const exampleCard = {
    category: 'Food & Drink',
    catColor:  COLORS.cat['Food & Drink'],
    word:      'SUKUMA WIKI',
    taboo:     ['KALE', 'GREEN', 'VEGETABLE', 'WEEK', 'COLLARD'],
  }

  const steps = [
    {
      sw:   'Gawanya Timu',
      en:   'Divide into Teams',
      body: 'Split into two teams. Agree on a target score — 20 points is good for a standard game, 30 for a longer session.',
    },
    {
      sw:   'Mchezaji wa Kidokezo',
      en:   'The Clue Giver',
      body: 'One person per turn holds the device and gives clues. Everyone else on the team shouts guesses freely — no single designated guesser.',
    },
    {
      sw:   'Angalia Kadi',
      en:   'Read the Card',
      body: 'Tap ANZA ZAMU. You see a target word at the top and 5 forbidden words below. You cannot say ANY of them.',
    },
    {
      sw:   'Toa Kidokezo',
      en:   'Give Clues — 60 Seconds',
      body: 'Describe the target using examples, Swahili, context, gestures — anything except the forbidden words.',
    },
    {
      sw:   'Pointi',
      en:   'Scoring',
      body: '✓ Correct = +1 point. ✗ Taboo violation (honor system) = −1 point. RUKA/Skip = 0 points. First team to the target score wins.',
    },
  ]

  return (
    <div style={{ padding: '32px 0' }}>
      <BackBtn onClick={onBack} />
      <h2 style={{ fontSize: 26, fontWeight: 900, marginBottom: 4 }}>
        {lang === 'sw' ? 'JINSI YA KUCHEZA' : 'HOW TO PLAY'}
      </h2>
      <p style={{ color: COLORS.muted, fontSize: 13, marginBottom: 28 }}>
        {lang === 'sw' ? t('howToPlay', lang) : t('howToPlay', lang)}
      </p>

      {/* ── Example card ── */}
      <div style={{
        background:   exampleCard.catColor,
        borderRadius: '16px 16px 0 0',
        padding:      '7px 18px',
        display:      'flex',
        justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: '#fff' }}>
          {exampleCard.category.toUpperCase()} — {lang === 'sw' ? 'MFANO' : 'EXAMPLE'}
        </span>
      </div>
      <div style={{
        background:    COLORS.cardBg,
        border:        `2px solid ${COLORS.border}`,
        borderTop:     'none',
        borderRadius:  '0 0 16px 16px',
        marginBottom:  20,
      }}>
        <div style={{ padding: '24px 20px 12px', textAlign: 'center' }}>
          <div style={{
            fontFamily:    "'Bebas Neue', 'Trebuchet MS', sans-serif",
            fontSize:      38,
            fontWeight:    900,
            letterSpacing: '-1px',
          }}>
            {exampleCard.word}
          </div>
        </div>
        <div style={{ height: 2, background: COLORS.red, margin: '0 20px 12px' }} />
        <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {exampleCard.taboo.map(t => (
            <div key={t} style={{
              background:  COLORS.panel,
              borderRadius: 8,
              padding:     '9px 14px',
              display:     'flex',
              gap:         10,
              alignItems:  'center',
            }}>
              <span style={{ color: COLORS.red, fontWeight: 900 }}>✗</span>
              <span style={{ fontSize: 14, letterSpacing: 1, color: '#aaa', textTransform: 'uppercase' }}>{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Good vs Bad clue ── */}
      <div style={{ background: '#0f1a0f', border: '1px solid #1a3a1a', borderRadius: 12, padding: 16, marginBottom: 24 }}>
        <p style={{ color: COLORS.green, fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
          ✓ {lang === 'sw' ? 'KIDOKEZO NZURI' : 'GOOD CLUE'}
        </p>
        <p style={{ color: '#ccc', fontSize: 14, fontStyle: 'italic', marginBottom: 10 }}>
          {lang === 'sw' 
            ? '"Unaikata na kisu, unaipika na nyanya, mama anaitengeneza kila siku"'
            : '"Cut with knife, cooked with tomato, mom makes it every day"'
          }
        </p>
        <p style={{ color: COLORS.red, fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
          ✗ {lang === 'sw' ? 'KIDOKEZO MBAYA' : 'BAD CLUE'}
        </p>
        <p style={{ color: '#777', fontSize: 14, fontStyle: 'italic' }}>
          {lang === 'sw'
            ? '"Ni mboga nyinyi" — ina neno marufuku "mboga" na "nyinyi"'
            : 'Says forbidden words like "vegetable" or has the word from the card'
          }
        </p>
      </div>

      {/* ── Steps ── */}
      {steps.map((step, i) => (
        <div key={i} style={{
          background:    COLORS.cardBg,
          borderRadius:  12,
          padding:       '16px 18px',
          marginBottom:  10,
          display:       'flex',
          gap:           14,
          alignItems:    'flex-start',
        }}>
          <span style={{
            background:     COLORS.green,
            color:          '#fff',
            borderRadius:   '50%',
            width:          26, height: 26,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            fontSize:       13,
            fontWeight:     900,
            flexShrink:     0,
          }}>{i + 1}</span>
          <div>
            <p style={{ fontWeight: 900, fontSize: 15 }}>{lang === 'sw' ? step.sw : step.en}</p>
            <p style={{ color: COLORS.muted, fontSize: 12, marginBottom: 4 }}>
              {lang === 'en' ? step.sw : step.en}
            </p>
            <p style={{ color: '#aaa', fontSize: 14, lineHeight: 1.55 }}>{step.body}</p>
          </div>
        </div>
      ))}

      <div style={{ marginTop: 24 }}>
        <Btn onClick={onBack}>
          ← {lang === 'sw' ? 'RUDI' : 'BACK'}
        </Btn>
      </div>
    </div>
  )
}
