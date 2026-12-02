/**
 * Proposta visual KODEX (não é o logotipo oficial da PruMar).
 * O símbolo une o prumo, ferramenta de alinhamento vertical da construção,
 * à linha do mar. Substituir pelo logotipo oficial na implantação.
 */
export function Simbolo({ className = '', tom = 'escuro' }: { className?: string; tom?: 'claro' | 'escuro' }) {
  const cor = tom === 'claro' ? '#F8F7F3' : '#18343D'
  return (
    <svg viewBox="0 0 28 32" className={className} aria-hidden="true">
      <g fill="none" stroke={cor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2.5v8" />
        <path d="M9.5 11.5h9L14 21.5z" fill={cor} />
        <path d="M2 27c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0 4 1.6 6 0" stroke="#BAA98A" />
      </g>
    </svg>
  )
}

export function Logo({ tom = 'escuro', className = '' }: { tom?: 'claro' | 'escuro'; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Simbolo tom={tom} className="h-8 w-7 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={`wordmark text-[1.0625rem] ${tom === 'claro' ? 'text-branco' : 'text-petroleo'}`}>PRUMAR</span>{' '}
        <span className={`mt-1 text-[0.625rem] tracking-[0.04em] ${tom === 'claro' ? 'text-branco/70' : 'text-grafite-600'}`}>
          Negócios Imobiliários
        </span>
      </span>
    </span>
  )
}
