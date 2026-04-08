// ── Imports ────────────────────────────────────────────────────────────────
import Link from "next/link"
import Image from "next/image"

// ── PuzzlePiece SVG component ──────────────────────────────────────────────
// Renders a single SVG puzzle piece shape.
// Each piece is positioned, sized, rotated and animated independently
// via inline styles passed in as props, matching the sketch layout.
function PuzzlePiece({
  style,
  opacity = 0.18,
}: {
  style?: React.CSSProperties
  opacity?: number
}) {
  return (
    // Wrapper div carries all the position/animation styles.
    // pointer-events-none ensures pieces never intercept clicks.
    <div className="pointer-events-none absolute" style={style}>
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block" }}
      >
        {/*
          Standard 4-connector puzzle piece path.
          The knobs/notches are on all four sides so the piece is
          recognisable from any rotation.
          fill="white" + opacity on the wrapper keeps colour flexible.
        */}
        <path
          fill="white"
          fillOpacity={opacity}
          d="
            M 30 0
            L 40 0
            Q 42 0 42 5
            Q 42 8 46 10
            Q 50 12 54 10
            Q 58 8 58 5
            Q 58 0 60 0
            L 70 0
            L 100 0
            L 100 30
            Q 100 32 95 32
            Q 92 32 90 36
            Q 88 40 90 44
            Q 92 48 95 48
            Q 100 48 100 50
            L 100 70
            L 100 100
            L 70 100
            Q 68 100 68 95
            Q 68 92 64 90
            Q 60 88 56 90
            Q 52 92 52 95
            Q 52 100 50 100
            L 30 100
            L 0 100
            L 0 70
            Q 0 68 5 68
            Q 8 68 10 64
            Q 12 60 10 56
            Q 8 52 5 52
            Q 0 52 0 50
            L 0 30
            L 0 0
            Z
          "
        />
      </svg>
    </div>
  )
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">

      {/* ── Header ─────────────────────────────────────────────────────────────
          Sunrise Coral gradient: #FF5252 → #FF8A65.
          pb-32 creates room for the auth card to overlap via -mt-24 below.
          overflow-hidden clips the puzzle pieces that extend beyond the banner.
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#FF5252] to-[#FF8A65] pb-32 pt-8">

        {/* ── Animated puzzle pieces ───────────────────────────────────────────
            7 pieces placed at different positions, sizes and rotations.
            Each floats continuously using a CSS keyframe animation.
            Staggered animation-delay spreads the motion so they never all
            move in sync — giving a natural, organic feel.

            Layout mirrors the sketch:
            - Large pieces on the right side
            - Medium pieces scattered centre-right
            - Small pieces bottom-left for depth/balance
        ──────────────────────────────────────────────────────────────────────── */}

        {/* Piece 1 — large, top-right, slow float */}
        <PuzzlePiece
          opacity={0.20}
          style={{
            top: "-20px",
            right: "60px",
            width: "160px",
            height: "160px",
            transform: "rotate(15deg)",
            animation: "puzzleFloat 7s ease-in-out infinite",
            animationDelay: "0s",
          }}
        />

        {/* Piece 2 — medium, right-centre, medium speed */}
        <PuzzlePiece
          opacity={0.15}
          style={{
            top: "30px",
            right: "200px",
            width: "110px",
            height: "110px",
            transform: "rotate(-20deg)",
            animation: "puzzleFloat 9s ease-in-out infinite",
            animationDelay: "-3s",
          }}
        />

        {/* Piece 3 — small, far right, fast */}
        <PuzzlePiece
          opacity={0.12}
          style={{
            bottom: "10px",
            right: "20px",
            width: "80px",
            height: "80px",
            transform: "rotate(40deg)",
            animation: "puzzleFloat 6s ease-in-out infinite",
            animationDelay: "-1.5s",
          }}
        />

        {/* Piece 4 — medium, right of centre, slow drift */}
        <PuzzlePiece
          opacity={0.13}
          style={{
            bottom: "0px",
            right: "180px",
            width: "120px",
            height: "120px",
            transform: "rotate(-35deg)",
            animation: "puzzleFloat 10s ease-in-out infinite",
            animationDelay: "-5s",
          }}
        />

        {/* Piece 5 — small accent, top far-right corner */}
        <PuzzlePiece
          opacity={0.10}
          style={{
            top: "10px",
            right: "10px",
            width: "70px",
            height: "70px",
            transform: "rotate(60deg)",
            animation: "puzzleFloat 8s ease-in-out infinite",
            animationDelay: "-2s",
          }}
        />

        {/* Piece 6 — large background piece, left side for depth */}
        <PuzzlePiece
          opacity={0.07}
          style={{
            top: "-30px",
            left: "-20px",
            width: "180px",
            height: "180px",
            transform: "rotate(-10deg)",
            animation: "puzzleFloat 12s ease-in-out infinite",
            animationDelay: "-6s",
          }}
        />

        {/* Piece 7 — small, bottom-left balance */}
        <PuzzlePiece
          opacity={0.09}
          style={{
            bottom: "5px",
            left: "120px",
            width: "75px",
            height: "75px",
            transform: "rotate(25deg)",
            animation: "puzzleFloat 7.5s ease-in-out infinite",
            animationDelay: "-4s",
          }}
        />

        {/* Piece 8 — medium, top centre */}
        <PuzzlePiece
          opacity={0.13}
          style={{
            top: "-10px",
            left: "38%",
            width: "105px",
            height: "105px",
            transform: "rotate(50deg)",
            animation: "puzzleFloat 8.5s ease-in-out infinite",
            animationDelay: "-2.5s",
          }}
        />

        {/* Piece 9 — small, centre-left */}
        <PuzzlePiece
          opacity={0.11}
          style={{
            top: "20px",
            left: "22%",
            width: "80px",
            height: "80px",
            transform: "rotate(-45deg)",
            animation: "puzzleFloat 6.5s ease-in-out infinite",
            animationDelay: "-1s",
          }}
        />

        {/* Piece 10 — large, bottom centre-right */}
        <PuzzlePiece
          opacity={0.10}
          style={{
            bottom: "-10px",
            left: "48%",
            width: "130px",
            height: "130px",
            transform: "rotate(70deg)",
            animation: "puzzleFloat 11s ease-in-out infinite",
            animationDelay: "-7s",
          }}
        />

        {/* Piece 11 — tiny, top-right cluster */}
        <PuzzlePiece
          opacity={0.14}
          style={{
            top: "5px",
            right: "340px",
            width: "60px",
            height: "60px",
            transform: "rotate(-55deg)",
            animation: "puzzleFloat 5.5s ease-in-out infinite",
            animationDelay: "-0.8s",
          }}
        />

        {/* Piece 12 — medium, bottom far-left */}
        <PuzzlePiece
          opacity={0.08}
          style={{
            bottom: "0px",
            left: "-10px",
            width: "100px",
            height: "100px",
            transform: "rotate(30deg)",
            animation: "puzzleFloat 9.5s ease-in-out infinite",
            animationDelay: "-3.5s",
          }}
        />

        {/* Piece 13 — small, centre top */}
        <PuzzlePiece
          opacity={0.12}
          style={{
            top: "15px",
            left: "55%",
            width: "68px",
            height: "68px",
            transform: "rotate(-30deg)",
            animation: "puzzleFloat 7s ease-in-out infinite",
            animationDelay: "-5.5s",
          }}
        />

        {/* Piece 14 — medium, bottom centre-left */}
        <PuzzlePiece
          opacity={0.10}
          style={{
            bottom: "8px",
            left: "30%",
            width: "90px",
            height: "90px",
            transform: "rotate(15deg)",
            animation: "puzzleFloat 10.5s ease-in-out infinite",
            animationDelay: "-4.5s",
          }}
        />

        {/* Piece 15 — tiny accent, right-centre gap filler */}
        <PuzzlePiece
          opacity={0.11}
          style={{
            top: "35px",
            right: "310px",
            width: "55px",
            height: "55px",
            transform: "rotate(80deg)",
            animation: "puzzleFloat 6s ease-in-out infinite",
            animationDelay: "-6.5s",
          }}
        />

        {/* ── Keyframe definition ──────────────────────────────────────────────
            puzzleFloat: gentle vertical drift + subtle rotation.
            translateY moves 12px up then back down — slow enough to feel
            calm rather than distracting behind the auth form.
            Scoped inline so it doesn't pollute globals.css.
        ──────────────────────────────────────────────────────────────────────── */}
        <style>{`
          @keyframes puzzleFloat {
            0%   { transform: var(--tw-transform) translateY(0px)   rotate(var(--r, 0deg)); }
            50%  { transform: var(--tw-transform) translateY(-12px) rotate(var(--r, 0deg)); }
            100% { transform: var(--tw-transform) translateY(0px)   rotate(var(--r, 0deg)); }
          }
        `}</style>

        {/* Logo + brand name — sits above all pieces via z-10 */}
        <div className="container relative z-10 mx-auto px-4">
          <Link href="/" className="inline-flex items-center gap-2">
            <Image
              src="/puzzit_icon.png"
              alt="PuzzIt logo"
              width={36}
              height={36}
              className="rounded-xl"
            />
            <span className="text-xl font-semibold text-white">PuzzleIt</span>
          </Link>
        </div>
      </div>

      {/* ── Main Content ───────────────────────────────────────────────────────
          -mt-24 pulls the auth card up to overlap the header gradient,
          creating the floating-card effect over the puzzle piece background.
      ──────────────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 -mt-24 flex-1">
        <div className="container mx-auto px-4">
          {children}
        </div>
      </div>

      {/* ── Footer ─────────────────────────────────────────────────────────────  */}
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © 2025 PuzzleIt. Turn any image into a puzzle.
      </footer>

    </div>
  )
}