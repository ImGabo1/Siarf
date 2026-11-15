import { useEffect, useState, type FormEvent } from 'react';
import { despertarServidor, mensajeError } from '../api';
import { useAuth } from '../auth';
import { BotonTema } from '../tema';
import { ErrorMsg, IconoMarca } from '../ui';

const BENEFICIOS = [
  'Orientación clínica explicable',
  'Una sola cola paciente-médico',
  'Simulación de flujo y capacidad',
];

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Despierta el servidor y la base apenas se abre la página.
  useEffect(() => {
    void despertarServidor();
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <div className="aurora" aria-hidden="true">
        <span className="aurora-onda aurora-1" />
        <span className="aurora-onda aurora-2" />
        <span className="aurora-onda aurora-3" />
        <span className="aurora-onda aurora-4" />
        <span className="aurora-onda aurora-5" />
        <span className="aurora-velo" />
      </div>

      <div className="login-tema">
        <BotonTema />
      </div>

      <div className="login-capsula">
        <aside className="login-capsula-marca">
          <span className="login-logo" aria-hidden="true">
            <IconoMarca tam={30} />
          </span>
          <h1>SIARF</h1>
          <p>Gestión clínica inteligente</p>

          <span className="login-capsula-linea" aria-hidden="true">
            <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
          </span>

          <ul className="login-beneficios-mini">
            {BENEFICIOS.map((b) => (
              <li key={b}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" />
                </svg>
                {b}
              </li>
            ))}
          </ul>
        </aside>

        <section className="login-capsula-form">
          <header className="login-form-cab">
            <p className="login-eyebrow">Acceso del personal</p>
            <h2>Iniciar sesión</h2>
            <p className="muted">Ingrese con su cuenta institucional para abrir la jornada.</p>
          </header>

          <form className="login-form" onSubmit={enviar} aria-busy={enviando}>
            <label>
              Correo electrónico
              <span className="campo-icono">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  placeholder="nombre@hospital.com"
                  autoFocus
                  required
                />
              </span>
            </label>

            <label>
              Contraseña
              <span className="campo-password">
                <input
                  type={verClave ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="ojo"
                  onClick={() => setVerClave((v) => !v)}
                  aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  title={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {verClave ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <path d="m1 1 22 22" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </span>
            </label>

            <ErrorMsg texto={error} />

            <button className="primario login-entrar" disabled={enviando}>
              {enviando ? 'Conectando…' : 'Entrar al sistema'}
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>

            {enviando && (
              <p className="muted pequeno" role="status">
                Si el servidor estaba inactivo puede tardar hasta un minuto en responder.
              </p>
            )}

            <p className="login-seguro">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              Acceso protegido por rol. Use datos ficticios en demostraciones.
            </p>
          </form>
        </section>
      </div>

      <p className="login-pie">SIARF · Proyecto académico · Recepción, sistema experto y simulación</p>
    </main>
  );
}
