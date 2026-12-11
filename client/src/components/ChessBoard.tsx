import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Chess, type Square } from "chess.js";

const PIECES: Record<string, string> = {
  wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
  bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟︎",
};
const FILES = "abcdefgh";

type Promotion = "q" | "r" | "b" | "n";
type Props = {
  fen: string;
  disabled?: boolean;
  onMove: (from: Square, to: Square, promotion?: Promotion) => void;
  lastMove?: string | null;
  moveCount: number;
};

type PieceAnimation = {
  square: Square;
  dx: number;
  dy: number;
  key: string;
};

type AnimatedPieceStyle = CSSProperties & {
  "--move-x": string;
  "--move-y": string;
};

export default function ChessBoard({ fen, disabled = false, onMove, lastMove, moveCount }: Props) {
  const chess = useMemo(() => new Chess(fen), [fen]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [animations, setAnimations] = useState<PieceAnimation[]>([]);
  const boardRef = useRef<HTMLDivElement>(null);
  const previousMoveCount = useRef(moveCount);
  const animationTimer = useRef<number | null>(null);
  useEffect(() => {
    setSelected(null);
    setPendingPromotion(null);
  }, [fen]);

  useEffect(() => {
    // Animate only a newly added move. Undoing or opening an existing game stays still.
    if (moveCount === previousMoveCount.current + 1 && lastMove && lastMove.length >= 4) {
      const from = lastMove.slice(0, 2) as Square;
      const to = lastMove.slice(2, 4) as Square;
      const boardSize = boardRef.current?.getBoundingClientRect().width ?? 0;
      const squareSize = boardSize / 8;

      if (squareSize > 0) {
        const fileIndex = (square: Square) => FILES.indexOf(square[0]);
        const rankIndex = (square: Square) => 8 - Number(square[1]);
        const createAnimation = (source: Square, destination: Square): PieceAnimation => ({
          square: destination,
          dx: (fileIndex(source) - fileIndex(destination)) * squareSize,
          dy: (rankIndex(source) - rankIndex(destination)) * squareSize,
          key: `${moveCount}-${source}-${destination}`,
        });

        const nextAnimations = [createAnimation(from, to)];
        const rookMoves: Record<string, [Square, Square]> = {
          e1g1: ["h1", "f1"],
          e1c1: ["a1", "d1"],
          e8g8: ["h8", "f8"],
          e8c8: ["a8", "d8"],
        };
        const rookMove = rookMoves[`${from}${to}`];
        if (rookMove) nextAnimations.push(createAnimation(rookMove[0], rookMove[1]));

        setAnimations(nextAnimations);
        if (animationTimer.current !== null) window.clearTimeout(animationTimer.current);
        animationTimer.current = window.setTimeout(() => setAnimations([]), 280);
      }
    } else if (moveCount <= previousMoveCount.current) {
      setAnimations([]);
    }

    previousMoveCount.current = moveCount;
    return () => {
      if (animationTimer.current !== null) window.clearTimeout(animationTimer.current);
    };
  }, [fen, lastMove, moveCount]);

  const animationBySquare = new Map(animations.map((animation) => [animation.square, animation]));
  const board = chess.board();
  const legalMoves = selected ? chess.moves({ square: selected, verbose: true }) : [];
  const destinations = new Set(legalMoves.map((move) => move.to));

  function chooseSquare(square: Square) {
    if (disabled || pendingPromotion) return;

    if (selected) {
      const candidates = legalMoves.filter((move) => move.to === square);
      if (candidates.length > 0) {
        if (candidates.some((move) => move.promotion)) {
          setPendingPromotion({ from: selected, to: square });
        } else {
          onMove(selected, square);
          setSelected(null);
        }
        return;
      }
    }

    const piece = chess.get(square);
    if (piece && piece.color === chess.turn()) {
      setSelected(square);
    } else {
      setSelected(null);
    }
  }

  function promote(piece: Promotion) {
    if (!pendingPromotion) return;
    onMove(pendingPromotion.from, pendingPromotion.to, piece);
    setPendingPromotion(null);
    setSelected(null);
  }

  return (
    <div className="board-wrap">
      <div className="board-coordinates top" aria-hidden="true">{FILES.split("").map((file) => <span key={file}>{file}</span>)}</div>
      <div className="board-with-ranks">
        <div className="rank-coordinates" aria-hidden="true">{[8, 7, 6, 5, 4, 3, 2, 1].map((rank) => <span key={rank}>{rank}</span>)}</div>
        <div ref={boardRef} className="chess-board" role="group" aria-label="Tablero de ajedrez de 8 por 8">
          {board.map((row, rankIndex) => row.map((piece, fileIndex) => {
            const square = `${FILES[fileIndex]}${8 - rankIndex}` as Square;
            const isLight = (rankIndex + fileIndex) % 2 === 0;
            const isSelected = selected === square;
            const isTarget = destinations.has(square);
            const isCapture = isTarget && Boolean(piece);
            const animation = animationBySquare.get(square);
            const pieceStyle: AnimatedPieceStyle | undefined = animation
              ? { "--move-x": `${animation.dx}px`, "--move-y": `${animation.dy}px` }
              : undefined;
            return (
              <button
                type="button"
                key={square}
                className={`square ${isLight ? "light" : "dark"} ${isSelected ? "selected" : ""} ${isTarget ? "target" : ""} ${isCapture ? "capture-target" : ""}`}
                onClick={() => chooseSquare(square)}
                disabled={disabled}
                aria-label={`${square}${piece ? `, ${piece.color === "w" ? "blanca" : "negra"} ${piece.type}` : ", vacía"}`}
              >
                {piece && (
                  <span
                    key={animation?.key ?? `${square}-${piece.color}-${piece.type}`}
                    className={`piece ${piece.color === "w" ? "white-piece" : "black-piece"} ${animation ? "piece-moving" : ""}`}
                    style={pieceStyle}
                  >
                    {PIECES[`${piece.color}${piece.type}`]}
                  </span>
                )}
                {isTarget && !piece && <span className="move-dot" />}
              </button>
            );
          }))}
        </div>
      </div>
      <div className="board-coordinates bottom" aria-hidden="true">{FILES.split("").map((file) => <span key={file}>{file}</span>)}</div>
      {pendingPromotion && (
        <div className="promotion-backdrop" role="dialog" aria-modal="true" aria-label="Elegir pieza de promoción">
          <div className="promotion-card">
            <strong>¿En qué pieza quieres promocionar?</strong>
            <div className="promotion-options">
              {(["q", "r", "b", "n"] as Promotion[]).map((piece) => (
                <button key={piece} type="button" onClick={() => promote(piece)} aria-label={`Promocionar a ${piece}`}>
                  {PIECES[`${chess.turn()}${piece}`]}
                </button>
              ))}
            </div>
            <button type="button" className="text-button" onClick={() => setPendingPromotion(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}
