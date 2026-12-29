import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import About from "./pages/About";
import Experiences from "./pages/Experiences";
import Skills from "./pages/Skills";
import Contact from "./pages/Contact";
import Resume from "./pages/Resume";

import ProjectDetail from "./pages/ProjectDetail";
import FlyBrainPlay from "./pages/FlyBrainPlay";
import SkillDetail from "./pages/SkillDetail";
import ExperienceDetail from "./pages/ExperienceDetail";

import Panorama from "./components/Panorama";
import SelectionInvert from "./components/SelectionInvert";


export default function App() {
  const [viewingPanorama, setViewingPanorama] = useState(false);

  return (
    <>
        <Panorama interactive={viewingPanorama} />
        <Routes>
        <Route path="/" element={<Home viewing={viewingPanorama} setViewing={setViewingPanorama} />} />


        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/projects/fruit-fly/play" element={<FlyBrainPlay />} />
        <Route path="/about" element={<About />} />
        <Route path="/experiences" element={<Experiences />} />
        <Route path="/experiences/:id" element={<ExperienceDetail />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/skills/:id" element={<SkillDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/resume" element={<Resume />} />
        </Routes>
        <SelectionInvert />

    </>
  );
}