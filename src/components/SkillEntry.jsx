import ping1 from "../assets/icons/ping_1.png";
import ping2 from "../assets/icons/ping_2.png";
import ping3 from "../assets/icons/ping_3.png";
import ping4 from "../assets/icons/ping_4.png";
import ping5 from "../assets/icons/ping_5.png";
import { getRelatedItems } from "../data/skillRelations";


const PING_IMAGES = [ping1, ping2, ping3, ping4, ping5];

function getPingImage(proficiency) {
  const index = Math.min(Math.floor(proficiency / 20), 4);
  return PING_IMAGES[index];
}

export default function SkillEntry({ project, skill, selected, onClick, onDoubleClick }) {
  const pingImg = getPingImage(skill.proficiency ?? 0);
  const { relatedProjects, relatedExperiences } = getRelatedItems(skill);

  return (
    <div
      className={`selector-entry skill-entry ${selected ? "selected" : ""}`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      >
      <img
        src={skill.thumbnail}
        alt={skill.title}
        className="world-thumb"
      />

      <div className="world-info">
        <div className="world-title">{skill.title}</div>
        <div className="world-date">{skill.date}</div>
        <div className="world-meta">{skill.metadata}</div>

        
        </div>

      <img
        src={pingImg}
        alt={`Proficiency: ${skill.proficiency}%`}
        className="skill-ping"
      />
    </div>
  );
}