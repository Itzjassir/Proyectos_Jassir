import { useEffect, useState, type FormEvent } from "react";
import AuthPanel from "./components/AuthPanel";
import ChessLoader from "./components/ChessLoader";
import GamePanel from "./components/GamePanel";
import LanMultiplayer from "./components/LanMultiplayer";
import ProfilePanel from "./components/ProfilePanel";
import { api, setAuthToken } from "./api/client";
import type { AuthUser, Game } from "./types";

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [switchingModule, setSwitchingModule] = useState(false);
  const [moduleLabel, setModuleLabel] = useState("Cargando módulo…");
  const [loadingGames, setLoadingGames] = useState(false);
  const [whiteName, setWhiteName] = useState("Jugador 1");
  const [blackName, setBlackName] = useState("Jugador 2");
  const [notice, setNotice] = useState("");
  const [showLan, setShowLan] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("ajedrez_studio_token");
    if (!token) {
      setCheckingSession(false);
      return;
    }
    setAuthToken(token);
    api.me()
      .then(setUser)
      .catch(() => setAuthToken(null))
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoadingGames(true);
    api.listGames()
      .then(setGames)
      .catch((error) => setNotice(error instanceof Error ? error.message : "No se pudieron cargar las partidas."))
      .finally(() => setLoadingGames(false));
  }, [user]);

  function triggerModuleTransition(label: string, action: () => void) {
    setModuleLabel(label);
    setSwitchingModule(true);
    action();
    window.setTimeout(() => {
      setSwitchingModule(false);
    }, 850);
  }

  function handleAuthenticated(authenticatedUser: AuthUser) {
    setAuthLoading(true);
    setNotice("");
    window.setTimeout(() => {
      setUser(authenticatedUser);
      setAuthLoading(false);
    }, 850);
  }

  function handleLogout() {
    setAuthToken(null);
    setUser(null);
    setGames([]);
    setActiveGame(null);
    setShowLan(false);
    setShowProfile(false);
    setNotice("");
  }

  async function createGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    try {
      const game = await api.createGame({ whiteName, blackName });
      setGames((previous) => [game, ...previous]);
      triggerModuleTransition("Abriendo partida local…", () => setActiveGame(game));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo crear la partida.");
    }
  }

  function updateGame(updated: Game) {
    setActiveGame(updated);
    setGames((previous) => [updated, ...previous.filter((game) => game.id !== updated.id)]);
  }

  async function removeActiveGame() {
    if (activeGame) setGames((previous) => previous.filter((game) => game.id !== activeGame.id));
    triggerModuleTransition("Volviendo al menú…", () => setActiveGame(null));
  }

  if (checkingSession || authLoading) {
    return (
      <div className="loading-screen">
        <ChessLoader label={authLoading ? "Entrando al tablero…" : "Preparando el tablero…"} />
      </div>
    );
  }

  if (!user) {
    return <AuthPanel onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand"><span className="brand-mark">♞</span><span>AJEDREZ <b>STUDIO</b></span></div>
        <div className="topbar-user">
          <button
            className="profile-shortcut"
            type="button"
            onClick={() => triggerModuleTransition("Abriendo perfil…", () => {
              setShowProfile(true);
              setShowLan(false);
            })}
            title="Personalizar perfil"
          >
            <span className="user-avatar">{user.avatar ? <img src={user.avatar} alt="" /> : user.username.slice(0, 1).toUpperCase()}</span>
            <span className="username">{user.username}</span>
            <small>Perfil</small>
          </button>
          <button className="text-button logout-button" type="button" onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </header>

      <main
        className="app-content"
        key={
          switchingModule
            ? `switching-${moduleLabel}`
            : showProfile
              ? "profile"
              : showLan
                ? "lan"
                : activeGame
                  ? `game-${activeGame.id}`
                  : "dashboard"
        }
      >
        {switchingModule ? (
          <ChessLoader label={moduleLabel} compact />
        ) : showProfile ? (
          <ProfilePanel
            onBack={() => triggerModuleTransition("Volviendo al inicio…", () => setShowProfile(false))}
            onUpdated={(profile) => setUser((previous) => (previous ? { ...previous, username: profile.username, avatar: profile.avatar } : previous))}
          />
        ) : showLan ? (
          <LanMultiplayer
            user={user}
            onBack={() => triggerModuleTransition("Volviendo al inicio…", () => setShowLan(false))}
          />
        ) : activeGame ? (
          <GamePanel
            game={activeGame}
            games={games}
            onGameUpdated={updateGame}
            onSelectGame={(selected) => triggerModuleTransition("Cargando partida…", () => {
              setActiveGame(selected);
              setNotice("");
            })}
            onBack={() => triggerModuleTransition("Volviendo al inicio…", () => {
              setActiveGame(null);
              setNotice("");
            })}
            onDeleted={removeActiveGame}
          />
        ) : (
          <>
            <section className="welcome-row">
              <div><span className="eyebrow">TU ESPACIO DE ESTRATEGIA</span><h1>Hola, {user.username}.</h1><p>El tablero está listo. ¿Qué partida vas a jugar hoy?</p></div>
              <div className="welcome-decoration">♟ <span>♞</span> ♜</div>
            </section>

            <section className="dashboard-grid">
              <div className="new-game-card lan-promo">
                <div className="card-icon">♞</div>
                <span className="eyebrow">NUEVO · MULTIJUGADOR LAN</span>
                <h2>Enfréntate a alguien en tu Wi-Fi.</h2>
                <p>Crea una sala, comparte el código y juega desde dos dispositivos conectados a la misma red.</p>
                <button
                  className="button primary full"
                  type="button"
                  onClick={() => triggerModuleTransition("Cargando multijugador LAN…", () => setShowLan(true))}
                >
                  Abrir multijugador local
                </button>
              </div>
              <div className="new-game-card">
                <div className="card-icon">♟</div>
                <span className="eyebrow">NUEVA PARTIDA</span>
                <h2>Que comience el juego.</h2>
                <p>Configura los nombres y juega por turnos en este mismo dispositivo.</p>
                <form className="new-game-form" onSubmit={createGame}>
                  <label>Jugador de blancas<input value={whiteName} onChange={(event) => setWhiteName(event.target.value)} minLength={2} maxLength={30} required /></label>
                  <label>Jugador de negras<input value={blackName} onChange={(event) => setBlackName(event.target.value)} minLength={2} maxLength={30} required /></label>
                  <button type="submit" className="button primary full">♟ Iniciar partida</button>
                </form>
                <div className="card-footnote"><span>♙</span> Las reglas se validan en el servidor.</div>
              </div>

              <div className="games-card">
                <div className="section-heading"><div><span className="eyebrow">TU HISTORIAL</span><h2>Mis partidas</h2></div><span className="games-total">{games.length}</span></div>
                {notice && <p className="inline-error" role="alert">{notice}</p>}
                {loadingGames ? <ChessLoader label="Cargando partidas…" compact /> : games.length === 0 ? (
                  <div className="empty-state"><span className="empty-chess">♘</span><strong>Aún no tienes partidas</strong><p>Crea una nueva para verla aparecer aquí.</p></div>
                ) : (
                  <div className="games-list">
                    {games.map((game) => (
                      <button
                        type="button"
                        className="game-list-item"
                        key={game.id}
                        onClick={() => triggerModuleTransition("Cargando partida…", () => setActiveGame(game))}
                      >
                        <span className="game-list-icon">♟</span>
                        <span className="game-list-info"><strong>{game.whiteName} <i>vs.</i> {game.blackName}</strong><small>{game.sanMoves.length} movimientos · {new Date(game.updatedAt.replace(" ", "T") + (game.updatedAt.endsWith("Z") ? "" : "Z")).toLocaleDateString("es-CO")}</small></span>
                        <span className={`status-dot ${game.status === "active" ? "is-active" : "is-finished"}`} title={game.status === "active" ? "En curso" : "Finalizada"} />
                        <span className="item-arrow">›</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
            <section className="feature-strip">
              <div><span>01</span><strong>Reglas oficiales</strong><small>Movimientos legales con chess.js</small></div>
              <div><span>02</span><strong>Partidas guardadas</strong><small>Retoma cuando quieras</small></div>
              <div><span>03</span><strong>Tu progreso</strong><small>Historial de cada movimiento</small></div>
            </section>
          </>
        )}
      </main>
      <footer className="app-footer"><span>AJEDREZ STUDIO</span><span>Hecho para pensar una jugada más.</span></footer>
    </div>
  );
}