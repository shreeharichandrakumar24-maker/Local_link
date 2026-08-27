import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { categories, locations } from "@/data/mockData";
import { toast } from "sonner";

import { collection, addDoc, getDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebaseConfig";

const PostSkill = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    location: user?.location || "",
    pricePerHour: "",
    contactNumber: "",
    availability: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (
    !form.title ||
    !form.description ||
    !form.category ||
    !form.location ||
    !form.pricePerHour ||
    !form.contactNumber
  ) {
    toast.error("Please fill in all required fields");
    return;
  }

  if (!user?.id) {
    toast.error("User not logged in");
    return;
  }

  try {

    let lat = null;
    let lng = null;

    const userDoc = await getDoc(doc(db, "users", user.id));

    if (userDoc.exists()) {
      const userData = userDoc.data();
      lat = userData?.lat || null;
      lng = userData?.lng || null;
    }

    await addDoc(collection(db, "skills"), {
      title: form.title,
      description: form.description,
      category: form.category,
      location: form.location,
      pricePerHour: Number(form.pricePerHour),
      contactNumber: form.contactNumber,
      availability: form.availability || "",

      providerId: user.id,
      providerName: user.name || "Unknown",

      lat: lat,
      lng: lng,

      createdAt: serverTimestamp(),
    });

    toast.success("Skill posted successfully 🎉");

    navigate("/dashboard");

  } catch (error) {
    console.error("Post Skill Error:", error);
    toast.error("Failed to post skill");
  }
};

  return (
    <div className="page-container max-w-2xl">

      <h1 className="font-display text-3xl font-extrabold text-foreground mb-2">
        Post a Skill
      </h1>

      <p className="text-muted-foreground mb-8">
        Share your expertise with the community
      </p>

      <form onSubmit={handleSubmit} className="space-y-5 card-elevated p-6">

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Skill Title *
          </label>

          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Electrician"
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            Description *
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe what you offer..."
            className="input-field resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Category *
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Select category</option>

              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Location *
            </label>

            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Select city</option>

              {locations.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

        </div>

        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Price per Hour (₹) *
            </label>

            <input
              name="pricePerHour"
              type="number"
              value={form.pricePerHour}
              onChange={handleChange}
              placeholder="500"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Contact Number *
            </label>

            <input
              name="contactNumber"
              value={form.contactNumber}
              onChange={handleChange}
              placeholder="+91 9876543210"
              className="input-field"
            />
          </div>

        </div>

        <div>

          <label className="block text-sm font-medium mb-1.5">
            Availability
          </label>

          <input
            name="availability"
            value={form.availability}
            onChange={handleChange}
            placeholder="Mon-Sat 9AM-6PM"
            className="input-field"
          />

        </div>

        <div className="flex gap-3 pt-2">

          <button type="submit" className="btn-primary flex-1">
            Post Skill
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>

        </div>

      </form>
    </div>
  );
};

export default PostSkill;