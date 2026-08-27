import { useParams } from "react-router-dom";
import { db } from "@/firebaseConfig";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import SkillCard from "@/components/SkillCard";
import RatingStars from "@/components/RatingStars";
import ReviewCard from "@/components/ReviewCard";
import { User, MapPin, Calendar, Briefcase, Coins, CheckCircle, XCircle, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { acceptRequest, declineRequest, submitJobCompletion, submitRating } from "@/services/bookingService";

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  // Find profile user - check mock users and current user
const [profileUser, setProfileUser] = useState<any>(null);
const [userSkills, setUserSkills] = useState<any[]>([]);
const [userReviews, setUserReviews] = useState<any[]>([]);

// Workflow States
const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
const [myBookings, setMyBookings] = useState<any[]>([]);
const [ratingModalOpen, setRatingModalOpen] = useState(false);
const [selectedBookingForRating, setSelectedBookingForRating] = useState<any>(null);
const [ratingValue, setRatingValue] = useState(0);

useEffect(() => {
  const fetchData = async () => {
    if (!id) return;

    const userDoc = await getDoc(doc(db, "users", id));
    if (userDoc.exists()) {
      setProfileUser({ id: userDoc.id, ...userDoc.data() });
    }

    const skillsQuery = query(collection(db, "skills"), where("providerId", "==", id));
    const skillsSnap = await getDocs(skillsQuery);
    const skills = skillsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setUserSkills(skills);

    const reviewsSnap = await getDocs(collection(db, "reviews"));
    const reviews = reviewsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    // Filter to only this user's reviews
    setUserReviews(reviews.filter((r) => r.providerId === id || r.skillId === id));

    // Fetch Workflow Data if this is the current user viewing their own profile
    if (currentUser && currentUser.id === id) {
      if (currentUser.role === "provider" || currentUser.role === "both") {
        const reqQ = query(collection(db, "jobRequests"), where("providerId", "==", id), where("status", "==", "pending"));
        const reqSnap = await getDocs(reqQ);
        setIncomingRequests(reqSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
      
      if (currentUser.role === "seeker" || currentUser.role === "both") {
        const bookQ = query(collection(db, "bookings"), where("seekerId", "==", id));
        const bookSnap = await getDocs(bookQ);
        setMyBookings(bookSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }
  };

  fetchData();
}, [id, currentUser]);

  const handleAcceptRequest = async (reqId: string) => {
    try {
      await acceptRequest(reqId);
      toast.success("Request accepted!");
      setIncomingRequests(prev => prev.filter(r => r.id !== reqId));
    } catch { toast.error("Failed to accept"); }
  };

  const handleDeclineRequest = async (reqId: string) => {
    try {
      await declineRequest(reqId);
      toast.success("Request declined!");
      setIncomingRequests(prev => prev.filter(r => r.id !== reqId));
    } catch { toast.error("Failed to decline"); }
  };

  const handleMarkCompleted = async (booking: any) => {
    try {
      await submitJobCompletion(booking.id);
      
      // Update local state temporarily so UI reflects it immediately
      setMyBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: "completed" } : b));

      toast.success("Job marked as completed!");
      setSelectedBookingForRating(booking);
      setRatingModalOpen(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to complete job");
    }
  };

  const handleSubmitRating = async () => {
    if (ratingValue === 0) return toast.error("Please select a rating");
    
    try {
      const earned = await submitRating(selectedBookingForRating.id, selectedBookingForRating.providerId, currentUser!.id, ratingValue);
      toast.success(`Rating submitted! Provider earned ${earned} Skill Credits.`);
      setRatingModalOpen(false);
      setSelectedBookingForRating(null);
      setRatingValue(0);

      // Locally mark booking as rated so the button disappears
      setMyBookings(prev => prev.map(b => b.id === selectedBookingForRating.id ? { ...b, isRated: true } : b));
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit rating");
    }
  };

  if (!profileUser) {
    return (
      <div className="page-container text-center">
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">User not found</h2>
        <Link to="/dashboard" className="btn-primary">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl">
      {/* Profile header */}
      <div className="card-elevated p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/20">
            <User size={40} className="text-primary" />
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="font-display text-2xl font-extrabold text-foreground">{profileUser.name}</h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-2 text-sm text-muted-foreground">
              <span className="badge-category capitalize">{profileUser.role}</span>
              <span className="flex items-center gap-1"><MapPin size={14} />{profileUser.location}</span>
              <span className="flex items-center gap-1"><Calendar size={14} />Joined {profileUser.joinedAt}</span>
            </div>
            {profileUser.bio && <p className="mt-3 text-muted-foreground">{profileUser.bio}</p>}
            <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
              <RatingStars rating={profileUser.rating} size={16} />
              <span className="text-sm font-medium text-foreground">{profileUser.rating}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center card-elevated p-4">
              <Briefcase size={18} className="mx-auto text-primary mb-1" />
              <p className="text-xl font-bold text-foreground">{userSkills.length}</p>
              <p className="text-xs text-muted-foreground">Skills</p>
            </div>
            <div className="text-center card-elevated p-4">
              <span className="text-xl">⭐</span>
              <p className="text-xl font-bold text-foreground">{userReviews.length}</p>
              <p className="text-xs text-muted-foreground">Reviews</p>
            </div>
            {currentUser?.id === profileUser.id && (
              <div className="text-center card-elevated p-4">
                <Coins size={18} className="mx-auto text-yellow-500 mb-1" />
                <p className="text-xl font-bold text-foreground">{profileUser.skillCredits || 0}</p>
                <p className="text-xs text-muted-foreground">Credits</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Skills */}
      {userSkills.length > 0 && (
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-foreground mb-4">Skills Offered</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {userSkills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      {userReviews.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-bold text-foreground mb-4">Reviews</h2>
          <div className="space-y-3">
            {userReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      )}

      {userSkills.length === 0 && userReviews.length === 0 && incomingRequests.length === 0 && myBookings.length === 0 && (
        <div className="card-elevated p-12 text-center">
          <p className="text-muted-foreground">No activity found.</p>
        </div>
      )}

      {/* --- INCOMING REQUESTS (PROVIDER VIEW) --- */}
      {incomingRequests.length > 0 && (
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-foreground mb-4">Incoming Requests</h2>
          <div className="space-y-3">
            {incomingRequests.map((req) => (
              <div key={req.id} className="card-elevated p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 border-l-yellow-400">
                <div>
                  <p className="font-semibold text-sm">Requested Date: {req.selectedDate}</p>
                  <p className="text-xs text-muted-foreground mt-1 bg-muted/30 p-2 rounded">
                    "{req.description}"
                  </p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={() => handleDeclineRequest(req.id)} className="btn-secondary py-1 px-3 flex items-center gap-1 text-xs text-red-600 hover:bg-red-50">
                    <XCircle size={14} /> Decline
                  </button>
                  <button onClick={() => handleAcceptRequest(req.id)} className="btn-primary py-1 px-3 flex items-center gap-1 text-xs bg-green-600 hover:bg-green-700">
                    <CheckCircle size={14} /> Accept
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- MY BOOKINGS (SEEKER VIEW) --- */}
      {myBookings.length > 0 && (
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-foreground mb-4">My Bookings</h2>
          <div className="space-y-3">
            {myBookings.map((booking) => (
              <div key={booking.id} className="card-elevated p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-l-4 border-l-blue-400">
                <div>
                  <p className="font-semibold text-sm">Date: {booking.selectedDate}</p>
                  <p className="text-xs uppercase font-bold tracking-wider mt-1 flex items-center gap-2">
                    Status: 
                     <span className={`px-2 py-0.5 rounded-full ${
                        booking.status === "completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                     }`}>
                       {booking.status}
                     </span>
                  </p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  {booking.status === "booked" && (
                    <button onClick={() => handleMarkCompleted(booking)} className="btn-primary py-1 px-3 flex items-center gap-1 text-xs">
                      <CheckCircle size={14} /> Mark Completed
                    </button>
                  )}
                  {booking.status === "completed" && !booking.isRated && (
                    <button onClick={() => { setSelectedBookingForRating(booking); setRatingModalOpen(true); }} className="btn-secondary py-1 px-3 flex items-center gap-1 text-xs border-yellow-400 text-yellow-600">
                      <Star size={14} /> Rate Provider
                    </button>
                  )}
                  {booking.status === "completed" && booking.isRated && (
                    <span className="text-xs text-muted-foreground italic flex items-center gap-1 bg-muted/50 px-2 py-1 rounded">
                      <CheckCircle size={12} /> Rated
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {ratingModalOpen && selectedBookingForRating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card w-full max-w-sm rounded-2xl shadow-xl border overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="p-4 border-b flex justify-between items-center bg-muted/30">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <Star className="text-yellow-500 fill-yellow-500" size={20} />
                Rate Provider
              </h3>
            </div>
            <div className="p-6 text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                How was the service? Your rating will directly reward the provider with Skill Credits!
              </p>
              <div className="flex justify-center">
                <RatingStars rating={ratingValue} interactive onRate={setRatingValue} size={32} />
              </div>
              <p className="text-xs font-bold text-primary mt-2">
                {ratingValue === 5 ? "10 Credits Reward!" : 
                 ratingValue === 4 ? "8 Credits Reward!" : 
                 ratingValue === 3 ? "6 Credits Reward!" : 
                 ratingValue === 2 ? "4 Credits Reward!" : 
                 ratingValue === 1 ? "2 Credits Reward!" : ""}
              </p>
            </div>
            <div className="p-4 border-t bg-muted/10 flex gap-3">
              <button onClick={() => {setRatingModalOpen(false); setRatingValue(0);}} className="btn-secondary flex-1 py-2">
                Skip
              </button>
              <button onClick={handleSubmitRating} className="btn-primary flex-1 py-2" disabled={ratingValue === 0}>
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;
