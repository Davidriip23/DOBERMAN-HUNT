<div align="center">

# 🐕 DOBERMAN HUNT — 3D Retro Arcade FPS
### Modern Canvas Physics, Foley Soundscape & Dual Mobile IAP Backend

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=for-the-badge)](https://www.gnu.org/licenses/gpl-3.0)
[![HTML5 Canvas](https://img.shields.io/badge/Engine-HTML5%20Canvas%20%2F%202.5D-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![TypeScript](https://img.shields.io/badge/Backend-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Web Audio API](https://img.shields.io/badge/Audio-Web%20Audio%20API-FF6F00?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![StoreKit 2 & Play Billing](https://img.shields.io/badge/IAP-StoreKit%202%20%26%20Google%20Play-00C853?style=for-the-badge)](https://developer.apple.com/storekit/)

<p align="center">
  <img src="assets/portada.png" width="720" alt="Doberman Hunt Banner" style="border-radius: 16px; border: 1px solid rgba(255,165,0,0.4); box-shadow: 0 10px 30px rgba(0,0,0,0.8);" />
</p>

> **"An authentic retro arcade hunting tribute re-engineered from scratch with modern canvas physics, dynamic weapon recoil, and Atlas the Doberman."**

[🎮 Playable Architecture](#-playable-architecture) · [🔫 Arsenal & Mechanics](#-arsenal--tactical-mechanics) · [💳 IAP Backend Engine](#-cross-platform-billing-engine) · [⚡ Quickstart](#-quickstart) · [📜 Retro Manifesto](#-the-arcade-tribute-manifesto)

---

</div>

## 🐕 What is Doberman Hunt?

**Doberman Hunt** is an arcade first-person hunting tribute inspired by legendary 80s/90s duck-hunting mechanics, completely re-engineered from the ground up for modern web browsers and mobile touchscreens.

Instead of generic pixel clones, **Doberman Hunt** features:
1. **Atlas the Doberman Companion:** Fully animated faithful hunting hound with contextual retrieval reactions, celebrating your marksmanship or mocking missed opportunities.
2. **Heavy Arsenal Evolution:** Shotguns, assault rifles, grenade launchers, and laser weaponry featuring screen shake, recoil vectors, and progressive particle muzzle flashes.
3. **Pure Client Standalone:** 100% self-contained HTML5 Canvas engine with zero frontend build dependencies — runs at a locked **60 FPS** in any browser.
4. **Enterprise IAP Backend:** Production-grade Node.js / TypeScript microservice for cryptographic server-side receipt validation (Apple StoreKit 2 JWS & Google Play Billing v3).

---

## 🎮 Playable Architecture

```
                       ┌─────────────────────────────────────┐
                       │          DOBERMAN HUNT              │
                       │     Arcade Engine Architecture      │
                       └──────────────────┬──────────────────┘
                                          │
          ┌───────────────────────────────┴───────────────────────────────┐
          │                                                               │
          ▼                                                               ▼
   🎯 CLIENT ARCADE ENGINE                                     🛡️ ENTERPRISE BILLING MICROSERVICE
   • HTML5 Canvas 2.5D Particle View                           • Node.js / Express / TypeScript
   • Parallax Retro Backgrounds                                • Apple StoreKit 2 JWS Verification
   • Web Audio API Synthesizer & SFX                           • Google Play v3 Token Hash Cache
   • Recoil & Dynamic Weapon Physics                           • Idempotent SQLite Entitlements Ledger
   • Touch / Mouse Virtual Reticle                             • Webhook Revocation / Refund Sync
```

---

## 🔫 Arsenal & Tactical Mechanics

- **Classic Double-Barrel Shotgun:** High-spread pellet dispersion ideal for close-range flock clears.
- **Hunting Carbine:** High precision, single-round velocity with critical headshot multipliers.
- **Tactical Auto-Shotgun:** Rapid-fire cyclic rate with dynamic recoil accumulation.
- **Heavy Explosive Launcher:** AoE radius fragmentation destroying multiple targets simultaneously.
- **Precision Laser Array:** Zero-travel-time beam with custom canvas glow shaders.

---

## 💳 Cross-Platform Billing Engine (`src/`)

The repository includes a battle-tested microservice for in-app purchase validation:

- **Apple StoreKit 2:** Validates signed JWS transaction payloads directly against Apple Root Certificates without deprecated legacy verifyReceipt endpoints.
- **Google Play Developer API:** Verifies purchase tokens with SHA-256 hash caching to prevent duplicate replay attacks.
- **Idempotency Guarantee:** SQLite backing with atomic transactions ensures entitlements (`remove_ads`, weapon unlocks) are awarded exactly once.

---

## ⚡ Quickstart

### 1. Play the Game Instantly (No Installation Required)

Double click `index.html` or run any local HTTP server:

```bash
# Clone the repository
git clone https://github.com/Davidriip23/Doberman-Hunt.git
cd Doberman-Hunt

# Serve with python or npx
npx serve .
# or
python3 -m http.server 8080
```

Open `http://localhost:8080` in your desktop or mobile browser.

### 2. Run the IAP Billing Server (Optional)

```bash
# Install backend dependencies
npm install

# Configure environment keys
cp .env.example .env

# Launch TypeScript backend
npm start
```

---

## 📜 The Arcade Tribute Manifesto

> *“Video games were born in the arcades: responsive controls, instant gratification, and memorable mechanics. Doberman Hunt bridges 80s nostalgia with modern Web standards.”*

This repository is an **original open-source technical tribute**. It does not use copyrighted ROMs or proprietary code from historical titles; every sprite animation, physics equation, and audio pipeline was authored for modern web execution.

---

## 👨‍💻 Author & Engineering Leadership

Created with passion by **[David Rip](https://github.com/Davidriip23)**.

- **LinkedIn:** [David García Rip](https://linkedin.com/in/david-garcia-rip)
- **Executive Desk:** [WhatsApp Direct](https://wa.me/573185266584)
- **Ecosystem:** Founder & AI Systems Architect at **BASTION AI** & **CAV SaaS**.

---

## 📄 License

This project is open-source under the **GNU General Public License v3.0 (GPLv3)**.  
See the [LICENSE](LICENSE) file for complete details.

<div align="center">
  <sub>Authored by David Rip · Santiago de Cali, Colombia</sub>
</div>
