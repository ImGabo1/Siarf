import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './auth';
import { Admin } from './paginas/Admin';
import { Doctor } from './paginas/Doctor';
import { Login } from './paginas/Login';
import { Recepcion } from './paginas/Recepcion';
import { Shell, type AdminVista, type VistaApp } from './shell';
import { TemaProvider } from './tema';
import { Cargando } from './ui';

function vistaInicial(rol: string): VistaApp {
  if (rol === 'admin') return 'simulacion';
  if (rol === 'doctor') return 'jornada';
  return 'recepcion';
}

function Contenido() {
  const { usuario, cargando, logout } = useAuth();
  const [vista, setVista] = useState<VistaApp>('simulacion');

  useEffect(() => {
    if (usuario) setVista(vistaInicial(usuario.rol));
  }, [usuario]);

  if (cargando) {
    return (
      <main className="centrado">
        <Cargando texto="Verificando sesión…" />
      </main>
    );
  }
  if (!usuario) return <Login />;

  return (
    <Shell usuario={usuario} vista={vista} onNavegar={setVista} onSalir={logout}>
      <div className="pagina-transicion" key={vista}>
        {usuario.rol === 'admin' && <Admin pestana={vista as AdminVista} />}
        {usuario.rol === 'recepcionista' && <Recepcion />}
        {usuario.rol === 'doctor' && <Doctor />}
      </div>
    </Shell>
  );
}

export default function App() {
  return (
    <TemaProvider>
      <AuthProvider>
        <Contenido />
      </AuthProvider>
    </TemaProvider>
  );
}
