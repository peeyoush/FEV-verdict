# FEVER Verdict Frontend

FEVER Verdict is a single-page claim verification interface. This frontend uses
React and JavaScript, with Vite for local development and production builds. It
communicates with the existing FastAPI backend and keeps the original FEVER
Verdict interface and interactions.

## Technology

- React and React DOM render the interface and manage local UI state.
- JavaScript and JSX are used throughout the frontend.
- Vite serves the app during development and creates the production build.
- Tailwind CSS provides the existing utility-class styling.
- Lucide React supplies the interface icons.
- ESLint checks the JavaScript and JSX source.

This application has one screen, so it does not need a routing library.

## Folder structure

    fever-verdict/
    ├── public/
    │   └── favicon.ico
    ├── src/
    │   ├── app/
    │   │   ├── App.jsx
    │   │   └── main.jsx
    │   ├── components/
    │   │   ├── background/       Particle canvas
    │   │   ├── claim/            Welcome and compact claim inputs
    │   │   ├── common/           Buttons and API error notice
    │   │   ├── evidence/         Evidence cards and keyword highlighting
    │   │   ├── layout/           Sidebar, theme switch, and history
    │   │   ├── loading/          Six processing steps and skeleton cards
    │   │   └── results/          Verdict and confidence visualizations
    │   ├── constants/            Processing steps and verdict styles
    │   ├── hooks/                Verification, history, and theme state
    │   ├── pages/                Main FEVER Verdict screen
    │   ├── services/             FastAPI request and response handling
    │   ├── styles/               Global styles and animations
    │   └── utils/                 Claim, evidence, and display helpers
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js

### Main component responsibilities

- **HomePage** connects page state to the visual components.
- **Sidebar** displays the theme toggle, collapsible navigation, and claim history.
- **WelcomeClaimInput** and **ClaimInput** handle the centered and compact claim
  entry states.
- **ParticleBackground** draws and animates the interactive canvas background.
- **LoadingState** displays the six reasoning steps and evidence skeletons.
- **ResultCard** composes the verdict, confidence chart, evidence, and actions.
- **EvidenceCard** handles expansion, source links, relevance, and matched words.

## Configure the backend URL

The frontend reads the **VITE_API_BASE_URL** variable. For local development,
copy the example file to **.env.local**:

~~~powershell
Copy-Item .env.example .env.local
~~~

The default URL is **http://127.0.0.1:8000**. Change the value in **.env.local**
if your FastAPI server uses a different address. Environment variables exposed
to Vite client code must use the **VITE_** prefix.

The frontend posts JSON to **POST /predict**:

~~~json
{ "claim": "The Eiffel Tower is located in Paris." }
~~~

The response contains **label**, **confidence**, **breakdown**, and **evidence**.
The service layer maps this response for the React components and displays API
errors in the interface. The FastAPI backend remains a separate application.

## Run locally

Use two terminals from the repository root.

### 1. Start FastAPI

~~~powershell
cd fever-backend
.\venv\Scripts\Activate.ps1
python -X utf8 -m uvicorn main:app --reload --port 8000
~~~

If the virtual environment is not already set up, install the dependencies from
**fever-backend/requirements.txt** first.

### 2. Start the frontend

~~~powershell
cd fever-verdict
npm install
npm run dev
~~~

Open [http://localhost:3000](http://localhost:3000). Vite uses port 3000 because
the current FastAPI CORS configuration allows that local frontend origin.

## Production build

~~~powershell
npm run build
npm run preview
~~~

The production files are written to **dist/**. The preview server uses port 3000
to match the current local CORS allowlist.

## Troubleshooting

- **Address already in use:** Stop the process using port 3000 or choose another
  port and add that frontend origin to the backend's CORS allowlist.
- **API connection error:** Confirm FastAPI is running on port 8000 and that
  **VITE_API_BASE_URL** points to its base URL. Restart Vite after editing an
  environment file.
- **CORS error:** The current backend allows **http://localhost:3000**. A
  different frontend hostname or port must also be allowed by FastAPI.
- **Prediction model or Wikipedia data error:** These are backend startup
  requirements; check the backend environment, model checkpoint, and Wikipedia
  data paths.
- **Dependency install error:** Check the installed Node.js version and rerun
  **npm install** from this folder.
