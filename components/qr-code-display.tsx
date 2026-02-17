"use client"

import { useEffect, useRef } from "react"

interface QrCodeDisplayProps {
  value: string
  size?: number
  className?: string
}

export function QrCodeDisplay({ value, size = 200, className }: QrCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Simple QR-like pattern generator for visual display
    const moduleSize = Math.floor(size / 25)
    const modules = 25
    canvas.width = size
    canvas.height = size

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, size, size)

    // Generate deterministic pattern from value
    const hash = simpleHash(value)
    const data = generateQrData(hash, modules)

    ctx.fillStyle = "#1a1a2e"

    // Draw finder patterns
    drawFinderPattern(ctx, 0, 0, moduleSize)
    drawFinderPattern(ctx, (modules - 7) * moduleSize, 0, moduleSize)
    drawFinderPattern(ctx, 0, (modules - 7) * moduleSize, moduleSize)

    // Draw data modules
    for (let row = 0; row < modules; row++) {
      for (let col = 0; col < modules; col++) {
        if (isFinderArea(row, col, modules)) continue
        if (data[row * modules + col]) {
          ctx.fillRect(col * moduleSize, row * moduleSize, moduleSize, moduleSize)
        }
      }
    }
  }, [value, size])

  return (
    <div className={className}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded-lg"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  )
}

function simpleHash(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash + char) | 0
  }
  return Math.abs(hash)
}

function generateQrData(seed: number, modules: number): boolean[] {
  const data: boolean[] = []
  let s = seed
  for (let i = 0; i < modules * modules; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    data.push(s % 3 !== 0)
  }
  return data
}

function isFinderArea(row: number, col: number, modules: number): boolean {
  if (row < 8 && col < 8) return true
  if (row < 8 && col >= modules - 8) return true
  if (row >= modules - 8 && col < 8) return true
  return false
}

function drawFinderPattern(ctx: CanvasRenderingContext2D, x: number, y: number, ms: number) {
  // Outer border
  ctx.fillRect(x, y, 7 * ms, 7 * ms)
  // White inner
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(x + ms, y + ms, 5 * ms, 5 * ms)
  // Inner dark
  ctx.fillStyle = "#1a1a2e"
  ctx.fillRect(x + 2 * ms, y + 2 * ms, 3 * ms, 3 * ms)
}
