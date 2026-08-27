import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "@/config/firebaseConfig";
import { doc, updateDoc } from "firebase/firestore";

const CompleteProfile = () => {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [role, setRole] = useState("seeker");
  const handleSave = async () => {

  const user = auth.currentUser;
  if (!user) return;

  navigator.geolocation.getCurrentPosition(async (pos) => {

    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;

    await updateDoc(doc(db, "users", user.uid), {
      name,
      location,
      role,
      lat,
      lng
    });

    navigate("/dashboard");

  }, () => {
    alert("Please allow location access");
  });

};

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">

        <h2 className="text-2xl font-bold">Complete Your Profile</h2>

        <input
          className="input-field w-full"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
        />

        <input
          className="input-field w-full"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Your location"
        />

        <select
          className="input-field w-full"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="seeker">Seeker (Customer)</option>
          <option value="provider">Provider (Worker)</option>
          <option value="both">Both</option>
        </select>

        <button
          onClick={handleSave}
          className="btn-primary w-full"
        >
          Save Profile
        </button>

      </div>
    </div>
  );

};

export default CompleteProfile;