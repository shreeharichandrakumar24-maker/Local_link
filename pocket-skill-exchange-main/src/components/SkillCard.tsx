import { Link } from "react-router-dom";
import { MapPin, Clock, IndianRupee } from "lucide-react";
import { useState } from "react";
import RatingStars from "./RatingStars";
import ChatModal from "./ChatModal";
import type { Skill } from "@/data/mockData";

interface SkillCardProps {
  skill: Skill;
}

const SkillCard = ({ skill }: SkillCardProps) => {

  const [openChat, setOpenChat] = useState(false);

  return (
    <>
      <Link to={`/skill/${skill.id}`} className="card-elevated p-6 block group relative overflow-hidden">
        
        {/* Subtle hover background highlight */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="flex items-start justify-between mb-4 relative z-10">
          <span className="badge-category bg-secondary/80 backdrop-blur-sm group-hover:bg-secondary transition-colors">{skill.category}</span>
          <div className="flex items-center gap-1 text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">
            <IndianRupee size={14} />
            {skill.pricePerHour !== undefined ? skill.pricePerHour : (skill as any).price || "N/A"}/hr
          </div>
        </div>

        <h3 className="font-display text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
          {skill.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {skill.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {skill.location}
            </span>

            <span className="flex items-center gap-1">
              <Clock size={12} />
              {skill.availability}
            </span>

          </div>

          <div className="flex items-center gap-1">
            <RatingStars rating={skill.rating} size={12} />
            <span className="text-xs text-muted-foreground">
              ({skill.reviewCount})
            </span>
          </div>
        </div>

        <div className="mt-5 relative z-10 w-full">
           {/* Chat Button */}
          <button
            onClick={(e) => {
              e.preventDefault(); // Prevent triggering the Link
              setOpenChat(true);
            }}
            className="w-full bg-secondary text-secondary-foreground font-medium py-2 rounded-lg hover:bg-primary hover:text-primary-foreground transition-all duration-300 flex items-center justify-center gap-2"
            >
            Chat with Provider
          </button>
        </div>

      </Link>

      {/* Chat Modal */}
      <ChatModal
        providerId={skill.providerId}
        isOpen={openChat}
        onClose={() => setOpenChat(false)}
      />
    </>
  );
};

export default SkillCard;