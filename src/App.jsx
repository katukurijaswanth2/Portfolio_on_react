
import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import { HomeSection } from "./Layout/HomeSection";
import AboutMe from "./Pages/about/AboutMe";


function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomeSection />} />
      <Route path="/about" element = {<AboutMe />}/>
      <Route path="*" element={<HomeSection />} />
    </Routes>
  );
}

export default App;
