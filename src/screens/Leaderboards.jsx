import { GraduationCap, Trophy, Users } from 'lucide-react';
import { useRef } from 'react';
import Button from '../components/Button.jsx';
import { SectionLabel } from '../components/Decor.jsx';
import Screen from '../components/Screen.jsx';
import {
  LEADERBOARD_PERIOD,
  SAMPLE_FRIENDS,
  SAMPLE_UNIVERSITIES,
  YOU_BASE_SCORE,
  rankEntries,
} from '../data/leaderboards.js';
import { formatNumber } from '../state/format.js';

const TABS = [
  { id: 'universities', label: 'Universities', icon: GraduationCap },
  { id: 'friends', label: 'Friends', icon: Users },
];

function initials(name) {
  return name
    .replace(/[^A-Za-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function Row({ entry, unit, kind }) {
  return (
    <li className={`lb-row ${entry.isYou ? 'is-you' : ''} ${entry.rank <= 3 ? `is-top is-top-${entry.rank}` : ''}`}>
      <span className="lb-row__rank" aria-label={`Rank ${entry.rank}`}>
        {entry.rank}
      </span>
      <span className="lb-row__avatar" aria-hidden="true">
        {kind === 'universities' ? <GraduationCap size={20} strokeWidth={2.4} /> : entry.isYou ? 'You' : initials(entry.name)}
      </span>
      <span className="lb-row__name">{entry.isYou ? 'You' : entry.name}</span>
      <span className="lb-row__score">
        {formatNumber(entry.score)}
        <span className="lb-row__unit">{unit}</span>
      </span>
    </li>
  );
}

export default function Leaderboards({ tab, onTabChange, reclaimedMinutes, onBack, onTakeChallenge }) {
  const tabRefs = useRef({});
  const isFriends = tab === 'friends';

  const you = { id: 'you', name: 'You', score: YOU_BASE_SCORE + reclaimedMinutes, isYou: true };
  const entries = isFriends ? rankEntries([...SAMPLE_FRIENDS, you]) : rankEntries(SAMPLE_UNIVERSITIES);
  const yourRank = isFriends ? entries.find((e) => e.isYou).rank : null;
  const leader = entries[0];

  // Arrow keys move between tabs (standard tablist behaviour).
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const idx = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(idx + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length];
    onTabChange(next.id);
    tabRefs.current[next.id]?.focus();
  };

  return (
    <Screen onBack={onBack} footer={<Button onClick={onTakeChallenge}>Take the Challenge</Button>}>
      <SectionLabel num="04">Leaderboards</SectionLabel>
      <h1 className="title-lg">
        Who’s taking time <span className="hl">back?</span>
      </h1>

      <div className="segmented" role="tablist" aria-label="Leaderboard type" onKeyDown={onKeyDown}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`lb-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="lb-panel"
            tabIndex={tab === id ? 0 : -1}
            className={`segmented__btn ${tab === id ? 'is-active' : ''}`}
            onClick={() => onTabChange(id)}
          >
            <Icon size={18} strokeWidth={2.4} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <section id="lb-panel" role="tabpanel" aria-labelledby={`lb-tab-${tab}`} className="lb">
        <div className="lb-summary card">
          <Trophy size={26} strokeWidth={2.4} aria-hidden="true" />
          <div>
            {isFriends ? (
              <>
                <p className="lb-summary__big">You’re #{yourRank} of {entries.length}</p>
                <p className="tiny muted">
                  {reclaimedMinutes > 0
                    ? `Including the ${formatNumber(reclaimedMinutes)} min you reclaimed today.`
                    : 'Finish a challenge to climb the board.'}
                </p>
              </>
            ) : (
              <>
                <p className="lb-summary__big">{leader.name} leads</p>
                <p className="tiny muted">Total minutes reclaimed by each university’s players.</p>
              </>
            )}
          </div>
        </div>

        <div className="lb-head">
          <span>
            {isFriends ? 'You & friends' : 'Universities'} <span className="lb-sample">Sample data</span>
          </span>
          <span>{LEADERBOARD_PERIOD} · mins</span>
        </div>

        <ol className="lb-list" key={tab}>
          {entries.map((e) => (
            <Row key={e.id} entry={e} unit="min" kind={tab} />
          ))}
        </ol>

        <p className="note">
          <span>
            <strong>Sample data.</strong> These names and scores are illustrative for the demo, not real results.
          </span>
        </p>
      </section>
    </Screen>
  );
}
