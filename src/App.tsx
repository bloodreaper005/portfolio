import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import ProjectPage from "./pages/ProjectPage";

export default function App() {
  return (
    <Routes>
      <Route path="/project/:slug" element={<ProjectPage />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
