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
import EmBreve from './pages/EmBreve'

function Miolo() {
  return (
    <Boot>
      <Nav />
      <Routes>
        <Route path="/" element={<Hoje />} />

        <Route path="/foco" element={<Secao chave="foco" abas={ABAS_FOCO} />}>
          <Route index element={<AbrirUltima chave="foco" abas={ABAS_FOCO} />} />
          <Route path="pomodoro" element={<Foco />} />
          <Route
            path="estudo"
            element={<EmBreve titulo="Estudo" texto="Aqui vão entrar as suas coisas de estudo." />}
          />
          <Route
            path="trabalho"
            element={<EmBreve titulo="Trabalho" texto="Aqui vão entrar as suas coisas de trabalho." />}
          />
        </Route>

        <Route path="/fitness" element={<Secao chave="fitness" abas={ABAS_FITNESS} />}>
          <Route index element={<AbrirUltima chave="fitness" abas={ABAS_FITNESS} />} />
          <Route path="treinos" element={<Treinos />} />
          <Route path="medidas" element={<Medidas />} />
          <Route
            path="cardapio"
            element={
              <EmBreve
                titulo="Cardápio"
                texto="O lugar do seu cardápio já está reservado. Assim que ele estiver definido, aparece aqui."
              />
            }
          />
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
