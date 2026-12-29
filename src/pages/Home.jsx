import "../styles/Home.css";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import searchIcon from "../assets/icons/search.png";

const splashTexts = [
  "Computer Science Graduate!",
  "Full Stack Developer!",
  "Built with React!",
  "Coffee Powered!",
  "Open to Work!",
];

const randomSplash =
  splashTexts[Math.floor(Math.random() * splashTexts.length)];

export default function Home({ viewing, setViewing }) {
  const navigate = useNavigate();
  const viewButton = useRef(null);
  const doneButton = useRef(null);

  // Panorama view: Esc exits, and focus moves to whichever button is visible.
  useEffect(() => {
    if (!viewing) return;
    const backTo = viewButton.current;
    doneButton.current.focus();
    const onKey = (e) => e.key === "Escape" && setViewing(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      backTo.focus();
    };
  }, [viewing, setViewing]);

  // Leaving the page (e.g. browser back) mid-view must not leave the panorama draggable elsewhere.
  useEffect(() => () => setViewing(false), [setViewing]);

  return (
    <div className={`minecraft-menu${viewing ? " viewing" : ""}`}>
      <div className="menu-container" inert={viewing}>
        <div className="logo-section">
          <img src={logo} alt="Logo" className="logo-img" />

          <div className="splash-text">{randomSplash}</div>
        </div>

        <div className="button-group">
          <button className="mc-button" onClick={() => navigate("/about")}>
            About Me
          </button>

          <button className="mc-button" onClick={() => navigate("/projects")}>
            Projects
          </button>

          <button className="mc-button" onClick={() => navigate("/experiences")}>
            Experiences
          </button>

          <button className="mc-button" onClick={() => navigate("/skills")}>
            Skills
          </button>

          <div className="bottom-buttons">
            <button className="mc-button small" onClick={() => navigate("/resume")}>
              Resume
            </button>

            <button className="mc-button small" onClick={() => navigate("/contact")}>
              Contact
            </button>

            <button
              ref={viewButton}
              className="mc-button square"
              onClick={() => setViewing(true)}
              aria-label="View panorama"
              title="View panorama"
            >
              <img src={searchIcon} alt="" />
            </button>
          </div>
        </div>

        <div className="bottom-bar">
          <div className="version-block">
            <div className="version">Portfolio v1.0.5.2</div>
            <div className="disclaimer">Fan project • Not affiliated with Mojang/Microsoft</div>
          </div>
          <div className="copyright">Built with React • 2026</div>
        </div>
      </div>

      <div className="panorama-controls" inert={!viewing}>
        <div>Drag to look around</div>
        <button ref={doneButton} className="mc-button" onClick={() => setViewing(false)}>
          Done
        </button>
      </div>
    </div>
  );
}