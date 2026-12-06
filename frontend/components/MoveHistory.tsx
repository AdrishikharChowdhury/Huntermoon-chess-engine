import { MoveHistoryProps } from '@/types/types'
import { ChessQueen } from 'lucide-react'
import React from 'react'

const MoveHistory = ({moveHistory}:MoveHistoryProps) => {
  return (
    <div className="mt-6 h-full max-w-250">
      <h2 className="text-6xl font-extrabold mb-6 flex items-center gap-4">
        <ChessQueen size={60} />
        <p>HunterMoon</p>
      </h2>
      <section className="p-4 bg-yinmn-blue w-150 flex flex-col gap-4 rounded-lg">
        <h3 className="text-4xl font-extrabold">Move History</h3>

        <div className="flex flex-col p-2 gap-4">
          {Array.from(
            { length: Math.ceil(moveHistory.length / 2) },
            (_, index) => (
              <div
                key={index}
                className="grid grid-cols-[40px_1fr_1fr] gap-3 bg-yinmn-blue-800 p-4 rounded-lg text-lg"
              >
                <span>{index + 1}.</span>
                <span>{moveHistory[index * 2]}</span>
                <span>{moveHistory[index * 2 + 1] ?? ""}</span>
              </div>
            ),
          )}
        </div>
      </section>
    </div>
  )
}

export default MoveHistory