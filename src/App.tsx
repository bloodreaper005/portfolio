import { useEffect } from "react";
import { BrowserRouter, MemoryRouter, Route, Routes } from "react-router-dom";
import { engine } from "./lib/engine";
import { sky } from "./lib/sky";
import { Sky } from "./components/Sky";
import { Hud, LineMap } from "./components/Hud";
import { Home } from "./pages/Home";
import { ProjectPage } from "./pages/ProjectPage";

// A preview build (VITE_ROUTER=memory) runs inside a sandboxed frame that can't change the URL.
const Router = import.meta.env.VITE_ROUTER === "memory" ? MemoryRouter : BrowserRouter;

function App() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    sky.start();
    engine.start();
    return () => engine.stop();
  }, []);

  return (
    <Router>
      <Sky />
      <Hud />
      <LineMap />
      <Routes>
        <Route path="/project/:slug" element={<ProjectPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}

export default App;
