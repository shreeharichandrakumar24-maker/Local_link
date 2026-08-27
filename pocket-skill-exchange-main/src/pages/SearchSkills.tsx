import { useState, useEffect, useMemo } from "react";
import SkillCard from "@/components/SkillCard";
import { Search } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/config/firebaseConfig";

function getDistance(lat1:number,lon1:number,lat2:number,lon2:number){

const R = 6371;

const dLat=(lat2-lat1)*Math.PI/180;
const dLon=(lon2-lon1)*Math.PI/180;

const a =
Math.sin(dLat/2)*Math.sin(dLat/2)+
Math.cos(lat1*Math.PI/180)*
Math.cos(lat2*Math.PI/180)*
Math.sin(dLon/2)*
Math.sin(dLon/2);

const c=2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));

return R*c;

}

const SearchSkills = () => {

  const [skills, setSkills] = useState<any[]>([]);
  const [nearbySkills,setNearbySkills] = useState<any[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {

    const fetchSkills = async () => {

      const snapshot = await getDocs(collection(db, "skills"));

      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setSkills(list);

    };

    fetchSkills();

  }, []);

  const filtered = useMemo(() => {

    return skills.filter((skill: any) =>
      skill.title.toLowerCase().includes(query.toLowerCase()) ||
      skill.category.toLowerCase().includes(query.toLowerCase())
    );

  }, [skills, query]);

  const handleNearMe = () => {

    navigator.geolocation.getCurrentPosition((pos)=>{

      const lat=pos.coords.latitude;
      const lng=pos.coords.longitude;

      const filteredNearby = skills.filter((skill:any)=>{

        if(!skill.lat || !skill.lng) return false;

        const distance = getDistance(lat,lng,skill.lat,skill.lng);

        return distance <= 20;

      });

      setNearbySkills(filteredNearby);

    });

  };

  const displaySkills =
    nearbySkills.length > 0 ? nearbySkills : filtered;

  return (

    <div className="page-container">

      <h1 className="font-display text-3xl font-extrabold mb-6">
        Search Skills
      </h1>

      <button
        className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
        onClick={handleNearMe}
      >
        Near Me (20km)
      </button>

      <div className="relative mb-6">

        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2" />

        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setNearbySkills([]); // reset nearby when searching
          }}
          placeholder="Search skills..."
          className="input-field pl-10"
        />

      </div>

      <p className="text-sm text-muted-foreground mb-4">
        {displaySkills.length} skills found
      </p>

      {displaySkills.length > 0 ? (

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

          {displaySkills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}

        </div>

      ) : (

        <div className="card-elevated p-12 text-center">

          <Search size={48} className="mx-auto text-muted-foreground/30 mb-4" />

          <h3 className="font-display font-bold mb-2">
            No skills found
          </h3>

        </div>

      )}

    </div>

  );

};

export default SearchSkills;