import { useMemo } from 'react';
import { reconstruirEstado, type EventoSim, type PacienteEnEscena, type SimConfig } from '@siarf/sim';

interface Props {
  config: SimConfig;
  timeline: EventoSim[];
  /** Minuto simulado que se dibuja. */
  t: number;
}

/** Silueta de paciente usada en colas y cabinas. */
function SiluetaPaciente({ urgente }: { urgente: boolean }) {
  return (
    <span
      className={`silueta-paciente${urgente ? ' urgente' : ''}`}
      title={urgente ? 'Paciente urgente' : 'Paciente'}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="7" r="3.6" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0Z" />
      </svg>
    </span>
  );
}

function IconoEspecialidad({ codigo }: { codigo: string }) {
  if (codigo === 'cardiologia') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
      </svg>
    );
  }
  if (codigo === 'pediatria') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21a7 7 0 0 1 14 0M9 8h.01M15 8h.01" />
      </svg>
    );
  }
  if (codigo === 'neurologia') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 3a3 3 0 0 0-3 3v1a3 3 0 0 0-1 5.8V15a3 3 0 0 0 3 3h1v2M15 3a3 3 0 0 1 3 3v1a3 3 0 0 1 1 5.8V15a3 3 0 0 1-3 3h-1v2M9 3h6M8 9h8M9 15h6" />
      </svg>
    );
  }
  if (codigo === 'traumatologia') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m14.5 3.5 6 6M3.5 14.5l6 6M6 6l12 12M9.5 20.5l11-11" />
      </svg>
    );
  }
  if (codigo === 'emergencia') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v18M3 12h18" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12h3.5l2.2-5.5L13 17.5l2.3-5.5H21" />
    </svg>
  );
}

/**
 * Mapa de flujo del hospital: recepción conectada con cada especialidad.
 * Cabinas ocupadas muestran el avance de la consulta (calculado desde la
 * línea de tiempo) y las salas de espera usan siluetas de paciente.
 */
export function Plano({ config, timeline, t }: Props) {
  const escena = useMemo(() => reconstruirEstado(timeline, t), [timeline, t]);

  /** Avance 0..1 de cada consulta en curso, a partir del inicio y el fin reales. */
  const progreso = useMemo(() => {
    const inicio = new Map<number, number>();
    for (const ev of timeline) {
      if (ev.t > t) break;
      if (ev.tipo === 'inicio_consulta') inicio.set(ev.pacienteId, ev.t);
      if (ev.tipo === 'fin_consulta') inicio.delete(ev.pacienteId);
    }
    const fin = new Map<number, number>();
    for (const ev of timeline) {
      if (ev.t <= t || ev.tipo !== 'fin_consulta') continue;
      if (inicio.has(ev.pacienteId) && !fin.has(ev.pacienteId)) fin.set(ev.pacienteId, ev.t);
    }
    const mapa = new Map<number, number>();
    for (const [id, ini] of inicio) {
      const f = fin.get(id);
      const pct = f !== undefined && f > ini ? (t - ini) / (f - ini) : 0.12;
      mapa.set(id, Math.min(1, Math.max(0.04, pct)));
    }
    return mapa;
  }, [timeline, t]);

  const enRecepcion = escena
    .filter((p) => p.fase === 'cola_recepcion')
    .sort((a, b) => (a.posCola ?? 0) - (b.posCola ?? 0));
  const enRegistro = escena.filter((p) => p.fase === 'registro');

  const MAX_SALA = 28;
  const MAX_RECEPCION = 48;

  return (
    <div className="plano-flujo">
      <section className="flujo-recepcion" aria-label="Recepción y triaje">
        <header className="flujo-recepcion-cab">
          <span className="flujo-recepcion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" />
            </svg>
          </span>
          <div>
            <h3>Recepción</h3>
            <span>Registro y triaje</span>
          </div>
          <span className="flujo-contador">{config.puestosRecepcion} puestos</span>
        </header>

        <div className="flujo-puestos">
          {Array.from({ length: config.puestosRecepcion }, (_, i) => {
            const ocupado = enRegistro.find((p) => p.puesto === i + 1);
            return (
              <div key={i} className={`flujo-puesto${ocupado ? ' ocupado' : ''}`}>
                <span className="flujo-puesto-id">P{i + 1}</span>
                {ocupado ? (
                  <>
                    <SiluetaPaciente urgente={ocupado.urgente} />
                    <span className="flujo-puesto-estado">
                      {ocupado.urgente ? 'Urgente' : 'Registrando'}
                    </span>
                  </>
                ) : (
                  <span className="flujo-libre">Libre</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flujo-cola-bloque">
          <span className="flujo-cola-titulo">
            Cola de recepción <strong>{enRecepcion.length}</strong>
          </span>
          <div className="flujo-pacientes">
            {enRecepcion.slice(0, MAX_RECEPCION).map((p) => (
              <SiluetaPaciente key={p.id} urgente={p.urgente} />
            ))}
            {enRecepcion.length > MAX_RECEPCION && (
              <span className="flujo-mas">+{enRecepcion.length - MAX_RECEPCION}</span>
            )}
            {enRecepcion.length === 0 && <span className="flujo-vacio">Sin espera</span>}
          </div>
        </div>
      </section>

      <div className="flujo-conector" aria-hidden="true">
        <span className="flujo-conector-linea" />
        <span className="flujo-conector-flecha">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>

      <div className="flujo-especialidades">
        {config.especialidades.map((e) => {
          const espera = escena
            .filter((p) => p.fase === 'sala_espera' && p.especialidad === e.codigo)
            .sort((a, b) => (a.posCola ?? 0) - (b.posCola ?? 0));
          const enConsulta = escena.filter((p) => p.fase === 'consulta' && p.especialidad === e.codigo);
          const saturada = espera.length >= 3;

          return (
            <section key={e.codigo} className={`flujo-esp${saturada ? ' saturada' : ''}`}>
              <header className="flujo-esp-cab">
                <span className="flujo-esp-icono" aria-hidden="true">
                  <IconoEspecialidad codigo={e.codigo} />
                </span>
                <h4>{e.nombre}</h4>
                <span className={`flujo-esp-espera${saturada ? ' saturada' : ''}`}>
                  {espera.length} en espera
                </span>
              </header>

              <div className="flujo-cabinas">
                {Array.from({ length: e.consultorios }, (_, k) => {
                  const p = enConsulta.find((x) => x.puesto === k + 1);
                  const pct = p ? progreso.get(p.id) ?? 0.12 : 0;
                  return (
                    <div
                      key={k}
                      className={`flujo-cabina${p ? ' ocupada' : ''}${p?.urgente ? ' urgente' : ''}`}
                    >
                      <span className="flujo-cabina-id">C-{k + 1}</span>
                      {p ? (
                        <>
                          <SiluetaPaciente urgente={p.urgente} />
                          <span className="flujo-progreso" aria-hidden="true">
                            <i style={{ width: `${Math.round(pct * 100)}%` }} />
                          </span>
                        </>
                      ) : (
                        <span className="flujo-libre">Libre</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flujo-sala">
                <span className="flujo-sala-titulo">
                  Sala de espera
                  {espera.length > 0 && <strong>{espera.length}</strong>}
                </span>
                <div className="flujo-pacientes">
                  {espera.slice(0, MAX_SALA).map((p) => (
                    <SiluetaPaciente key={p.id} urgente={p.urgente} />
                  ))}
                  {espera.length > MAX_SALA && (
                    <span className="flujo-mas">+{espera.length - MAX_SALA}</span>
                  )}
                  {espera.length === 0 && <span className="flujo-vacio">Libre</span>}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
