import { useT } from '../i18n'

const modes = ['conventional', 'electrons', 'both'] as const
export type FlowMode = (typeof modes)[number]

export function FlowControl({ value, onChange }: { value: FlowMode; onChange: (mode: FlowMode) => void }) {
  const { t } = useT()
  return (
    <div className="seg flow-control" role="group" aria-label={t('flow.view')}>
      {modes.map((mode) => (
        <button
          key={mode}
          type="button"
          className={value === mode ? 'active' : ''}
          aria-pressed={value === mode}
          onClick={() => onChange(mode)}
        >
          <span className="flow-key" aria-hidden="true">
            {mode !== 'electrons' && <span>+</span>}
            {mode !== 'conventional' && <span className="electron">−</span>}
          </span>
          {t(`flow.${mode}`)}
        </button>
      ))}
    </div>
  )
}
