# Password Strength & Breach Checker

A privacy-focused, client-side cybersecurity web application built with plain HTML, CSS, and JavaScript. It evaluates password strength locally in real time and checks for known data breaches using the Have I Been Pwned API without ever exposing your password.

**Live Demo:** `https://<Rishika-kandivalasa-epimonos>.github.io/CRYPTOVA-sentinel/`

## Features
- **Real-Time Strength & Entropy Analysis:** Calculates password entropy in bits, updates a color-coded strength meter (`Weak`, `Moderate`, `Strong`), and provides a live checklist (length, uppercase, lowercase, numbers, symbols).
- **Privacy-First Breach Checking (*k*-Anonymity):** Hashes the password locally in the browser using SHA-1 via the Web Crypto API and sends only the first 5 characters of the hash to the Have I Been Pwned API.
- **Password Visibility Toggle:** Switch between masked and plain-text input while testing.
- **Cyber Visual Aesthetic:** Frosted dark UI card set over a continuously falling binary-rain background.

## Tech Stack
- HTML5
- CSS3
- Vanilla JavaScript (Web Crypto API & Fetch API)

## How to Run Locally
Because browsers restrict cryptographic APIs and certain fetch requests on `file://` URLs, run the project through a local server:
1. Clone or download this repository.
2. Open the folder in VS Code.
3. Start it with the **Live Server** extension (or run `python -m http.server` in your terminal).

## Security Note
Your password never leaves your device. Only a 5-character SHA-1 hash prefix is transmitted during breach checks, and the full hash comparison happens entirely in your browser.
