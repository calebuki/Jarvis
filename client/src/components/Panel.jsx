import clsx from 'clsx';

export default function Panel({ title, subtitle, actions, children, className }) {
  return (
    <section className={clsx('glass rounded-2xl p-5 md:p-6 animate-rise', className)}>
      {(title || actions) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title ? <h2 className="font-display text-lg font-semibold text-slate-100">{title}</h2> : null}
            {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
          </div>
          {actions ? <div>{actions}</div> : null}
        </header>
      )}
      {children}
    </section>
  );
}
