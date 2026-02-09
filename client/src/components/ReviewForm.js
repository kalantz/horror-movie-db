import React, { useState } from 'react';

const CORE_CATEGORIES = [
  { name: 'acting', label: 'Acting', description: 'Performances and believability.' },
  { name: 'writing', label: 'Writing', description: 'Dialogue and scene crafting.' },
  { name: 'plot', label: 'Plot', description: 'Story structure and coherence.' },
  { name: 'music', label: 'Music', description: 'Score and musical choices.' },
  { name: 'cinematography', label: 'Cinematography', description: 'Camera framing and movement.' },
  { name: 'mood', label: 'Mood/Ambiance', description: 'Atmosphere and tone.' },
  { name: 'direction', label: 'Direction', description: 'Creative vision and staging.' },
  { name: 'pacing', label: 'Pacing', description: 'Momentum and scene timing.' },
  { name: 'editing', label: 'Editing', description: 'Rhythm, clarity, and continuity.' },
  { name: 'lighting', label: 'Lighting', description: 'Use of shadows and color.' },
  { name: 'sound_design', label: 'Sound Design', description: 'Effects, mixing, spatial audio.' },
  { name: 'production_design', label: 'Production Design', description: 'Sets, props, world-building.' },
];

const HORROR_CATEGORIES = [
  { name: 'tension', label: 'Tension', description: 'Sustained dread and release.' },
  { name: 'scares', label: 'Scares', description: 'Effectiveness of scare sequences.' },
  { name: 'gore', label: 'Gore/Intensity', description: 'Impact and appropriateness of gore.' },
  { name: 'originality', label: 'Originality', description: 'Freshness of concept and execution.' },
  { name: 'character_development', label: 'Character Development', description: 'Depth and arcs of characters.' },
  { name: 'creature_design', label: 'Creature/Monster Design', description: 'Look, movement, and believability.' },
  { name: 'ending', label: 'Ending', description: 'Payoff, coherence, and satisfaction.' },
];

const ALL_CATEGORIES = [...CORE_CATEGORIES, ...HORROR_CATEGORIES];

export default function ReviewForm({ onSubmit, submitting }) {
  const [categories, setCategories] = useState(
    ALL_CATEGORIES.map(c => ({ name: c.name, rating: 3, comment: '' }))
  );
  const [overallComment, setOverallComment] = useState('');
  const [expandedSections, setExpandedSections] = useState({ core: true, horror: false });

  const setCategoryValue = (name, key, value) => {
    setCategories(prev => prev.map(c => c.name === name ? { ...c, [key]: value } : c));
  };

  const average = () => {
    const avg = categories.reduce((sum, c) => sum + Number(c.rating || 0), 0) / categories.length;
    return Number(avg.toFixed(1));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ categories, overall_comment: overallComment });
  };

  const toggleSection = (key) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const StarRating = ({ value, onChange, idPrefix }) => {
    const stars = [1,2,3,4,5];
    return (
      <div className="star-input" role="radiogroup" aria-label="Rating">
        {stars.map((s) => (
          <button
            key={`${idPrefix}-star-${s}`}
            type="button"
            className="star-button"
            aria-pressed={value === s}
            onClick={() => onChange(s)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(5, value + 1));
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(1, value - 1));
            }}
            title={`${s} star${s>1?'s':''}`}
          >
            <span className={s <= value ? 'star filled' : 'star'}>★</span>
          </button>
        ))}
        <span className="star-scale" style={{ marginLeft: '0.5rem' }}>{value}/5</span>
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="review-form detailed">
      <div className="form-grid">
        <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0 }}>Core Filmmaking</h3>
          <button type="button" className="btn btn-secondary" onClick={() => toggleSection('core')}>
            {expandedSections.core ? 'Collapse' : 'Expand'}
          </button>
        </div>
        {expandedSections.core && CORE_CATEGORIES.map(cat => {
          const current = categories.find(c => c.name === cat.name);
          return (
            <div key={cat.name} className="category-block">
              <label className="category-label">{cat.label}</label>
              <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>{cat.description}</div>
              <StarRating
                value={current.rating}
                onChange={(val) => setCategoryValue(cat.name, 'rating', val)}
                idPrefix={`core-${cat.name}`}
              />
              <textarea
                placeholder={`Comments on ${cat.label} (optional)`}
                value={current.comment}
                onChange={(e) => setCategoryValue(cat.name, 'comment', e.target.value)}
                className="form-textarea"
              />
            </div>
          );
        })}

        <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' }}>
          <h3 style={{ margin: 0 }}>Horror-Specific</h3>
          <button type="button" className="btn btn-secondary" onClick={() => toggleSection('horror')}>
            {expandedSections.horror ? 'Collapse' : 'Expand'}
          </button>
        </div>
        {expandedSections.horror && HORROR_CATEGORIES.map(cat => {
          const current = categories.find(c => c.name === cat.name);
          return (
            <div key={cat.name} className="category-block">
              <label className="category-label">{cat.label}</label>
              <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.25rem' }}>{cat.description}</div>
              <StarRating
                value={current.rating}
                onChange={(val) => setCategoryValue(cat.name, 'rating', val)}
                idPrefix={`horror-${cat.name}`}
              />
              <textarea
                placeholder={`Comments on ${cat.label} (optional)`}
                value={current.comment}
                onChange={(e) => setCategoryValue(cat.name, 'comment', e.target.value)}
                className="form-textarea"
              />
            </div>
          );
        })}
      </div>

      <div className="overall-block">
        <div className="overall-row">
          <span className="detail-label">Overall (avg):</span>
          <span className="overall-rating">{average()}/5</span>
        </div>
        <textarea
          placeholder="Overall comments (optional)"
          value={overallComment}
          onChange={(e) => setOverallComment(e.target.value)}
          className="form-textarea"
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}
