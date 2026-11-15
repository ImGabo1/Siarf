import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Rol, UsuarioDto } from '@siarf/shared';
import { ETIQUETA_ROL } from '@siarf/shared';
import { BotonTema } from './tema';
import {
  IconoDocumento,
  IconoGrafica,
  IconoMarca,
  IconoPulso,
  IconoTiempo,
  IconoUsuarios,
  iniciales,
} from './ui';

export type AdminVista = 'simulacion' | 'metricas' | 'reglas' | 'usuarios' | 'recepcion';
export type VistaApp = AdminVista | 'jornada';

export interface ItemNav {
  id: VistaApp;
  nombre: string;
  detalle: string;
  icono: ReactNode;
}

function IconoRecepcion() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M8 11h8M8 16h5" />
    </svg>
  );
}

export function navParaRol(rol: Rol): ItemNav[] {
  if (rol === 'admin') {
    return [
      { id: 'simulacion', nombre: 'Simulación', detalle: 'Escenarios y capacidad', icono: <IconoGrafica /> },
      { id: 'recepcion', nombre: 'Recepción', detalle: 'Registrar llegadas', icono: <IconoRecepcion /> },
      { id: 'metricas', nombre: 'Métricas reales', detalle: 'Flujo registrado', icono: <IconoTiempo /> },
      { id: 'reglas', nombre: 'Base de conocimiento', detalle: 'Reglas del experto', icono: <IconoDocumento /> },
      { id: 'usuarios', nombre: 'Usuarios', detalle: 'Equipo y accesos', icono: <IconoUsuarios /> },
    ];
  }
  if (rol === 'doctor') {
    return [{ id: 'jornada', nombre: 'Mi jornada', detalle: 'Cola y consulta', icono: <IconoPulso /> }];
  }
  return [{ id: 'recepcion', nombre: 'Recepción', detalle: 'Registrar llegadas', icono: <IconoRecepcion /> }];
}

function useReloj() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return useMemo(() => {
    const fecha = ahora.toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long' });
    const hora = ahora.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
    return {
      fecha: fecha.charAt(0).toUpperCase() + fecha.slice(1),
      hora,
    };
  }, [ahora]);
}

interface ShellProps {
  usuario: UsuarioDto;
  vista: VistaApp;
  onNavegar: (vista: VistaApp) => void;
  onSalir: () => void;
  children: ReactNode;
}

export function Shell({ usuario, vista, onNavegar, onSalir, children }: ShellProps) {
  const { fecha, hora } = useReloj();
  const items = useMemo(() => navParaRol(usuario.rol), [usuario.rol]);
  const actual = items.find((i) => i.id === vista) ?? items[0];

  return (
    <div className="app-shell">
      <a className="saltar-contenido" href="#contenido">Saltar al contenido</a>

      <header className="navbar">
        <div className="navbar-inner">
          <button className="navbar-marca" onClick={() => onNavegar(items[0]?.id ?? 'simulacion')} title="Ir al inicio">
            <span className="navbar-logo" aria-hidden="true">
              <IconoMarca tam={22} />
            </span>
            <span className="navbar-marca-texto">
              <strong>SIARF</strong>
              <span>Atención rápida</span>
            </span>
          </button>

          <nav className="navbar-nav" aria-label="Navegación principal">
            {items.map((item) => {
              const activo = item.id === vista;
              return (
                <button
                  key={item.id}
                  className={`navbar-pill${activo ? ' activo' : ''}`}
                  onClick={() => onNavegar(item.id)}
                  aria-current={activo ? 'page' : undefined}
                  title={item.detalle}
                >
                  <span className="navbar-pill-icono" aria-hidden="true">{item.icono}</span>
                  <span>{item.nombre}</span>
                </button>
              );
            })}
          </nav>

          <div className="navbar-der">
            <span className="navbar-fecha">{fecha} · {hora}</span>
            <span className="navbar-estado">
              <span className="punto-vivo" aria-hidden="true" /> En línea
            </span>
            <div className="navbar-usuario" title={`${usuario.nombre} · ${ETIQUETA_ROL[usuario.rol]}`}>
              <span className="avatar" aria-hidden="true">{iniciales(usuario.nombre)}</span>
              <span className="navbar-usuario-texto">
                <strong>{usuario.nombre}</strong>
                <span>{ETIQUETA_ROL[usuario.rol]}</span>
              </span>
            </div>
            <BotonTema />
            <button className="navbar-salir" onClick={onSalir} title="Cerrar sesión">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5M21 12H9" />
              </svg>
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="contenido" id="contenido" aria-label={actual?.nombre ?? 'Contenido'}>
        <div className="pagina-transicion" key={vista}>
          {children}
        </div>
      </main>
    </div>
  );
}
