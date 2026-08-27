import { useEffect, useState } from "react";
import SkillCard from "@/components/SkillCard";
import { Link } from "react-router-dom";
import {
  PlusCircle, Search, Briefcase, TrendingUp, Users, MapPin,
  ShieldCheck, // for Watchman
  Wrench, // for Plumber
  Zap, // for Electrician
  Hammer, // for Carpenter
  BookOpen, // for Tutor
  ChefHat, // for Cook
  Car, // for Mechanic
  Sparkles, // for Maid
  Loader2 // added Loader2
} from "lucide-react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebaseConfig";
import { useAuth } from "@/context/AuthContext";
import MapView from "@/components/MapView";
import { toast } from "sonner";

const Dashboard = () => {

  const { user } = useAuth();

  const [skills, setSkills] = useState<any[]>([]);
  const [mySkills, setMySkills] = useState<any[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const requestLocation = (showToast = true) => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by this browser.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Reverse geocoding using Nominatim API
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`, {
            headers: {
              'Accept-Language': 'en-US,en;q=0.9'
            }
          });
          
          if (!response.ok) throw new Error("Failed to fetch location data");
          const data = await response.json();
          
          const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || "Unknown Location";
          
          if (user && city !== "Unknown Location") {
            // Update Firestore
            await updateDoc(doc(db, "users", user.id), { location: city });
            if (showToast) toast.success(`Location updated to ${city}`);
          } else {
             if (showToast) toast.success("Location access granted");
          }
        } catch (error) {
          console.error("Error fetching city:", error);
          toast.error("Failed to determine city name.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        let errorMessage = "Failed to get location.";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission denied. Please enable it in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "The request to get user location timed out.";
            break;
        }
        toast.error(errorMessage);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    // Trigger location access silently while entering the dashboard
    // Only ask if user doesn't already have a valid location set
    if (user && (!user.location || user.location === "Not set")) {
      requestLocation(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {

    const fetchSkills = async () => {

      try {

        const snapshot = await getDocs(collection(db, "skills"));

        const skillsList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setSkills(skillsList);

        if (user) {
          const mine = skillsList.filter((s: any) => s.providerId === user.id);
          setMySkills(mine);
        }

      } catch (error) {
        console.error("Error fetching skills:", error);
      }

    };

    fetchSkills();

  }, [user]);

  if (user === undefined) {
    return (
      <div className="p-10 text-center">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="page-container pb-24">

      {/* Welcome */}

      <div className="mb-8 flex flex-col md:flex-row md:items-start justify-between gap-4">

        <div>
          <h1 className="font-display text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-accent animate-in fade-in slide-in-from-bottom-2 duration-500">
            Welcome, {user.name}
          </h1>

          <p className="text-muted-foreground mt-1">
            {user.role === "provider"
              ? "Manage your skills and reach more people in your community."
              : "Find skilled professionals near you."}
          </p>
        </div>

        {/* Location Permission Button */}
        <button
          onClick={() => requestLocation(true)}
          disabled={isLocating}
          className="flex md:hidden items-center justify-center gap-2 w-full py-3 bg-primary/10 text-primary font-semibold rounded-xl hover:bg-primary/20 transition-colors border border-primary/20 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLocating ? <Loader2 className="animate-spin" size={20} /> : <MapPin size={20} />}
          <span>{isLocating ? "Locating..." : "Allow Location Access"}</span>
        </button>
        
        <button
          onClick={() => requestLocation(true)}
          disabled={isLocating}
          className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-primary/10 text-primary font-semibold rounded-xl hover:bg-primary/20 transition-colors border border-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLocating ? <Loader2 className="animate-spin" size={20} /> : <MapPin size={20} />}
          <span>{isLocating ? "Locating..." : "Update Location"}</span>
        </button>

      </div>

      {/* Stats */}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">

        <div className="card-elevated glass-panel p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Briefcase className="text-primary" size={24} />
          </div>
          <div>
            <p className="text-2xl font-black">{skills.length}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Skills</p>
          </div>
        </div>

        <div className="card-elevated glass-panel p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
            <Users className="text-accent" size={24} />
          </div>
          <div>
            <p className="text-2xl font-black">Community</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Providers</p>
          </div>
        </div>

        <div className="card-elevated glass-panel p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <MapPin className="text-primary" size={24} />
          </div>
          <div>
            <p className="text-2xl font-black">{user.location || "Not set"}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Your City</p>
          </div>
        </div>

        <div className="card-elevated glass-panel p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
            <TrendingUp className="text-accent" size={24} />
          </div>
          <div>
            <p className="text-2xl font-black">{user.rating || "N/A"}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Your Rating</p>
          </div>
        </div>

      </div>

      {/* Mobile-Optimized Quick Categories */}
      <div className="mb-10">
        <h2 className="font-display text-xl font-bold mb-4">
          Quick Categories
        </h2>
        <div className="grid grid-cols-4 gap-3 md:gap-6">

          <Link to="/search?category=Maid" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-primary/5 flex items-center justify-center group-hover:bg-primary/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <Sparkles className="text-primary" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-primary transition-colors">Maid</span>
          </Link>

          <Link to="/search?category=Watchman" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-indigo-500/5 flex items-center justify-center group-hover:bg-indigo-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <ShieldCheck className="text-indigo-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-indigo-500 transition-colors">Watchman</span>
          </Link>

          <Link to="/search?category=Plumbing" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-blue-500/5 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <Wrench className="text-blue-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-blue-500 transition-colors">Plumber</span>
          </Link>

          <Link to="/search?category=Electrical" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-yellow-500/5 flex items-center justify-center group-hover:bg-yellow-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <Zap className="text-yellow-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-yellow-500 transition-colors">Electrician</span>
          </Link>

          <Link to="/search?category=Carpentry" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-orange-500/5 flex items-center justify-center group-hover:bg-orange-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <Hammer className="text-orange-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-orange-500 transition-colors">Carpenter</span>
          </Link>

          <Link to="/search?category=Tutoring" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-purple-500/5 flex items-center justify-center group-hover:bg-purple-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <BookOpen className="text-purple-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-purple-500 transition-colors">Tutor</span>
          </Link>

          <Link to="/search?category=Cooking" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-pink-500/5 flex items-center justify-center group-hover:bg-pink-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <ChefHat className="text-pink-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-pink-500 transition-colors">Cook</span>
          </Link>

          <Link to="/search?category=Mechanic" className="flex flex-col items-center gap-2 group">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass-panel bg-slate-500/5 flex items-center justify-center group-hover:bg-slate-500/20 group-hover:-translate-y-1 transition-all shadow-sm">
              <Car className="text-slate-500" size={24} />
            </div>
            <span className="text-xs md:text-sm font-semibold text-center text-muted-foreground group-hover:text-slate-500 transition-colors">Mechanic</span>
          </Link>

        </div>
      </div>

      {/* Provider Dashboard */}

      {(user.role === "provider" || user.role === "both") && (

        <div className="mb-8">

          <div className="flex items-center justify-between mb-4">

            <h2 className="font-display text-xl font-bold">
              My Posted Skills
            </h2>

            <Link
              to="/post-skill"
              className="btn-primary text-sm py-2 flex items-center gap-2"
            >
              <PlusCircle size={16} />
              Post New Skill
            </Link>

          </div>

          {mySkills.length > 0 ? (

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {mySkills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}

            </div>

          ) : (

            <div className="card-elevated p-12 text-center">

              <Briefcase
                size={48}
                className="mx-auto text-muted-foreground/30 mb-4"
              />

              <h3 className="font-display font-bold mb-2">
                No skills posted yet
              </h3>

              <p className="text-sm text-muted-foreground mb-4">
                Share your expertise with the community
              </p>

              <Link
                to="/post-skill"
                className="btn-primary text-sm py-2 inline-flex items-center gap-2"
              >
                <PlusCircle size={16} />
                Post Your First Skill
              </Link>

            </div>

          )}

        </div>

      )}

      {/* Seeker Dashboard */}

      {(user.role === "seeker" || user.role === "both") && (

        <div className="mb-8">

          <div className="flex items-center gap-4 mb-4 flex-wrap">

            <h2 className="font-display text-xl font-bold">
              Recent Skills Near You
            </h2>

            <Link
              to="/search"
              className="btn-secondary flex items-center gap-2"
            >
              <Search size={16} />
              Search All
            </Link>

            <button
              onClick={() => setShowMap(!showMap)}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              {showMap ? "Close Map" : "View Map"}
            </button>

          </div>

          {/* MAP */}

          {showMap && (

            <div className="w-full h-[350px] rounded-xl overflow-hidden mb-6">

              <MapView skills={skills} />

            </div>

          )}

          {/* SKILLS */}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {skills.slice(0, 6).map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}

          </div>

        </div>

      )}

    </div>
  );

};

export default Dashboard;