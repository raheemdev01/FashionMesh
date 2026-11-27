import { GENDERS, useGender } from '../context/GenderContext.jsx'

export default function GenderToggle({ showHint = true, label = 'Shopping for', onChange, activeId }) {
  const { gender, setGender } = useGender()
  const current = activeId === null ? null : activeId || gender
  const active = GENDERS.find((g) => g.id === current)

  return (
    <div className="gender-toggle-wrap">
      <div className="gender-toggle" role="group" aria-label="Shop by gender">
        <span className="gender-toggle__label">{label}</span>
        {GENDERS.map(({ id, label: name }) => {
          const isOn = id === current
          return (
            <button
              key={id}
              type="button"
              className={`gender-toggle__btn ${isOn ? 'is-on' : ''}`}
              aria-pressed={isOn}
              onClick={() => {
                setGender(id)
                onChange?.(id)
              }}
            >
              <span className="gender-toggle__dot" aria-hidden="true" />
              {name}
            </button>
          )
        })}
      </div>
      {showHint && (
        <p className="gender-toggle__hint">
          Showing <strong>{active?.label}</strong> styles — your choice stays with you across
          Discover.
        </p>
      )}
    </div>
  )
}
