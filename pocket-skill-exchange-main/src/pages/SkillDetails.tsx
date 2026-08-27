import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { db } from "@/config/firebaseConfig";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
} from "firebase/firestore";

import RatingStars from "@/components/RatingStars";
import ReviewCard from "@/components/ReviewCard";
import ChatModal from "@/components/ChatModal";
import PayWithCreditsModal from "@/components/PayWithCreditsModal";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { createJobRequest } from "@/services/bookingService";

import {
  MapPin,
  Clock,
  IndianRupee,
  Phone,
  MessageCircle,
  ArrowLeft,
  User,
  Coins,
  CalendarCheck,
  X
} from "lucide-react";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

const SkillDetails = () => {
  const { id } = useParams();

  const [skill, setSkill] = useState<any>(null);
  const [provider, setProvider] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingDesc, setBookingDesc] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { user: currentUser } = useAuth(); // Needed to get seekerId

  const [showMap, setShowMap] = useState(false);

  const [newReview, setNewReview] = useState({
    rating: 0,
    comment: "",
  });

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;

      try {
        const skillRef = doc(db, "skills", id);
        const skillSnap = await getDoc(skillRef);

        if (!skillSnap.exists()) return;

        const skillData: any = { id: skillSnap.id, ...skillSnap.data() };

        setSkill(skillData);

        // provider
        if (skillData?.providerId) {
          const userRef = doc(db, "users", skillData.providerId);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            setProvider({ id: userSnap.id, ...userSnap.data() });
          } else {
            // Synthetic provider for SMS-registered skills
            setProvider({
              id: skillData.providerId,
              name: skillData.providerName || "SMS Provider",
              location: skillData.location || "Unknown Location",
              bio: skillData.description || "Registered via SMS",
              contactNumber: skillData.contactNumber,
            });
            // If the skill itself is missing pricePerHour but has price, map it
            if (skillData.pricePerHour === undefined && skillData.price !== undefined) {
               setSkill((prev: any) => ({...prev, pricePerHour: skillData.price}));
            }
          }
        }

        // reviews
        const q = query(
          collection(db, "reviews"),
          where("skillId", "==", id)
        );

        const querySnapshot = await getDocs(q);

        const reviewList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setReviews(reviewList);
      } catch (err) {
        console.log(err);
      }
    };

    loadData();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newReview.rating || !newReview.comment) {
      toast.error("Please add rating and comment");
      return;
    }

    const reviewData = {
      skillId: id,
      reviewerName: "You",
      rating: newReview.rating,
      comment: newReview.comment,
      date: new Date().toISOString().split("T")[0],
    };

    const docRef = await addDoc(collection(db, "reviews"), reviewData);

    setReviews([{ id: docRef.id, ...reviewData }, ...reviews]);

    setNewReview({ rating: 0, comment: "" });

    toast.success("Review added!");
  };

  const handleBookJob = async () => {
    if (!currentUser) {
      toast.error("You must be logged in to book a job");
      return;
    }
    if (!bookingDate || !bookingDesc) {
      toast.error("Please fill in the date and description");
      return;
    }

    setLoading(true);
    try {
      await createJobRequest({
        jobId: id as string,
        providerId: provider.id,
        seekerId: currentUser.id,
        selectedDate: bookingDate,
        description: bookingDesc
      });
      toast.success("Booking request sent to provider!");
      setBookModalOpen(false);
      setBookingDate("");
      setBookingDesc("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to make booking request");
    } finally {
      setLoading(false);
    }
  };

  if (!skill || !provider) {
    return (
      <div className="page-container text-center">
        <h2 className="font-display text-2xl font-bold">
          Skill not found
        </h2>
        <Link to="/search" className="btn-primary">
          Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl">
      <Link
        to="/search"
        className="flex items-center gap-2 text-sm text-muted-foreground mb-6"
      >
        <ArrowLeft size={16} />
        Back to Search
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* MAIN */}
        <div className="lg:col-span-2 space-y-6">

          {/* SKILL INFO */}
          <div className="card-elevated p-6">
            <div className="flex items-start justify-between mb-4">
              <span className="badge-category">
                {skill.category}
              </span>

              <div className="flex items-center gap-1">
                <RatingStars rating={skill.rating || 0} size={16} />
                <span className="text-sm text-muted-foreground">
                  ({reviews.length})
                </span>
              </div>
            </div>

            <h1 className="font-display text-2xl font-extrabold mb-3">
              {skill.title}
            </h1>

            <p className="text-muted-foreground mb-6">
              {skill.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <IndianRupee size={16} className="text-primary" />
                ₹{skill.pricePerHour}/hr
              </div>

              <div className="flex items-center gap-2 text-sm">
                <MapPin size={16} className="text-primary" />
                {skill.location}
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Clock size={16} className="text-primary" />
                {skill.availability}
              </div>
            </div>
          </div>

          {/* MAP BUTTON */}
          {skill.lat && skill.lng && (
            <div className="mt-4">

              <button
                onClick={() => setShowMap(!showMap)}
                className="bg-blue-500 text-white px-4 py-2 rounded mb-3"
              >
                {showMap ? "Close Map" : "View Map"}
              </button>

              {showMap && (
                <div className="w-full h-[300px] rounded-xl overflow-hidden">

                  <MapContainer
                    center={[skill.lat, skill.lng]}
                    zoom={13}
                    style={{ height: "100%", width: "100%" }}
                  >

                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker position={[skill.lat, skill.lng]}>
                      <Popup>
                        {skill.providerName}
                      </Popup>
                    </Marker>

                  </MapContainer>

                </div>
              )}

            </div>
          )}

          {/* REVIEWS */}
          <div className="card-elevated p-6">
            <h2 className="font-display text-lg font-bold mb-4">
              Reviews ({reviews.length})
            </h2>

            <form
              onSubmit={handleSubmitReview}
              className="mb-6 p-4 rounded-lg bg-muted/50 border"
            >
              <RatingStars
                rating={newReview.rating}
                interactive
                onRate={(r) =>
                  setNewReview({ ...newReview, rating: r })
                }
                size={20}
              />

              <textarea
                value={newReview.comment}
                onChange={(e) =>
                  setNewReview({
                    ...newReview,
                    comment: e.target.value,
                  })
                }
                rows={3}
                placeholder="Share your experience..."
                className="input-field resize-none mb-3 text-sm"
              />

              <button className="btn-primary text-sm py-2">
                Submit Review
              </button>
            </form>

            <div className="space-y-3">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </div>

        </div>

        {/* PROVIDER */}
        <div className="space-y-4">

          <div className="card-elevated p-6">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User size={20} className="text-primary" />
              </div>

              <div>
                <Link
                  to={`/profile/${provider.id}`}
                  className="font-semibold"
                >
                  {provider.name}
                </Link>

                <p className="text-xs text-muted-foreground">
                  {provider.location}
                </p>
              </div>

            </div>

            <p className="text-sm text-muted-foreground mb-4">
              {provider.bio}
            </p>

            <div className="space-y-2">

              <button
                onClick={() => setBookModalOpen(true)}
                className="btn-primary w-full flex justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 border-none text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                <CalendarCheck size={16} />
                Book Job
              </button>

              <a
                href={`tel:${skill.contactNumber || provider.contactNumber || "9043091340"}`}
                className="btn-secondary w-full flex justify-center gap-2"
              >
                <Phone size={16} />
                Call Now
              </a>
              <a
              href={`https://wa.me/${skill.contactNumber || provider.contactNumber || "9043091340"}?text=Hello%20I%20am%20interested%20in%20your%20${skill.title}%20service`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full flex justify-center gap-2"
            >
              WhatsApp
            </a>

              <button
                onClick={() => setChatOpen(true)}
                className="btn-secondary w-full flex justify-center gap-2"
              >
                <MessageCircle size={16} />
                Chat
              </button>

              <button
                onClick={() => setPayModalOpen(true)}
                className="btn-secondary w-full flex justify-center gap-2 border-yellow-500/50 text-yellow-600 hover:bg-yellow-50"
              >
                <Coins size={16} />
                Pay with Credits
              </button>

            </div>

          </div>

        </div>

      </div>

      {chatOpen && (
        <ChatModal
          providerId={provider.id}
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
        />
      )}

      {payModalOpen && (
        <PayWithCreditsModal
          providerId={provider.id}
          providerName={provider.name}
          serviceTitle={skill.title}
          isOpen={payModalOpen}
          onClose={() => setPayModalOpen(false)}
        />
      )}

      {/* Book Job Modal */}
      {bookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card w-full max-w-md rounded-2xl shadow-xl border overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="p-4 border-b flex justify-between items-center bg-muted/30">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <CalendarCheck className="text-primary" size={20} />
                Book Job details
              </h3>
              <button onClick={() => setBookModalOpen(false)} className="p-2 rounded-full hover:bg-muted/80 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                Request a booking with <strong>{provider.name}</strong> for <em>{skill.title}</em>.
              </p>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Preferred Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="input-field w-full text-sm"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Job Details / Problem Description</label>
                <textarea
                  value={bookingDesc}
                  onChange={(e) => setBookingDesc(e.target.value)}
                  placeholder="E.g., My kitchen sink is leaking heavily..."
                  rows={3}
                  className="input-field w-full text-sm resize-none"
                />
              </div>
            </div>

            <div className="p-4 border-t bg-muted/10 flex gap-3">
              <button
                onClick={() => setBookModalOpen(false)}
                className="btn-secondary flex-1 py-2"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleBookJob}
                className="btn-primary flex-1 py-2"
                disabled={loading}
              >
                {loading ? "Sending..." : "Request Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SkillDetails;