import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TorneoProvider } from './context/TorneoContext';
import { Layout } from './components/layout';
import { HomePage, ParticipantesPage, PuntuacionesPage, ClasificacionPage, ParticipantesPendientesPage } from './pages';

function App() {
  return (
    <TorneoProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/participantes" element={<ParticipantesPage />} />
            <Route path="/puntuaciones" element={<PuntuacionesPage />} />
            <Route path="/clasificacion" element={<ClasificacionPage />} />
            <Route path="/participantes-pendientes" element={<ParticipantesPendientesPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TorneoProvider>
  );
}

export default App;
