// Mock data for LocalLink - easily replaceable with Firebase later

export interface Skill {
  id: string;
  providerId: string;
  title: string;
  description: string;
  category: string;
  location: string;
  pricePerHour: number;
  contactNumber: string;
  availability: string;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "provider" | "seeker" | "both";
  location: string;
  avatar: string;
  bio: string;
  rating: number;
  joinedAt: string;
  skillCredits?: number;
}

export interface Review {
  id: string;
  skillId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

export const categories = [
  "Maid",
  "Watchman",
  "Carpentry",
  "Electrical",
  "Plumbing",
  "Tutoring",
  "Cooking",
  "Tailoring",
  "Farming",
  "Cleaning",
  "Painting",
  "Mechanic",
  "Beauty & Wellness",
  "Other",
];

export const locations = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Chennai",
  "Kolkata",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
];

export const mockUsers: User[] = [
  {
    id: "u1",
    name: "Rajesh Kumar",
    email: "rajesh@example.com",
    role: "provider",
    location: "Mumbai",
    avatar: "",
    bio: "Experienced carpenter with 10+ years of woodworking expertise.",
    rating: 4.5,
    joinedAt: "2024-01-15",
    skillCredits: 50,
  },
  {
    id: "u2",
    name: "Priya Sharma",
    email: "priya@example.com",
    role: "provider",
    location: "Delhi",
    avatar: "",
    bio: "Certified electrician specializing in home wiring and repairs.",
    rating: 4.8,
    joinedAt: "2024-02-20",
    skillCredits: 120,
  },
  {
    id: "u3",
    name: "Amit Patel",
    email: "amit@example.com",
    role: "provider",
    location: "Bangalore",
    avatar: "",
    bio: "Mathematics tutor for grades 8-12 and competitive exams.",
    rating: 4.9,
    joinedAt: "2024-03-10",
    skillCredits: 200,
  },
  {
    id: "u4",
    name: "Sunita Devi",
    email: "sunita@example.com",
    role: "provider",
    location: "Jaipur",
    avatar: "",
    bio: "Professional tailor with expertise in ethnic and western wear.",
    rating: 4.3,
    joinedAt: "2024-04-05",
    skillCredits: 80,
  },
  {
    id: "u5",
    name: "Vikram Singh",
    email: "vikram@example.com",
    role: "seeker",
    location: "Pune",
    avatar: "",
    bio: "Looking for skilled professionals in my area.",
    rating: 0,
    joinedAt: "2024-05-01",
    skillCredits: 30,
  },
];

export const mockSkills: Skill[] = [
  {
    id: "s1",
    providerId: "u1",
    title: "Custom Furniture Making",
    description:
      "I create custom wooden furniture including tables, chairs, cabinets, and shelving units. Using quality wood and traditional joinery techniques for durable, beautiful pieces.",
    category: "Carpentry",
    location: "Mumbai",
    pricePerHour: 500,
    contactNumber: "+91-9876543210",
    availability: "Mon-Sat, 9AM-6PM",
    rating: 4.5,
    reviewCount: 12,
    createdAt: "2024-06-01",
  },
  {
    id: "s2",
    providerId: "u2",
    title: "Home Electrical Repairs",
    description:
      "Complete home electrical services including wiring, switch installation, fan fitting, and troubleshooting. Licensed and insured for your safety.",
    category: "Electrical",
    location: "Delhi",
    pricePerHour: 400,
    contactNumber: "+91-9876543211",
    availability: "Mon-Sun, 8AM-8PM",
    rating: 4.8,
    reviewCount: 24,
    createdAt: "2024-06-05",
  },
  {
    id: "s3",
    providerId: "u3",
    title: "Mathematics Tutoring",
    description:
      "Expert math tutoring for CBSE, ICSE, and competitive exams (JEE, NEET). Personalized learning plans and practice sessions.",
    category: "Tutoring",
    location: "Bangalore",
    pricePerHour: 600,
    contactNumber: "+91-9876543212",
    availability: "Mon-Fri, 4PM-9PM",
    rating: 4.9,
    reviewCount: 35,
    createdAt: "2024-06-10",
  },
  {
    id: "s4",
    providerId: "u4",
    title: "Custom Tailoring & Alterations",
    description:
      "Professional tailoring for sarees, blouses, suits, and western wear. Quick alterations and custom designs available.",
    category: "Tailoring",
    location: "Jaipur",
    pricePerHour: 350,
    contactNumber: "+91-9876543213",
    availability: "Mon-Sat, 10AM-7PM",
    rating: 4.3,
    reviewCount: 18,
    createdAt: "2024-06-15",
  },
  {
    id: "s5",
    providerId: "u1",
    title: "Door & Window Repair",
    description:
      "Repair and replacement of wooden doors and windows. Also handles lock fitting and glass work.",
    category: "Carpentry",
    location: "Mumbai",
    pricePerHour: 450,
    contactNumber: "+91-9876543210",
    availability: "Mon-Sat, 9AM-6PM",
    rating: 4.2,
    reviewCount: 8,
    createdAt: "2024-07-01",
  },
  {
    id: "s6",
    providerId: "u2",
    title: "Solar Panel Installation",
    description:
      "Residential solar panel installation and maintenance. Help reduce electricity bills and go green.",
    category: "Electrical",
    location: "Delhi",
    pricePerHour: 800,
    contactNumber: "+91-9876543211",
    availability: "Mon-Fri, 9AM-5PM",
    rating: 4.7,
    reviewCount: 6,
    createdAt: "2024-07-10",
  },
];

export const mockReviews: Review[] = [
  {
    id: "r1",
    skillId: "s1",
    reviewerName: "Anita Desai",
    rating: 5,
    comment: "Excellent craftsmanship! Built a beautiful bookshelf for my living room. Highly recommended.",
    date: "2024-07-20",
  },
  {
    id: "r2",
    skillId: "s1",
    reviewerName: "Manoj Tiwari",
    rating: 4,
    comment: "Good work on the dining table. Took slightly longer than expected but quality is great.",
    date: "2024-08-05",
  },
  {
    id: "r3",
    skillId: "s2",
    reviewerName: "Kavita Reddy",
    rating: 5,
    comment: "Fixed all electrical issues in my house in one visit. Very professional and punctual.",
    date: "2024-08-10",
  },
  {
    id: "r4",
    skillId: "s3",
    reviewerName: "Rahul Mehta",
    rating: 5,
    comment: "My son's math grades improved significantly. Amazing teaching methods!",
    date: "2024-08-15",
  },
  {
    id: "r5",
    skillId: "s4",
    reviewerName: "Deepa Nair",
    rating: 4,
    comment: "Beautiful blouse stitching. Perfect fit and great embroidery work.",
    date: "2024-08-20",
  },
];
