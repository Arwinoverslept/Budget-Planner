import { useState } from 'react'
import Icon from './Icon'
import { cn } from '@/utils'

/**
 * Simple tag input: type a tag and press Enter/comma to add it as a chip;
 * click × or press Backspace on an empty field to remove. Controlled via
 * `value` (string[]) + `onChange`.
 */
export default function TagInput({ label, value = [], onChange, placeholder = 'Add a tag…' }) {
  const [draft, setDraft] = useState('')

  const addTag = (raw) => {
    const tag = raw.trim().replace(/,$/, '')
    if (tag && !value.includes(tag)) onChange([...value, tag])
    setDraft('')
  }

  const removeTag = (tag) => onChange(value.filter((t) => t !== tag))

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(draft)
    } else if (e.key === 'Backspace' && !draft && value.length) {
      removeTag(value[value.length - 1])
    }
  }

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">{label}</label>}
      <div
        className={cn(
          'flex flex-wrap items-center gap-1.5 min-h-10 px-2 py-1.5 rounded-xl border',
          'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900',
          'focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-brand-500',
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
          >
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="hover:text-danger" aria-label={`Remove ${tag}`}>
              <Icon name="X" size={12} />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft && addTag(draft)}
          placeholder={value.length ? '' : placeholder}
          className="flex-1 min-w-[80px] bg-transparent text-sm outline-none py-0.5"
        />
      </div>
    </div>
  )
}
