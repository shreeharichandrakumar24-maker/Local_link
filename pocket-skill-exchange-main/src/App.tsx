import { useEffect } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import PostSkill from "@/pages/PostSkill";
import SearchSkills from "@/pages/SearchSkills";
import SkillDetails from "@/pages/SkillDetails";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/NotFound";
import CompleteProfile from "./pages/CompleteProfile";
import Wallet from "@/pages/Wallet";
import { requestPermission, listenNotification } from "./config/firebaseMessaging";


const queryClient = new QueryClient();

const App = () => {

  useEffect(() => {
    requestPermission();
    listenNotification();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Navbar />

            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/post-skill" element={<PostSkill />} />
              <Route path="/search" element={<SearchSkills />} />
              <Route path="/skill/:id" element={<SkillDetails />} />
              <Route path="/profile/:id" element={<Profile />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />
              <Route path="/wallet" element={<Wallet />} />
              
              <Route path="*" element={<NotFound />} />
            </Routes>

          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;