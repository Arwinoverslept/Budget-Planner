import Icon from './Icon'

/**
 * Temporary scaffold shown on pages we haven't built yet.
 * Gives each route a real, styled presence so navigation is verifiable.
 * Replaced feature-by-feature in the coming steps.
 */
export default function PagePlaceholder({ icon, title, description, comingIn }) {
  return (
    <div className="grid place-items-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <span className="inline-grid place-items-center w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-300 mb-4">
          <Icon name={icon} size={30} />
        </span>
        <h2 className="text-xl font-semibold mb-2">{title}</h2>
        <p className="text-slate-500 dark:text-slate-400">{description}</p>
        {comingIn && (
          <span className="inline-block mt-4 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            Coming in {comingIn}
          </span>
        )}
      </div>
    </div>
  )
}
