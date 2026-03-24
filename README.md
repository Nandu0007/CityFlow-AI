# CityFlow AI: Enterprise Traffic Management Platform

![CityFlow Dashboard Concept](public/vite.svg)

An advanced, real-time 3D traffic management and analysis system. Built with React.js, Three.js, and Google Gemini Vision AI, CityFlow transforms conventional traffic monitoring into a high-fidelity, interactive, and autonomous smart-city backbone.

## 🚀 Key Features

* **Real-time 3D Fleet Tracking**: Monitors autonomous vehicles across distinct environmental biomes (Urban, Desert, Coastal, Forest) generating procedural traffic streams mapped natively to 3D meshes seamlessly at 60FPS.
* **AI-Powered E-Challans**: Validates imagery uploaded from traffic cameras against 12 critical transport rules utilizing the Google Gemini 2.5 Flash API. Instantly stitches and downloads professional, timestamped digital PDF citations (`jsPDF` integration).
* **Cross-Feed Suspect Detection**: Intelligent tracking matrices continuously ping the Global Tracking Manifest. Wanted vehicles are dynamically identified and targeted with glaring red wireframe boxes and pulsing 2D HUD projections automatically overlayed into specific CCTV feeds.
* **Global Weather Manipulation Engine**: Forces absolute real-time procedural weather events (Snowstorms, Heavy Rain, Dense Fog). Triggers system-wide dynamic fog densification, ambient light color shifts, and physically simulated falling particles matching camera momentum.
* **Synchronized Intersection Matrix**: Global state intersection overrides instantly trigger cascading physical reactions within the Three.js viewport; vehicles perform autonomous deceleration, braking, and wait-state logic depending on explicit red/green signal broadcast commands.
* **Edge-Persistent Archival Layer**: Fully simulated IndexedDB persistence backend architecture. Archives real-time telemetric throughput points globally every 10 seconds allowing `Analytics` tools to parse entirely valid, continuously updated historical graphs seamlessly.

## 🛠 Tech Stack

* **Frontend Framework**: React 18, Vite
* **3D Rendering**: Three.js, WebGL
* **Styling & UI**: Vanilla CSS, Lucide-React Icons
* **Data Visualization**: Recharts
* **AI Vision Integration**: Google Generative AI (Gemini Flash v2.5)
* **Document Generation**: jsPDF

## 📦 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/cityflow-ai.git
   cd cityflow-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Add Google Gemini API Key:**
   - Launch the application on `localhost:5173`
   - Navigate to **"City Settings"**
   - Provide your `AIza...` key directly in the UI (it will be persisted locally)

## 🎨 System Architecture

This project originally began as a UI prototype but was systematically rewritten into a complete web-gl driven enterprise dashboard. It manages a master loop capable of maintaining 12 independent Three.js render contexts simultaneously without cratering browser thread performance.

### Designed exclusively for modern smart-city intersections.
