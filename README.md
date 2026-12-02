# GST Simulation Portal — Web, Android (.apk) & Windows (.exe)

**EDUCATIONAL SAMPLE – NOT VALID FOR ACTUAL GST FILING**

Interactive educational GST portal simulator inspired by `www.gst.gov.in`, covering 20 practical modules, 20 theory chapters, Returns & PMT-06 Electronic Ledger filing simulation, Practical Lab, Assessments, Teacher Dashboard, and 11 PDF report/workbook generators.

## 1. Live Website (Vercel)
- **Production URL**: https://gst-simulation-portal.vercel.app
- **Local Development**:
  ```bash
  npm install
  npm run dev
  ```
- **Demo Accounts**:
  - Student 1: `student1` / `pass123`
  - Student 2: `student2` / `pass123`
  - Teacher / Admin: `teacher1` / `teach123`

## 2. Windows Desktop App (`.exe`)
Source in `desktop-windows/`:
- Built with Electron (`desktop-windows/main.js`) + `electron-builder` (NSIS installer & standalone portable `.exe`).
- Connects to the live Vercel portal (with offline fallback screen and `Portal` menu switch to `http://localhost:3000`).
- Local Windows build command:
  ```bash
  cd desktop-windows
  npm install
  npm run dist:win
  ```
- Automated cloud build via GitHub Actions (`.github/workflows/build-apk-and-exe.yml`) produces:
  - `GST-Simulation-Portal-1.0.0-x64-nsis.exe` (Windows Installer)
  - `GST-Simulation-Portal-1.0.0-x64-portable.exe` (Portable Executable)

## 3. Android Mobile App (`.apk`)
Source in `mobile-android/`:
- Built with Capacitor (`@capacitor/android`) wrapping the live Vercel portal (`com.gstsimulation.portal`).
- Local Android build command (requires JDK 17 + Android SDK):
  ```bash
  cd mobile-android
  npm install
  npx cap add android
  npx cap sync android
  cd android && ./gradlew assembleDebug
  ```
- Automated cloud build via GitHub Actions (`.github/workflows/build-apk-and-exe.yml`) produces:
  - `GST-Simulation-Portal-Android.apk`
