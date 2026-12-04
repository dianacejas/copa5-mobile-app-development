import { Button, Card, Chip } from '@heroui/react'
import { useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import Logo from './components/brand/Logo'

function HomeView(): React.JSX.Element {
  const navigate = useNavigate()
  const [inviteCode, setInviteCode] = useState('')

  function handleOpenCode(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault()
    const clean = inviteCode.trim().replace(/^.*\/t\//, '')
    if (clean.length > 0) {
      void navigate(`/t/${clean}`)
    }
  }

  return (
    <div className="space-y-6 animate-[var(--animate-fade-in-up)]">
      <Card.Root className="overflow-hidden border border-white/15 bg-[#241319] shadow-xl shadow-black/40">
        <Card.Content className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Chip color="success" size="sm" className="font-semibold">
              Fútbol 5 entre amigos
            </Chip>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#a89a9f]">
              Link público sin registro
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
              Armá tu torneo y compartilo en segundos
            </h1>
            <p className="text-sm leading-relaxed text-[#a89a9f]">
              Creá ligas, fase de grupos o llaves directas, sumá co-administradores y compartí la
              tabla, goleadores y fixture con un link público <code className="text-[#c5d86d]">/t/:inviteCode</code>.
            </p>
          </div>

          <form onSubmit={handleOpenCode} className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Pegá un código o link /t/..."
              aria-label="Código o link de invitación del torneo"
              className="h-11 flex-1 rounded-xl border border-white/20 bg-[#15070a]/80 px-3.5 text-sm text-white placeholder:text-[#a89a9f] focus:border-[#c5d86d] focus:outline-none"
            />
            <Button type="submit" variant="primary" className="h-11 shrink-0 font-bold">
              Ver torneo
            </Button>
          </form>
        </Card.Content>
      </Card.Root>
    </div>
  )
}

function PublicTournamentPreview(): React.JSX.Element {
  const { inviteCode } = useParams<{ inviteCode: string }>()

  return (
    <Card.Root className="border border-white/15 bg-[#241319] shadow-lg shadow-black/35">
      <Card.Content className="space-y-3 p-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#c5d86d]/30 bg-[#c5d86d]/10 px-3 py-1 text-xs font-semibold text-[#c5d86d]">
          Vista pública · /t/{inviteCode}
        </div>
        <h1 className="text-xl font-bold text-white">Torneo compartido</h1>
        <p className="text-sm text-[#a89a9f]">
          Ruta pública lista para conectar con el endpoint de consulta por código de invitación sin
          requerir inicio de sesión.
        </p>
        <div>
          <Link
            to="/"
            className="inline-flex items-center text-sm font-semibold text-[#c5d86d] hover:underline"
          >
            ← Volver al inicio
          </Link>
        </div>
      </Card.Content>
    </Card.Root>
  )
}

export default function App(): React.JSX.Element {
  return (
    <div className="min-h-svh bg-[#15070a] text-neutral-100 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#15070a]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <Link to="/" aria-label="Copa 5 Torneos - Inicio">
            <Logo subtitle="TORNEOS" />
          </Link>
          <span className="rounded-full border border-[#c5d86d]/30 bg-[#241319] px-3 py-1 text-xs font-semibold text-[#c5d86d]">
            Beta Móvil
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        <Routes>
          <Route path="/" element={<HomeView />} />
          <Route path="/t/:inviteCode" element={<PublicTournamentPreview />} />
        </Routes>
      </main>
    </div>
  )
}
