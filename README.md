# GateForge · 门炉

**English** | [中文](./README.zh-CN.md)

> Forge an 8-bit CPU from a single NAND spark.

An original, **pure-static interactive Verilog learning lab** with live **English / Chinese switching**. Compile and simulate a Verilog subset directly in the browser, inspect dynamic SVG schematics and timing waveforms, and drive a 16×16 memory-mapped pixel canvas with an original 6502-compatible 8-bit CPU core.

## Originality & Copyright Notice

- Inspired by the classic "build a computer from fundamental logic gates" pedagogy, **all copy, level names, UI design, SVG schematics, test vectors, and sample programs are original**.
- This project is not affiliated with any commercial game platform or educational game brand and includes no commercial ROMs or copyrighted assets.

## Features

- **Pure-static, zero backend**: Builds to `dist/`, ready for Cloudflare Pages, GitHub Pages, or any static host.
- **Bilingual UI (EN / ZH)**: Instant `中文 | EN` toggle in the top bar, persisted in `localStorage`. All source code comments are written in English.
- **In-browser Verilog subset simulator** (`src/sim/verilog.js`): Supports `module`, vector ranges `[msb:lsb]`, `assign`, `always @(*)`, `always @(posedge clk)`, non-blocking assignments `<=`, `if/else`, `case`, submodule instantiation, and the built-in `nand_gate` primitive.
- **15-level progression** (`src/curriculum/levels.js`):
  - **I · First Gates**: Pulse Inverter, Dual Conjunction, Open Pass, Divergence Detector, Signal Switch
  - **II · Arithmetic Forge**: Two-Bit Sum, Carry Chain, Byte Ripple Adder, Compact ALU
  - **III · Memory & Rhythm**: Edge Flip-Flop, Byte Register, Program Counter
  - **IV · Decode & Flags**: Opcode Decoder, Status Flag Unit
  - **V · Retro Pixel Engine**: 6502-compatible core + 16×16 memory-mapped pixel canvas + 4 original assembly demos
- **Live SVG schematics & timing waveforms**: Manual probe toggles, single-pulse clock stepping, 1-bit stepped waveforms, and multi-bit bus diagrams.

## Deploy to Cloudflare Pages

The repository includes [wrangler.jsonc](./wrangler.jsonc), [public/_headers](./public/_headers), [public/_redirects](./public/_redirects), and [.github/workflows/deploy.yml](./.github/workflows/deploy.yml).

### Option 1: GitHub Actions (Recommended)
Add two repository secrets under **Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN` (permission: Account → Cloudflare Pages → Edit)
- `CLOUDFLARE_ACCOUNT_ID` (shown on the right sidebar of the Cloudflare dashboard)

Every push to `main` automatically runs `npm run test:sim`, builds `dist/`, and deploys to Cloudflare Pages via `cloudflare/wrangler-action@v3`.

### Option 2: Direct Git Integration
1. In the Cloudflare Dashboard go to **Workers & Pages → Create → Pages** and connect `LuYanFCP/verilog-lab`.
2. Build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variable**: `NODE_VERSION=22`

### Option 3: Wrangler CLI
```bash
npm run build
npx wrangler pages deploy dist --project-name=gateforge
```

## Local Development & Testing

```bash
npm install
npm run test:sim   # Run regression tests for all 14 Verilog levels and 4 pixel demos
npm run dev        # Start local dev server
npm run build      # Build pure-static bundle into dist/
```
