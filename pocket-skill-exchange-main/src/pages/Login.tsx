import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Eye, EyeOff, Leaf } from "lucide-react";


import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/config/firebaseConfig";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);

    const success = await login(email, password);

    setLoading(false);

    if (success) {
      toast.success("Welcome back!");
      navigate("/dashboard");
    } else {
      toast.error("Invalid credentials");
    }
  };

  const handleGoogleLogin = async () => {
  try {

    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    const firebaseUser = result.user;

    const userRef = doc(db, "users", firebaseUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {

      await setDoc(userRef, {
        name: firebaseUser.displayName || "",
        email: firebaseUser.email || "",
        role: "seeker",
        location: "",
        avatar: firebaseUser.photoURL || "",
        rating: 0,
        joinedAt: new Date().toISOString().split("T")[0],
        skillCredits: 50,
      });

      navigate("/complete-profile");

    } else {

      navigate("/dashboard");

    }

    // IMPORTANT: force reload so AuthContext updates
    window.location.reload();

    toast.success("Logged in with Google!");

  } catch (error) {

    console.error(error);
    toast.error("Google login failed");

  }
};
  return (
    <div className="min-h-screen flex">

      {/* Left - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-indigo-600 to-accent items-center justify-center p-12 relative overflow-hidden">
        
        {/* Animated Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-white/10 rounded-full blur-3xl animate-blob"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-accent/30 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        </div>

        <div className="max-w-md text-primary-foreground relative z-10 animate-in fade-in slide-in-from-left-4 duration-700">

          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/10">
              <Leaf size={24} className="text-white" />
            </div>
            <span className="font-display text-4xl font-bold tracking-tight text-white drop-shadow-md">LocalLink</span>
          </div>

          <h1 className="font-display text-5xl font-extrabold mb-6 leading-tight text-white drop-shadow-lg">
            Empowering <span className="text-white/90">Communities,</span><br />One Skill at a Time
          </h1>

          <p className="text-white/80 text-lg leading-relaxed font-medium">
            SDG 1: No Poverty — Connect with local skilled workers and service seekers
            in your neighborhood to build a stronger local micro-economy.
          </p>

        </div>
      </div>

      {/* Right - Login */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">

          <h2 className="font-display text-2xl font-bold text-foreground mb-1">
            Welcome back
          </h2>

          <p className="text-muted-foreground mb-8">
            Sign in to your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>

              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

          </form>

          {/* Google Login */}
          <div className="mt-5">
            <button
              onClick={handleGoogleLogin}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              Continue with Google
            </button>
          </div>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;