import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/layout/AppShell";
import SignIn from "./pages/SignIn";
import Overview from "./pages/Overview";
import Assistant from "./pages/Assistant";
import Library from "./pages/Library";
import Connections from "./pages/Connections";
import Security from "./pages/Security";

/** Routage : écran de connexion seul, les 5 écrans d'app dans la coquille. */
export default function App() {
  return (
    <Routes>
      <Route path="/connexion" element={<SignIn />} />
      <Route element={<AppShell />}>
        <Route path="/" element={<Overview />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/bibliotheque" element={<Library />} />
        <Route path="/connexions" element={<Connections />} />
        <Route path="/securite" element={<Security />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
