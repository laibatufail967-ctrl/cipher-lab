# Classical Ciphers Lab – Hill (2×2) & Vigenère

Interactive Information Security project built with plain HTML, CSS and JavaScript (no backend, no APIs, works on GitHub Pages).

## Features
- **Hill Cipher (2×2):** theory, encryption, decryption with inverse matrix mod 26, determinant and modular inverse steps, input validation, brute force, digraph frequency analysis, known-plaintext key recovery, countermeasures, applications.
- **Vigenère Cipher:** theory, encryption, decryption, step-by-step table, brute force (keys up to length 4), Kasiski + Index of Coincidence + frequency analysis (auto key recovery), known-plaintext attack, countermeasures, applications.
- Comparison table and conclusion. Responsive on mobile and desktop. A=0 … Z=25.

## Files
| File | Purpose |
|------|---------|
| index.html | Page structure and all explanations |
| style.css | Styling and responsive layout |
| script.js | Cipher logic, attacks, validation, navigation |
| README.md | This guide |

## Run locally
1. Extract the ZIP. 2. Open the folder in VS Code (File > Open Folder). 3. Install the **Live Server** extension. 4. Right-click `index.html` > **Open with Live Server**.

## Deploy on GitHub Pages
1. Create a new **public** repository on github.com (e.g. `cipher-lab`).
2. Click **Add file > Upload files**, drag in `index.html`, `style.css`, `script.js`, `README.md` (the files, not the folder), then **Commit changes**.
3. Go to **Settings > Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. Wait 1–2 minutes. Your URL is `https://YOUR-USERNAME.github.io/cipher-lab/`.

## Quick test values
- Hill key [[3,3],[2,5]]: HELP → HIAT (and back).
- Vigenère key LEMON: ATTACK AT DAWN → LXFOPV EF RNHR.
