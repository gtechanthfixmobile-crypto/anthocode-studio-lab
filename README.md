# ⚡ AnthoCode Studio Lab

**An offline-first, mobile-friendly Code Preview IDE** built by the [G-Tech AnthoFlock](https://g-tech-antho-flock.netlify.app) Web Developer Community.

AnthoCode Studio Lab combines a zero-latency live preview engine, a custom on-screen coding keyboard, time-travel edit history, instant workspace snapshot sharing, and autonomous bracket/syntax repair inside a lightweight, single-file architecture.

---

## ✨ Features

* **Offline-First Engine** — Auto-saves your multi-file workspace to `localStorage` so you can keep coding with mobile data turned off and sync later.
* **Zero-Leak Live Preview** — Instant HTML, CSS, and JavaScript rendering powered by `iframe` `srcdoc` with an integrated console interceptor and runtime error catcher.
* **⏪ Time-Travel History Scrubber** — Automatically records workspace states so you can scrub backward through edits and watch the live preview rewind.
* **📸 Snapshot Duplication & Sharing** — Captures your complete workspace state into a shareable snapshot URL (ready for Firebase Realtime Database cloud sync).
* **🤖 Autonomous AI Fix** — Detects and auto-heals missing brackets, parentheses, and common formatting issues with one tap.
* **🕸 Dependency Topology View** — Scans project files and maps internal references across HTML, CSS, JS, and JSON modules.
* **⌨️ Custom Mobile Coding Keyboard** — Includes `QWERTY`, `SYMBOLS`, `NUMERIC`, and `CODE_MACROS` layouts, plus a 1-tap toggle to switch to your device's native keyboard.
* **Multi-File Workspace** — Create, edit, and switch between up to 5 files per workspace with a docked autocomplete bar.

---

## 💻 Supported Languages (10 Core)

**Website Languages**
* HTML (`.html`)
* CSS (`.css`)
* JavaScript (`.js`)
* TypeScript (`.ts`)
* JSON (`.json`)

**Machine & System Languages**
* Python (`.py`)
* C++ (`.cpp`)
* Java (`.java`)
* Rust (`.rs`)
* Go (`.go`)

---

## 📁 Project Structure

```text
anthocode-studio-lab/
├── index.html      # Introduction landing page & feature overview
├── preview.html    # Main AnthoCode Studio Lab IDE & live preview engine
├── README.md       # Project documentation
└── LICENSE         # MIT License
