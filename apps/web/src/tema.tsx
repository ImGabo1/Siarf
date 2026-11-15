import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Tema = 'claro' | 'oscuro';

const CLAVE = 'siarf_tema';

interface TemaContexto {
  tema: Tema;
  alternar: () => void;
  setTema: (tema: Tema) => void;
}

const Ctx = createContext<TemaContexto | null>(null);

function temaInicial(): Tema {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    /* sin almacenamiento disponible */
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'oscuro';
  }
  return 'claro';
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.tema = tema;
    root.style.colorScheme = tema;
    try {
      localStorage.setItem(CLAVE, tema);
    } catch {
      /* sin almacenamiento disponible */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tema === 'oscuro' ? '#08131f' : '#f4f8fb');
  }, [tema]);

  const alternar = useCallback(() => {
    setTema((actual) => (actual === 'claro' ? 'oscuro' : 'claro'));
  }, []);

  const valor = useMemo(() => ({ tema, alternar, setTema }), [tema, alternar]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useTema() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTema debe usarse dentro de TemaProvider');
  return ctx;
}

/** Botón compacto de tema con icono de sol/luna. */
export function BotonTema({ className }: { className?: string }) {
  const { tema, alternar } = useTema();
  const oscuro = tema === 'oscuro';

  return (
    <button
      type="button"
      className={`boton-tema${className ? ` ${className}` : ''}`}
      onClick={alternar}
      aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
      title={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
      aria-pressed={oscuro}
    >
      {oscuro ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.8A8.6 8.6 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8Z" />
        </svg>
      )}
    </button>
  );
}
