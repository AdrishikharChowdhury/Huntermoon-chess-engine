import ChessBoard from "@/components/Chessboard";

export default function Home() {
  return (
    <main className="flex h-dvh items-center justify-center overflow-hidden p-4 lg:p-6">
      <ChessBoard />
    </main>
  );
}
