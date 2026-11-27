/** Shared look for text inputs, selects and textareas (mockup: input, select, textarea; focus = primary border + soft ring). */
export const controlClasses =
  'w-full rounded-control border border-input-border bg-input px-3 py-2 text-body text-ink transition-[border-color,box-shadow] ' +
  'placeholder:text-muted focus:border-primary focus:shadow-focus focus:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-45 aria-[invalid=true]:border-danger';
