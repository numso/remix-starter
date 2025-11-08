import type { Remix } from '@remix-run/dom'
import { dom } from '@remix-run/events'

export default function App () {
  return <Board width={350} height={225} />
}

type Cell = {
  x: number
  y: number
  a: boolean
  b: boolean
  neighbors: Cell[]
}
type Cells = { [key: string]: Cell }
type Which = 'a' | 'b'

function evolve (cells: Cells, current: Which) {
  console.time('evolve')
  let next: Which = current === 'a' ? 'b' : 'a'
  for (let coord in cells) {
    let cell = cells[coord]
    let living = cell.neighbors.map(a => a[current]).filter(Boolean).length
    cell[next] = (cell[current] && living === 2) || living === 3
  }
  console.timeEnd('evolve')
}

function Board (
  this: Remix.Handle,
  { width, height }: { width: number; height: number }
) {
  let i = 0
  let cells: Cells = {}
  let current: Which = 'a'
  let interval: number | undefined

  for (let x = 0; x < width; ++x) {
    for (let y = 0; y < height; ++y) {
      cells[`${x}-${y}`] = { x, y, a: false, b: false, neighbors: [] }
    }
  }
  for (let coord in cells) {
    cells[coord].neighbors = [
      cells[`${cells[coord].x - 1}-${cells[coord].y - 1}`],
      cells[`${cells[coord].x}-${cells[coord].y - 1}`],
      cells[`${cells[coord].x + 1}-${cells[coord].y - 1}`],
      cells[`${cells[coord].x - 1}-${cells[coord].y}`],
      cells[`${cells[coord].x + 1}-${cells[coord].y}`],
      cells[`${cells[coord].x - 1}-${cells[coord].y + 1}`],
      cells[`${cells[coord].x}-${cells[coord].y + 1}`],
      cells[`${cells[coord].x + 1}-${cells[coord].y + 1}`]
    ].filter(Boolean)
  }

  let tick = () => {
    evolve(cells, current)
    current = current === 'a' ? 'b' : 'a'
    update()
    interval = requestAnimationFrame(tick)
    i++
    if (i === 100) {
      stopGame()
      console.timeEnd('game')
    }
  }

  let startGame = () => {
    if (interval) return
    i = 0
    console.time('game')
    interval = requestAnimationFrame(tick)
  }

  let stopGame = () => {
    if (interval) cancelAnimationFrame(interval)
    interval = undefined
  }

  let randomize = () => {
    for (let x = 0; x < width; ++x) {
      for (let y = 0; y < height; ++y) {
        cells[`${x}-${y}`][current] = Math.random() < 0.5
      }
    }
  }

  let update = () => {
    this.update()
  }

  randomize()

  return () => (
    <div>
      <div class='flex items-center gap-4 p-4'>
        <button
          on={dom.click(startGame)}
          class='cursor-pointer rounded bg-blue-200 px-2 py-1 hover:bg-blue-300'
        >
          START
        </button>
        <button
          on={dom.click(stopGame)}
          class='cursor-pointer rounded bg-blue-200 px-2 py-1 hover:bg-blue-300'
        >
          STOP
        </button>
        <button
          on={dom.click(tick)}
          class='cursor-pointer rounded bg-blue-200 px-2 py-1 hover:bg-blue-300'
        >
          TICK
        </button>
        <button
          on={dom.click(() => {
            randomize()
            update()
          })}
          class='cursor-pointer rounded bg-blue-200 px-2 py-1 hover:bg-blue-300'
        >
          RANDOMIZE
        </button>
      </div>
      <div class='relative'>
        {Object.keys(cells).map(coord => (
          <Cell
            key={coord}
            x={cells[coord].x}
            y={cells[coord].y}
            alive={cells[coord][current]}
          />
        ))}
      </div>
    </div>
  )
}

const SIZE = 4

type CellProps = {
  x: number
  y: number
  alive: boolean
}

function Cell (this: Remix.Handle, { x, y, alive }: CellProps) {
  return (
    <div
      class='absolute'
      style={{
        width: SIZE,
        height: SIZE,
        left: x * SIZE,
        top: y * SIZE,
        background: alive ? 'black' : 'white'
      }}
    />
  )
}

// base:   79873.216796875
