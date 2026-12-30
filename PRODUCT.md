# Solisona landing site

Assumptions below are taken from the project brief and the public repository `slabvolt/solisona`. They were not reconfirmed in a separate interview because the request already named the audience, the hardware facts, and the visual direction.

## Platform

web

## Product

Solisona is an open-source, repairable behind-the-ear (BTE/RIC) hearing aid. The site is the public front door for `solisona.com`, with routes for `/`, `/hardware`, `/roadmap`, and `/clinics`. It points people to the hardware, firmware, and docs at `https://github.com/slabvolt/solisona`, licensed `AGPL-3.0-or-later`. The companion app demo lives at `https://app.solisona.com`.

## Audience

People who wear hearing aids and are stuck with clinic-locked pricing, plus engineers who want to study, build, or repair an open aid. The site has to stay honest: the project is pre-bench research, not a certified medical device.

## Mechanism

A dual-chip wearable design (ADAU1787 audio DSP and nRF5340 Bluetooth LE Audio), a screwed repairable shell, and three interchangeable battery sleds on one dock. The DSP chain ends in a hard MPO limiter that must be measured on an IEC 711 coupler before any in-ear use.

## Stack

Vite, React, and TypeScript. Delegated by the build request, which asked for a running landing site rather than a named framework.

## Constraints

- Do not invent specs. Use the repository facts.
- Battery sleds are Size 13 zinc-air, Size 675 zinc-air, and a drop-in rechargeable Li-ion sled. Do not use placeholder Li-Po milliamp-hour labels.
- Ear-safety notice stays prominent.
- No em dashes or en dashes in site copy.
