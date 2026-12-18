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

`# AnthoCode Studio Lab (`anthocode-studio-lab`)

Offline-first code preview workspace and community studio built by the **G-Tech AnthoFlock** web developer community (`https://g-tech-antho-flock.netlify.app`).

Note: This project does not need to be finished in one sitting. Use the tree below as your build map as you create the remaining files and upload your own image assets.

## Repository Tree & File Status

```text
anthocode-studio-lab/
├── index.html                                          # [Drafted] Intro page, 10-language showcase, theme toggle, auth links
├── preview.html                                        # [Drafted] Multi-file IDE, custom mobile KB, live preview, history scrubber
├── config.js                                           # [Drafted] Shared constants, fetchProjectData(), Firebase RTDB sync hook
├── sw.js                                               # [Drafted] Service worker for offline caching & data-off usage
├── README.md                                           # [Drafted] Tree guide, file roles, and remaining checklist
├── LICENSE                                             # [Drafted] MIT license
├── About_us/
│   └── Registration/
│       ├── Signup.html                                 # [Remaining] Registration UI (4 required fields + extra details)
│       ├── Signin.html                                 # [Remaining] Sign-in UI wired to user profile state
│       └── Holder_userdata.js                          # [Drafted] Profile storage, 500 MB quota check, project records
├── Live_Code_tools/
│   ├── Code_color_file_type/
│   │   └── Code_color_engine.js                        # [Upgraded] Per-language syntax rules for all 10 languages
│   └── Explore_public_projects/
│       └── Explore_all_projects.html                   # [Drafted] Search, live card previews, Fork & Edit handoff
└── assets/
    └── webpage_assets/
        ├── image/
        │   └── gtech-antho-flock-icon.png              # [User Upload] Team logo / favicon (upload manually)
        └── app/
            └── g-tech-antho-flock-preopen-animation.html # [Remaining] Pre-open loader animation
