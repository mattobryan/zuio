// src/components/TurnSummary.jsx
import { COLORS } from '../lib/design'
import { Btn, ScoreRow } from './Shared'

export default function TurnSummary({ teamName, roundScore, scores, target, isGameOver, onNext, lang = 'en' }) {
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
  return (
    <div style={{ textAlign: 'center', padding: '50px 0' }}>
      <div style={{ fontSize: 48, marginBottom: 10 }}>🎯</div>
      <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 4 }}>
        {lang === 'sw' ? 'ZAMU IMEKWISHA!' : 'TURN SUMMARY'}
      </h2>
      <p style={{ color: COLORS.muted, marginBottom: 28, fontSize: 15 }}>
        {teamName} {lang === 'sw' ? 'got' : 'got'}{' '}
        <span style={{ color: COLORS.green, fontWeight: 900 }}>
          {roundScore} {lang === 'sw' ? 'pointi' : 'point'}{roundScore !== 1 ? (lang === 'sw' ? '' : 's') : ''}
        </span>{' '}
        {lang === 'sw' ? 'this turn' : 'this turn'}
      </p>

      <div style={{ background: COLORS.cardBg, borderRadius: 16, padding: '4px 20px 16px', marginBottom: 28 }}>
        {sorted.map(([name, score], i) => (
          <ScoreRow key={name} name={name} score={score}
            highlight={name === teamName} isLast={i === sorted.length - 1} />
        ))}
        {/* Target progress */}
        <div style={{ marginTop: 12 }}>
          <div style={{ height: 4, background: '#1a1a1a', borderRadius: 4 }}>
            <div style={{
              height: '100%', borderRadius: 4, background: COLORS.green,
              width: `${Math.min(100, (sorted[0][1] / target) * 100)}%`,
              transition: 'width 0.5s',
            }} />
          </div>
          <p style={{ color: '#2a2a2a', fontSize: 11, marginTop: 4 }}>
            {lang === 'sw' ? 'Target' : 'Target'}: {target} {lang === 'sw' ? 'pointi' : 'points'}
          </p>
        </div>
      </div>

      {isGameOver && (
        <p style={{ color: COLORS.red, fontWeight: 700, marginBottom: 16, fontSize: 14 }}>
          🏆 {lang === 'sw' ? 'LENGO LIMEFIKIA!' : 'TARGET REACHED!'}
        </p>
      )}

      <Btn color={isGameOver ? COLORS.red : COLORS.green} onClick={onNext}>
        {isGameOver 
          ? (lang === 'sw' ? 'TAZAMA MATOKEO' : 'SEE RESULTS')
          : (lang === 'sw' ? 'ZAMU INAYOFUATA' : 'NEXT TURN')
        }
      </Btn>
    </div>
  )
}
