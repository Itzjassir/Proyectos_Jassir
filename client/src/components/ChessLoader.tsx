type Props = {
  label?: string;
  compact?: boolean;
};

export default function ChessLoader({ label = "Preparando el tablero…", compact = false }: Props) {
  return (
    <div className={compact ? "chess-loader is-compact" : "chess-loader"} role="status" aria-live="polite">
      <div className="chess-loader-board" aria-hidden="true">
        <span className="chess-loader-piece piece-1">♜</span>
        <span className="chess-loader-piece piece-2">♞</span>
        <span className="chess-loader-piece piece-3">♝</span>
        <span className="chess-loader-piece piece-4">♛</span>
      </div>
      <p className="chess-loader-label">{label}</p>
    </div>
  );
}