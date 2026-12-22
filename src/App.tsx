import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { configOk } from './lib/supabase'
import SemConfig from './pages/SemConfig'
import Nav from './components/Nav'
import { AbrirUltima, Secao } from './components/Secao'
import { ABAS_FITNESS, ABAS_FOCO } from './lib/navegacao'
import Boot from './pages/Boot'
import Login from './pages/Login'
import Hoje from './pages/Hoje'
import Foco from './pages/Foco'
import Treinos from './pages/Home'
import Sessao from './pages/Sessao'
import Diagnostico from './pages/Diagnostico'
import Dados from './pages/Dados'
import Medidas from './pages/Medidas'
import Cardapio from './pages/Cardapio'
import FocoTipo from './pages/FocoTipo'
import { FocoProvider } from './foco/FocoContexto'

function Miolo() {
  return (
    <Boot>
      <Nav />
      <Routes>
        <Route path="/" element={<Hoje />} />

        {/* o FocoProvider fica acima das sub-abas: o pomodoro não para ao trocar */}
        <Route
          path="/foco"
          element={
            <FocoProvider>
              <Secao chave="foco" abas={ABAS_FOCO} />
            </FocoProvider>
          }
        >
          <Route index element={<AbrirUltima chave="foco" abas={ABAS_FOCO} />} />
          <Route path="pomodoro" element={<Foco />} />
          <Route path="estudo" element={<FocoTipo tipo="estudo" />} />
          <Route path="trabalho" element={<FocoTipo tipo="trabalho" />} />
        </Route>

        <Route path="/fitness" element={<Secao chave="fitness" abas={ABAS_FITNESS} />}>
          <Route index element={<AbrirUltima chave="fitness" abas={ABAS_FITNESS} />} />
          <Route path="treinos" element={<Treinos />} />
          <Route path="medidas" element={<Medidas />} />
          <Route path="cardapio" element={<Cardapio />} />
        </Route>
        <Route path="/sessao/:sessaoId" element={<Sessao />} />

        {/* endereços antigos, para atalhos salvos continuarem funcionando */}
        <Route path="/treinos" element={<Navigate to="/fitness/treinos" replace />} />
        <Route path="/medidas" element={<Navigate to="/fitness/medidas" replace />} />

        <Route path="/dados" element={<Dados />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Boot>
  )
}

function Conteudo() {
  const { user, carregando } = useAuth()

  if (carregando) return null
  if (!user) return <Login />

  return (
    <BrowserRouter>
      <Routes>
        {/* fora do Boot de propósito: é a tela que precisa abrir
            justamente quando alguma coisa está errada no Boot */}
        <Route path="/diagnostico" element={<Diagnostico />} />
        <Route path="*" element={<Miolo />} />
      </Routes>
    </BrowserRouter>
  )
}

function App() {
  // sem chaves não dá nem pra montar o AuthProvider: ele fala com o Supabase na hora
  if (!configOk) return <SemConfig />

  return (
    <AuthProvider>
      <Conteudo />
    </AuthProvider>
  )
}

export default App
