import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, User, Users, Shield, PlusCircle, LogIn, LogOut, Search, MapPin, 
  Award, Bell, CheckCircle, Clock, Filter, Sparkles, Download, AlertCircle, 
  RefreshCw, X, ChevronRight, Upload, Trash2, Check, Settings, Send, BarChart2,
  Lock, Eye, EyeOff, AlertTriangle, FileText, Globe, Mail, BookOpen, Compass, Info, Sparkle,
  Share2, Link, CalendarRange, ChevronLeft, Building, GraduationCap, Printer, ArrowLeft, Moon, Sun, ShieldAlert
} from 'lucide-react';
import { 
  UserProfile, StudentProfile, OrganizerProfile, Event, 
  EventRegistration, SystemStats, SystemNotification 
} from './types';

// Recommended universities for signup & feed filtering
export const PakistanFlag = ({ className = "w-6 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 3 2" className={`inline-block shrink-0 rounded-sm ${className}`} xmlns="http://www.w3.org/2051/svg">
    <rect width="3" height="2" fill="#01411C" />
    <rect width="0.75" height="2" fill="#FFFFFF" />
    <circle cx="1.875" cy="1.0" r="0.6" fill="#FFFFFF" />
    <circle cx="2.025" cy="0.85" r="0.6" fill="#01411C" />
    <polygon points="1.95,0.65 2.05,0.73 2.15,0.65 2.11,0.76 2.21,0.84 2.09,0.84 2.05,0.95 2.01,0.84 1.89,0.84 1.99,0.76" fill="#FFFFFF" />
  </svg>
);

const QUAID_QUOTES = [
  "Unity, Faith and Discipline.",
  "With faith, discipline and selfless devotion to duty, there is nothing worth-while that you can't achieve.",
  "Pakistan is proud of her youth, particularly the students, who are the nation-builders of tomorrow. Equip yourselves correctly.",
  "Education is a matter of life and death for our nation. The world is moving so fast that you must equip yourselves.",
  "Work, work and more work, and we are bound to succeed."
];

const UNIVERSITIES = [
  { name: "FAST-NUCES Karachi", code: "fast.edu", logo: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=100&auto=format&fit=crop&q=60", color: "from-blue-600 to-blue-800" },
  { name: "FAST-NUCES Lahore", code: "lhr.fast.edu", logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60", color: "from-blue-700 to-blue-900" },
  { name: "FAST-NUCES Islamabad", code: "isb.fast.edu", logo: "https://images.unsplash.com/photo-1562774053-701939374585?w=100&auto=format&fit=crop&q=60", color: "from-indigo-700 to-indigo-900" },
  { name: "FAST-NUCES Sialkot", code: "skt.fast.edu", logo: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=100&auto=format&fit=crop&q=60", color: "from-blue-850 to-emerald-900" },
  { name: "FAST-NUCES Peshawar", code: "pwr.fast.edu", logo: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?w=100&auto=format&fit=crop&q=60", color: "from-slate-700 to-emerald-950" },
  { name: "NUST Islamabad", code: "nust.edu", logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60", color: "from-emerald-600 to-emerald-800" },
  { name: "LUMS Lahore", code: "lums.edu.pk", logo: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=100&auto=format&fit=crop&q=60", color: "from-red-600 to-red-800" },
  { name: "GIKI Topi", code: "giki.edu.pk", logo: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=100&auto=format&fit=crop&q=60", color: "from-indigo-600 to-indigo-800" },
  { name: "University of Sialkot (USKT)", code: "uskt.edu.pk", logo: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&auto=format&fit=crop&q=60", color: "from-teal-650 to-blue-800" },
  { name: "Grand Asian University Sialkot (GAUS)", code: "gaus.edu.pk", logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60", color: "from-red-700 to-amber-900" },
  { name: "University of Central Punjab (UCP)", code: "ucp.edu.pk", logo: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?w=100&auto=format&fit=crop&q=60", color: "from-blue-850 to-indigo-950" },
  { name: "Punjab University (PU) Lahore", code: "pu.edu.pk", logo: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=100&auto=format&fit=crop&q=60", color: "from-yellow-600 to-amber-800" },
  { name: "NED University Karachi", code: "neduet.edu.pk", logo: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=100&auto=format&fit=crop&q=60", color: "from-slate-700 to-slate-900" },
  { name: "UET Lahore", code: "uet.edu.pk", logo: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=100&auto=format&fit=crop&q=60", color: "from-rose-700 to-rose-900" },
  { name: "IBA Karachi", code: "iba.edu.pk", logo: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=100&auto=format&fit=crop&q=60", color: "from-purple-600 to-purple-800" },
  { name: "COMSATS Islamabad", code: "comsats.edu.pk", logo: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=100&auto=format&fit=crop&q=60", color: "from-amber-600 to-amber-800" },
  { name: "Quaid-e-Azam University", code: "qau.edu.pk", logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=60", color: "from-cyan-600 to-emerald-800" },
  { name: "SZABIST Karachi", code: "szabist.edu.pk", logo: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=100&auto=format&fit=crop&q=60", color: "from-zinc-700 to-zinc-950" },
  { name: "Bahria University", code: "bahria.edu.pk", logo: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=100&auto=format&fit=crop&q=60", color: "from-blue-800 to-sky-900" },
  { name: "Air University Islamabad", code: "au.edu.pk", logo: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?w=100&auto=format&fit=crop&q=60", color: "from-sky-700 to-blue-800" },
  { name: "Habib University", code: "habib.edu.pk", logo: "https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?w=100&auto=format&fit=crop&q=60", color: "from-[#01411C] to-emerald-900" },
  { name: "Lahore School of Economics", code: "lse.edu.pk", logo: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=100&auto=format&fit=crop&q=60", color: "from-indigo-600 to-indigo-800" },
  { name: "UAF Faisalabad", code: "uaf.edu.pk", logo: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=100&auto=format&fit=crop&q=60", color: "from-green-600 to-emerald-800" },
  { name: "IMSciences Peshawar", code: "imsciences.edu.pk", logo: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=100&auto=format&fit=crop&q=60", color: "from-blue-900 to-slate-900" },
  { name: "BUITEMS Quetta", code: "buitms.edu.pk", logo: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?w=100&auto=format&fit=crop&q=60", color: "from-amber-700 to-rose-900" },
  { name: "King Edward Medical University", code: "kemu.edu.pk", logo: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=100&auto=format&fit=crop&q=60", color: "from-teal-700 to-cyan-900" },
  { name: "Information Technology University", code: "itu.edu.pk", logo: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&auto=format&fit=crop&q=60", color: "from-indigo-800 to-slate-950" },
  { name: "Government College University", code: "gcu.edu.pk", logo: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=100&auto=format&fit=crop&q=60", color: "from-violet-700 to-fuchsia-900" },
  { name: "University of Lahore (UOL)", code: "uol.edu.pk", logo: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=100&auto=format&fit=crop&q=60", color: "from-rose-600 to-rose-950" },
  { name: "University of Gujrat (UOG)", code: "uog.edu.pk", logo: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=100&auto=format&fit=crop&q=60", color: "from-sky-700 to-neutral-900" },
  { name: "Virtual University of Pakistan", code: "vu.edu.pk", logo: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?w=100&auto=format&fit=crop&q=60", color: "from-indigo-900 to-blue-950" },
  { name: "University of Peshawar", code: "uop.edu.pk", logo: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=100&auto=format&fit=crop&q=60", color: "from-emerald-700 to-teal-900" }
];

export interface BuildingInfo {
  id: string;
  name: string;
  venueKey: string;
  x: number;
  y: number;
  w: number;
  h: number;
  desc: string;
  icon: string;
}

export const CAMPUS_MAPS: Record<string, {
  name: string;
  color: string;
  buildings: BuildingInfo[];
}> = {
  "FAST-NUCES Karachi": {
    name: "FAST-NUCES Main Campus, Karachi",
    color: "#2563eb",
    buildings: [
      { id: "fast-cs", name: "CS Software Labs Block", venueKey: "computer science", x: 40, y: 50, w: 180, h: 70, desc: "Primary academic hub containing AI Research labs & high-level software development centers.", icon: "💻" },
      { id: "fast-aud", name: "Main Seminar Auditorium", venueKey: "auditorium", x: 260, y: 50, w: 200, h: 70, desc: "High-capacity airconditioned premium theater auditorium hosting global tech summits.", icon: "🎭" },
      { id: "fast-cafe", name: "Student Dining & Chai Hub", venueKey: "cafeteria", x: 40, y: 165, w: 170, h: 75, desc: "Bustling courtyard space for students to hold informal startup brainstorming sessions.", icon: "☕" },
      { id: "fast-ee", name: "Engineering Labs Block", venueKey: "electrical", x: 250, y: 165, w: 210, h: 75, desc: "Mechanical & electrical engineering facility with hardware testing benches.", icon: "⚙️" }
    ]
  },
  "NUST Islamabad": {
    name: "NUST Campus H-12 Enclave, Islamabad",
    color: "#059669",
    buildings: [
      { id: "nust-aud", name: "Jinnah Convention Auditorium", venueKey: "auditorium", x: 40, y: 50, w: 200, h: 70, desc: "NUST's state-of-the-art keynote facility hosting scientific international conferences.", icon: "🎤" },
      { id: "nust-plaza", name: "Concordia 1 Student Plaza", venueKey: "plaza", x: 270, y: 50, w: 190, h: 70, desc: "Vibrant central block featuring student clubs and dynamic project displays.", icon: "🏛️" },
      { id: "nust-sada", name: "SADA Design Studios Block", venueKey: "design", x: 40, y: 165, w: 180, h: 75, desc: "School of Art, Design and Architecture workspace workshop halls.", icon: "🎨" },
      { id: "nust-sports", name: "Srinagar Highway Sports Gym", venueKey: "sports", x: 250, y: 165, w: 210, h: 75, desc: "Indoor sports complex hosting volleyball matches & badminton challenge cups.", icon: "🏆" }
    ]
  },
  "LUMS Lahore": {
    name: "LUMS Campus Area, Lahore",
    color: "#e11d48",
    buildings: [
      { id: "lums-sufi", name: "Sufi Performing Arts Auditorium", venueKey: "auditorium", x: 40, y: 50, w: 210, h: 70, desc: "Elegant auditorium dedicated to LUMS performing arts, debates & dramas.", icon: "🎬" },
      { id: "lums-redc", name: "REDC Business Seminar Center", venueKey: "seminar", x: 280, y: 50, w: 180, h: 70, desc: "DHA executive conference building tailored for business case study symposia.", icon: "📊" },
      { id: "lums-sse", name: "SSE School of Science & Tech", venueKey: "science", x: 40, y: 165, w: 190, h: 75, desc: "Advanced science and computing wing loaded with engineering test cells.", icon: "🧪" },
      { id: "lums-academic", name: "Academic Central Block", venueKey: "academic", x: 265, y: 165, w: 195, h: 75, desc: "Core education classrooms where national tournaments & roundtables are judged.", icon: "📚" }
    ]
  },
  "GIKI Topi": {
    name: "GIKI Campus Hub, Topi Swabi",
    color: "#4f46e5",
    buildings: [
      { id: "giki-ch", name: "Agha Khan Auditorium Hall", venueKey: "auditorium", x: 40, y: 50, w: 210, h: 70, desc: "Panoramic convention auditorium boasting high-end stagecraft setups.", icon: "🌟" },
      { id: "giki-fee", name: "FEE Electronic Engineering Labs", venueKey: "electronics", x: 280, y: 50, w: 180, h: 70, desc: "High-voltage and micro-computing laboratories for hardware projects.", icon: "🔋" },
      { id: "giki-gym", name: "Sports Arena Gymnasium", venueKey: "sports", x: 40, y: 165, w: 180, h: 75, desc: "Multisports gym harboring tennis fields, fitness centers, & climbing grids.", icon: "🏸" },
      { id: "giki-lawn", name: "Central Hostels Lawn Complex", venueKey: "lawn", x: 250, y: 165, w: 210, h: 75, desc: "Symphonic grass gardens where evening barbecues & cultural fires are celebrated.", icon: "🏕️" }
    ]
  }
};

export default function App() {
  // Global Auth State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [emails, setEmails] = useState<any[]>([]);
  const [emailsOpen, setEmailsOpen] = useState<boolean>(false);
  const [selectedMail, setSelectedMail] = useState<any | null>(null);
  const [guideOpen, setGuideOpen] = useState<boolean>(true);

  // Layout Tab State
  const [currentTab, setCurrentTab] = useState<string>('discover'); // discover, my-registrations, profile, organizer-events, attendees, admin-verification, admin-analytics, admin-event-approval
  const [currentEventApprovalTab, setCurrentEventApprovalTab] = useState<string>('pending_approval');
  
  // Data Collection States
  const [events, setEvents] = useState<Event[]>([]);
  const [recommendations, setRecommendations] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  
  // Filtering States
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [universityFilter, setUniversityFilter] = useState<string | number>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // UI Flow toggles
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [signupRole, setSignupRole] = useState<'student' | 'organizer'>('student');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [registrationSuccessData, setRegistrationSuccessData] = useState<any>(null);
  const [adminLoginPath, setAdminLoginPath] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [googleEmailVerified, setGoogleEmailVerified] = useState<boolean>(() => {
    return localStorage.getItem('eh_google_verified') === 'true';
  });
  const [googleAuthError, setGoogleAuthError] = useState<boolean>(false);
  const [googleEmailInput, setGoogleEmailInput] = useState<string>('');

  const handleProceedAfterSignup = () => {
    if (!registrationSuccessData) return;
    const { token, user } = registrationSuccessData;
    localStorage.setItem('eh_token', token);
    localStorage.setItem('eh_user', JSON.stringify(user));
    setToken(token);
    setUser(user);
    setRegistrationSuccessData(null);
    setShowAuthModal(false);
  };

  // Dynamic Modals & View details
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [eventFormOpen, setEventFormOpen] = useState<boolean>(false);
  const [eventToEdit, setEventToEdit] = useState<Event | null>(null);
  
  // Participant & Results Upload States
  const [participantsList, setParticipantsList] = useState<EventRegistration[]>([]);
  const [resultsUploadEvent, setResultsUploadEvent] = useState<Event | null>(null);
  const [resultsRows, setResultsRows] = useState<Array<{ id: string, name: string, email: string, result: string, certificateUrl?: string }>>([]);
  
  // Event Participation Report States
  const [reportingEvent, setReportingEvent] = useState<Event | null>(null);
  const [reportingParticipants, setReportingParticipants] = useState<any[]>([]);
  const [reportSearchQuery, setReportSearchQuery] = useState<string>('');

  // Cancellation visual confirmation states (to avoid native blocked alert/confirm prompts in sandboxed iframes)
  const [confirmingCancelEventId, setConfirmingCancelEventId] = useState<string | null>(null);
  const [confirmingOrganizerCancelEventId, setConfirmingOrganizerCancelEventId] = useState<string | null>(null);
  const [confirmingDeleteProfileId, setConfirmingDeleteProfileId] = useState<string | null>(null);

  // SMTP diagnostics states
  const [smtpConfig, setSmtpConfig] = useState<any>(null);
  const [smtpTestEmailInput, setSmtpTestEmailInput] = useState<string>('');
  const [smtpTestLoading, setSmtpTestLoading] = useState<boolean>(false);
  const [smtpTestResult, setSmtpTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => localStorage.getItem('eh_theme') === 'dark');

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('eh_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('eh_theme', 'light');
    }
  }, [isDarkMode]);

  // Discover Feed View Mode State (List or Map)
  const [discoverViewMode, setDiscoverViewMode] = useState<'list' | 'map'>('list');
  
  // Banner Interactive Live Video Simulator scene index state
  const [bannerScene, setBannerScene] = useState<number>(0);
  const [quaidQuoteIndex, setQuaidQuoteIndex] = useState<number>(0);
  const [universityLogos, setUniversityLogos] = useState<Record<string, string>>({});
  const [universityStories, setUniversityStories] = useState<Array<{ id: number; name: string; code: string; logo: string }>>([]);
  const [allUniversities, setAllUniversities] = useState<Array<{ id: number; name: string; code: string; logo: string; verificationStatus: string }>>([]);
  
  // Interactive Map Navigation States
  const [mapSelectedUniversity, setMapSelectedUniversity] = useState<string>("");
  const [mapSelectedBuildingId, setMapSelectedBuildingId] = useState<string>("");
  const [mapStartPoint, setMapStartPoint] = useState<string>("Front Entrance Gate");
  const [mapSelectedEventId, setMapSelectedEventId] = useState<string>("");

  // AI Advisor States
  const [advisorMessages, setAdvisorMessages] = useState<Array<{ id: string; role: 'user' | 'model'; content: string }>>([
    {
      id: "ai-welcome-1",
      role: 'model',
      content: `👋 Assalamu Alaikum! Welcome to **EventHub AI Student Advisor**.

I am here to match your unique major, skills, and personal interests to active university competitions and hackathons. 

To give you the most accurate recommendations, tell me:
- **Your Major / Degree & Year**
- **Your Skills or Tech Stack**
- **What genres of events intrigue you**

*Or click the "Match Me" shortcut below to auto-fetch your registration profile details!*`
    }
  ]);
  const [advisorInput, setAdvisorInput] = useState<string>('');
  const [isAdvisorThinking, setIsAdvisorThinking] = useState<boolean>(false);

  // Trigger a simulated 24h reminder notification from the UI
  const trigger24hSimulation = (eventId: string) => {
    if (!token || !user) {
      showErr("Please log in as a student to trigger simulated reminders.");
      return;
    }
    
    setIsLoading(true);
    fetch("/api/notifications/test-simulate-24h", {
      method: "POST",
      headers: {
        ...apiHeaders(),
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ eventId })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Simulation failed.");
      
      showSucc(data.message);
      
      // Request HTML5 notification and trigger physical popup if allowed
      if ("Notification" in window) {
        if (Notification.permission === "default") {
          Notification.requestPermission().then(permission => {
            if (permission === "granted") {
              try {
                new Notification(data.notification.title, {
                  body: "Your seat is confirmed starting in 24 hours!",
                  tag: `event-remind-${eventId}`
                });
              } catch (e) {
                console.error("Browser notification error:", e);
              }
            }
          });
        } else if (Notification.permission === "granted") {
          try {
            new Notification(data.notification.title, {
              body: "Your seat is confirmed starting in 24 hours!",
              tag: `event-remind-${eventId}`
            });
          } catch (e) {
            console.error("Browser notification error:", e);
          }
        }
      }
      
      // Reload notifications count & items!
      fetchNotifications();
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Student Profile portfolio certificate fields
  const [newCertTitle, setNewCertTitle] = useState("");
  const [newCertIssuer, setNewCertIssuer] = useState("");
  const [newCertDate, setNewCertDate] = useState("");
  const [newCertFile, setNewCertFile] = useState<string>(""); // Base64 or mock binary data string
  const [portfolioOpen, setPortfolioOpen] = useState(false);

  // Global Event Calendar state variables
  const [calMonth, setCalMonth] = useState<number>(new Date().getMonth());
  const [calYear, setCalYear] = useState<number>(new Date().getFullYear());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(new Date());
  const [viewedStudentProfile, setViewedStudentProfile] = useState<any | null>(null);
  const [modalAttendees, setModalAttendees] = useState<any[]>([]);

  useEffect(() => {
    if (selectedEvent) {
      fetch(`/api/events/${selectedEvent.id}/participants`, { headers: apiHeaders() })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setModalAttendees(data);
          } else {
            setModalAttendees([]);
          }
        })
        .catch(() => setModalAttendees([]));
    } else {
      setModalAttendees([]);
    }
  }, [selectedEvent]);

  // Admin States
  const [adminStats, setAdminStats] = useState<SystemStats | null>(null);
  const [adminOrganizers, setAdminOrganizers] = useState<OrganizerProfile[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminFullName, setNewAdminFullName] = useState('');
  const [isAdminCreating, setIsAdminCreating] = useState(false);
  const [adminRejectionReasons, setAdminRejectionReasons] = useState<Record<string, string>>({});
  const [adminEventRejectionReasons, setAdminEventRejectionReasons] = useState<Record<string, string>>({});

  // Form Fields State - Auth
  const [signupErrors, setSignupErrors] = useState<Record<string, string>>({});
  const [signupSuccessMsg, setSignupSuccessMsg] = useState('');
  const [signupEmailResult, setSignupEmailResult] = useState<{
    recipient: string;
    isSimulated: boolean;
    success: boolean;
    error: string | null;
  } | null>(null);
  const [emailField, setEmailField] = useState('');
  const [passwordField, setPasswordField] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [nameField, setNameField] = useState('');
  const [studentUni, setStudentUni] = useState(UNIVERSITIES[0].name);
  const [studentDept, setStudentDept] = useState('Computer Science');
  const [studentYear, setStudentYear] = useState('2023');
  const [studentBio, setStudentBio] = useState('');
  const [studentInterests, setStudentInterests] = useState<string[]>([]);
  const [orgName, setOrgName] = useState('');
  const [orgDomain, setOrgDomain] = useState(UNIVERSITIES[0].code);
  const [orgDesignation, setOrgDesignation] = useState('Society Head');
  const [orgDescription, setOrgDescription] = useState('');
  const [orgVerificationDocUrl, setOrgVerificationDocUrl] = useState('');
  const [orgVerificationDocName, setOrgVerificationDocName] = useState('');
  const [orgVerificationNotes, setOrgVerificationNotes] = useState('');

  // Form Fields State - Event Creation/Edit
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<'Academic' | 'Medical' | 'Arts & Culture' | 'Sports' | 'Entertainment' | 'Fashion & Design'>('Academic');
  const [eventSub, setEventSub] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventDateTime, setEventDateTime] = useState('');
  const [eventDeadline, setEventDeadline] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventCapacity, setEventCapacity] = useState('100');
  const [eventEligibility, setEventEligibility] = useState('');
  const [eventContact, setEventContact] = useState('');
  const [eventBanner, setEventBanner] = useState('');
  const [eventStatus, _setEventStatus] = useState<'draft' | 'pending_approval' | 'published' | 'rejected' | 'cancelled'>('pending_approval');
  const eventStatusRef = useRef<'draft' | 'pending_approval' | 'published' | 'rejected' | 'cancelled'>('pending_approval');
  const setEventStatus = (val: 'draft' | 'pending_approval' | 'published' | 'rejected' | 'cancelled') => {
    _setEventStatus(val);
    eventStatusRef.current = val;
  };
  const [geminiStatus, setGeminiStatus] = useState<string>('');

  const refreshUser = (customToken?: string) => {
    const activeToken = customToken || token;
    if (!activeToken) return;
    fetch('/api/auth/me', { 
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${activeToken}`
      } 
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
          localStorage.setItem('eh_user', JSON.stringify(data.user));
        }
      })
      .catch(e => console.error("Error refreshing user profile", e));
  };

  // Local storage restoration
  useEffect(() => {
    const cachedToken = localStorage.getItem('eh_token');
    const cachedUser = localStorage.getItem('eh_user');
    if (cachedToken && cachedUser) {
      setToken(cachedToken);
      setUser(JSON.parse(cachedUser));
      // Trigger a fresh server-side check immediately
      refreshUser(cachedToken);
    }
  }, []);

  // Align studentUni selection with verified universities once loaded
  useEffect(() => {
    if (universityStories.length > 0) {
      const isCurrentVerified = universityStories.some(u => u.name === studentUni);
      if (!isCurrentVerified) {
        setStudentUni(universityStories[0].name);
        const found = UNIVERSITIES.find(u => u.name === universityStories[0].name);
        if (found) {
          setOrgDomain(found.code);
        }
      }
    }
  }, [universityStories]);

  // Sync mapStartPoint dynamically when mapSelectedUniversity changes
  useEffect(() => {
    if (!mapSelectedUniversity) {
      setMapStartPoint("Front Entrance Gate");
    } else if (mapSelectedUniversity.includes("FAST")) {
      setMapStartPoint("Main FAST Admission Gate");
    } else if (mapSelectedUniversity.includes("NUST")) {
      setMapStartPoint("Gate 1 Main Gatehouse");
    } else {
      setMapStartPoint("Front Entrance Gate");
    }
  }, [mapSelectedUniversity]);

  const userId = user?.id;
  const userRole = user?.role;

  // Primary state-watcher fetches data when role or token changes
  useEffect(() => {
    console.log("[DEBUG-State-Watcher] Effect triggered. userId:", userId, "userRole:", userRole, "token:", token ? "exists" : "null");
    fetchEvents();
    if (user && token) {
      fetchNotifications();
      fetchEmails();
      if (user.role === 'student') {
        fetchStudentRegistrations();
        fetchRecommendations();
        if (currentTab === 'discover' || currentTab === 'organizer-events' || currentTab === 'admin-analytics') {
          setCurrentTab('discover');
        }
      } else if (user.role === 'organizer') {
        if (currentTab === 'discover' || currentTab === 'organizer-events' || currentTab === 'admin-analytics') {
          setCurrentTab('organizer-events');
        }
      } else if (user.role === 'admin') {
        console.log("[DEBUG-State-Watcher] Admin role detected. Fetching admin data & setting tab.");
        fetchAdminData();
        if (currentTab === 'discover' || currentTab === 'organizer-events' || currentTab === 'admin-analytics') {
          setCurrentTab('admin-analytics');
        }
      }
    }
  }, [userId, userRole, token]);

  // Admin dynamic updates auto-polling to keep account updates live
  useEffect(() => {
    if (user && user.role === 'admin' && token) {
      const interval = setInterval(() => {
        fetchAdminData();
      }, 10000); // Poll every 10 seconds
      return () => clearInterval(interval);
    }
  }, [userId, userRole, token]);

  const apiHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  };

  const showErr = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 6000);
  };

  const showSucc = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  // Helper Auto-Login for testers
  const handleTestLogin = (email: string, pass: string) => {
    setIsLoading(true);
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failure');
      if (data.user && data.user.role === 'admin') {
        showSucc(`Welcome back, ${data.user.fullName}! Logged in as ${data.user.role.toUpperCase()}`);
        setToken(data.token);
        setUser(data.user);
        fetchAdminData();
        setCurrentTab('admin-analytics');
        return;
      }
      localStorage.setItem('eh_token', data.token);
      localStorage.setItem('eh_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      showSucc(`Welcome back, ${data.user.fullName}! Logged in as ${data.user.role.toUpperCase()}`);
    })
    .catch(err => showErr(err.message))
    .finally(() => setIsLoading(false));
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    fetch('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin Sign In Failure');
      localStorage.setItem('eh_token', data.token);
      localStorage.setItem('eh_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setAdminLoginPath(false);
      setShowAuthModal(false);
      window.history.pushState({}, '', '/');
      showSucc(`Successfully verified credentials. Welcome back, Admin!`);
    })
    .catch(err => showErr(err.message))
    .finally(() => setIsLoading(false));
  };

  const handleLogout = () => {
    localStorage.removeItem('eh_token');
    localStorage.removeItem('eh_user');
    setUser(null);
    setToken(null);
    setCurrentTab('discover');
    showSucc("Logged out successfully.");
  };

  const handleDeleteUserAccount = (userId: string) => {
    setIsLoading(true);
    fetch(`/api/users/profile/${userId}`, {
      method: 'DELETE',
      headers: apiHeaders()
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete account");
      
      localStorage.removeItem('eh_token');
      localStorage.removeItem('eh_user');
      setUser(null);
      setToken(null);
      setConfirmingDeleteProfileId(null);
      setCurrentTab('discover');
      showSucc("Your account was successfully deleted and scrubbed. Confirmation email sent!");
    })
    .catch(err => showErr(err.message))
    .finally(() => setIsLoading(false));
  };

  const fetchSmtpConfig = () => {
    fetch('/api/email-config')
      .then(res => res.json())
      .then(data => setSmtpConfig(data))
      .catch(err => console.error("Could not fetch SMTP configuration status", err));
  };

  const handleSendTestEmail = (target: string) => {
    if (!target) {
      showErr("Please enter a target recipient email address.");
      return;
    }
    setSmtpTestLoading(true);
    setSmtpTestResult(null);
    fetch('/api/email-test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...apiHeaders()
      },
      body: JSON.stringify({ targetEmail: target })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "SMTP test delivery failed");
      setSmtpTestResult({ success: true, message: data.message || "Test email dispatched successfully!" });
      showSucc("Test email successfully sent to your device phone / mail!");
    })
    .catch(err => {
      setSmtpTestResult({ success: false, message: err.message });
      showErr(err.message);
    })
    .finally(() => {
      setSmtpTestLoading(false);
      fetchSmtpConfig();
    });
  };

  useEffect(() => {
    if (currentTab === 'profile') {
      fetchSmtpConfig();
    }
  }, [currentTab]);

  // FETCH & ACTIONS
  const safeFetchJson = async (url: string, options?: RequestInit, retries = 3, delay = 1000): Promise<any> => {
    for (let i = 0; i < retries; i++) {
      try {
        const res = await fetch(url, options);
        const text = await res.text();
        if (text.includes("Rate exceeded")) {
          throw new Error("Rate exceeded");
        }
        try {
          return JSON.parse(text);
        } catch (e) {
          throw new Error(`Invalid JSON: ${text.substring(0, 50)}`);
        }
      } catch (err) {
        if (i < retries - 1) {
          console.warn(`[Client-Fetch-Retry] Failed to fetch ${url} (attempt ${i + 1}/${retries}). Retrying in ${delay}ms...`, err);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
        } else {
          throw err;
        }
      }
    }
  };

  const fetchStories = () => {
    safeFetchJson('/api/universities/stories?t=' + Date.now())
      .then(data => {
        if (data && typeof data === 'object') {
          let verifiedStories: any[] = [];
          if (Array.isArray(data)) {
            verifiedStories = data.filter((u: any) => u.verificationStatus === 'verified'); // Backend already returns verified universities, but filtering here as a safety measure
            setUniversityStories(verifiedStories);
            const logos: Record<string, string> = {};
            verifiedStories.forEach((u: any) => {
              if (u.code && u.logo) {
                logos[u.code] = u.logo;
              }
            });
            setUniversityLogos(logos);
          } else if (Array.isArray(data.stories) && data.logos) {
            verifiedStories = data.stories.filter((u: any) => u.verificationStatus === 'verified'); // Backend already returns verified universities, but filtering here as a safety measure
            setUniversityStories(verifiedStories);
            setUniversityLogos(data.logos);
          } else {
            setUniversityLogos(data);
          }
          
          if (verifiedStories.length > 0) {
            const isCurrentVerified = verifiedStories.some((u: any) => u.name === mapSelectedUniversity);
            if (!isCurrentVerified) {
              setMapSelectedUniversity(verifiedStories[0].name);
            }
          }
        }
      })
      .catch(e => console.error("Error loading university stories", e));
  };

  const fetchAllUniversitiesList = () => {
    safeFetchJson('/api/universities?t=' + Date.now())
      .then(data => {
        if (Array.isArray(data)) {
          setAllUniversities(data);
        }
      })
      .catch(e => console.error("Error loading all universities", e));
  };

  const fetchEvents = () => {
    setIsLoading(true);
    let uniParam = '';
    if (universityFilter) {
      uniParam = `university=${encodeURIComponent(universityFilter)}`;
    }
    let url = `/api/events?category=${encodeURIComponent(categoryFilter)}&search=${encodeURIComponent(searchQuery)}&${uniParam}`;
    if (user && user.role === 'organizer' && currentTab === 'organizer-events') {
      url += `&tab=my-events`;
    }
    safeFetchJson(url, { headers: apiHeaders() })
      .then(data => {
        if (Array.isArray(data)) setEvents(data);
      })
      .catch(e => console.error("Error loading events feed", e))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchEvents();
    fetchStories();
    fetchAllUniversitiesList();

    const interval = setInterval(() => {
      fetchStories();
      fetchAllUniversitiesList();
    }, 30000);
    return () => clearInterval(interval);
  }, [categoryFilter, universityFilter, searchQuery, currentTab]);

  useEffect(() => {
    if (events && events.length > 0) {
      const urlParams = new URLSearchParams(window.location.search);
      const inviteEventId = urlParams.get('event');
      if (inviteEventId) {
        const matchingEvent = events.find(e => String(e.id) === String(inviteEventId));
        if (matchingEvent && (!selectedEvent || selectedEvent.id !== matchingEvent.id)) {
          setSelectedEvent(matchingEvent);
        }
      }
    }
  }, [events]);

  useEffect(() => {
    const bannerTimer = setInterval(() => {
      setBannerScene(prev => (prev + 1) % 4);
    }, 8000);
    return () => clearInterval(bannerTimer);
  }, []);

  useEffect(() => {
    if (window.location.pathname === '/admin/login') {
      const storedUserStr = localStorage.getItem('eh_user');
      if (storedUserStr) {
        try {
          const storedUser = JSON.parse(storedUserStr);
          if (storedUser && storedUser.role !== 'admin') {
            localStorage.removeItem('eh_token');
            localStorage.removeItem('eh_user');
            setUser(null);
            setToken(null);
          }
        } catch (e) {
          localStorage.removeItem('eh_token');
          localStorage.removeItem('eh_user');
          setUser(null);
          setToken(null);
        }
      } else if (user && user.role !== 'admin') {
        localStorage.removeItem('eh_token');
        localStorage.removeItem('eh_user');
        setUser(null);
        setToken(null);
      }
      setAdminLoginPath(true);
      setShowAuthModal(true);
    }
  }, [userId, userRole]);

  const fetchRecommendations = () => {
    if (!token || !user || user.role !== 'student') return;
    fetch('/api/events/recommendations', { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setRecommendations(data);
      })
      .catch(e => console.error(e));
  };

  const fetchStudentRegistrations = () => {
    if (!token || !user) return;
    fetch(`/api/registrations/student/${user.id}`, { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setRegistrations(data);
      })
      .catch(e => console.error(e));
  };

  const fetchNotifications = () => {
    if (!token || !user) return;
    fetch(`/api/notifications/${user.id}`, { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setNotifications(data);
      })
      .catch(e => console.error(e));
  };

  const fetchEmails = () => {
    if (!token || !user) return;
    fetch('/api/emails', { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setEmails(data);
      })
      .catch(e => console.error("Error loading simulated emails", e));
  };

  const simulateEmail = (subject: string, body: string) => {
    if (!token || !user) return;
    fetch('/api/emails/simulate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...apiHeaders()
      },
      body: JSON.stringify({ subject, body })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Simulation failed");
      fetchEmails();
      showSucc("Simulated email dispatched successfully!");
    })
    .catch(err => {
      console.warn("API simulation fallback active", err);
      // Fallback local append for zero-friction user testing
      const fallbackEmail = {
        id: "eml-fallback-" + Math.random().toString(),
        to: user?.email || "student@fast.edu",
        subject,
        body,
        sentAt: new Date().toISOString()
      };
      setEmails(prev => [fallbackEmail, ...prev]);
      showSucc("Simulated welcome notice generated in local database!");
    });
  };

  const getDynamicGuidance = () => {
    const role = user ? user.role : 'guest';
    const activeTab = currentTab;

    if (role === 'guest') {
      return {
        title: "🔑 Secure Academic Portal Access Guide",
        description: "Welcome to EventHub Pakistan. You are visiting as a Guest. Join verified nationwide student seminars, sports matches, and coding hackathons by registering with an institutional domain email.",
        difficulties: [
          "Requirement limit: You must use a verified academic (.edu) email address. Non-edu, free public mail providers are strictly blocked.",
          "If you register as an Organizer, your portal status will display 'Pending' until reviewed and verified by an Administrator."
        ],
        steps: [
          "Click \"Student/Host Access\" in the header navigation or select an active role tab.",
          "Provide your official ID email (e.g., ali.khan@fast.edu or acm@fast.edu).",
          "Ensure your password has at least 8 characters, 1 number, and 1 special symbol.",
          "Choose your institution from the full Pakistan Universities dropdown directory."
        ]
      };
    }

    if (role === 'student') {
      switch (activeTab) {
        case 'discover':
          return {
            title: "🌐 Student Exploration Feed",
            description: "Browse and register for live student workshops, technical conventions, and societies representing universities across Pakistan.",
            difficulties: [
              "Attendee limits: Only student users can register. Organizers or Admin accounts cannot book seats to maintain seating quotas.",
              "Smart-Card checks: Carry your university ID badge corresponding to your profile name. Checks are performed at host gates."
            ],
            steps: [
              "Toggle event categories (e.g., Workshops, Seminar, Sports) to filter streams.",
              "Switch the active Campus Map dropdown in the middle section to locate building positions (FAST Karachi, LUMS Lahore, NUST, or GIKI).",
              "Click any event card to slide open capacity status, remaining seats, and registration guidelines.",
              "Tap \"Register Seat\" to reserve your spot. A digital verification pass will be recorded in your Academic Sandbox Mailbox."
            ]
          };
        case 'calendar':
          return {
            title: "📅 Unified Student Grid Calendar",
            description: "Track dates of your reservation lists visually to avoid dual-booking conflicts or overlapping schedules.",
            difficulties: [
              "Check-ins close 24 hours prior. Calendar cards indicate reservations status in distinct colored indicators."
            ],
            steps: [
              "Look at the highlighted circles indicating active event dates.",
              "Click any active highlight label to open corresponding seat parameters.",
              "Synchronize personal study calendars accordingly."
            ]
          };
        case 'my-registrations':
          return {
            title: "🏅 My Registrations & Vanguard Certificates",
            description: "View upcoming gate-passes, print reservations, and download official achievements issued upon completing matches.",
            difficulties: [
              "Finalized achievements: Organizers sign and upload certificates subsequent to event closure.",
              "Cancel seat: If you cannot join, press \"Cancel Ticket\" immediately to return capacity counts into public balances."
            ],
            steps: [
              "Check \"Upcoming Admissions\" for ready gate-pass barcodes.",
              "Toggle \"Certificates & Achievements\" to view your official certified accomplishments.",
              "Press \"Download Certified Pass\" to print physical gate documentation."
            ]
          };
        case 'profile':
          return {
            title: "🎓 Academic Profile & Bio Settings",
            description: "Customize your bio information, add interest tags, and upload academic avatars.",
            difficulties: [
              "Mismatches: Keep names aligned with your registrar cards. Administrator validators inspect profiles during physical entrance checks."
            ],
            steps: [
              "Update your current enrolled Department, batch year, and personal introduction.",
              "Explore cumulative verified statistics showing events attended and verified credentials."
            ]
          };
        default:
          return {
            title: "💡 General Student Orientation Desk",
            description: "Discover verified inter-university student assemblies happening across leading Pakistan academies.",
            difficulties: [
              "Simulated academic mailbox: Be sure to inspect the Mail icon in the global header to retrieve Sandbox HEC passes!"
            ],
            steps: [
              "Enter keywords inside the main discover search box.",
              "Toggle location filtering to narrow options within your local region."
            ]
          };
      }
    }

    if (role === 'organizer') {
      switch (activeTab) {
        case 'organizer-events':
          return {
            title: "🏗️ Society Coordinator Event Console",
            description: "Publish educational workshops, tech assemblies, and campus matches scheduled on behalf of your student chapter.",
            difficulties: [
              "Approval pipeline: New postings are registered as 'DRAFTS' first. Administrators must verify and approve listings before they reach students.",
              "Verification lock: If your host account status reads 'Pending', your drafts cannot be submitted for global listing."
            ],
            steps: [
              "Tap the \"Create Event\" panel trigger.",
              "Input title, targeted institution venue, building, category, and capacity.",
              "Choose \"Save as Draft\" or check \"Publish\" to commit to the Admin queue."
            ]
          };
        case 'attendees':
          return {
            title: "📋 Attendance roster & Certification Suite",
            description: "Track registered student rosters, check verified email addresses, and issue certified graduation files.",
            difficulties: [
              "Instant codes: Click \"Auto Code\" to generate encrypted unique digital certificate hash strings.",
              "Double bookings: Students under invalid domains are flagged. Present check-ins verify smart cards."
            ],
            steps: [
              "Select your launched event representing your academic organization.",
              "Inspect complete student emails, batch years, and enrolled departments.",
              "Determine achievements (e.g. \"1st Place Winner\", \"Participant\") and click \"Confirm & Issue\"."
            ]
          };
        default:
          return {
            title: "💡 Society Host Advisor Desk",
            description: "Manage campus events smoothly. Always keep venue locations accurate.",
            difficulties: [
              "Profile verification upload: Provide active institutional certification letters inside the Profile panel to secure full catalog rights."
            ],
            steps: [
              "Monitor student registration growth metrics.",
              "Publish achievements immediately after event termination to grant student certificates."
            ]
          };
      }
    }

    if (role === 'admin') {
      return {
        title: "🛡️ Central HEC System Administrator Dashboard",
        description: "Maintain event calendars, review organizer credentials, and check global public feeds.",
        difficulties: [
          "Verifications: Compare organizer domain suffixes against legitimate university listings.",
          "Moderation: Audit descriptions to prevent unauthorized non-educational posts."
        ],
        steps: [
          "Toggle among \"Event Approvals\", \"Organizer Reviews\", and \"Rosters\".",
          "Click \"Approve event\" to release it onto live student feeds.",
          "Verify host files to switch chapter statuses to active verification."
        ]
      };
    }

    return {
      title: "ℹ️ EventHub Guidance Desk",
      description: "Support desk.",
      difficulties: [],
      steps: []
    };
  };

  const fetchAdminData = () => {
    if (!token || !user || user.role !== 'admin') {
      console.log("[DEBUG-fetchAdminData] Skipped. Token exists:", !!token, "User exists:", !!user, "Role:", user?.role);
      return;
    }
    console.log("[DEBUG-fetchAdminData] Running fetchAdminData requests...");
    // Stats
    fetch('/api/admin/stats', { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        console.log("[DEBUG-fetchAdminData] Stats fetch completed.");
        setAdminStats(data);
      })
      .catch(e => console.error(e));
    // Organizers
    fetch('/api/admin/organizers', { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        console.log("[DEBUG-fetchAdminData] Organizers fetch completed.");
        if (Array.isArray(data)) setAdminOrganizers(data);
      })
      .catch(e => console.error(e));
    // Moderation users
    fetch('/api/admin/users', { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        console.log("[DEBUG-fetchAdminData] Users fetch completed.");
        if (Array.isArray(data)) setAdminUsers(data);
      })
      .catch(e => console.error(e));
  };

  const markNotificationRead = (notifId: string) => {
    fetch(`/api/notifications/${notifId}/read`, {
      method: 'POST',
      headers: apiHeaders()
    }).then(() => fetchNotifications());
  };

  // Sign up Action
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: Record<string, string> = {};
    if (!nameField.trim()) {
      errors.fullName = "Full Name is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const emailLower = emailField.trim().toLowerCase();
    const isEduEmail = emailLower.endsWith(".edu") || emailLower.endsWith(".edu.pk") || /\.edu\.[a-z]{2,3}$/.test(emailLower.split('@')[1] || "");
    if (!emailField.trim()) {
      errors.email = "Email is required.";
    } else if (!emailRegex.test(emailField.trim())) {
      errors.email = "Please enter a valid email address (e.g. user@domain.com).";
    } else if (!isEduEmail) {
      errors.email = "Only educational domain email addresses ending in .edu or .edu.pk are permitted to register.";
    }

    const passHasNumber = /[0-9]/.test(passwordField);
    const passHasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(passwordField);
    if (!passwordField) {
      errors.password = "Password is required.";
    } else if (passwordField.length < 8) {
      errors.password = "Password must be at least 8 characters long.";
    } else if (!passHasNumber || !passHasSpecial) {
      errors.password = "Password must contain at least 1 number and 1 special character.";
    }

    if (Object.keys(errors).length > 0) {
      setSignupErrors(errors);
      return;
    }

    // Reset localized states
    setSignupErrors({});
    setSignupSuccessMsg("");

    const payload: Record<string, any> = {
      email: emailField,
      password: passwordField,
      role: signupRole,
      fullName: nameField,
      universityName: studentUni,
    };

    if (signupRole === 'student') {
      payload.department = studentDept;
      payload.batchYear = studentYear;
      payload.bio = studentBio;
      payload.interests = studentInterests;
    } else {
      payload.organizationName = orgName || `${nameField}'s Club`;
      payload.officialEmailDomain = orgDomain || "fast.edu";
      payload.designation = orgDesignation || "Society Head";
      payload.description = orgDescription;
      payload.verificationDocumentUrl = orgVerificationDocUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=60";
      payload.verificationDocumentName = orgVerificationDocName || "Preassembled_Affiliation.pdf";
      payload.verificationNotes = orgVerificationNotes;
    }

    setIsLoading(true);
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed registration");
      
      // Store the verbose email dispatch feedback from our server
      if (data.emailStatus) {
        setSignupEmailResult(data.emailStatus);
      } else {
        setSignupEmailResult({
          recipient: payload.email,
          isSimulated: true,
          success: true,
          error: "No status block returned from server"
        });
      }

      // Inline confirmation message
      setSignupSuccessMsg("Account created! Check your email for a welcome message.");
      
      // Clear form inputs
      setNameField("");
      setEmailField("");
      setPasswordField("");
      setOrgName("");
      setOrgVerificationDocUrl("");
      setOrgVerificationDocName("");
    })
    .catch(err => {
      setSignupErrors({ form: err.message });
    })
    .finally(() => setIsLoading(false));
  };

  // Login Action
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailField.trim()) return showErr("Please enter your email.");
    if (!passwordField) return showErr("Please enter your password.");

    setIsLoading(true);
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailField, password: passwordField })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid login details');
      if (data.user && data.user.role === 'admin') {
        showSucc("Admin Authentication Successful.");
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('eh_token', data.token);
        localStorage.setItem('eh_user', JSON.stringify(data.user));
        fetchAdminData();
        setCurrentTab('admin-analytics');
        return;
      }
      localStorage.setItem('eh_token', data.token);
      localStorage.setItem('eh_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      showSucc(`Welcome, ${data.user.fullName}!`);
    })
    .catch(err => showErr(err.message))
    .finally(() => setIsLoading(false));
  };

  // Forgot Password
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailField })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to dispatch reset instructions.");
      showSucc(data.message || "Reset dispatched!");
      setResetCodeSent(true);
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailField, code: resetCode, newPassword })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      showSucc(data.message || "Password reset successful!");
      setResetCodeSent(false);
      setResetCode('');
      setNewPassword('');
      setAuthMode('login');
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Register for Event
  const registerForEvent = (eventId: string) => {
    if (!token) {
      setAuthMode('login');
      setShowAuthModal(true);
      showSucc("Please sign in or register to book your seat in our system.");
      return;
    }
    setIsLoading(true);
    fetch(`/api/events/${eventId}/register`, {
      method: 'POST',
      headers: apiHeaders()
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration rejected.");
      showSucc("Seat reserved successfully!");
      fetchEvents();
      fetchStudentRegistrations();
      setSelectedEvent(null);
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Cancel Register for Event
  const cancelEventRegistration = (eventId: string) => {
    setIsLoading(true);
    fetch(`/api/events/${eventId}/cancel-registration`, {
      method: 'POST',
      headers: apiHeaders()
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSucc("Your seat reservation has been discarded.");
      fetchEvents();
      fetchStudentRegistrations();
      setSelectedEvent(null);
      setConfirmingCancelEventId(null);
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Transmit chat message to Gemini/Advisor
  const sendAdvisorMessage = (messageText: string) => {
    if (!messageText.trim()) return;

    const userMsg = {
      id: "user-" + Date.now(),
      role: 'user' as const,
      content: messageText
    };

    const updatedMessages = [...advisorMessages, userMsg];
    setAdvisorMessages(updatedMessages);
    setAdvisorInput('');
    setIsAdvisorThinking(true);

    fetch('/api/gemini/advisor', {
      method: 'POST',
      headers: {
        ...apiHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ messages: updatedMessages.map(m => ({ role: m.role, content: m.content })) })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Advisor took too long to reflect.");

      setAdvisorMessages(prev => [
        ...prev,
        {
          id: "ai-" + Date.now(),
          role: 'model',
          content: data.text
        }
      ]);
    })
    .catch(e => {
      showErr(e.message);
      setAdvisorMessages(prev => [
        ...prev,
        {
          id: "ai-err-" + Date.now(),
          role: 'model',
          content: `⚠️ *An error occurred: ${e.message}. Please verify the settings secret keys are loaded in your build configuration.*`
        }
      ]);
    })
    .finally(() => {
      setIsAdvisorThinking(false);
    });
  };

  // Reset chat logic
  const resetAdvisorChat = () => {
    setAdvisorMessages([
      {
        id: "ai-welcome-1",
        role: 'model',
        content: `👋 Assalamu Alaikum! Welcome to **EventHub AI Student Advisor**.

I am here to match your unique major, skills, and personal interests to active university competitions and hackathons. 

To give you the most accurate recommendations, tell me:
- **Your Major / Degree & Year**
- **Your Skills or Tech Stack**
- **What genres of events intrigue you**

*Or click the "Match Me" shortcut below to auto-fetch your registration profile details!*`
      }
    ]);
  };

  // Auto-fill student profile attributes into the conversational advisor
  const handleAutoFillProfile = () => {
    if (user && user.role === 'student') {
      const userStudent = user as StudentProfile;
      const autoMsg = `Assalamu Alaikum! Please analyze my profile details to match me to perfect upcoming Pakistan university competitions:

- **Academic Major/Program**: ${userStudent.department || "Not specified yet"}
- **Study Batch / Year**: ${userStudent.batchYear ? "Class of " + userStudent.batchYear : "Not specified yet"}
- **Skills Portfolio & Biography**: ${userStudent.bio || "No custom portfolio details written yet."}
- **My General Interests**: ${userStudent.interests && userStudent.interests.length > 0 ? userStudent.interests.join(', ') : "No active flags selected yet"}

Based on these specific attributes, please search the catalog above and recommend the absolute best Live Event matches for my competitive development!`;
      sendAdvisorMessage(autoMsg);
    } else {
      showErr("Please complete your student profile register setup first.");
    }
  };

  // Toggle user interests
  const toggleInterest = (interest: string) => {
    if (studentInterests.includes(interest)) {
      setStudentInterests(studentInterests.filter(i => i !== interest));
    } else {
      setStudentInterests([...studentInterests, interest]);
    }
  };

  // Event Creation & Custom Editing
  const openCreateEvent = () => {
    setEventToEdit(null);
    setEventTitle('');
    setEventCategory('Academic');
    setEventSub('Workshops');
    setEventDesc('');
    setEventDateTime('2026-07-10T10:00');
    setEventDeadline('2026-07-08T23:59');
    setEventVenue('Seminar Auditorium Block C');
    setEventCapacity('100');
    setEventEligibility('Undergraduate scholars');
    setEventContact(user?.email || '');
    setEventBanner('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80');
    setEventStatus('pending_approval');
    setEventFormOpen(true);
  };

  const openEditEvent = (evt: Event) => {
    setEventToEdit(evt);
    setEventTitle(evt.title);
    setEventCategory(evt.category);
    setEventSub(evt.subcategory);
    setEventDesc(evt.description);
    // strip timezone offset
    setEventDateTime(evt.dateTime.substring(0, 16));
    setEventDeadline(evt.registrationDeadline.substring(0, 16));
    setEventVenue(evt.venue);
    setEventCapacity(evt.capacityLimit.toString());
    setEventEligibility(evt.eligibilityCriteria);
    setEventContact(evt.contactInfo);
    setEventBanner(evt.bannerImage);
    setEventStatus(evt.status);
    setEventFormOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date();
    const eventDate = new Date(eventDateTime);
    const deadlineDate = new Date(eventDeadline);

    if (eventDate < now) {
      showErr("The event date cannot be in the past. Please select a valid upcoming date.");
      return;
    }

    if (deadlineDate < now) {
      showErr("The registration deadline cannot be in the past. Please select a valid upcoming date.");
      return;
    }

    if (deadlineDate > eventDate) {
      showErr("The registration deadline cannot be later than the event date.");
      return;
    }

    const payload = {
      title: eventTitle,
      category: eventCategory,
      subcategory: eventSub,
      description: eventDesc,
      dateTime: new Date(eventDateTime).toISOString(),
      registrationDeadline: new Date(eventDeadline).toISOString(),
      venue: eventVenue,
      capacityLimit: Number(eventCapacity),
      eligibilityCriteria: eventEligibility,
      contactInfo: eventContact,
      bannerImage: eventBanner,
      status: eventStatusRef.current
    };

    setIsLoading(true);
    const url = eventToEdit ? `/api/events/${eventToEdit.id}` : '/api/events';
    const method = eventToEdit ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: apiHeaders(),
      body: JSON.stringify(payload)
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSucc(eventToEdit ? "Event updated successfully." : "New event posted successfully!");
      setEventFormOpen(false);
      fetchEvents();
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Cancel event (Set cancelled state)
  const cancelEvent = (id: string) => {
    setIsLoading(true);
    fetch(`/api/events/${id}`, {
      method: 'DELETE',
      headers: apiHeaders()
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSucc("Event status changed to Cancelled.");
      fetchEvents();
      setSelectedEvent(null);
      setConfirmingOrganizerCancelEventId(null);
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // AI-Assisted Generator with Gemini
  const askGeminiDescription = () => {
    if (!eventTitle || !eventCategory) return showErr("Enter event title and category before requesting AI drafting.");
    setGeminiStatus('Drafting with Gemini model artificial intelligence...');
    fetch('/api/gemini/suggest-description', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({
        title: eventTitle,
        category: eventCategory,
        subcategory: eventSub,
        keywords: "networking, learning, skillbuilding, student certificate"
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.suggestion) {
        setEventDesc(data.suggestion);
        showSucc("AI Draft applied successfully into fields!");
      } else {
        showErr(data.error || "Gemini outline generation failed.");
      }
    })
    .catch(e => showErr(e.message))
    .finally(() => setGeminiStatus(''));
  };

  // View registered attendees (management)
  const loadAttendees = (evt: Event) => {
    setIsLoading(true);
    fetch(`/api/events/${evt.id}/participants`, { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setParticipantsList(data);
          setCurrentTab('attendees');
          setSelectedEvent(evt);
        }
      })
      .catch(e => showErr(e.message))
      .finally(() => setIsLoading(false));
  };

  // Load detailed participation statistics report for organizers
  const loadEventReport = (evt: Event) => {
    setIsLoading(true);
    fetch(`/api/events/${evt.id}/participants`, { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setReportingParticipants(data);
          setReportingEvent(evt);
          setCurrentTab('event-report');
        } else {
          showErr(data.error || "Failed to structure event report list.");
        }
      })
      .catch(e => showErr(e.message))
      .finally(() => setIsLoading(false));
  };

  // Update attendance
  const changeAttendeeAttendance = (participantRegId: string, status: 'attended' | 'missed' | 'pending') => {
    if (!selectedEvent) return;
    fetch(`/api/events/${selectedEvent.id}/attendance`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ participantRegId, status })
    })
    .then(() => {
      showSucc("Attendance updated successfully.");
      // re-fetch list
      loadAttendees(selectedEvent);
    });
  };

  const exportAttendeesCSV = () => {
    if (!selectedEvent || participantsList.length === 0) return;
    let csv = "Name,Email,University,Registration Date,Attendance,Result\n";
    participantsList.forEach(p => {
      csv += `"${p.studentName}","${p.studentEmail}","${p.studentUniversity}","${p.registeredAt}","${p.attendanceStatus}","${p.result || 'None'}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `attendees_${selectedEvent.title}.csv`);
    a.click();
  };

  // Open Results screen
  const openResultsPanel = (evt: Event) => {
    setIsLoading(true);
    fetch(`/api/events/${evt.id}/participants`, { headers: apiHeaders() })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setResultsUploadEvent(evt);
          // prepare form structure
          const rows = data.map(r => ({
            id: r.id,
            name: r.studentName,
            email: r.studentEmail,
            result: r.result || 'Participant',
            certificateUrl: r.certificateUrl || ''
          }));
          setResultsRows(rows);
        }
      })
      .catch(e => showErr(e.message))
      .finally(() => setIsLoading(false));
  };

  const handleUpdateResultsRow = (id: string, val: string) => {
    setResultsRows(resultsRows.map(r => r.id === id ? { ...r, result: val } : r));
  };

  const uploadResultsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultsUploadEvent) return;
    setIsLoading(true);
    
    // map results list
    const results = resultsRows.map(r => ({
      registrationId: r.id,
      result: r.result,
      certificateUrl: r.certificateUrl || ''
    }));

    fetch(`/api/events/${resultsUploadEvent.id}/results`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ results })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showSucc("Student achievements and digital certificates published.");
        setResultsUploadEvent(null);
        fetchEvents();
      }
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Admin Verification queue approve / reject
  const verifyOrganizer = (id: string, status: 'verified' | 'rejected', reason?: string) => {
    setIsLoading(true);
    fetch(`/api/admin/organizers/${id}/verify`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ status, rejectionReason: reason })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSucc(`Review published successfully.`);
      fetchAdminData();
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Admin Event approvals / vetting
  const verifyEvent = (id: string, status: 'published' | 'rejected', reason?: string) => {
    setIsLoading(true);
    fetch(`/api/admin/events/${id}/verify`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ status, rejectionReason: reason })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSucc(`Event ${status === 'published' ? 'vetted & published' : 'rejected'} successfully.`);
      fetchEvents();
      fetchAdminData();
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  // Admin Toggle Suspend
  const toggleSuspendUser = (userId: string) => {
    setIsLoading(true);
    fetch(`/api/admin/users/${userId}/toggle-suspend`, {
      method: 'POST',
      headers: apiHeaders()
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSucc(data.isSuspended ? "User credentials suspended immediately." : "User credentials restored successfully.");
      fetchAdminData();
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsLoading(false));
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail || !newAdminPassword || !newAdminFullName) {
      showErr("Please complete all administrative provisioning fields.");
      return;
    }
    setIsAdminCreating(true);
    fetch('/api/admin/create-admin', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({
        email: newAdminEmail,
        password: newAdminPassword,
        fullName: newAdminFullName
      })
    })
    .then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to provision admin account');
      showSucc(`Security Gateway: Admin account successfully provisioned for ${newAdminFullName}.`);
      setNewAdminEmail('');
      setNewAdminPassword('');
      setNewAdminFullName('');
      fetchAdminData();
    })
    .catch(e => showErr(e.message))
    .finally(() => setIsAdminCreating(false));
  };

  // Check if student already registered
  const getStudentRegStatus = (eventId: string) => {
    return registrations.find(r => r.eventId === eventId);
  };

  const currentGuide = getDynamicGuidance();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-sans flex flex-col selection:bg-emerald-500 selection:text-white" id="main-root-container">
      
      {/* 1. TOP HEADER NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/80 backdrop-blur-md shadow-sm" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('discover')} id="header-brand">
            <div className="w-8 h-8 rounded-lg bg-[#01411C] flex items-center justify-center text-white font-extrabold text-base tracking-wider shadow" id="brand-avatar">
              EH
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base tracking-tight flex items-center gap-1.5">
                Event Hub, <span className="text-emerald-600 font-bold">University Portal</span>
                <PakistanFlag className="w-5 h-3.5 border border-slate-100 dark:border-slate-800" />
              </span>
            </div>
          </div>

          {/* Quick Stats in Header for active role */}
          {user && (
            <div className="hidden md:flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400" id="header-role-indicator">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">
                {user.role === 'student' && <User className="w-3.5 h-3.5 text-emerald-600" />}
                {user.role === 'organizer' && <Users className="w-3.5 h-3.5 text-violet-600" />}
                {user.role === 'admin' && <Shield className="w-3.5 h-3.5 text-rose-600" />}
                <span className="capitalize font-semibold text-slate-700 dark:text-slate-200">{user.role} Portal</span>
              </span>
              {user.role === 'student' && (
                <span className="text-slate-600 dark:text-slate-300">
                  Registered: <strong className="text-slate-800 dark:text-slate-100 font-bold">{registrations.length}</strong> events
                </span>
              )}
              {user.role === 'organizer' && (
                <span className="text-slate-600 dark:text-slate-300">
                  Organizer Status: 
                  <strong className={`ml-1 font-bold ${
                    (user as OrganizerProfile).status === 'verified' ? 'text-emerald-600' : 'text-amber-500'
                  }`}>
                    {(user as OrganizerProfile).status?.toUpperCase()}
                  </strong>
                </span>
              )}
            </div>
          )}

          {/* User Controls & Navigation links */}
          <div className="flex items-center gap-3 md:gap-4" id="header-right-controls">
            
            {/* Standard discover always visible */}
            <button 
              onClick={() => { setCurrentTab('discover'); }}
              className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                currentTab === 'discover' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
              }`}
              id="nav-btn-feed"
            >
              Home
            </button>

            {/* Global Monthly Grid Event Calendar tab */}
            <button 
              onClick={() => { setCurrentTab('calendar'); }}
              className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                currentTab === 'calendar' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-105'
              }`}
              id="nav-btn-calendar"
            >
              📅 Event Calendar
            </button>

            {user ? (
              <>
                {/* Student specific Tab links in Nav */}
                {user.role === 'student' && (
                  <>
                    <button 
                      onClick={() => setCurrentTab('my-registrations')}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                        currentTab === 'my-registrations' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
                      }`}
                      id="nav-btn-history"
                    >
                      My Events
                    </button>
                    <button 
                      onClick={() => setCurrentTab('ai-advisor')}
                      className={`text-xs px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                        currentTab === 'ai-advisor' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
                      }`}
                      id="nav-btn-ai-advisor"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> AI Advisor
                    </button>
                  </>
                )}

                {/* Organizer Specific Tab links */}
                {user.role === 'organizer' && (
                  <button 
                    onClick={() => setCurrentTab('organizer-events')}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                      currentTab === 'organizer-events' ? 'bg-violet-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
                    }`}
                    id="nav-btn-org"
                  >
                    Manage Events
                  </button>
                )}

                {/* Admin Specific Links */}
                {user.role === 'admin' && (
                  <>
                    <button 
                      onClick={() => setCurrentTab('admin-analytics')}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                        currentTab === 'admin-analytics' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
                      }`}
                      id="nav-btn-analytics"
                    >
                      Security Analytics
                    </button>
                    <button 
                      onClick={() => setCurrentTab('admin-verification')}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                        currentTab === 'admin-verification' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
                      }`}
                      id="nav-btn-verify-queue"
                    >
                      Reviews Queue
                    </button>
                    <button 
                      onClick={() => setCurrentTab('admin-event-approval')}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                        currentTab === 'admin-event-approval' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800'
                      }`}
                      id="nav-btn-event-approval"
                    >
                      Event Approvals
                    </button>
                  </>
                )}

                {/* Notification Bell Dropdown Button */}
                <div className="relative" id="notification-bell-container">
                  <button 
                    onClick={() => { setNotificationsOpen(!notificationsOpen); }}
                    className="relative p-1.5 rounded-full hover:bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mt-0.5"
                    id="bell-icon-trigger"
                    title="System Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {notifications.filter(n => !n.isRead).length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-bounce">
                        {notifications.filter(n => !n.isRead).length}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Box for notifications */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-150 dark:border-slate-700/90 py-2.5 z-50 text-xs" id="bell-dropdown-list">
                      <div className="px-3.5 pb-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50">
                        <span className="font-bold text-slate-800 dark:text-slate-100">Alerts & Reminders</span>
                        <span className="text-[10px] text-slate-400">({notifications.length} total)</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-slate-400">No active alerts.</div>
                        ) : (
                          notifications.map(n => (
                            <div 
                              key={n.id} 
                              className={`p-3 border-b border-slate-50/80 transition-all ${n.isRead ? 'bg-white dark:bg-slate-900 opacity-70' : 'bg-emerald-50/30'}`}
                              id={`notification-${n.id}`}
                            >
                              <div className="flex justify-between items-start">
                                <p className="font-bold text-slate-800 dark:text-slate-100">{n.title}</p>
                                {!n.isRead && (
                                  <button 
                                    onClick={() => markNotificationRead(n.id)}
                                    className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded ml-1 border border-emerald-100 hover:bg-emerald-100 hover:text-emerald-700"
                                  >
                                    Read
                                  </button>
                                )}
                              </div>
                              <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed text-[11px]">{n.message}</p>
                              <span className="text-[9px] text-slate-400 mt-1 block">{new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>



                {/* Profile tab link */}
                <button 
                  onClick={() => setCurrentTab('profile')}
                  className="w-7 h-7 rounded-full bg-emerald-100 text-[#01411C] font-black text-xs flex items-center justify-center border-2 border-slate-200 dark:border-slate-700/85 hover:border-[#01411C] outline-none p-0 cursor-pointer"
                  id="profile-badge-nav"
                  title="My Profile Setting"
                >
                  {user.fullName ? user.fullName[0].toUpperCase() : 'U'}
                </button>

                {/* Logout */}
                <button 
                  onClick={handleLogout}
                  className="p-1.5 hover:bg-red-50 text-slate-450 hover:text-red-500 rounded-lg transition-all h-7 w-7 flex items-center justify-center"
                  id="header-logout-btn"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button 
                onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                className="text-xs bg-[#01411C] hover:bg-[#002811] text-white font-extrabold py-1.5 px-3.5 rounded-xl flex items-center gap-1.5 shadow transition-all hover:scale-[1.02] cursor-pointer"
                id="header-login-btn"
              >
                <LogIn className="w-3.5 h-3.5" />
                Student/Host Access
              </button>
            )}

            {/* Dark Mode Toggle (Always Visible) */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

          </div>
        </div>
      </header>

      {/* 2. MAIN ERROR / SUCCESS TOASTS */}
      {errorMessage && (
        <div className="bg-red-50 text-red-800 border-b border-red-200/60 py-3 px-4 text-xs font-medium sticky top-12 z-30 flex items-center gap-2" id="global-error-toast">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span className="flex-1">{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-red-100/30 rounded">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 text-emerald-800 border-b border-emerald-200/60 py-3 px-4 text-xs font-semibold sticky top-12 z-30 flex items-center gap-2" id="global-success-toast">
          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="flex-1">{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="p-1 hover:bg-emerald-100/30 rounded">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. CORE ROUTED CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 w-full flex flex-col gap-6" id="primary-app-container">
        
        {/* =======================================================
            TAB VIEW: DYNAMIC INTEGRATED AUTHENTICATION GATE MODAL
            ======================================================= */}
        {showAuthModal && !user && (
          <div className="fixed inset-0 bg-slate-900/85 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200" id="auth-modal-overlay">
            <div className="relative max-w-5xl w-full max-h-[90vh] overflow-hidden bg-slate-50 dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row items-stretch" id="auth-landing-grid" onClick={(e) => e.stopPropagation()}>
              
              {/* Abs Close Button */}
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 z-50 w-9 h-9 rounded-full bg-slate-950/40 hover:bg-slate-950/70 text-white flex items-center justify-center transition-all cursor-pointer border border-white/10 shadow"
                id="close-auth-modal"
                title="Continue as Guest"
              >
                <X className="w-5 h-5" />
              </button>
            
            {/* Left Pane: REDESIGNED HERO LANDING & INFORMATION MODULE */}
            <div className="hidden lg:flex lg:w-7/12 flex-col justify-between p-6 sm:p-8 text-white relative overflow-hidden" style={{ minHeight: '480px' }} id="auth-hero-pane">
              {/* Background university campus image overlay */}
              <div 
                className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-1005 transform hover:scale-[1.01]" 
                style={{ 
                  backgroundImage: "url('/images/university_building_bg_1781777904596.jpg')",
                }} 
              />
              <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#01411C]/98 via-slate-950/96 to-[#01411C]/98 mix-blend-multiply" />
              
              <div className="relative z-10 space-y-6">
                
                {/* 1. Header & Prominent Logo */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#01411C] flex items-center justify-center text-white font-black text-lg shadow-lg ring-4 ring-white/10">
                    EH
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2 text-white">
                       EventHub <span className="text-emerald-450">Pakistan</span>
                    </h2>
                    <p className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">HEC Centralized verification portal</p>
                  </div>
                </div>

                {/* 2. Realistic Waving Pakistan Flag block */}
                <div className="flex flex-col sm:flex-row gap-4 items-center bg-slate-900/50 p-4 rounded-2xl border border-slate-800/40 backdrop-blur-md">
                  <div className="relative w-36 h-24 shrink-0 rounded-lg overflow-hidden shadow-lg border border-white/15">
                    {/* Wavy fabric shadows & highlights overlay */}
                    <div className="absolute inset-0 z-10 pointer-events-none mix-blend-overlay opacity-50 animate-shadow-wave" style={{
                      backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.2) 45%, rgba(0,0,0,0.3) 50%, rgba(255,255,255,0.2) 55%, rgba(255,255,255,0) 70%)',
                      backgroundSize: '200% 100%'
                    }} />
                    <div className="absolute inset-0 z-0 animate-flag-swell w-full h-full transform-gpu">
                      <svg viewBox="0 0 3 2" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
                        <rect width="3" height="2" fill="#01411C" />
                        <rect width="0.75" height="2" fill="#FFFFFF" />
                        <circle cx="1.875" cy="1.0" r="0.6" fill="#FFFFFF" />
                        <circle cx="2.025" cy="0.85" r="0.6" fill="#01411C" />
                        <polygon points="1.95,0.65 2.05,0.73 2.15,0.65 2.11,0.76 2.21,0.84 2.09,0.84 2.05,0.95 2.01,0.84 1.89,0.84 1.99,0.76" fill="#FFFFFF" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-center sm:text-left space-y-1 flex-1">
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 px-2 py-0.5 rounded-full inline-block font-mono tracking-widest uppercase animate-pulse">ISLAMIC REPUBLIC OF PAKISTAN</span>
                    <h3 className="text-xs sm:text-sm font-extrabold text-white">Centralized Academic Inter-University Hub</h3>
                    <p className="text-[11px] text-slate-205 leading-relaxed font-semibold">Accredited student sandbox syncing and verification system across premier campuses nationwide.</p>
                  </div>
                </div>

                {/* 3. Founder Honoring Section - Quaid-e-Azam Muhammad Ali Jinnah */}
                <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800/40 backdrop-blur-md flex gap-4 items-center">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-500/30 shrink-0 bg-slate-950 shadow-md">
                    <img 
                      src="/images/quaid_e_azam_portrait_1781777882224.jpg" 
                      alt="Muhammad Ali Jinnah portrait" 
                      className="w-full h-full object-cover scale-105"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="space-y-1 flex-1">
                    <p className="text-[10px] text-emerald-450 font-extrabold uppercase tracking-widest font-mono">Inspirational Guide & Founder</p>
                    <h4 className="text-sm font-bold text-white tracking-tight">Quaid-e-Azam Muhammad Ali Jinnah</h4>
                    <p className="text-xs text-[#eceff1] font-serif italic font-medium leading-normal">
                      "With faith, discipline and selfless devotion to duty, there is nothing worth-while that you can't achieve."
                    </p>
                  </div>
                </div>

              </div>

              {/* bottom signature */}
              <div className="relative z-10 pt-4 border-t border-white/10 text-[10px] text-slate-350 flex items-center justify-between font-mono" id="portal-version-footer">
                <span>CENTRALIZED ACADEMIC ENROLLMENT GATE</span>
                <span>v1.2.0-PROD</span>
              </div>
            </div>

            {/* Right Pane: EXISTING AUTH GATE CARD (INTEGRATED PERFECTLY) */}
            <div className="w-full lg:w-5/12 bg-white dark:bg-slate-900 flex flex-col justify-between overflow-y-auto max-h-[85vh] lg:max-h-[90vh]" id="auth-gate-card">
            
            <div className="p-6 sm:p-8" id="auth-forms-inner">
              
              {adminLoginPath ? (
                <div className="space-y-6">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-1.5 uppercase">
                      🔒 Admin Security Gateway
                    </h3>
                    <p className="text-[10px] text-slate-450 font-semibold mt-1">Authorized chief administrator access path.</p>
                  </div>

                  {errorMessage && (
                    <div className="mb-4 bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2.5 shadow-sm" id="modal-inline-error">
                      <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-extrabold text-red-900 text-xs">Access Refused</p>
                        <p className="mt-0.5 text-[10px] leading-relaxed font-semibold">{errorMessage}</p>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleAdminLoginSubmit} className="space-y-4" id="admin-login-form">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-405 mb-1 uppercase tracking-wide">Chief Admin Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input 
                          type="email" 
                          required
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs font-medium focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all text-slate-900 dark:text-white" 
                          placeholder="admin@university.edu"
                          value={adminEmail}
                          onChange={(e) => setAdminEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-405 mb-1 uppercase tracking-wide">Secure Access Passphrase</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input 
                          type="password" 
                          required
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs font-medium focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all text-slate-900 dark:text-white" 
                          placeholder="••••••••"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={isLoading}
                      className="w-full text-xs font-bold uppercase tracking-wider bg-rose-700 hover:bg-rose-800 text-white rounded-xl py-2.5 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? "Verifying Credentials..." : "Access Administrator Terminal"}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </form>
                  <div className="text-center pt-2">
                    <button 
                      onClick={() => { setAdminLoginPath(false); setShowAuthModal(false); window.history.pushState({}, '', '/'); }}
                      className="text-[10px] text-slate-450 hover:text-slate-650 font-bold uppercase tracking-wider underline cursor-pointer"
                    >
                      Return to Public Directory
                    </button>
                  </div>
                </div>
              ) : registrationSuccessData ? (
                <div className="space-y-6 text-center py-4 animate-in zoom-in duration-300" id="registration-success-pane">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-16 h-16 bg-emerald-100 border border-emerald-200 rounded-full flex items-center justify-center shadow-inner animate-bounce shrink-0">
                      <CheckCircle className="w-9 h-9 text-emerald-600" />
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-full">
                      ✓ Verification Email Sent Successfully
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Your Account Is Created!</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto font-medium">
                      Welcome to <strong className="text-slate-800 dark:text-slate-100 font-bold">EventHub Pakistan</strong>. An official institutional profile has been generated on the centralized HEC Academic network.
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 text-left max-w-sm mx-auto space-y-3.5 shadow-sm">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                      ✉️ A secure confirmation message has been dispatched to your official institutional registry inbox:
                    </p>
                    <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-700 rounded-xl p-3 flex items-center gap-3 font-mono border-solid">
                      <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-150 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm border-solid">
                        📧
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[8px] text-slate-400 font-extrabold uppercase">INSTITUTIONAL REGISTRY</p>
                        <p className="text-xs text-slate-700 dark:text-slate-200 font-bold truncate">{registrationSuccessData.user?.email}</p>
                      </div>
                    </div>
                    <div className="border-t border-dashed border-slate-200 dark:border-slate-700 pt-3">
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                        💡 <strong className="text-slate-700 dark:text-slate-200 font-bold">Sandbox Integration:</strong> You can inspect and read this simulated email message inside the <button onClick={() => { setEmailsOpen(true); }} className="text-emerald-600 font-bold hover:underline inline-flex items-center gap-0.5 animate-pulse">Academic Mailbox Terminal 🗄️</button> at the bottom right corner of this interface anytime.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleProceedAfterSignup}
                      className="w-full max-w-sm mx-auto text-xs font-extrabold uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3.5 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer border border-emerald-500/30 border-solid"
                    >
                      <span>Proceed to Dashboard</span>
                      <ChevronRight className="w-4 h-4 text-emerald-200 animate-pulse" />
                    </button>
                    <p className="text-[10px] text-slate-400 font-medium mt-3">
                      Signed in as {registrationSuccessData.user?.fullName} ({registrationSuccessData.user?.role?.toUpperCase()})
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Form selection header */}
                  <div className="flex gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
                <button 
                  onClick={() => { setAuthMode('login'); setErrorMessage(null); }}
                  className={`text-sm font-bold pb-2 transition-all cursor-pointer ${authMode === 'login' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-300'}`}
                >
                  User Sign In
                </button>
                <button 
                  onClick={() => { setAuthMode('signup'); setErrorMessage(null); }}
                  className={`text-sm font-bold pb-2 transition-all cursor-pointer ${authMode === 'signup' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600 dark:text-slate-300'}`}
                >
                  Create Account
                </button>
              </div>

              {errorMessage && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2.5 shadow-sm animate-in fade-in duration-200" id="modal-inline-error">
                  <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-extrabold text-red-900 text-xs">Verification Check Alert</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed font-semibold">{errorMessage}</p>
                  </div>
                  <button type="button" onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-700 font-bold p-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {authMode === 'login' ? (
                // 1. Regular Log in form
                <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-form">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">REGISTERED EMAIL</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="email" 
                        required
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs font-medium focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all" 
                        placeholder="you@university.edu"
                        value={emailField}
                        onChange={(e) => setEmailField(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">PASSWORD PIN</label>
                      <button 
                        type="button" 
                        onClick={() => setAuthMode('forgot')}
                        className="text-[10px] text-slate-400 hover:text-emerald-600 font-medium cursor-pointer"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        type="password" 
                        required
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs font-medium focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all" 
                        placeholder="••••••••"
                        value={passwordField}
                        onChange={(e) => setPasswordField(e.target.value)}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? "Processing Session..." : "Begin Session"}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </form>
              ) : signupSuccessMsg ? (
                <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 text-left space-y-4 animate-fade-in my-4 border border-emerald-500/30 shadow-2xl">
                  <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                    <div className="w-9 h-9 bg-emerald-500/15 text-emerald-400 rounded-xl flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">Registration Completed</h4>
                      <p className="text-[10px] text-slate-400 font-medium">EventHub Account Active</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                    Your account registration has succeeded. Below is the live outbound email dispatcher telemetry log trace:
                  </p>

                  {/* Outbound Email Telemetry Panel */}
                  <div className="bg-slate-950 rounded-xl p-4 font-mono text-[11px] space-y-2 border border-slate-800">
                    <div className="flex justify-between border-b border-slate-900 pb-1.5 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      <span>Telemetry Attribute</span>
                      <span>Output Logs</span>
                    </div>

                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-400">Target Recipient:</span>
                      <span className="text-emerald-400 font-bold select-all break-all text-right max-w-[180px]">
                        {signupEmailResult?.recipient || "Undetermined"}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-t border-slate-900">
                      <span className="text-slate-400">Gateway Mode:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${signupEmailResult?.isSimulated ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'}`}>
                        {signupEmailResult?.isSimulated ? "MOCKED / SIMULATED" : "REAL SMTP RELAY"}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-t border-slate-900">
                      <span className="text-slate-400">Delivery Status:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${signupEmailResult?.success ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                        {signupEmailResult?.success ? "SUCCESS ✅" : "FAILED ❌"}
                      </span>
                    </div>

                    {signupEmailResult && !signupEmailResult.success && signupEmailResult.error && (
                      <div className="pt-2 border-t border-slate-900 space-y-1">
                        <span className="text-rose-400 block font-bold text-[10px] uppercase">SMTP Diagnostics:</span>
                        <div className="bg-rose-950/20 text-rose-300 p-2.5 rounded-lg border border-rose-500/20 text-[10px] break-all leading-normal max-h-24 overflow-y-auto">
                          {signupEmailResult.error}
                        </div>
                      </div>
                    )}

                    {signupEmailResult && signupEmailResult.success && (
                      <div className="pt-2 border-t border-slate-900 text-slate-400 leading-normal text-[10px]">
                        {signupEmailResult.isSimulated ? (
                          <span className="text-amber-300">💡 SMTP bypassed because no SMTP_HOST variable was configured in settings. Go to Settings and configure SMTP credentials to dispatch to arbitrary emails.</span>
                        ) : (
                          <span className="text-emerald-300">📧 Outbox dispatched. Gmail SMTP with personal credentials can sometimes route external domains straight to SPAM; verify recipient SPAM folders.</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setSignupSuccessMsg("");
                        setSignupEmailResult(null);
                        setAuthMode('login');
                      }}
                      className="w-full text-center text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                    >
                      <span>Proceed to Login Screen</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                // 2. Sign up form
                <form onSubmit={handleSignUp} className="space-y-4" id="signup-form">
                  {signupErrors.form && (
                    <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 text-xs font-semibold leading-relaxed mb-4">
                      ⚠️ {signupErrors.form}
                    </div>
                  )}

                  {/* Role selection dropdown */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">Select Role</label>
                    <select
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                      value={signupRole}
                      onChange={(e) => setSignupRole(e.target.value as 'student' | 'organizer')}
                    >
                      <option value="student">Student</option>
                      <option value="organizer">Organizer (Academic Club or Society)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">Full Name</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all"
                      placeholder="e.g. Muhammad Ali"
                      value={nameField}
                      onChange={(e) => setNameField(e.target.value)}
                    />
                    {signupErrors.fullName && (
                      <p className="text-red-500 text-[10px] mt-1 font-bold">{signupErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">Email Address</label>
                    <input 
                      type="email" 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all"
                      placeholder={signupRole === 'student' ? "student_id@fast.edu" : "acm@fast.edu"}
                      value={emailField}
                      onChange={(e) => setEmailField(e.target.value)}
                    />
                    {signupErrors.email && (
                      <p className="text-red-500 text-[10px] mt-1 font-bold">{signupErrors.email}</p>
                    )}
                    <p className="mt-1 text-[9px] text-slate-400 font-medium">
                      Enter your primary email address to receive real ticket verifications.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">Password</label>
                    <input 
                      type="password" 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all"
                      placeholder="e.g. Karachi123!"
                      value={passwordField}
                      onChange={(e) => setPasswordField(e.target.value)}
                    />
                    {signupErrors.password && (
                      <p className="text-red-500 text-[10px] mt-1 font-bold">{signupErrors.password}</p>
                    )}
                  </div>

                  {/* University Selection Dropdown */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">University</label>
                    <select 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                      value={studentUni}
                      onChange={(e) => {
                        setStudentUni(e.target.value);
                        const sourceList = allUniversities.length > 0 ? allUniversities : UNIVERSITIES;
                        const found = sourceList.find(u => u.name === e.target.value);
                        if (found) {
                          setOrgDomain(found.code);
                        }
                      }}
                    >
                      {(allUniversities.length > 0 ? allUniversities : UNIVERSITIES).map(u => (
                        <option key={u.code || u.name} value={u.name}>{u.name}</option>
                      ))}
                    </select>
                  </div>

                  {signupRole === 'student' ? (
                    // Student specific input rows
                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-1">DEPARTMENT</label>
                          <input 
                            type="text" 
                            required 
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none"
                            placeholder="Computer Science"
                            value={studentDept}
                            onChange={(e) => setStudentDept(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-1">BATCH YEAR</label>
                          <input 
                            type="text" 
                            required 
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none"
                            placeholder="2023"
                            value={studentYear}
                            onChange={(e) => setStudentYear(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Organizer specific input rows
                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">SOCIETY / ORGANIZATION NAME</label>
                        <input 
                          type="text" 
                          required 
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none"
                          placeholder="e.g. FAST Developer Society"
                          value={orgName}
                          onChange={(e) => setOrgName(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-1">DESIGNATION</label>
                          <input 
                            type="text" 
                            required 
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 outline-none"
                            placeholder="e.g. Chapter Head"
                            value={orgDesignation}
                            onChange={(e) => setOrgDesignation(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-1">DOMAIN ASSIGNMENT</label>
                          <input 
                            type="text"
                            disabled
                            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-mono text-slate-500 dark:text-slate-400"
                            value={orgDomain}
                          />
                        </div>
                      </div>

                      {/* University Approval Letter verification */}
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <label className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wide">University Approval Verification</label>
                        <p className="text-[9px] text-slate-400 leading-relaxed">Attach an official letter or dean stamp invitation to activate host privileges.</p>
                        
                        <div 
                          className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-500 bg-slate-50/50 rounded-xl p-3 text-center transition-all cursor-pointer relative"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const files = e.dataTransfer.files;
                            if (files && files[0]) {
                              const r = new FileReader();
                              r.onload = () => {
                                setOrgVerificationDocUrl(r.result as string);
                                setOrgVerificationDocName(files[0].name);
                                showSucc(`Approval file "${files[0].name}" linked.`);
                              };
                              r.readAsDataURL(files[0]);
                            }
                          }}
                        >
                          <input 
                            type="file" 
                            accept="image/*,application/pdf"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files && files[0]) {
                                const r = new FileReader();
                                r.onload = () => {
                                  setOrgVerificationDocUrl(r.result as string);
                                  setOrgVerificationDocName(files[0].name);
                                  showSucc(`Approval file "${files[0].name}" linked.`);
                                };
                                r.readAsDataURL(files[0]);
                              }
                            }}
                          />
                          {orgVerificationDocUrl ? (
                            <div className="space-y-1 bg-white dark:bg-slate-900 p-2 rounded-lg border border-emerald-100">
                              <CheckCircle className="w-4 h-4 text-emerald-600 mx-auto animate-pulse" />
                              <p className="text-[10px] font-bold text-emerald-750 truncate max-w-[200px] mx-auto">{orgVerificationDocName || "University_Approval_Letter.pdf"}</p>
                              <p className="text-[9px] text-slate-400">File attached successfully</p>
                              <button 
                                type="button" 
                                onClick={(e) => { e.stopPropagation(); setOrgVerificationDocUrl(""); setOrgVerificationDocName(""); }} 
                                className="text-[9px] text-red-500 font-bold hover:underline"
                              >
                                Discard file
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1 pointer-events-none">
                              <Upload className="w-4 h-4 text-slate-400 mx-auto" />
                              <p className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Drag & drop Delegation Stamp Letter or click</p>
                            </div>
                          )}
                        </div>

                        {!orgVerificationDocUrl && (
                          <div className="flex justify-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                setOrgVerificationDocUrl("https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80");
                                setOrgVerificationDocName("General_HEC_Domain_Affidvait.jpg");
                                showSucc("Pre-seeded official affidavit linked.");
                              }}
                              className="text-[9px] font-bold text-violet-700 bg-violet-50 border border-violet-100 hover:bg-violet-100 rounded px-2 py-1 transition-all flex items-center gap-1 cursor-pointer"
                            >
                              ⚡ Use Pre-seeded Scanned Letter
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">DELEGATION NOTES</label>
                        <textarea 
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-emerald-500/25 h-16" 
                          placeholder="e.g. Authorized student representative..."
                          value={orgVerificationNotes}
                          onChange={(e) => setOrgVerificationNotes(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? "Validating registration..." : "Create Account & Register"}
                    <CheckCircle className="w-4 h-4" />
                  </button>
                </form>
              )}
                </>
              )}

            </div>
          </div>
          </div>
          </div>
        )}

        {/* Forgot password gate */}
        {!user && authMode === 'forgot' && (
          <div className="w-full max-w-sm mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-6 my-10" id="forgot-password-card">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-2">{resetCodeSent ? "Reset Your Password" : "Request Password Reset"}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              {resetCodeSent 
                ? "Enter the 6-digit code sent to your academic email and choose a new password." 
                : "Enter your registered academic email address. A password reset instruction will be generated safely over our proxy server."}
            </p>
            <form onSubmit={resetCodeSent ? handleResetPasswordSubmit : handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">ACADEMIC EMAIL</label>
                <input 
                  type="email" 
                  required 
                  disabled={resetCodeSent}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs outline-none disabled:opacity-50" 
                  placeholder="ali@fast.edu"
                  value={emailField}
                  onChange={(e) => setEmailField(e.target.value)}
                />
              </div>
              
              {resetCodeSent && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">RESET CODE</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs outline-none" 
                      placeholder="123456"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">NEW PASSWORD</label>
                    <input 
                      type="password" 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs outline-none" 
                      placeholder="New password (8+ chars, 1 number, 1 special)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 mt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setAuthMode('login');
                    setResetCodeSent(false);
                  }} 
                  className="flex-1 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-2 text-xs bg-emerald-600 text-white rounded-xl text-center cursor-pointer font-bold hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isLoading ? "Processing..." : (resetCodeSent ? "Update Password" : "Send Reset Pin")}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* =======================================================
            TAB VIEW: MAIN EVENT FEED / COMPREHENSIVE DISCOVERY
            ======================================================= */}
        {currentTab === 'discover' && (
          <div className="flex flex-col gap-6" id="discover-feed-tab-view">
            
            {/* Banner Section - The entire background is the live-waving Pakistan flag draped with satin silk highlights */}
            <div className="text-white rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden shadow-2xl border-2 border-emerald-700/40" id="banner-section">
              
              {/* 1. Underlying Pakistan Flag Components */}
              <div className="absolute inset-0 z-0 flex pointer-events-none select-none">
                {/* White strip (left 25% of flag) */}
                <div className="w-[25%] bg-white dark:bg-slate-900 h-full" />
                {/* Green strip (right 75% of flag) */}
                <div className="w-[75%] bg-[#01411C] h-full relative">
                  {/* Crescent & Star Icon positioned beautifully in the exact middle-center visual gap, fully visible and completely unblocked by any right-side overlay */}
                  <div className="absolute left-[20%] sm:left-[26%] md:left-[32%] lg:left-[38%] xl:left-[42%] top-1/2 -translate-y-1/2 w-48 h-48 sm:w-64 sm:h-64 opacity-95 flex items-center justify-center pointer-events-none transition-all duration-500">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-white filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.65)]" fill="currentColor">
                      <circle cx="45" cy="50" r="30" />
                      <circle cx="53" cy="42" r="30" fill="#01411C" />
                      <polygon points="50,22 53,29 60,30 55,35 56,42 50,38 44,42 45,35 40,30 47,29" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* 2. Inline CSS Animations & Satin Drapery Folds Overlays */}
              <style>{`
                @keyframes satin-wave-motion {
                  0% { background-position: 0% 0%; }
                  100% { background-position: 500px 0%; }
                }
                @keyframes flag-overall-sway {
                  0% { transform: scale(1); }
                  50% { transform: scale(1.015) translate(1px, -1px); }
                  100% { transform: scale(1); }
                }
              `}</style>

              {/* Silk drape ripple wave 1 */}
              <div 
                className="absolute inset-0 z-10 pointer-events-none mix-blend-overlay opacity-85"
                style={{
                  backgroundImage: `repeating-linear-gradient(
                    110deg,
                    rgba(0, 0, 0, 0.45) 0px,
                    rgba(0, 0, 0, 0.2) 30px,
                    rgba(255, 255, 255, 0.25) 60px,
                    rgba(255, 255, 255, 0.45) 90px,
                    rgba(0, 0, 0, 0.25) 120px,
                    rgba(0, 0, 0, 0.45) 150px
                  )`,
                  backgroundSize: '400px 100%',
                  animation: 'satin-wave-motion 9s linear infinite',
                }}
              />

              {/* Silk drape ripple wave 2 */}
              <div 
                className="absolute inset-0 z-10 pointer-events-none mix-blend-soft-light opacity-65"
                style={{
                  backgroundImage: `repeating-linear-gradient(
                    120deg,
                    rgba(255, 255, 255, 0.45) 0px,
                    rgba(0, 0, 0, 0.35) 45px,
                    rgba(255, 255, 255, 0.25) 90px
                  )`,
                  backgroundSize: '300px 100%',
                  animation: 'satin-wave-motion 12s linear infinite reverse',
                }}
              />

              {/* 3. Vignette Contrast Compensator to make text extremely readable */}
              <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-r from-black/75 via-black/45 to-black/60" />

              {/* Left Column Content */}
              <div className="flex-1 space-y-4 z-30 text-left">
                <span className="bg-white/10 text-emerald-300 text-xs uppercase font-extrabold px-3 py-1 rounded-full border border-white/20 tracking-widest inline-flex items-center gap-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Official Pakistan Higher Education Portal
                </span>
                
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)]">
                  University Event Aggregator
                </h1>

                <p className="text-sm sm:text-base text-slate-100 max-w-xl leading-relaxed font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                  Discover hackathons, medical awareness conferences, culture galas, textile fairs, and grand tournaments across top universities. Integrated with validated results and downloadable certificates.
                </p>

                {user?.role === 'organizer' && (
                  <button 
                    onClick={openCreateEvent}
                    className="mt-2 text-xs font-bold leading-none bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-lg transition-all cursor-pointer border border-emerald-450"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Publish Society Event
                  </button>
                )}
              </div>

              {/* Right Column Content - Quaid-e-Azam Dignified Tribute Card & Sync Display */}
              <div className="z-30 flex flex-col gap-4 w-full lg:w-auto shrink-0 justify-center items-center" id="banner-media-stack">
                
                {/* Quaid-e-Azam Portal Frame */}
                <div 
                  onClick={() => {
                    const nextIdx = (quaidQuoteIndex + 1) % QUAID_QUOTES.length;
                    setQuaidQuoteIndex(nextIdx);
                    setSuccessMessage(`📜 Quaid's Guidance Loaded: "${QUAID_QUOTES[nextIdx]}"`);
                  }}
                  className="bg-black/60 shadow-2xl backdrop-blur-md p-5 rounded-2xl border-2 border-[#b89550]/40 flex flex-col items-center text-center gap-3.5 w-full sm:w-72 shrink-0 transition-all duration-300 transform hover:scale-[1.03] hover:border-[#b89550] cursor-pointer select-none" 
                  id="leader-memorial-stamp"
                  title="Click to discover another golden quote from our respected Founder!"
                >
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#b89550] shadow-xl bg-stone-900 shrink-0 transform group-hover:rotate-2 transition-transform">
                      <img 
                        src="/images/quaid_e_azam_portrait_1781777882224.jpg" 
                        alt="Quaid-e-Azam Muhammad Ali Jinnah" 
                        className="w-full h-full object-cover scale-105 select-none"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="absolute -bottom-1 -right-1 bg-[#b89550] text-black text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border border-white animate-pulse">
                      💬 ROLL
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-extrabold text-white tracking-tight">Quaid-e-Azam M. Ali Jinnah</h4>
                    <p className="text-[10px] text-[#b89550] font-extrabold uppercase tracking-widest font-sans">Leader & Founder of Pakistan</p>
                  </div>
                  <div className="border-t border-white/20 pt-3 w-full">
                    <p className="text-[12.5px] text-yellow-100 font-bold italic leading-snug font-sans min-h-[48px] flex items-center justify-center">
                      "{QUAID_QUOTES[quaidQuoteIndex]}"
                    </p>
                    <span className="text-[9px] text-emerald-300 font-extrabold block mt-2 opacity-80 uppercase tracking-widest font-sans">
                      ★ CLICK CARD FOR ANOTHER QUOTE ★
                    </span>
                  </div>
                </div>

                {/* Display connected statistics nicely */}
                <div className="bg-[#002f13]/85 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-700/40 text-center w-full sm:w-72 shadow-xl" id="sandbox-synced-stats">
                  <p className="text-xs text-white font-bold">{events.length} Active Sandbox Events</p>
                  <p className="text-[10px] text-emerald-300 font-medium">Synced Across {UNIVERSITIES.length} Campuses</p>
                </div>

              </div>

            </div>

            {/* Display toggle tab mode (Main list feed or Campus Maps) */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl self-start gap-1" id="view-mode-tabs">
              <button
                type="button"
                onClick={() => setDiscoverViewMode('list')}
                className={`py-2 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${discoverViewMode === 'list' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100'}`}
              >
                📋 Centralized Event Grid Home
              </button>
              <button
                type="button"
                onClick={() => setDiscoverViewMode('map')}
                className={`py-2 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${discoverViewMode === 'map' ? 'bg-[#01411C] text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100'}`}
              >
                🗺️ Interactive Pakistan Campus Maps & Route Guides
                <span className="text-[8px] bg-emerald-500 text-white font-mono px-1 rounded animate-pulse">LIVE</span>
              </button>
            </div>

            {discoverViewMode === 'list' ? (
              <>
                {/* horizontal STORIES carousel (circular displays of validated universities status filters) */}
            <div className="space-y-2.5" id="stories-section">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                University Stories (Stories Interface)
              </h3>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none" id="stories-carousel-horizontal">
                {/* Reset story button */}
                <div 
                  onClick={() => setUniversityFilter('')}
                  className={`flex flex-col items-center gap-1 cursor-pointer shrink-0 py-1 px-2.5 rounded-xl transition-all ${universityFilter === '' ? 'bg-emerald-50 border border-emerald-100' : 'hover:bg-slate-100 dark:bg-slate-800'}`}
                >
                  <div className="w-12 h-12 rounded-full border-2 border-emerald-600 flex items-center justify-center font-bold text-xs bg-emerald-100 text-emerald-800 shadow" title="Reset Filters and View All University Events Feed">
                    All
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 text-center">All University</span>
                </div>

                {universityStories.map(u => (
                  <div 
                    key={u.code}
                    onClick={() => setUniversityFilter(u.id)}
                    className={`flex flex-col items-center gap-1 cursor-pointer shrink-0 py-1 px-2.5 rounded-xl transition-all ${universityFilter === u.id ? 'bg-emerald-50 border border-emerald-100' : 'hover:bg-slate-200/50'}`}
                    id={`story-circular-${u.code}`}
                  >
                    <div className="relative">
                      <img 
                        src={u.logo} 
                        alt={u.name} 
                        className={`w-12 h-12 rounded-full object-cover border-2 p-0.5 ${universityFilter === u.id ? 'border-emerald-600 scale-105' : 'border-slate-300'} shadow`} 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[7px]" title="Vetted Domain">✓</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 text-center max-w-[75px] truncate" title={u.name}>{u.name.split(' ')[0]}</span>
                  </div>
                ))}
                {universityStories.length === 0 && (
                  <div className="flex items-center text-slate-400 text-[11px] font-semibold italic pl-2">
                    No active verified university stories at this moment.
                  </div>
                )}
              </div>
            </div>

            {/* Interest-Based Smart Recommendation banner */}
            {user && user.role === 'student' && recommendations.length > 0 && (
              <div className="bg-gradient-to-r from-violet-50 to-emerald-50 border border-violet-100 rounded-2xl p-4 space-y-3" id="recommendations-box">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-violet-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                    AI Recommendation system ({user.fullName}'s Profile Interests)
                  </h4>
                  <span className="text-[10px] text-violet-500 font-medium">Matching Interests ({ (user as StudentProfile).interests?.join(', ') || 'General' })</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {recommendations.map(evt => (
                    <div 
                      key={evt.id} 
                      onClick={() => setSelectedEvent(evt)}
                      className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-violet-100 hover:border-violet-300 hover:shadow shadow-sm transition-all cursor-pointer flex flex-col justify-between"
                      id={`recommendation-card-${evt.id}`}
                    >
                      <div>
                        <span className="text-[9px] font-extrabold uppercase Tracking-widest text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full inline-block mb-1">{evt.category}</span>
                        <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100 line-clamp-1">{evt.title}</h5>
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{evt.description}</p>
                      </div>
                      <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-50 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1 font-bold">
                          <Users className="w-3 h-3 text-emerald-500" />
                          {evt.registeredCount}/{evt.capacityLimit} Joined
                        </span>
                        <span className="text-violet-600 font-semibold flex items-center gap-0.5">
                          View details <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Filters selectors & Search section */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between" id="discover-filters-form">
              
              {/* Category selector */}
              <div className="flex gap-1 overflow-x-auto w-full sm:w-auto scrollbar-none" id="categories-tabs">
                {['all', 'Academic', 'Medical', 'Arts & Culture', 'Sports', 'Entertainment', 'Fashion & Design'].map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-xl shrink-0 transition-all cursor-pointer ${categoryFilter === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Keyword Search Input */}
              <div className="relative w-full sm:w-64" id="search-input-wrap">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 pl-9 pr-4 py-2 text-xs rounded-xl focus:ring-2 focus:ring-emerald-500/25 outline-none transition-all"
                  placeholder="Search titles, hosts, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

            </div>

            {/* List / Feed items display */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="discover-feed-grid">
              {events.length === 0 ? (
                <div className="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 flex flex-col items-center justify-center gap-2">
                  <AlertCircle className="w-8 h-8 text-slate-400" />
                  <p className="font-bold text-slate-700 dark:text-slate-200">No events found matching your filter criteria.</p>
                  <p className="text-xs text-slate-400">Try modifying your search or clearing the university story filter above.</p>
                  <button onClick={() => { setCategoryFilter('all'); setUniversityFilter(''); setSearchQuery(''); }} className="mt-2 text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 py-1.5 px-3 rounded-lg font-bold">
                    Clear Filters
                  </button>
                </div>
              ) : (
                events.map(evt => {
                  const regRecord = getStudentRegStatus(evt.id);
                  const isClosed = new Date() > new Date(evt.registrationDeadline);
                  const isFull = evt.registeredCount >= evt.capacityLimit;

                  return (
                    <div 
                      key={evt.id} 
                      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between group ${
                        evt.status === 'cancelled' ? 'opacity-60 border-red-200' : ''
                      }`}
                      id={`event-card-${evt.id}`}
                    >
                      <div>
                        {/* Event banner image */}
                        <div className="relative h-40 bg-slate-100 dark:bg-slate-800">
                          <img src={evt.bannerImage} alt={evt.title} className="w-full h-full object-cover transform group-hover:scale-105 transition-all duration-500" />
                          <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                            <span className="bg-slate-900/80 backdrop-blur-md text-white text-[9px] uppercase font-black px-2.5 py-1 rounded-full border border-white/10 tracking-widest inline-block">
                              {evt.category}
                            </span>
                            <span className="bg-emerald-600 text-white text-[9px] uppercase font-bold px-2 py-0.5 rounded-full inline-block">
                              {evt.subcategory}
                            </span>
                          </div>

                          {/* Event cancel badge overlay */}
                          {evt.status === 'cancelled' && (
                            <div className="absolute inset-0 bg-red-950/80 text-white font-black text-xs uppercase flex items-center justify-center tracking-widest">
                              <AlertTriangle className="w-4 h-4 mr-1 text-red-400" /> Event Cancelled
                            </div>
                          )}
                        </div>

                        {/* Event description details */}
                        <div className="p-4 space-y-2.5">
                          
                          {/* Organizer metadata header */}
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span>{evt.organizerName}</span>
                          </div>

                          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-tight hover:text-emerald-600 transition-all cursor-pointer line-clamp-1" onClick={() => setSelectedEvent(evt)}>
                            {evt.title}
                          </h3>

                          <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                            {evt.description.replace(/[#*`]/g, '')}
                          </p>

                          {/* Event info tags */}
                          <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {new Date(evt.dateTime).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1 line-clamp-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {(evt.venue || "").split(',')[0]}
                            </span>
                          </div>

                        </div>
                      </div>

                      {/* Action buttons and seats tracking footer */}
                      <div className="p-4 border-t border-slate-50/80 bg-slate-50/30 flex items-center justify-between gap-2">
                        
                        {/* seat availability meter */}
                        <div className="flex flex-col">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Vacancy Reservation</span>
                          <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {evt.registeredCount}/{evt.capacityLimit} Seats
                          </span>
                        </div>

                        {/* Button Actions */}
                        <div className="flex gap-1" id={`card-actions-${evt.id}`}>
                          {user && user.role === 'student' && regRecord ? (
                            <span className="flex items-center gap-1 py-1.5 px-3 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                              <Check className="w-3.5 h-3.5" /> Ordered
                            </span>
                          ) : (
                            <button 
                              onClick={() => setSelectedEvent(evt)}
                              className="text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 px-3 rounded-lg transition-all cursor-pointer shadow-sm"
                            >
                              Details
                            </button>
                          )}
                        </div>

                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-6" id="campus-maps-navigator-panel">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-[#01411C] text-sm md:text-base flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600 animate-pulse" />
                  National Venue Locator & Google Map Finder 🇵🇰
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Identify participating student areas, pinpoint active event venues in Pakistan, and view live directions via detailed Google Maps.</p>
              </div>

              {/* Summary stats of active areas */}
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 self-start">
                <PakistanFlag className="w-4 h-2.5 shrink-0" />
                <span>4 Participating Regions Connected</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Interactive Map Overlay & Event Selector */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col gap-4" id="campus-svg-canvas">
                
                {/* University Interactive Selector Dropdown Filter */}
                <div className="space-y-2 text-left bg-slate-50/50 p-3 rounded-xl border border-slate-150 dark:border-slate-700">
                  <label className="text-[10px] uppercase font-black text-slate-500 dark:text-slate-400 tracking-wider flex items-center gap-1 select-none">
                    <PakistanFlag className="w-3.5 h-2 rounded-xs" />
                    <span>Filter Workspace by Verified University:</span>
                  </label>
                  <select
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500/20"
                    value={mapSelectedUniversity}
                    onChange={(e) => {
                      const uniName = e.target.value;
                      setMapSelectedUniversity(uniName);
                      setMapSelectedBuildingId(""); // reset building
                      
                      const initialWord = uniName.split(' ')[0]?.toLowerCase()?.trim() || 'nevermatch';
                      const uniEvts = events.filter(evt => {
                        const orgName = evt.organizerName || (evt as any).universityName || '';
                        return orgName.toLowerCase().includes(initialWord) && evt.status === 'published';
                      });
                      if (uniEvts.length > 0) {
                        setMapSelectedEventId(uniEvts[0].id);
                      } else {
                        setMapSelectedEventId("");
                      }
                    }}
                  >
                    <option value="">-- Choose verified university --</option>
                    {universityStories.map((u) => (
                      <option key={u.code} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Choose Event Venue Selector Dropdown */}
                {(() => {
                  const initialWord = (mapSelectedUniversity || '').split(' ')[0]?.toLowerCase()?.trim() || 'nevermatch_this_empty_v1';
                  const universityEvents = events.filter(e => {
                    const orgName = e.organizerName || (e as any).universityName || '';
                    return orgName.toLowerCase().includes(initialWord) && e.status === 'published';
                  });

                  if (universityEvents.length === 0) {
                    return (
                      <div className="bg-amber-50/70 border border-amber-100 p-4 rounded-xl text-center text-xs text-amber-700 font-bold" id="no-venues-available-alert">
                        ⚠️ No venues available for this university yet
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-2 bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-250 text-left">
                      <label className="text-[10px] uppercase font-extrabold text-slate-500 dark:text-slate-400 tracking-wider block text-left">Select Active Event to Pinpoint Venue</label>
                      <select 
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500/20"
                        value={mapSelectedEventId}
                        onChange={(e) => {
                          const selectedVal = e.target.value;
                          setMapSelectedEventId(selectedVal);
                          const matched = events.find(item => item.id === selectedVal);
                          if (matched) {
                            setMapSelectedUniversity(matched.organizerName);
                          }
                        }}
                      >
                        <option value="" disabled className="text-slate-400">--- Click to choose event venue ---</option>
                        {universityEvents.map(e => (
                          <option key={e.id} value={e.id}>
                            [{(e.organizerName || (e as any).universityName || "FAST").split(' ')[0]}] {e.title}
                          </option>
                        ))}
                      </select>

                      {/* Display selected details preview */}
                      {(() => {
                        const activeEvt = events.find(e => e.id === mapSelectedEventId) || universityEvents[0];
                        if (!activeEvt) return null;
                        return (
                          <div className="pt-1.5 space-y-2 text-left" id="event-map-badge-preview">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="bg-[#01411C] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase">{activeEvt.category}</span>
                              <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold truncate max-w-[150px]">— {activeEvt.venue}</span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed italic border-l-2 border-emerald-600 pl-2">
                              "{activeEvt.description.slice(0, 100)}..."
                            </p>
                            <div className="flex gap-2 pt-1 border-t border-slate-200 dark:border-slate-700 mt-2">
                              <a 
                                href={`https://maps.google.com/?q=${encodeURIComponent(activeEvt.venue + ", " + activeEvt.organizerName + ", Pakistan")}`}
                                target="_blank" 
                                referrerPolicy="no-referrer"
                                className="bg-[#01411C] hover:bg-emerald-700 font-bold text-[10px] text-white px-3 py-1.5 rounded-md flex items-center gap-1 transition-all shadow-xs"
                              >
                                <Compass className="w-3.5 h-3.5" />
                                Open in Google Maps Direct Nav
                              </a>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })()}
              </div>

              {/* Right Side: Step-by-Step Directions panel */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-205 space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#01411C]" />
                    Landmark Route Planner
                  </h3>
                  
                  {/* Dropdown 1: Starting Point */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-500 dark:text-slate-400 uppercase block">Starting Location</label>
                    <select
                      className="w-full bg-white dark:bg-slate-900 border border-slate-250 rounded-lg p-2 text-xs font-semibold outline-none"
                      value={mapStartPoint}
                      onChange={(e) => setMapStartPoint(e.target.value)}
                    >
                      {mapSelectedUniversity.includes("FAST") ? (
                        <>
                          <option value="Main FAST Admission Gate">{mapSelectedUniversity} Main Admission Gate</option>
                          <option value="Cafeteria Hub & Chai Spot">{mapSelectedUniversity} Cafeteria & Chai Point</option>
                          <option value="Hostels Wing">{mapSelectedUniversity} Hostels Wing</option>
                        </>
                      ) : mapSelectedUniversity.includes("NUST") ? (
                        <>
                          <option value="Gate 1 Main Gatehouse">NUST Gate 1 Main Gatehouse</option>
                          <option value="Concordia 1 Student Plaza">Concordia 1 Student Plaza</option>
                          <option value="Hostels Complex">NUST Hostels Complex</option>
                        </>
                      ) : (
                        <>
                          <option value="Front Entrance Gate">Main Campus Front Gate</option>
                          <option value="Admin Corridor">Admin Block Corridor</option>
                        </>
                      )}
                    </select>
                  </div>

                  {/* Dropdown 2: Target Event */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-extrabold text-slate-500 dark:text-slate-400 uppercase block">Target Event Venue</label>
                    {(() => {
                      const initialWord = (mapSelectedUniversity || '').split(' ')[0]?.toLowerCase()?.trim() || 'nevermatch_this_empty_v1';
                      const universityEvents = events.filter(e => {
                        const orgName = e.organizerName || (e as any).universityName || '';
                        return orgName.toLowerCase().includes(initialWord) && e.status === 'published';
                      });

                      if (universityEvents.length === 0) {
                        return (
                          <div className="bg-amber-50 text-amber-800 p-2 text-center rounded-lg border border-amber-100 text-[10px] font-bold">
                            ⚠️ No venues available
                          </div>
                        );
                      }

                      return (
                        <select
                          className="w-full bg-white dark:bg-slate-900 border border-slate-250 rounded-lg p-2 text-xs font-black outline-none text-[#01411C]"
                          value={mapSelectedEventId}
                          onChange={(e) => setMapSelectedEventId(e.target.value)}
                        >
                          <option value="">-- Choose active event --</option>
                          {universityEvents.map(e => (
                            <option key={e.id} value={e.id}>
                              {e.title} ({e.venue})
                            </option>
                          ))}
                        </select>
                      );
                    })()}
                  </div>
                </div>

                {/* Step by Step Route Directory Panel output */}
                {(() => {
                  const initialWord = (mapSelectedUniversity || '').split(' ')[0]?.toLowerCase()?.trim() || 'nevermatch_this_empty_v1';
                  const universityEvents = events.filter(e => {
                    const orgName = e.organizerName || (e as any).universityName || '';
                    return orgName.toLowerCase().includes(initialWord) && e.status === 'published';
                  });

                  if (universityEvents.length === 0) {
                    return (
                      <div className="bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-205 p-6 rounded-xl text-center text-xs text-slate-400 font-semibold italic">
                        No venues available for this university yet.
                      </div>
                    );
                  }

                  if (!mapSelectedEventId) {
                    return (
                      <div className="bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-205 p-6 rounded-xl text-center text-xs text-slate-400 font-medium">
                        Specify starting point and active event venue above to plot path trajectories and realistic landmark instructions.
                      </div>
                    );
                  }

                  const targetEvent = events.find(x => x.id === mapSelectedEventId);
                  if (!targetEvent) return null;

                  const isFast = mapSelectedUniversity.includes("FAST");
                  const isNust = mapSelectedUniversity.includes("NUST");
                  const distance = mapStartPoint.toLowerCase().includes("gate") ? "340 meters" : "120 meters";
                  const walkingTime = mapStartPoint.toLowerCase().includes("gate") ? "4 mins" : "2 mins";
                  
                  return (
                    <div className="bg-slate-50 dark:bg-slate-800 p-4 border border-slate-205 rounded-xl space-y-3 animate-fade-in" id="navigation-steps-response">
                      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">PHYSICAL WALK LENGTH</p>
                          <p className="text-xs font-mono font-bold text-[#01411C]">{distance}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">WALKING DURATION</p>
                          <p className="text-xs font-mono font-bold text-[#01411C]">~{walkingTime} pace</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider">🚶 DIRECTIONS DIRECTORY:</p>
                        <div className="font-semibold text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed space-y-2.5 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-150 dark:border-slate-700">
                          {isFast ? (
                            <>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-extrabold text-slate-700 dark:text-slate-200 shrink-0 border border-slate-200 dark:border-slate-700">1</span>
                                <span>Depart <strong>{mapStartPoint}</strong>. Walk down Central Avenue in the direction of the Computer Science faculty courtyard.</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-extrabold text-slate-700 dark:text-slate-200 shrink-0 border border-slate-200 dark:border-slate-700">2</span>
                                <span>Turn left near the <strong>Cafeteria fountain</strong>. Continue straight past CS Block Lounge/Reception.</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-[#01411C] text-white flex items-center justify-center text-[10px] font-extrabold shrink-0">3</span>
                                <span>Arrive inside <strong>{targetEvent.venue}</strong>. Checkpoints and seating hosts are situated at the glass entry doors!</span>
                              </p>
                            </>
                          ) : isNust ? (
                            <>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-extrabold text-slate-700 dark:text-slate-200 shrink-0 border border-slate-200 dark:border-slate-700">1</span>
                                <span>Exit <strong>{mapStartPoint}</strong>. Follow Concordia boulevard path toward the central student administrative zone.</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-extrabold text-slate-700 dark:text-slate-200 shrink-0 border border-slate-200 dark:border-slate-700">2</span>
                                <span>Walk past the <strong>SADA architecture wing</strong>. Turn right cleanly towards the Jinnah complex coordinates.</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-[#01411C] text-white flex items-center justify-center text-[10px] font-extrabold shrink-0">3</span>
                                <span>The target venue <strong>{targetEvent.venue}</strong> is reached. Registrations team awaits your student ID matching.</span>
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-extrabold text-slate-700 dark:text-slate-200 shrink-0 border border-slate-200 dark:border-slate-700">1</span>
                                <span>Depart from <strong>{mapStartPoint}</strong>. Head east along the secure pedestrian walkway.</span>
                              </p>
                              <p className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-[#01411C] text-white flex items-center justify-center text-[10px] font-extrabold shrink-0">2</span>
                                <span>Fulfill walking route to <strong>{targetEvent.venue}</strong>. Signposts and green banners mark active auditoriums.</span>
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

          </div>
        )}

        {/* =======================================================
            TAB VIEW: STUDENT MY-REGISTRATIONS (RECORDS / CERTIFICATES)
            ======================================================= */}
        {currentTab === 'my-registrations' && user && user.role === 'student' && (
          <div className="space-y-6" id="my-registrations-tab-view">
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="achievement-overview-card">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white text-sm">Achievements & Participation Ledger</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Track and download certificates for completed university activities, hackathons, and sports tournaments.</p>
                </div>
              </div>
              
              {typeof window !== 'undefined' && "Notification" in window && (
                <button 
                  onClick={() => {
                    if (Notification.permission === "default") {
                      Notification.requestPermission().then(perm => {
                        if (perm === "granted") {
                          showSucc("Desktop browser notifications successfully registered!");
                        } else {
                          showErr("Notification alerts blocked by your security rules. Please allow in browser address bar.");
                        }
                      });
                    } else if (Notification.permission === "granted") {
                      showSucc("Browser notifications are already active!");
                    } else {
                      showSucc("Please grant notification permission in your browser address bar.");
                    }
                  }}
                  className={`text-[11px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all select-none cursor-pointer ${
                    Notification.permission === "granted" 
                      ? "bg-slate-50 dark:bg-slate-800 border-slate-250 text-slate-705"
                      : "bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white"
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  {Notification.permission === "granted" ? "🔔 Notifications Active" : "📣 Enable Browser Pop-ups"}
                </button>
              )}
            </div>

            {registrations.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 flex flex-col justify-center items-center gap-2">
                <Calendar className="w-8 h-8 text-slate-400" />
                <p className="font-bold text-slate-700 dark:text-slate-200">You haven't registered for any events yet!</p>
                <p className="text-xs text-slate-400">Head to the central Event Hub to find opportunities and register your team.</p>
                <button 
                  onClick={() => setCurrentTab('discover')} 
                  className="mt-2 text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 py-2 px-4 rounded-xl"
                >
                  Explore Events Home
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="registrations-grid">
                {registrations.map(reg => {
                  const isPast = new Date() > new Date(reg.eventDateTime);
                  
                  return (
                    <div key={reg.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 flex flex-col justify-between hover:shadow-md transition-all gap-4" id={`reg-record-card-${reg.id}`}>
                      
                      <div className="space-y-3">
                        
                        {/* Header categories */}
                        <div className="flex justify-between items-start">
                          <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider">
                            {reg.eventCategory}
                          </span>
                          
                          {/* Attendance indicator status badges */}
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                            reg.attendanceStatus === 'attended' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            reg.attendanceStatus === 'missed' ? 'bg-red-50 text-red-700 border-red-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {reg.attendanceStatus === 'pending' && isPast ? 'Missed Audit' : reg.attendanceStatus}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-tight">{reg.eventTitle}</h4>
                          <p className="text-slate-400 text-xs mt-1 flex items-center gap-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-slate-300" />
                            {reg.eventVenue}
                          </p>
                        </div>

                        {/* Calendar timeline indicators */}
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold space-y-1">
                          <p className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Schedule: {new Date(reg.eventDateTime).toLocaleString()}
                          </p>
                        </div>

                        {/* Dynamic award certificates banner */}
                        {reg.result && (
                          <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 text-xs space-y-1.5" id={`award-detail-${reg.id}`}>
                            <p className="font-bold text-amber-900 uppercase tracking-wider text-[9px] flex items-center gap-1">
                              <Award className="w-3 h-3 text-amber-600" />
                              Published Recognition Achievement
                            </p>
                            <p className="font-extrabold text-[#01411C] text-xs">Result: {reg.result}</p>
                            {reg.certificateUrl ? (
                              <a 
                                href={reg.certificateUrl.startsWith('http') ? reg.certificateUrl : `data:text/plain,Verified digital certificate authentication award token code: ${reg.certificateUrl}`}
                                download={`achievement_certificate_${reg.id}.txt`}
                                className="inline-flex items-center gap-1.5 text-[10px] text-emerald-700 hover:text-emerald-800 font-bold bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-emerald-200/60 shadow-sm transition-all focus:ring-1 focus:ring-emerald-500"
                                id={`download-link-${reg.id}`}
                              >
                                <Download className="w-3.5 h-3.5 text-emerald-600" /> Download Verified Certificate
                              </a>
                            ) : (
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 p-2 rounded-lg" id={`cert-pending-${reg.id}`}>
                                <Clock className="w-3.5 h-3.5 text-slate-400 animate-pulse" /> 
                                <span>Certificate file pending host release</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Cancel registration button if attendance is still pending */}
                        {reg.eventStatus !== 'cancelled' && reg.attendanceStatus === 'pending' && (
                          <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 mt-2" id={`setting-alert-group-${reg.id}`}>
                            <div className="flex items-center justify-between text-[10px] bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-100 font-semibold">
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                24H automated email & browser notifications enabled
                              </span>
                              <span className="text-[9px] font-bold text-slate-400">Scheduled Alert</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <button 
                                onClick={() => trigger24hSimulation(reg.eventId)}
                                className="text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-bold py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1 transition-all cursor-pointer"
                                title="Checks timing and delivers a local browser push notification"
                              >
                                <Bell className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                ⏱️ Simulate 24H Reminder Now
                              </button>
                              
                              {confirmingCancelEventId === reg.eventId ? (
                                <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 p-1.5 rounded-lg" id={`cancel-confirm-box-${reg.eventId}`}>
                                  <span className="text-[9px] text-red-700 font-black">Release seat?</span>
                                  <button
                                    onClick={() => cancelEventRegistration(reg.eventId)}
                                    className="text-[9px] bg-red-600 text-white font-extrabold px-2 py-0.5 rounded shadow hover:bg-red-700 cursor-pointer"
                                  >
                                    Yes, Discard
                                  </button>
                                  <button
                                    onClick={() => setConfirmingCancelEventId(null)}
                                    className="text-[9px] bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold px-2 py-0.5 rounded hover:bg-slate-50 dark:bg-slate-800 cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button 
                                  onClick={() => setConfirmingCancelEventId(reg.eventId)}
                                  className="text-[10px] text-red-500 font-bold hover:underline flex items-center gap-1 transition-all cursor-pointer"
                                  id={`cancel-btn-trigger-${reg.eventId}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Cancel Seat
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* =======================================================
            TAB VIEW: STUDENT AI COMPETITION ADVISOR CHATBOT
            ======================================================= */}
        {currentTab === 'ai-advisor' && user && user.role === 'student' && (
          <div className="space-y-6 animate-fadeIn text-slate-800 dark:text-slate-100" id="ai-advisor-tab-view">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4" id="ai-advisor-header-banner">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
                  </span>
                  <h2 className="font-extrabold text-[#01411C] text-sm md:text-base">
                    AI Competition & Career Matchmaker
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold max-w-2xl">
                  Connect your skills, academic major, and career interests with active national events. EventHub's AI analysis compares your student profile against verified host contests.
                </p>
              </div>
              
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={handleAutoFillProfile}
                  className="bg-emerald-50 hover:bg-emerald-100 text-[#01411C] border border-emerald-200 font-bold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="Loads academic, interest, and bio parameters straight from your student registry profile"
                >
                  <User className="w-4 h-4 text-emerald-600" /> Match with My Profile
                </button>
                <button
                  onClick={resetAdvisorChat}
                  className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-bold text-xs py-2 px-3 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-400" /> Reset Chat
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Profile details sidebar summary */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4" id="advisor-profile-stats">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider">Active Student Profile</h3>
                  
                  <div className="space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <span className="text-slate-400 font-semibold text-[10px] uppercase">Registered Student</span>
                      <p className="font-bold text-slate-700 dark:text-slate-200">{user.fullName}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-slate-400 font-semibold text-[10px] uppercase">Department / Major</span>
                      <p className="font-bold text-slate-700 dark:text-slate-200">{(user as StudentProfile).department || "Not declared yet"}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 font-semibold text-[10px] uppercase font-semibold">Batch Year</span>
                      <p className="font-bold text-slate-700 dark:text-slate-200">{(user as StudentProfile).batchYear ? `Class of ${(user as StudentProfile).batchYear}` : "Not declared yet"}</p>
                    </div>

                    <div className="space-y-1 font-semibold">
                      <span className="text-slate-400 font-semibold text-[10px] uppercase font-semibold">Stated Interests</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(user as StudentProfile).interests && (user as StudentProfile).interests.length > 0 ? (
                          (user as StudentProfile).interests.map((int, idx) => (
                            <span key={idx} className="bg-slate-100/80 border border-slate-200 dark:border-slate-700/60 px-2 py-0.5 rounded text-[10px] text-slate-600 dark:text-slate-300 font-semibold">
                              {int}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic">None selected</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    ✏️ Keep your details up-to-date in the **Profile** tab so the AI gets smarter.
                  </div>
                </div>

                {/* Popular query recommendation chips */}
                <div className="bg-emerald-900/5 border border-emerald-900/10 p-5 rounded-2xl space-y-3" id="advisor-quicklinks">
                  <h4 className="font-bold text-emerald-900 text-xs flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-emerald-700 animate-pulse" />
                    Quick Suggestions
                  </h4>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => sendAdvisorMessage("Recommend active coding or software hackathons that suit computer science students.")}
                      className="text-left font-semibold text-xs text-emerald-800 bg-white dark:bg-slate-900 hover:bg-emerald-50 border border-emerald-250 p-2.5 rounded-xl block transition-all shadow-sm cursor-pointer"
                    >
                      💻 Recommend Software Hackathons
                    </button>
                    <button
                      onClick={() => sendAdvisorMessage("Are there any high-prize sports championships or physical contests right now?")}
                      className="text-left font-semibold text-xs text-emerald-800 bg-white dark:bg-slate-900 hover:bg-emerald-50 border border-emerald-250 p-2.5 rounded-xl block transition-all shadow-sm cursor-pointer"
                    >
                      ⚽ Show Sports Championships
                    </button>
                    <button
                      onClick={() => sendAdvisorMessage("What literature, poetry, or arts and culture events are currently calling for candidates?")}
                      className="text-left font-semibold text-xs text-emerald-800 bg-white dark:bg-slate-900 hover:bg-emerald-50 border border-emerald-255 p-2.5 rounded-xl block transition-all shadow-sm cursor-pointer"
                    >
                      🎨 Literary & Arts Events
                    </button>
                    <button
                      onClick={() => sendAdvisorMessage("Give me professional advice on how competitions help with internships and employment.")}
                      className="text-left font-semibold text-xs text-emerald-800 bg-white dark:bg-slate-900 hover:bg-emerald-50 border border-emerald-255 p-2.5 rounded-xl block transition-all shadow-sm cursor-pointer"
                    >
                      💼 Career Growth Strategy
                    </button>
                  </div>
                </div>
              </div>

              {/* Central Chat Workspace */}
              <div className="lg:col-span-3 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden min-h-[500px]" id="advisor-messages-widget">
                {/* Chat feed messages array */}
                <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[480px]">
                  {advisorMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm ${
                        msg.role === 'user' ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700' : 'bg-emerald-50 border-emerald-100'
                      }`}>
                        {msg.role === 'user' ? (
                          <User className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                        ) : (
                          <Sparkle className="w-4 h-4 text-emerald-600" />
                        )}
                      </div>
                      
                      <div className={`p-4 rounded-2xl text-xs leading-relaxed shadow-sm ${
                        msg.role === 'user'
                          ? 'bg-emerald-700 text-white font-medium rounded-tr-none'
                          : 'bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none space-y-2'
                      }`}>
                        {msg.role === 'user' ? (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="prose max-w-none whitespace-pre-wrap text-slate-800 dark:text-slate-100" id={`ai-content-${msg.id}`}>
                            {msg.content.split('\n').map((para, pIdx) => {
                              // Standard light markup helper for bullet lines or subtitles
                              if (para.startsWith('###')) {
                                return <h4 key={pIdx} className="font-bold text-slate-900 dark:text-white mt-3 mb-1 text-xs">{para.replace('###', '').trim()}</h4>;
                              }
                              if (para.startsWith('####')) {
                                return <h5 key={pIdx} className="font-semibold text-slate-900 dark:text-white mt-2 mb-1 text-xs">{para.replace('####', '').trim()}</h5>;
                              }
                              if (para.startsWith('**') && para.endsWith('**')) {
                                return <p key={pIdx} className="font-bold text-slate-900 dark:text-white my-1">{para.replace(/\*\*/g, '').trim()}</p>;
                              }
                              if (para.startsWith('-') || para.startsWith('*')) {
                                return (
                                  <div key={pIdx} className="flex gap-2 my-1 pl-2">
                                    <span className="text-emerald-600 font-bold shrink-0">•</span>
                                    <span>{para.substring(1).trim().replace(/\*\*(.*?)\*\*/g, '$1')}</span>
                                  </div>
                                );
                              }
                              return <p key={pIdx} className="my-1.5">{para.replace(/\*\*(.*?)\*\*/g, '$1')}</p>;
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isAdvisorThinking && (
                    <div className="flex gap-3 max-w-[85%]">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                        <Sparkle className="w-4 h-4 text-emerald-600 animate-spin" />
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl p-4 text-xs font-semibold rounded-tl-none animate-pulse flex items-center gap-2">
                        <span>Gemini compiling matches & active university events...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input transmission tray */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (advisorInput.trim()) {
                      sendAdvisorMessage(advisorInput);
                    }
                  }}
                  className="bg-slate-50 dark:bg-slate-800 p-4 border-t border-slate-200 dark:border-slate-700 flex gap-2.5 items-center"
                  id="advisor-input-form"
                >
                  <input
                    type="text"
                    value={advisorInput}
                    onChange={(e) => setAdvisorInput(e.target.value)}
                    placeholder="Describe what skills you've mastered, or ask for matching events..."
                    disabled={isAdvisorThinking}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-205 px-4 py-2.5 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none placeholder-slate-400 font-medium disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isAdvisorThinking || !advisorInput.trim()}
                    className="bg-[#01411C] hover:bg-emerald-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  >
                    <span>Consult Advisor</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            TAB VIEW: GLOBAL UNIVERSITY EVENT CALENDAR
            ======================================================= */}
        {currentTab === 'calendar' && (
          <div className="space-y-6 animate-fadeIn" id="global-calendar-tab-view">
            
            {/* Calendar header with brief description */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4" id="calendar-info-banner">
              <div>
                <h2 className="font-extrabold text-[#01411C] text-sm md:text-base flex items-center gap-2">
                  <CalendarRange className="w-5 h-5 text-emerald-600" />
                  National University Event Calendar 🇵🇰
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                  A real-time ledger displaying all upcoming workshops, sports tournaments, hackathons and cultural festivals. Click any grid date containing colored event flags to view details.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const today = new Date();
                    setCalMonth(today.getMonth());
                    setCalYear(today.getFullYear());
                    setSelectedCalendarDate(today);
                  }}
                  className="bg-[#01411C] hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" /> Jump to Today
                </button>
              </div>
            </div>

            {/* Core Grid and Detail Sidebar Flex/Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="calendar-core-grid-wrapper">
              
              {/* Left Column: Monthly Grid (8 out of 12 columns) */}
              <div className="lg:col-span-8 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4" id="calendar-grid-card">
                
                {/* Month/Year selector heading controls */}
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4" id="calendar-month-controls">
                  <button
                    onClick={() => {
                      if (calMonth === 0) {
                        setCalMonth(11);
                        setCalYear(prev => prev - 1);
                      } else {
                        setCalMonth(prev => prev - 1);
                      }
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800 transition-all text-slate-700 dark:text-slate-200 cursor-pointer"
                    title="Previous Month"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <h3 className="font-black text-slate-900 dark:text-white text-base md:text-lg tracking-tight select-none">
                    {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(calYear, calMonth, 1))}
                  </h3>

                  <button
                    onClick={() => {
                      if (calMonth === 11) {
                        setCalMonth(0);
                        setCalYear(prev => prev + 1);
                      } else {
                        setCalMonth(prev => prev + 1);
                      }
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800 transition-all text-slate-700 dark:text-slate-200 cursor-pointer"
                    title="Next Month"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Day of week labels */}
                <div className="grid grid-cols-7 gap-1 text-center font-bold text-slate-600 dark:text-slate-300 text-xs py-1 bg-slate-50 dark:bg-slate-800 rounded-lg" id="calendar-days-labels">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(dayLabel => (
                    <div key={dayLabel} className="py-1 text-slate-900 dark:text-white font-extrabold">{dayLabel}</div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-2" id="calendar-monthly-days-grid">
                  {(() => {
                    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
                    const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
                    const prevMonthDays = new Date(calYear, calMonth, 0).getDate();
                    
                    const cells: React.ReactNode[] = [];

                    // 1. Previous Month Padding days
                    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
                      const dayNumber = prevMonthDays - i;
                      const dummyDate = new Date(calMonth === 0 ? calYear - 1 : calYear, calMonth === 0 ? 11 : calMonth - 1, dayNumber);
                      cells.push(
                        <div 
                          key={`prev-${dayNumber}`} 
                          onClick={() => {
                            if (calMonth === 0) {
                              setCalMonth(11);
                              setCalYear(prev => prev - 1);
                            } else {
                              setCalMonth(prev => prev - 1);
                            }
                            setSelectedCalendarDate(dummyDate);
                          }}
                          className="min-h-[85px] sm:min-h-[100px] bg-slate-50/55 hover:bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl p-2 text-slate-400 flex flex-col justify-between transition-all cursor-pointer select-none opacity-45"
                        >
                          <span className="text-[10px] font-bold text-slate-400">{dayNumber}</span>
                        </div>
                      );
                    }

                    // 2. Current Month days
                    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
                      const currentDateObj = new Date(calYear, calMonth, dayNumber);
                      const isToday = new Date().toDateString() === currentDateObj.toDateString();
                      const isSelected = selectedCalendarDate?.toDateString() === currentDateObj.toDateString();

                      // Find all events on this specific calendar day
                      const dayEvents = events.filter(evt => {
                        const evtDateObj = new Date(evt.dateTime);
                        return evtDateObj.getFullYear() === calYear &&
                               evtDateObj.getMonth() === calMonth &&
                               evtDateObj.getDate() === dayNumber &&
                               evt.status !== 'draft';
                      });

                      cells.push(
                        <div 
                          key={`curr-${dayNumber}`}
                          onClick={() => setSelectedCalendarDate(currentDateObj)}
                          className={`min-h-[85px] sm:min-h-[100px] border rounded-xl p-2 flex flex-col justify-between transition-all cursor-pointer relative ${
                            isSelected 
                              ? 'bg-emerald-50/80 border-emerald-600 ring-2 ring-emerald-600/30 shadow-md' 
                              : isToday 
                                ? 'bg-amber-50/50 border-amber-500 font-extrabold ring-1 ring-amber-500/20' 
                                : 'bg-slate-55 border-slate-200 dark:border-slate-700 hover:border-emerald-400 hover:bg-white dark:bg-slate-900'
                          }`}
                        >
                          {/* Day marker header layout */}
                          <div className="flex justify-between items-start">
                            <span className={`text-[12px] font-black px-2 py-0.5 rounded-md ${
                              isToday ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-900 dark:text-white'
                            }`}>
                              {dayNumber}
                            </span>
                            {dayEvents.length > 0 && (
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0 mt-1" />
                            )}
                          </div>

                          {/* Event indicator ribbons/dots */}
                          <div className="space-y-1 mt-1.5 overflow-hidden max-h-[50px]">
                            {dayEvents.slice(0, 2).map(evt => {
                              // Define category colors cleanly
                              let catBg = 'bg-stone-600';
                              if (evt.category === 'Academic') catBg = 'bg-emerald-700';
                              else if (evt.category === 'Sports') catBg = 'bg-indigo-700';
                              else if (evt.category === 'Arts & Culture') catBg = 'bg-purple-700';
                              else if (evt.category === 'Entertainment') catBg = 'bg-rose-700';
                              else if (evt.category === 'Medical') catBg = 'bg-teal-700';
                              else if (evt.category === 'Fashion & Design') catBg = 'bg-amber-700';

                              return (
                                <div 
                                  key={evt.id} 
                                  className={`text-[9px] leading-tight text-white p-0.5 px-1.5 rounded truncate font-bold uppercase tracking-wide shadow-sm ${catBg}`}
                                  title={`${evt.title} (${evt.category})`}
                                >
                                  {evt.title}
                                </div>
                              );
                            })}
                            {dayEvents.length > 2 && (
                              <div className="text-[9px] text-emerald-800 font-black text-center block pt-0.5">
                                +{dayEvents.length - 2} more...
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }

                    // 3. Next Month Padding days to fulfill a perfect 42-day calendar layout
                    const totalFilled = cells.length;
                    const remainingToFill = 42 - totalFilled;
                    for (let dayNumber = 1; dayNumber <= remainingToFill; dayNumber++) {
                      const dummyDate = new Date(calMonth === 11 ? calYear + 1 : calYear, calMonth === 11 ? 0 : calMonth + 1, dayNumber);
                      cells.push(
                        <div 
                          key={`next-${dayNumber}`}
                          onClick={() => {
                            if (calMonth === 11) {
                              setCalMonth(0);
                              setCalYear(prev => prev + 1);
                            } else {
                              setCalMonth(prev => prev + 1);
                            }
                            setSelectedCalendarDate(dummyDate);
                          }}
                          className="min-h-[85px] sm:min-h-[100px] bg-slate-50/55 hover:bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl p-2 text-slate-400 flex flex-col justify-between transition-all cursor-pointer select-none opacity-45"
                        >
                          <span className="text-[10px] font-bold text-slate-400">{dayNumber}</span>
                        </div>
                      );
                    }

                    return cells;
                  })()}
                </div>

                {/* Color Legend section */}
                <div className="border-t border-slate-150 dark:border-slate-700 pt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-black uppercase text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 p-3 rounded-xl" id="calendar-color-legend">
                  <span className="text-slate-800 dark:text-slate-100 font-extrabold mr-2">Category Legend:</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-700"></span> Academic</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-indigo-700"></span> Sports</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-purple-700"></span> Arts & Culture</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-teal-700"></span> Medical</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-700"></span> Entertainment</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-700"></span> Fashion & Design</span>
                </div>

              </div>

              {/* Right Column: Scheduled Event listings on that day (4 out of 12 columns) */}
              <div className="lg:col-span-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4" id="calendar-day-agenda-box">
                
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3" id="agenda-sidebar-header">
                  <span className="text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1 rounded-full font-black uppercase tracking-wide inline-block">
                    Timetable of selected date
                  </span>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base mt-2 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    {selectedCalendarDate ? selectedCalendarDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Select a date'}
                  </h3>
                </div>

                {/* Agendas list matching state */}
                <div className="space-y-4 overflow-y-auto max-h-[550px] flex-1 pr-1" id="agenda-sidebar-list">
                  {(() => {
                    if (!selectedCalendarDate) {
                      return (
                        <div className="text-center py-12 text-slate-500 dark:text-slate-400 italic">
                          Click on any grid date to view its corresponding timetables and event reservations.
                        </div>
                      );
                    }

                    const selectedDayEvents = events.filter(evt => {
                      const evtDateObj = new Date(evt.dateTime);
                      return evtDateObj.getFullYear() === selectedCalendarDate.getFullYear() &&
                             evtDateObj.getMonth() === selectedCalendarDate.getMonth() &&
                             evtDateObj.getDate() === selectedCalendarDate.getDate() &&
                             evt.status !== 'draft';
                    });

                    if (selectedDayEvents.length === 0) {
                      // Suggest other days that contain events this month
                      const activeDaysThisMonth: number[] = events
                        .filter(evt => {
                          const ed = new Date(evt.dateTime);
                          return ed.getFullYear() === calYear && ed.getMonth() === calMonth && evt.status !== 'draft';
                        })
                        .map(evt => Number(new Date(evt.dateTime).getDate()));
                      
                      const uniqueActiveDays: number[] = Array.from(new Set(activeDaysThisMonth)).sort((a, b) => a - b);

                      return (
                        <div className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-4" id="agenda-empty-state">
                          <Compass className="w-8 h-8 text-emerald-600 mx-auto animate-spin" style={{ animationDuration: '8s' }} />
                          <p className="font-extrabold text-slate-800 dark:text-slate-100 text-[12px] uppercase tracking-wider">No Scheduled Events Today</p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            No university activities have been registered for this day yet. Try selecting another date!
                          </p>
                          {uniqueActiveDays.length > 0 && (
                            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-left" id="calendar-alternate-day-suggestions">
                              <p className="text-[10px] font-black text-slate-450 uppercase mb-2 tracking-widest">Active event dates this month:</p>
                              <div className="flex flex-wrap gap-1.5">
                                {uniqueActiveDays.map((dNum: number) => (
                                  <button
                                    key={dNum}
                                    onClick={() => setSelectedCalendarDate(new Date(calYear, calMonth, dNum))}
                                    className="bg-emerald-50 hover:bg-emerald-600 border border-emerald-100 hover:text-white transition-all text-emerald-800 font-extrabold text-[11px] py-1 px-2.5 rounded-lg cursor-pointer transform hover:scale-[1.05]"
                                  >
                                    {dNum}th
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }

                    return selectedDayEvents.map(evt => {
                      const regRecord = getStudentRegStatus(evt.id);
                      
                      let catBadgeColor = 'bg-stone-605';
                      if (evt.category === 'Academic') catBadgeColor = 'bg-emerald-600';
                      else if (evt.category === 'Sports') catBadgeColor = 'bg-indigo-600';
                      else if (evt.category === 'Arts & Culture') catBadgeColor = 'bg-purple-600';
                      else if (evt.category === 'Entertainment') catBadgeColor = 'bg-rose-600';
                      else if (evt.category === 'Medical') catBadgeColor = 'bg-teal-600';
                      else if (evt.category === 'Fashion & Design') catBadgeColor = 'bg-amber-600';

                      return (
                        <div 
                          key={evt.id} 
                          className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 rounded-xl p-4 space-y-3 transition-all relative overflow-hidden group shadow-sm hover:shadow"
                          id={`calendar-agenda-item-${evt.id}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] uppercase font-black text-white px-2.5 py-0.5 rounded-full inline-block ${catBadgeColor}`}>
                              {evt.category}
                            </span>
                            <span className="text-[10px] text-[#01411C] bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold">
                              {evt.subcategory}
                            </span>
                          </div>

                          <h4 className="font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 transition-colors leading-snug text-sm">
                            {evt.title}
                          </h4>

                          <p className="text-[12px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                            {evt.description.replace(/[#*`]/g, '')}
                          </p>

                          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-200 font-bold">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-4 h-4 text-emerald-650" />
                              {new Date(evt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className="flex items-center gap-1.5 truncate text-slate-700 dark:text-slate-200" title={evt.venue}>
                              <MapPin className="w-4 h-4 text-[#01411C] shrink-0" />
                              {evt.venue.split(',')[0]}
                            </span>
                            <span className="flex items-center gap-1.5 col-span-2 text-[#01411C]">
                              <Users className="w-4 h-4 text-[#01411C] shrink-0" />
                              {evt.registeredCount}/{evt.capacityLimit} Seats Reserved
                            </span>
                          </div>

                          {/* Quick access action block */}
                          <div className="pt-2 flex justify-end">
                            {user && user.role === 'student' && regRecord ? (
                              <div className="text-[11px] bg-emerald-100 text-emerald-800 py-1.5 px-3 rounded-lg font-bold flex items-center gap-1 shadow-sm border border-emerald-200">
                                <Check className="w-4 h-4 shrink-0" /> Seat Reserved
                              </div>
                            ) : (
                              <button
                                onClick={() => setSelectedEvent(evt)}
                                className="bg-[#01411C] hover:bg-emerald-700 text-white font-extrabold text-[12px] py-1.5 px-3.5 rounded-lg transition-all cursor-pointer shadow-sm transform hover:scale-[1.03]"
                              >
                                View Specs & Join
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

              </div>
              
            </div>

          </div>
        )}

        {/* =======================================================
            TAB VIEW: ORGANIZER EVENT DASHBOARD (PUBLISH / MANAGE)
            ======================================================= */}
        {currentTab === 'organizer-events' && user && user.role === 'organizer' && (
          <div className="space-y-6" id="organizer-tab-view">
            
            {/* Organizer verification notice warnings if status pending */}
            {(user as OrganizerProfile).status === 'pending' && (
              <div className="bg-amber-50 text-amber-800 border border-amber-200/60 p-4 rounded-xl flex items-start gap-3 text-xs" id="pending-organizer-alert">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Account Verification Under Initial Admin Review</p>
                  <p className="leading-relaxed text-amber-700">
                    Welcome! Your official academic domain is currently being matched against the master verified index. You can configure and prepare draft events under your credentials, but publishing events to the active directory is restricted until reviewed.
                  </p>
                </div>
              </div>
            )}

            {/* Total organizer actions summary bar */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="organizer-actions-bar">
              <div>
                <h2 className="font-mono font-bold text-slate-900 dark:text-white text-sm">{ (user as OrganizerProfile).organizationName } Admin Console</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Design event schedules, mark registrants attendance lists, and distribute digital win certificates.</p>
              </div>
              <button 
                onClick={openCreateEvent}
                className="text-xs font-bold leading-none bg-violet-600 hover:bg-violet-700 text-white py-2 px-4 rounded-xl flex items-center gap-1.5 shadow"
                id="organizer-create-btn"
              >
                <PlusCircle className="w-4 h-4" />
                Schedule New Campus Event
              </button>
            </div>

            {/* Organizer events list */}
            <div className="space-y-4" id="organizer-owned-list">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">My Active Hosted Events</h3>
              {events.length === 0 ? (
                <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 flex flex-col items-center justify-center gap-2">
                  <BookOpen className="w-8 h-8 text-slate-400" />
                  <p className="font-bold text-slate-700 dark:text-slate-200">No hosted events found.</p>
                  <p className="text-xs text-slate-400">Click the standard Schedule button above to structure your society's first academic workshop or sports tournament matches.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.map(evt => (
                    <div 
                      key={evt.id} 
                      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col justify-between hover:border-violet-300 transition-all ${
                        evt.status === 'cancelled' ? 'opacity-60' : ''
                      }`}
                    >
                      <div>
                        {/* Card metadata and banner */}
                        <div className="relative h-32 bg-slate-100 dark:bg-slate-800">
                          <img src={evt.bannerImage} alt={evt.title} className="w-full h-full object-cover" />
                          <div className="absolute top-2.5 right-2.5 flex gap-1">
                            {/* status pill */}
                            <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full text-white ${
                              evt.status === 'published' ? 'bg-emerald-600' :
                              evt.status === 'pending_approval' ? 'bg-indigo-600' :
                              evt.status === 'draft' ? 'bg-slate-50 dark:bg-slate-8000' : 
                              evt.status === 'rejected' ? 'bg-rose-600' : 'bg-red-650'
                            }`}>
                              {evt.status === 'pending_approval' ? 'Pending Approval' : evt.status}
                            </span>
                          </div>
                        </div>

                        {/* details info */}
                        <div className="p-4 space-y-2">
                          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{evt.title}</h4>
                          <div className="grid grid-cols-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium pt-1">
                            <span>Deadline: {new Date(evt.registrationDeadline).toLocaleDateString()}</span>
                            <span>Seats: {evt.registeredCount}/{evt.capacityLimit}</span>
                          </div>
                          {evt.status === 'rejected' && evt.rejectionReason && (
                            <div className="text-[10px] bg-red-50 text-red-750 font-bold p-2 mt-1 rounded border border-red-150 leading-snug">
                              🚫 Rejection reason: {evt.rejectionReason}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* operations controls footer */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-150 dark:border-slate-700/80 bg-slate-50/50 space-y-3.5">
                        <div className="flex flex-wrap gap-2 justify-between items-center">
                          <div className="flex gap-1.5">
                            <button 
                              onClick={() => openEditEvent(evt)}
                              className="text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:bg-slate-800 py-1 px-2 rounded-lg cursor-pointer"
                            >
                              Modify details
                            </button>
                            <button 
                              onClick={() => loadEventReport(evt)}
                              className="text-[11px] font-bold text-[#01411C] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 py-1 px-2 rounded-lg flex items-center gap-1 cursor-pointer"
                            >
                              📊 Event Report
                            </button>
                          </div>

                          <div className="flex gap-1.5">
                            <button 
                              onClick={() => loadAttendees(evt)}
                              className="text-[11px] font-bold text-violet-600 hover:underline px-2 py-1 cursor-pointer"
                            >
                              Mark attendance
                            </button>
                            <button 
                              onClick={() => openResultsPanel(evt)}
                              className="text-[11px] font-bold text-emerald-600 hover:underline px-2 py-1 border border-emerald-100 bg-emerald-50/30 rounded-lg cursor-pointer"
                            >
                              Update results
                            </button>
                          </div>
                        </div>

                        {evt.status !== 'cancelled' && (
                          <div className="border-t border-slate-250/20 pt-2 flex justify-between items-center">
                            {confirmingOrganizerCancelEventId === evt.id ? (
                              <div className="w-full flex items-center justify-between bg-red-50 border border-red-150 p-2.5 rounded-xl animate-in fade-in duration-200">
                                <span className="text-[10.5px] text-red-800 font-bold flex items-center gap-1">⚠️ Cancel this event? (We will notify participants)</span>
                                <div className="flex gap-1.5">
                                  <button 
                                    onClick={() => cancelEvent(evt.id)}
                                    className="text-[10px] font-extrabold bg-red-650 hover:bg-red-750 text-white min-w-12 py-1 px-3 rounded-lg transition-all cursor-pointer shadow-sm"
                                  >
                                    Yes, Cancel
                                  </button>
                                  <button 
                                    onClick={() => setConfirmingOrganizerCancelEventId(null)}
                                    className="text-[10px] font-extrabold bg-slate-200 hover:bg-slate-300 text-slate-700 dark:text-slate-200 min-w-11 py-1 px-2.5 rounded-lg cursor-pointer"
                                  >
                                    Keep
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button 
                                onClick={() => setConfirmingOrganizerCancelEventId(evt.id)}
                                className="text-[11px] font-bold text-red-500 hover:text-red-700 transition flex items-center gap-1 cursor-pointer"
                              >
                                🗑️ Cancel Event
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* =======================================================
            TAB VIEW: ORGANIZER ATTENDEES (MARK ATTENDANCE BOARD / EXPORT)
            ======================================================= */}
        {currentTab === 'attendees' && selectedEvent && (
          <div className="space-y-6" id="attendees-tab-view">
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="attendees-header-card">
              <div>
                <button 
                  onClick={() => setCurrentTab('organizer-events')}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-300 mb-2 block font-medium"
                >
                  ← Back to hosted dashboard
                </button>
                <span className="text-[10px] font-extrabold uppercase bg-violet-100 text-violet-800 px-2.5 py-0.5 rounded-full inline-block mb-1">
                  Event Active Registration Directory
                </span>
                <h2 className="font-bold text-slate-900 dark:text-white text-sm leading-tight">{selectedEvent.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage registration checks, approve legal presence status, and download final CSV reports.</p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={exportAttendeesCSV}
                  className="text-xs font-bold uppercase transition-all bg-emerald-600 text-white hover:bg-emerald-700/90 py-2 px-3.5 rounded-xl flex items-center gap-1.5 shadow"
                  id="btn-export-csv"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV List
                </button>
              </div>
            </div>

            {/* Registrants spreadsheet table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm pt-2" id="attendance-roster-list">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold text-[10px] uppercase">
                      <th className="p-3.5">Participant Name</th>
                      <th className="p-3.5">Vetted University / Campus</th>
                      <th className="p-3.5">Ordered At Timestamp</th>
                      <th className="p-3.5">Registration Contact</th>
                      <th className="p-3.5">Attendance Status Check</th>
                      <th className="p-3.5 text-center">Achievements</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participantsList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400 font-mono">No active registration files received for this sequence yet.</td>
                      </tr>
                    ) : (
                      participantsList.map(reg => (
                        <tr key={reg.id} className="border-b border-slate-50 hover:bg-slate-50/50" id={`registrant-row-${reg.id}`}>
                          <td className="p-3.5 font-bold text-slate-800 dark:text-slate-100">{reg.studentName}</td>
                          <td className="p-3.5 text-slate-500 dark:text-slate-400 font-medium">{reg.studentUniversity}</td>
                          <td className="p-3.5 text-slate-400 font-mono text-[10px]">{new Date(reg.registeredAt).toLocaleString()}</td>
                          <td className="p-3.5 text-slate-500 dark:text-slate-400">{reg.studentEmail}</td>
                          <td className="p-3.5">
                            <div className="flex gap-1" id={`attendance-toggles-${reg.id}`}>
                              <button 
                                onClick={() => changeAttendeeAttendance(reg.id, 'attended')}
                                className={`text-[10px] font-bold px-2 py-1 rounded transition-all ${
                                  reg.attendanceStatus === 'attended' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                Presence
                              </button>
                              <button 
                                onClick={() => changeAttendeeAttendance(reg.id, 'missed')}
                                className={`text-[10px] font-bold px-2 py-1 rounded transition-all ${
                                  reg.attendanceStatus === 'missed' ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                Missed
                              </button>
                            </div>
                          </td>
                          <td className="p-3.5 text-slate-700 dark:text-slate-200 text-center font-bold">
                            {reg.result || <span className="text-[10px] text-slate-350">Pending Results</span>}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* =======================================================
            TAB VIEW: ORGANIZER DYNAMIC PARTICIPATION REPORT
            ======================================================= */}
        {currentTab === 'event-report' && reportingEvent && (
          <div className="space-y-6 animate-fadeIn" id="event-report-view">
            {/* Report Header (Print & Close buttons) */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden" id="report-navbar">
              <div className="space-y-1">
                <button 
                  onClick={() => { setCurrentTab('organizer-events'); setReportSearchQuery(''); }}
                  className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100 flex items-center gap-1 mb-1 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Hosted Dashboard
                </button>
                <div className="flex items-center gap-2">
                  <span className="p-1 px-2.5 bg-violet-50 text-violet-700 text-[10px] font-extrabold uppercase rounded-full border border-violet-100">
                    Host Audit Report
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-bold">Event ID: {reportingEvent.id}</span>
                </div>
                <h2 className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base mt-1">
                  Participation Statistics: {reportingEvent.title}
                </h2>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => window.print()}
                  className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Printer className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Print Report
                </button>
                <button
                  onClick={() => {
                    let csv = "Name,Email,University,Department,Batch Year,Registered At,Attendance,Result\n";
                    reportingParticipants.forEach(p => {
                      csv += `"${p.studentName}","${p.studentEmail}","${p.studentUniversity}","${p.studentDepartment || 'N/A'}","${p.studentBatchYear || 'N/A'}","${p.registeredAt}","${p.attendanceStatus}","${p.result || 'None'}"\n`;
                    });
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.setAttribute('href', url);
                    a.setAttribute('download', `report_${reportingEvent.title.replace(/\s+/g, '_')}.csv`);
                    a.click();
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Download className="w-4 h-4" /> Export CSV Report
                </button>
              </div>
            </div>

            {/* Print Only Header */}
            <div className="hidden print:block space-y-4 border-b border-slate-300 pb-5 mb-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">EVENTHUB OFFICIAL ACADEMIC REPORT</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Generated on {new Date().toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-slate-705">ORGANIZATION OFFICE</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{reportingEvent.organizerName}</p>
                </div>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 font-bold text-[9px] uppercase">Competition Title</span>
                  <p className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mt-0.5">{reportingEvent.title}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-bold text-[9px] uppercase font-semibold">Category & Subgenre</span>
                  <p className="font-bold text-slate-800 dark:text-slate-100 mt-0.5">{reportingEvent.category} • {reportingEvent.subcategory}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-bold text-[9px] uppercase font-semibold">Event Date & Venue</span>
                  <p className="font-medium text-slate-700 dark:text-slate-200 mt-0.5">{new Date(reportingEvent.dateTime).toLocaleString()} at {reportingEvent.venue}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-bold text-[9px] uppercase font-semibold text-right">Unique Event Key</span>
                  <p className="font-mono text-slate-705 mt-0.5">{reportingEvent.id}</p>
                </div>
              </div>
            </div>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="report-metrics">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">Total Registrations</span>
                  <p className="text-2xl font-black text-violet-600 font-mono mt-1">
                    {reportingParticipants.length} <span className="text-xs font-bold text-slate-404 text-[11px]">/ {reportingEvent.capacityLimit} max</span>
                  </p>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span>Capacity Utilization:</span>
                  <span className="font-bold text-violet-750">
                    {Math.round((reportingParticipants.length / (reportingEvent.capacityLimit || 1)) * 100)}%
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block font-semibold">Inter-University Reach</span>
                  <p className="text-2xl font-black text-emerald-600 font-mono mt-1">
                    {new Set(reportingParticipants.map(p => p.studentUniversity)).size} <span className="text-xs font-bold text-slate-400 text-[11px]">campuses</span>
                  </p>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span>National Coverage:</span>
                  <span className="font-bold text-emerald-700">Active Campus Pool</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block font-semibold">Verified Turnout (Attended)</span>
                  <p className="text-2xl font-black text-amber-600 font-mono mt-1">
                    {reportingParticipants.filter(p => p.attendanceStatus === 'attended').length} <span className="text-xs font-bold text-slate-400 font-sans text-[11px]">students</span>
                  </p>
                </div>
                <div className="text-[10px] text-slate-550 font-medium pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between font-semibold">
                  <span>Turnout Rate:</span>
                  <span className="font-bold text-amber-705">
                    {reportingParticipants.length > 0 
                      ? Math.round((reportingParticipants.filter(p => p.attendanceStatus === 'attended').length / reportingParticipants.length) * 100) 
                      : 0}%
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block font-semibold font-semibold">Ranked Achievers</span>
                  <p className="text-2xl font-black text-[#01411C] font-mono mt-1">
                    {reportingParticipants.filter(p => p.result && p.result !== '').length} <span className="text-xs font-bold text-slate-404 font-sans text-[11px]">vetted</span>
                  </p>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span>Digital Certificates:</span>
                  <span className="font-bold text-emerald-800">Generated wins</span>
                </div>
              </div>
            </div>

            {/* University Graphs & Academic Bento Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="report-charts-grid">
              {/* Left Item: University Representation */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-violet-500" />
                    University Representation Breakdown
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium font-semibold">Sorted by student count</span>
                </div>

                <div className="space-y-4">
                  {(() => {
                    const uniMap: Record<string, number> = {};
                    reportingParticipants.forEach(p => {
                      const school = p.studentUniversity || "Unspecified University";
                      uniMap[school] = (uniMap[school] || 0) + 1;
                    });
                    const uniData = Object.entries(uniMap).map(([university, count]) => ({
                      university,
                      count,
                      percentage: Math.round((count / (reportingParticipants.length || 1)) * 100)
                    })).sort((a,b) => b.count - a.count);

                    if (uniData.length === 0) {
                      return <p className="text-slate-400 text-xs italic py-6 text-center font-semibold">No university registration records found.</p>;
                    }

                    return uniData.map((item, idx) => (
                      <div key={idx} className="space-y-1.5" id={`uni-bar-${idx}`}>
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-700 dark:text-slate-200 truncate max-w-xs">{item.university}</span>
                          <span className="text-slate-500 dark:text-slate-400 font-mono font-bold text-[11px]">
                            {item.count} student{item.count > 1 ? 's' : ''} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 rounded overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-violet-500 to-[#01411C] h-2 rounded transition-all duration-500" 
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* Right Item: Academic Departments & Batch Cohorts */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 font-semibold">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-[#01411C]" />
                    Academic Department & Major Distribution
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium">Enriched student profiles</span>
                </div>

                <div className="space-y-4">
                  {(() => {
                    const deptMap: Record<string, number> = {};
                    reportingParticipants.forEach(p => {
                      const dept = p.studentDepartment || "Not Specified / Other";
                      deptMap[dept] = (deptMap[dept] || 0) + 1;
                    });
                    const deptData = Object.entries(deptMap).map(([department, count]) => ({
                      department,
                      count,
                      percentage: Math.round((count / (reportingParticipants.length || 1)) * 100)
                    })).sort((a,b) => b.count - a.count);

                    if (deptData.length === 0) {
                      return <p className="text-slate-400 text-xs italic py-6 text-center">No major or department parameters registered.</p>;
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-semibold">
                        {deptData.slice(0, 8).map((item, idx) => (
                          <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl flex justify-between items-center shadow-xs">
                            <div className="space-y-0.5 min-w-0">
                              <p className="text-slate-700 dark:text-slate-200 font-extrabold text-xs truncate" title={item.department}>{item.department}</p>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Major Program</span>
                            </div>
                            <div className="text-right shrink-0 ml-2">
                              <p className="text-xs font-black text-[#01411C] font-mono">{item.count}</p>
                              <span className="text-[10px] text-slate-400 font-bold">{item.percentage}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Cohort Year distribution indicator chips */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block font-semibold">Batch Years Pool</span>
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const batchMap: Record<string, number> = {};
                      reportingParticipants.forEach(p => {
                        const yr = p.studentBatchYear && p.studentBatchYear !== "N/A" ? `${p.studentBatchYear}` : "Unknown Batch";
                        batchMap[yr] = (batchMap[yr] || 0) + 1;
                      });

                      return Object.entries(batchMap).map(([yr, count], idx) => (
                        <div key={idx} className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shadow-3xs">
                          <span>Batch: {yr}</span>
                          <span className="w-1 h-1 rounded-full bg-emerald-500 font-semibold"></span>
                          <span className="font-mono text-emerald-800 text-[11px]">{count}</span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Comprehensive Participant master list table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm font-semibold" id="report-participant-logs">
              {/* Header search bar inside table card */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wide">Detailed Participant Registry</h3>
                  <p className="text-xs text-slate-400">Verify students, inspect their major, and view bio statements directly.</p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={reportSearchQuery}
                    onChange={(e) => setReportSearchQuery(e.target.value)}
                    placeholder="Search name, uni, or department..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-205 py-1.5 pl-8 pr-8 rounded-xl text-xs focus:ring-1 focus:ring-violet-500 focus:outline-none placeholder-slate-400 font-medium"
                  />
                  {reportSearchQuery && (
                    <button 
                      onClick={() => setReportSearchQuery('')} 
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-650 font-bold text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-extrabold text-[10px] uppercase">
                      <th className="p-3.5">Full Name</th>
                      <th className="p-3.5">Academic details</th>
                      <th className="p-3.5">University / Campus</th>
                      <th className="p-3.5">Contact Email</th>
                      <th className="p-3.5">Timestamp</th>
                      <th className="p-3.5">Attendance Status</th>
                      <th className="p-3.5 text-center font-bold">Outcome</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const filtered = reportingParticipants.filter(p => {
                        const query = reportSearchQuery.toLowerCase();
                        return (
                          p.studentName.toLowerCase().includes(query) ||
                          p.studentEmail.toLowerCase().includes(query) ||
                          p.studentUniversity.toLowerCase().includes(query) ||
                          (p.studentDepartment || "").toLowerCase().includes(query)
                        );
                      });

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 font-mono">
                              No registration records matched your active query.
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map((reg, idx) => (
                        <tr key={reg.id} className="border-b border-slate-50 hover:bg-slate-50/50" id={`report-student-${reg.id}`}>
                          <td className="p-3.5">
                            <div className="space-y-1">
                              <p className="font-extrabold text-slate-800 dark:text-slate-100">{reg.studentName}</p>
                              {reg.studentBio && (
                                <p className="text-[10px] text-slate-650 bg-amber-50/50 border border-amber-100/50 px-2 py-0.5 rounded inline-block max-w-xs font-semibold leading-relaxed">
                                  💡 <i>{reg.studentBio}</i>
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5 font-semibold">
                            <div className="space-y-0.5 font-semibold">
                              <p className="text-slate-705 font-bold">{reg.studentDepartment || "N/A"}</p>
                              <p className="text-[10px] text-slate-400 font-semibold">{reg.studentBatchYear && reg.studentBatchYear !== "N/A" ? `Year: ${reg.studentBatchYear}` : "Batch unspecified"}</p>
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span className="font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded text-[10px]">
                              {reg.studentUniversity}
                            </span>
                          </td>
                          <td className="p-3.5 text-slate-500 dark:text-slate-400 font-mono">{reg.studentEmail}</td>
                          <td className="p-3.5 text-slate-400 font-mono text-[10px]">
                            {new Date(reg.registeredAt).toLocaleString()}
                          </td>
                          <td className="p-3.5">
                            <span className={`text-[9px] uppercase font-black px-2.5 py-0.75 rounded-full inline-block ${
                              reg.attendanceStatus === 'attended' ? 'bg-emerald-100 text-emerald-800 font-semibold' :
                              reg.attendanceStatus === 'missed' ? 'bg-red-100 text-red-800 font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold'
                            }`}>
                              {reg.attendanceStatus === 'attended' ? '✓ Attended' : reg.attendanceStatus === 'missed' ? '✗ Missed' : '⏳ Pending'}
                            </span>
                          </td>
                          <td className="p-3.5 text-center font-bold">
                            {reg.result ? (
                              <span className="text-[10px] text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                🏆 {reg.result}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-350 italic font-semibold">None</span>
                            )}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            TAB VIEW: ADMIN ANALYTICS DASHBOARD
            ======================================================= */}
        {currentTab === 'admin-analytics' && user && user.role === 'admin' && (
          <div className="space-y-6" id="admin-analytics-view">
            
            {/* Numeric Indicators Stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="numbers-aggregate-deck">
              
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Total Registered Users</span>
                <p className="text-3xl font-black text-rose-500 font-mono">{adminStats !== null ? adminStats.totalUsers : 0}</p>
                <div className="text-[10px] text-slate-400">
                  Students: <strong className="text-slate-700 dark:text-slate-200 font-extrabold">{adminStats !== null ? adminStats.studentCount : 0}</strong> | Hosts: <strong className="text-slate-700 dark:text-slate-200 font-extrabold">{adminStats !== null ? adminStats.organizerCount : 0}</strong>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Pending Reviews Queue</span>
                <p className="text-3xl font-black text-slate-800 dark:text-slate-100 font-mono">{adminStats !== null ? adminStats.pendingVerificationCount : 0}</p>
                <p className="text-[10px] text-amber-600 font-bold">Hosts awaiting university domain verification</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Active Event Calendar</span>
                <p className="text-3xl font-black text-emerald-600 font-mono">{adminStats !== null ? adminStats.totalEvents : 0}</p>
                <p className="text-[10px] text-slate-400">Published across HEC affiliated channels</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Event Seat Registrations</span>
                <p className="text-3xl font-black text-violet-600 font-mono">{adminStats !== null ? adminStats.totalRegistrations : 0}</p>
                <p className="text-[10px] text-slate-400">Total student enrollment actions tracked</p>
              </div>

            </div>

            {/* Custom Responsive SVG Analytic Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="analytics-graphic-deck">
              
              {/* Category distribution bar chart */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm lg:col-span-2 space-y-4" id="bar-chart-card">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart2 className="w-4 h-4 text-rose-500" />
                    All Regional Events Count classified by categories
                  </h4>
                  <p className="text-[10px] text-slate-400">Total count of published university events within our directory catalog</p>
                </div>

                <div className="space-y-3 pt-2">
                  {adminStats?.eventsByCategory ? (
                    Object.entries(adminStats.eventsByCategory).map(([cat, val]) => (
                      <div key={cat} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-600 dark:text-slate-300">{cat}</span>
                          <span className="text-slate-800 dark:text-slate-100">{val} listed</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                          <div 
                            className="bg-emerald-600 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${Math.max((val as number) * 15, 6)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    // Hardcoded SVG representation for pre-seeded distribution fallback if loading
                    <div className="space-y-3">
                      {[
                        { cat: "Academic", val: 0, percentage: 0, col: "bg-emerald-600" },
                        { cat: "Medical", val: 0, percentage: 0, col: "bg-violet-600" },
                        { cat: "Arts & Culture", val: 0, percentage: 0, col: "bg-amber-500" },
                        { cat: "Sports", val: 0, percentage: 0, col: "bg-rose-500" },
                        { cat: "Entertainment", val: 0, percentage: 0, col: "bg-indigo-600" },
                        { cat: "Fashion & Design", val: 0, percentage: 0, col: "bg-teal-500" },
                      ].map(item => (
                        <div key={item.cat} className="space-y-1.5" id={`fallback-chart-${item.cat}`}>
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-600 dark:text-slate-300">{item.cat}</span>
                            <span className="text-slate-800 dark:text-slate-100">{item.val} listed</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                            <div className={`${item.col} h-2 rounded-full`} style={{ width: `${item.percentage}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic activity checklist verification queue highlights */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4" id="users-moderation-card">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider">
                    Administrative credentials listing
                  </h4>
                  <p className="text-[10px] text-slate-400">Vigilance checks: Block, suspend, or reactivate user files</p>
                </div>
                
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1" id="moderation-controls-deck">
                  {adminUsers.map(u => (
                    <div key={u.id} className="flex justify-between items-center p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800" id={`mod-user-${u.id}`}>
                      <div>
                        <p className="font-bold text-xs text-slate-800 dark:text-slate-100 leading-tight">{u.fullName}</p>
                        <p className="text-[9px] text-slate-400 truncate">{u.email}</p>
                        <span className={`text-[8px] uppercase font-bold px-1 py-0.2 rounded mt-1 inline-block ${
                          u.role === 'admin' ? 'bg-rose-50 text-rose-600' :
                          u.role === 'organizer' ? 'bg-violet-50 text-violet-600' :
                          'bg-emerald-50 text-emerald-600'
                        }`}>
                          {u.role}
                        </span>
                      </div>
                      <button 
                        onClick={() => toggleSuspendUser(u.id)}
                        className={`text-[9px] font-bold px-2 py-1 rounded transition-all cursor-pointer border ${
                          u.isSuspended ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-white dark:bg-slate-900 text-red-500 hover:bg-red-50 border-red-200'
                        }`}
                      >
                        {u.isSuspended ? 'Restore' : 'Suspend'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                  <h5 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">Provision New Administrator</h5>
                  <form onSubmit={handleCreateAdmin} className="space-y-2">
                    <input 
                      type="text"
                      placeholder="Full Legal Name"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 px-3 text-[10px] font-semibold outline-none focus:ring-1 focus:ring-rose-500"
                      value={newAdminFullName}
                      onChange={(e) => setNewAdminFullName(e.target.value)}
                    />
                    <input 
                      type="email"
                      placeholder="Admin Email"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 px-3 text-[10px] font-semibold outline-none focus:ring-1 focus:ring-rose-500"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                    />
                    <input 
                      type="password"
                      placeholder="Secure Passphrase"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-1.5 px-3 text-[10px] font-semibold outline-none focus:ring-1 focus:ring-rose-500"
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                    />
                    <button 
                      type="submit"
                      disabled={isAdminCreating}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white text-[9px] font-bold uppercase py-2 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {isAdminCreating ? "Provisioning..." : "Initialize Admin Credentials"}
                      <ShieldAlert className="w-3 h-3" />
                    </button>
                  </form>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* =======================================================
            TAB VIEW: ADMIN REVIEWS QUEUE (ORGANIZERS ENDORSEMENT)
            ======================================================= */}
        {currentTab === 'admin-verification' && user && user.role === 'admin' && (
          <div className="space-y-6" id="admin-verification-tab-view">
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm" id="verifications-header">
              <h2 className="font-bold text-slate-900 dark:text-white text-sm">Academic Domains & Verification Dashboard</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Cross-reference official email domains of hosts against accredited HEC directories. Endorsed hosts inherit posting access.</p>
            </div>

            <div className="space-y-4" id="verification-cases-grid">
              {adminOrganizers.length === 0 ? (
                <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 text-slate-450 font-mono">No host requests inside the queue right now.</div>
              ) : (
                adminOrganizers.map(org => {
                  const currentReason = adminRejectionReasons[org.id] || "";
                  return (
                    <div key={org.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4 flex flex-col justify-between" id={`verify-org-card-${org.id}`}>
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm leading-tight">{org.organizationName}</h4>
                            <p className="text-slate-400 text-xs mt-1">Official Host Domain: <span className="font-mono text-slate-600 dark:text-slate-300 font-bold bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded px-1.5 py-0.5">{org.officialEmailDomain}</span></p>
                          </div>
                          <span className={`text-[10px] font-extrabold uppercase py-0.5 px-2 rounded-full border ${
                            org.status === 'verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            org.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {org.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                          <p>Representative Contact: <strong>{org.fullName}</strong></p>
                          <p>Designation Role: <strong>{org.designation}</strong></p>
                        </div>

                        <p className="text-slate-400 text-xs leading-relaxed italic">Description: "{org.description || 'No summary published yet.'}"</p>

                        {/* Audit Verification Documents - University Approval Letters / notes basis */}
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 mt-2 space-y-3">
                          <div className="flex items-center gap-1.5">
                            <Shield className="w-4 h-4 text-emerald-600" />
                            <p className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-widest">University Approval Basis & Proof Documents</p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="space-y-1">
                              <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Delegated Notes / Authority Claim:</span>
                              <div className="text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-700 p-2.5 rounded-lg text-xs leading-normal italic min-h-[44px] whitespace-pre-wrap">
                                {org.verificationNotes || "No authorization claims or credentials notes specified."}
                              </div>
                            </div>
                            
                            <div className="space-y-1">
                              <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Official Letter / Stamp Proof Document:</span>
                              {org.verificationDocumentUrl ? (
                                <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-700 rounded-lg p-2 flex items-center justify-between gap-2 h-[44px]">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-md">📄</span>
                                    <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-200 truncate max-w-[120px]" title={org.verificationDocumentName || "Authority_Letter.pdf"}>
                                      {org.verificationDocumentName || "University_Affiliation_Stamp.jpg"}
                                    </span>
                                  </div>
                                  <a 
                                    href={org.verificationDocumentUrl?.startsWith('data:') ? `/api/documents/${org.id}/verification` : org.verificationDocumentUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    referrerPolicy="no-referrer"
                                    className="text-[9.5px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded shadow-sm hover:bg-indigo-100 transition duration-150 shrink-0 select-none cursor-pointer text-center"
                                  >
                                    Open Proof
                                  </a>
                                </div>
                              ) : (
                                <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center flex items-center justify-center text-[10px] text-slate-505 italic h-[44px]">
                                  No scanned certificate or authority letter file.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {org.rejectionReason && org.status === 'rejected' && (
                          <div className="bg-red-50 text-red-800 p-2.5 rounded-xl border border-red-200 text-xs mt-2 font-semibold">
                            Rejection Rationale: {org.rejectionReason}
                          </div>
                        )}
                      </div>

                      {org.status !== 'verified' ? (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5" id={`verify-actions-wrap-${org.id}`}>
                          <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase block">Administrative Notes (Rejection message if rejecting)</label>
                            <input 
                              type="text"
                              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-3 text-xs outline-none focus:ring-1 focus:ring-rose-500 font-bold"
                              placeholder="e.g. Scanned official letter does not bear a visible academic dean stamp or coordinator signature."
                              value={currentReason}
                              onChange={(e) => setAdminRejectionReasons(prev => ({ ...prev, [org.id]: e.target.value }))}
                            />
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => verifyOrganizer(org.id, 'verified')}
                              className="flex-1 text-xs font-bold uppercase transition-all bg-emerald-600 text-white hover:bg-emerald-700 py-2 rounded-xl text-center cursor-pointer shadow-sm"
                            >
                              Approve Credentials & Verify
                            </button>
                            {org.status === 'pending' && (
                              <button 
                                onClick={() => {
                                  const reason = currentReason.trim() || "University stamp signature or domain credentials do not match accredited records.";
                                  verifyOrganizer(org.id, 'rejected', reason);
                                }}
                                className="text-xs font-bold uppercase transition-all bg-white dark:bg-slate-900 border border-red-200 hover:bg-red-50 text-red-600 py-2 px-4 rounded-xl cursor-pointer"
                              >
                                Reject Application
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end" id={`verify-actions-wrap-${org.id}`}>
                          <button 
                            onClick={() => {
                              verifyOrganizer(org.id, 'rejected', "Verification credentials revoked by administrator decision.");
                            }}
                            className="text-xs font-bold uppercase transition-all bg-white dark:bg-slate-900 border border-red-200 hover:bg-red-50 text-red-600 py-2 px-4 rounded-xl cursor-pointer"
                          >
                            Revoke Verification
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

          </div>
        )}

        {/* =======================================================
            TAB VIEW: ADMIN EVENT VETTING & APPROVALS (CAMPUS COMPLIANCE)
            ======================================================= */}
        {currentTab === 'admin-event-approval' && user && user.role === 'admin' && (
          <div className="space-y-6" id="admin-event-approval-tab-view">
            
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm" id="event-vetting-header">
              <h2 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <Shield className="w-5 h-5 text-rose-600" />
                HEC Event Campaign Compliance & Vetting Console
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Moderators review event details, description, rules, and student eligibility criteria before allowing events live onto the student centralized stream.</p>
            </div>

            {/* Event status tabs */}
            <div className="flex gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              {['pending_approval', 'published', 'rejected', 'all'].map((tabOpt) => {
                const count = events.filter(e => tabOpt === 'all' ? true : e.status === tabOpt).length;
                let label = "";
                if (tabOpt === 'pending_approval') label = "Pending Approval ⏳";
                else if (tabOpt === 'published') label = "Live & Published ✅";
                else if (tabOpt === 'rejected') label = "Rejected ❌";
                else label = "All Contained Events 📂";

                const isSelected = (currentEventApprovalTab || 'pending_approval') === tabOpt;
                return (
                  <button
                    key={tabOpt}
                    onClick={() => setCurrentEventApprovalTab(tabOpt)}
                    className={`text-xs px-3.5 py-1.5 rounded-full font-bold cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-rose-50 border border-rose-200 text-rose-800' 
                        : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="space-y-4" id="event-vetting-cases">
              {(() => {
                const filterTab = currentEventApprovalTab || 'pending_approval';
                const filteredEvents = events.filter(e => filterTab === 'all' ? true : e.status === filterTab);

                if (filteredEvents.length === 0) {
                  return (
                    <div className="py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 text-slate-450 font-mono">
                      No event sequence requests match the current selection.
                    </div>
                  );
                }

                return filteredEvents.map(evt => {
                  const currentReason = adminEventRejectionReasons[evt.id] || "";
                  return (
                    <div key={evt.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4 flex flex-col md:flex-row gap-5" id={`vetting-evt-card-${evt.id}`}>
                      {/* Left: banner visual */}
                      <div className="md:w-48 shrink-0">
                        <img 
                          src={evt.bannerImage} 
                          alt="Banner" 
                          className="w-full h-32 md:h-full object-cover rounded-xl border border-slate-100 dark:border-slate-800"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Right: details and review */}
                      <div className="flex-1 space-y-2.5">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[9px] font-extrabold uppercase bg-indigo-50 border border-indigo-100 text-indigo-850 px-2 py-0.5 rounded-md">
                              {evt.category} / {evt.subcategory}
                            </span>
                            <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mt-1 leading-tight">{evt.title}</h4>
                            <p className="text-slate-400 text-[10px] mt-0.5">
                              Submitted by: <strong className="text-slate-600 dark:text-slate-300">{evt.organizerName}</strong>
                            </p>
                          </div>
                          
                          <span className={`text-[10px] font-extrabold uppercase py-0.5 px-2 rounded-full border ${
                            evt.status === 'published' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            evt.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                            evt.status === 'draft' ? 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {evt.status === 'pending_approval' ? 'Pending Vetting' : evt.status}
                          </span>
                        </div>

                        <p className="text-slate-550 text-xs leading-normal font-medium bg-slate-50/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 italic">
                          "{evt.description || 'No description provided.'}"
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-bold bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase">Campus Venue:</span>
                            <span className="text-slate-700 dark:text-slate-200 truncate block">{evt.venue}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase">Campaign Date:</span>
                            <span className="text-slate-700 dark:text-slate-200 block">{new Date(evt.dateTime).toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase">Deadline:</span>
                            <span className="text-rose-700 block">{new Date(evt.registrationDeadline).toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 block uppercase">Safety & Eligibility:</span>
                            <span className="text-slate-700 dark:text-slate-200 truncate block">{evt.eligibilityCriteria}</span>
                          </div>
                        </div>

                        {evt.rejectionReason && evt.status === 'rejected' && (
                          <div className="bg-red-50 text-red-800 p-2.5 rounded-xl border border-red-250 text-xs font-semibold">
                            Rejection Rationale: {evt.rejectionReason}
                          </div>
                        )}

                        {evt.status === 'pending_approval' && (
                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5" id={`vetting-actions-${evt.id}`}>
                            <div className="space-y-1">
                              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase block">Compliance Review Note / Rejection Reason Message</label>
                              <input 
                                type="text"
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-1.5 px-3 text-xs outline-none focus:ring-1 focus:ring-rose-500 font-bold"
                                placeholder="e.g. Please clarify if standard transport or laboratory safety measures represent HEC requirements."
                                value={currentReason}
                                onChange={(e) => setAdminEventRejectionReasons(prev => ({ ...prev, [evt.id]: e.target.value }))}
                              />
                            </div>

                            <div className="flex gap-2">
                              <button 
                                onClick={() => verifyEvent(evt.id, 'published', currentReason || "Approved for general HEC student stream.")}
                                className="flex-1 text-xs font-bold uppercase transition-all bg-emerald-600 text-white hover:bg-emerald-700 py-2 rounded-xl text-center cursor-pointer shadow-sm"
                              >
                                Approve & Grant Live Access
                              </button>
                              <button 
                                onClick={() => {
                                  const reason = currentReason.trim();
                                  if (!reason) {
                                    showErr("Please enter a compliance review note / rejection reason message before rejecting.");
                                    return;
                                  }
                                  verifyEvent(evt.id, 'rejected', reason);
                                }}
                                className="text-xs font-bold uppercase transition-all bg-white dark:bg-slate-900 border border-red-200 hover:bg-red-50 text-red-600 py-2 px-4 rounded-xl cursor-pointer"
                              >
                                Reject Submission
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

          </div>
        )}

        {/* =======================================================
            TAB VIEW: PROFILE MANAGEMENT
            ======================================================= */}
        {currentTab === 'profile' && user && (
          <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 sm:p-8 space-y-6" id="profile-tab-view">
            
            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5" id="profile-headline-block">
              <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center font-extrabold text-xl shadow-inner">
                {user.fullName[0].toUpperCase()}
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white text-sm">{user.fullName}</h2>
                <p className="text-xs text-slate-400 font-medium">{user.email} (Role: {user.role?.toUpperCase()})</p>
                <p className="text-[10px] text-slate-400 mt-1">File Registered At: {new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            </div>



            {user.role === 'student' && (
              // Student Edit Interface
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">My Profile Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {['Academic', 'Medical', 'Arts & Culture', 'Sports', 'Entertainment', 'Fashion & Design'].map(interest => {
                      const hasInt = (user as StudentProfile).interests?.includes(interest);
                      return (
                        <button 
                          key={interest}
                          onClick={() => {
                            // update interests locally & push
                            const curInterest = (user as StudentProfile).interests || [];
                            const updated = curInterest.includes(interest) 
                              ? curInterest.filter(i => i !== interest)
                              : [...curInterest, interest];
                            
                            // submit
                            fetch(`/api/users/profile/${user.id}`, {
                              method: 'PUT',
                              headers: apiHeaders(),
                              body: JSON.stringify({ interests: updated })
                            })
                            .then(res => res.json())
                            .then(data => {
                              setUser(data);
                              localStorage.setItem('eh_user', JSON.stringify(data));
                              showSucc("Academic interest preferences updated.");
                            });
                          }}
                          className={`text-xs font-bold py-1 px-3 rounded-full border transition-all cursor-pointer ${
                            hasInt ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {interest} {hasInt ? '✓' : '+'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Enrollment Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <p className="text-slate-500 dark:text-slate-400">Selected University: <strong className="text-slate-800 dark:text-slate-100">{(user as StudentProfile).universityName}</strong></p>
                    <p className="text-slate-500 dark:text-slate-400">Major Field Department: <strong className="text-slate-800 dark:text-slate-100">{(user as StudentProfile).department}</strong></p>
                    <p className="text-slate-500 dark:text-slate-400">Enrollment Batch: <strong className="text-slate-800 dark:text-slate-100">{(user as StudentProfile).batchYear}</strong></p>
                  </div>
                </div>

                {/* Bio text block */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Write Bio (Brief Resume)</label>
                  <textarea 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs outline-none focus:ring-2 focus:ring-emerald-500/25 h-20" 
                    placeholder="Short summary about yourself..."
                    defaultValue={(user as StudentProfile).bio || ''}
                    onBlur={(e) => {
                      fetch(`/api/users/profile/${user.id}`, {
                        method: 'PUT',
                        headers: apiHeaders(),
                        body: JSON.stringify({ bio: e.target.value })
                      })
                      .then(res => res.json())
                      .then(data => {
                        setUser(data);
                        localStorage.setItem('eh_user', JSON.stringify(data));
                        showSucc("Bio saved.");
                      });
                    }}
                  />
                </div>

                {/* Certificates / Achievements Portfolio Upload section */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4" id="certificates-portfolio-wallet">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-1">
                      <Award className="w-4 h-4 text-emerald-600" />
                      My Academic Certificates
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPortfolioOpen(!portfolioOpen)}
                      className="text-[10px] font-bold text-emerald-700 bg-emerald-55 hover:bg-emerald-100 py-1.5 px-3 rounded-lg border border-emerald-200/50 cursor-pointer flex items-center gap-1 transition-all"
                    >
                      {portfolioOpen ? "Collapse Form" : "+ Add Certificate"}
                    </button>
                  </div>

                  {portfolioOpen && (
                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-3" id="portfolio-upload-form">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">Upload your competition wins, hackathon awards, or seminar attendance accomplishments to display on your public profile card.</p>
                      
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="space-y-1">
                          <label className="text-[9px] font-extrabold text-slate-600 dark:text-slate-300 uppercase block">Certificate Name</label>
                          <input 
                            type="text" 
                            className="w-full bg-white dark:bg-slate-900 border border-slate-250 py-1.5 px-2.5 rounded-lg outline-none text-xs font-bold"
                            placeholder="e.g. FAST GDG Hackathon Winner"
                            value={newCertTitle}
                            onChange={(e) => setNewCertTitle(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-extrabold text-slate-600 dark:text-slate-300 uppercase block">Issuing Authority</label>
                          <input 
                            type="text" 
                            className="w-full bg-white dark:bg-slate-900 border border-slate-250 py-1.5 px-2.5 rounded-lg outline-none text-xs"
                            placeholder="e.g. Google Dev Group Karachi"
                            value={newCertIssuer}
                            onChange={(e) => setNewCertIssuer(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-600 dark:text-slate-300 uppercase block">Date Issued</label>
                        <input 
                          type="date" 
                          className="w-full bg-white dark:bg-slate-900 border border-slate-250 py-1.5 px-2.5 rounded-lg text-xs outline-none"
                          value={newCertDate}
                          onChange={(e) => setNewCertDate(e.target.value)}
                        />
                      </div>

                      {/* File upload area (Simulated drag-and-drop file uploader that converts to Base64) */}
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-600 dark:text-slate-300 uppercase block">Upload Document (Image/PDF)</label>
                        <div 
                          className="border-2 border-dashed border-slate-300 bg-white dark:bg-slate-900 rounded-xl p-4 text-center hover:border-emerald-500 transition-all cursor-pointer relative"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const files = e.dataTransfer.files;
                            if (files && files[0]) {
                              const r = new FileReader();
                              r.onload = () => {
                                setNewCertFile(r.result as string);
                                showSucc(`Certificate file "${files[0].name}" attached successfully.`);
                              };
                              r.readAsDataURL(files[0]);
                            }
                          }}
                        >
                          <input 
                            type="file" 
                            accept="image/*,application/pdf"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files && files[0]) {
                                const r = new FileReader();
                                r.onload = () => {
                                  setNewCertFile(r.result as string);
                                  showSucc(`Certificate file "${files[0].name}" attached successfully.`);
                                };
                                r.readAsDataURL(files[0]);
                              }
                            }}
                          />
                          {newCertFile ? (
                            <div className="space-y-1">
                              <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                              <p className="text-[10px] font-bold text-emerald-700">Digital document encrypted & matched (Base64 file codec)</p>
                              <button 
                                type="button" 
                                onClick={(e) => { e.stopPropagation(); setNewCertFile(""); }} 
                                className="text-[9px] text-red-550 hover:underline font-bold"
                              >
                                Remove uploader cache
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <Upload className="w-5 h-5 text-slate-400 mx-auto" />
                              <p className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Drag & drop certificate image or click to select</p>
                              <p className="text-[8px] text-slate-400 font-mono">JPG, PNG, PDF to 2MB allocation limit</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!newCertTitle || !newCertIssuer || !newCertDate) {
                            showErr("Please complete certificate title, issuer, and date fields.");
                            return;
                          }
                          const curCerts = (user as any).uploadedCertificates || [];
                          const item = {
                            id: 'c_' + Math.random().toString(36).substring(2, 6).toUpperCase(),
                            title: newCertTitle,
                            issuer: newCertIssuer,
                            date: newCertDate,
                            fileData: newCertFile || 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=500&auto=format&fit=crop&q=80' // default placeholder
                          };
                          const updated = [...curCerts, item];

                          fetch(`/api/users/profile/${user.id}`, {
                            method: 'PUT',
                            headers: apiHeaders(),
                            body: JSON.stringify({ uploadedCertificates: updated })
                          })
                          .then(res => res.json())
                          .then(data => {
                            setUser(data);
                            localStorage.setItem('eh_user', JSON.stringify(data));
                            showSucc("Certificate uploaded and added to your portfolio.");
                            setNewCertTitle("");
                            setNewCertIssuer("");
                            setNewCertDate("");
                            setNewCertFile("");
                            setPortfolioOpen(false);
                          });
                        }}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-sm cursor-pointer"
                      >
                        Publish to Public Portfolio
                      </button>
                    </div>
                  )}

                  {/* Portfolio Listing */}
                  <div className="space-y-2.5">
                    {((user as any).uploadedCertificates || []).length === 0 ? (
                      <p className="text-center py-5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 font-medium">No external certificates added yet. Click "+ Add Certificate" to showcase your wins and certificates!</p>
                    ) : (
                      ((user as any).uploadedCertificates || []).map((c: any) => (
                        <div key={c.id} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between gap-4 shadow-sm" id={`port-cert-${c.id}`}>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-sm border border-emerald-100">
                              🏆
                            </div>
                            <div>
                              <p className="font-extrabold text-xs text-slate-800 dark:text-slate-100 leading-tight">{c.title}</p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{c.issuer} • Verified {new Date(c.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <a 
                              href={c.fileData} 
                              download={`${c.title.replace(/\s+/g, '_')}_cert.jpg`}
                              className="text-[10px] font-bold bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:bg-slate-800 border border-slate-250 px-2.5 py-1 rounded-lg inline-block text-slate-700 dark:text-slate-200 text-center transition-all"
                              target="_blank"
                              referrerPolicy="no-referrer"
                            >
                              View file
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                const cur = (user as any).uploadedCertificates || [];
                                const updated = cur.filter((x: any) => x.id !== c.id);
                                fetch(`/api/users/profile/${user.id}`, {
                                  method: 'PUT',
                                  headers: apiHeaders(),
                                  body: JSON.stringify({ uploadedCertificates: updated })
                                })
                                .then(res => res.json())
                                .then(data => {
                                  setUser(data);
                                  localStorage.setItem('eh_user', JSON.stringify(data));
                                  showSucc("Certificate removed from portfolio.");
                                });
                              }}
                              className="p-1 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded-lg cursor-pointer transition-all"
                              title="Delete certificate entry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Account Deletion Area */}
                <div className="pt-6 border-t border-red-100 bg-red-50/25 p-4 rounded-2xl border border-red-100/60 space-y-4 shadow-sm" id="student-delete-account-zone">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-50 border border-red-150 flex items-center justify-center text-red-650 shrink-0">
                      <Trash2 className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-red-950 uppercase tracking-wider">Academic Profile Self-Deletion</h4>
                      <p className="text-[11px] text-slate-505 font-semibold leading-relaxed mt-0.5">
                        Permanently scrub your academic scorecard registrations, saved interest preferences, and active seat reservations from the EventHub secure network. This action is irreversible.
                      </p>
                    </div>
                  </div>

                  {confirmingDeleteProfileId === user.id ? (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 space-y-3 animate-in slide-in-from-top duration-200">
                      <p className="text-[10.5px] text-red-850 font-extrabold leading-relaxed">
                        ⚠️ WARNING: All your registered tickets, certs, and scoring profile will be permanently scrubbed. A confirmation email will be dispatched immediately to <span className="font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-red-150 text-red-900 font-extrabold">{user.email}</span>.
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteUserAccount(user.id)}
                          className="text-[11px] font-extrabold bg-red-650 hover:bg-red-750 text-white py-2 px-4 rounded-lg transition-all shadow-sm shadow-red-500/10 cursor-pointer"
                        >
                          Confirm Permanent Deletion
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingDeleteProfileId(null)}
                          className="text-[11px] font-extrabold bg-slate-200 hover:bg-slate-300 text-slate-705 py-2 px-3 rounded-lg cursor-pointer transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteProfileId(user.id)}
                      className="text-[11px] font-extrabold text-white bg-red-600 hover:bg-red-650 tracking-wider uppercase transition shadow-sm rounded-xl px-4 py-2.5 cursor-pointer max-w-fit items-center flex gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Scrub & Delete My Account</span>
                    </button>
                  )}
                </div>

              </div>
            )}

            {user.role === 'organizer' && (
              // Host Profile & Stories Customization Panel
              <div className="space-y-6 pt-1 text-slate-800 dark:text-slate-100" id="organizer-profile-panel">
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex items-center gap-3" id="organizer-badge-banner">
                  <span className="text-2xl">🏛️</span>
                   <div>
                     <h4 className="font-extrabold text-[#01411C] text-sm">Official University Portal Credentials</h4>
                     <p className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold mt-0.5">Approved Domain: <strong className="text-[#01411C]">@{(user as OrganizerProfile).officialEmailDomain}</strong> • Account Status: <strong className="uppercase text-emerald-800">{(user as OrganizerProfile).status}</strong></p>
                   </div>
                </div>

                {/* Society Info Form */}
                <div className="space-y-4" id="organizer-form-fields">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#01411C] uppercase tracking-wider block">Society & Organization Name</label>
                      <input 
                        type="text" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none rounded-xl py-2 px-3 text-xs font-bold focus:ring-2 focus:ring-emerald-500/25"
                        defaultValue={(user as OrganizerProfile).organizationName}
                        onBlur={(e) => {
                          fetch(`/api/users/profile/${user.id}`, {
                            method: 'PUT',
                            headers: apiHeaders(),
                            body: JSON.stringify({ organizationName: e.target.value })
                          })
                          .then(res => res.json())
                          .then(data => {
                            setUser(data);
                            localStorage.setItem('eh_user', JSON.stringify(data));
                            showSucc("Organization name saved successfully.");
                          });
                        }}
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#01411C] uppercase tracking-wider block">Official Position / Designation</label>
                      <input 
                        type="text" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none rounded-xl py-2 px-3 text-xs font-bold focus:ring-2 focus:ring-emerald-500/25"
                        defaultValue={(user as OrganizerProfile).designation}
                        onBlur={(e) => {
                          fetch(`/api/users/profile/${user.id}`, {
                            method: 'PUT',
                            headers: apiHeaders(),
                            body: JSON.stringify({ designation: e.target.value })
                          })
                          .then(res => res.json())
                          .then(data => {
                            setUser(data);
                            localStorage.setItem('eh_user', JSON.stringify(data));
                            showSucc("Designation updated successfully.");
                          });
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-extrabold text-[#01411C] uppercase tracking-wider block">Society Mandate & Description</label>
                    <textarea 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 h-20"
                      placeholder="Briefly describe what your society organizes..."
                      defaultValue={(user as OrganizerProfile).description || ''}
                      onBlur={(e) => {
                        fetch(`/api/users/profile/${user.id}`, {
                          method: 'PUT',
                          headers: apiHeaders(),
                          body: JSON.stringify({ description: e.target.value })
                        })
                        .then(res => res.json())
                        .then(data => {
                          setUser(data);
                          localStorage.setItem('eh_user', JSON.stringify(data));
                          showSucc("Organization description saved.");
                        });
                      }}
                    />
                  </div>

                  {/* UNIVERSITY APPROVAL CREDENTIALS */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3" id="university-verification-edit-block">
                    <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-emerald-600" />
                      University Approval Credentials & Audit Basis
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">Admin reviews these credentials to verify your status. If you revise these, your account status will cycle into 'pending' for priority administrative evaluation.</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Document Name and View Link */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-[#01411C] uppercase tracking-wider block">Authority Letter / Stamp Document</label>
                        {(user as OrganizerProfile).verificationDocumentUrl ? (
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2 flex flex-col justify-between h-[100px]">
                            <div className="flex items-start gap-1.5">
                              <span className="text-base">📄</span>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate" title={(user as OrganizerProfile).verificationDocumentName || "Authority_Letter.pdf"}>
                                  {(user as OrganizerProfile).verificationDocumentName || "Assembly_Approval_Letter.pdf"}
                                </p>
                                <p className="text-[10px] font-semibold text-slate-400">Linked to Account Profile</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <a 
                                href={(user as OrganizerProfile).verificationDocumentUrl?.startsWith('data:') ? `/api/documents/${user.id}/verification` : (user as OrganizerProfile).verificationDocumentUrl} 
                                className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded shadow-sm text-center transform active:scale-95 transition inline-block hover:bg-emerald-100"
                                target="_blank"
                                rel="noreferrer"
                                referrerPolicy="no-referrer"
                              >
                                View File
                              </a>
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 bg-amber-50/50 border border-amber-200 rounded-xl text-center flex flex-col justify-center items-center h-[100px]">
                            <p className="text-[10px] text-amber-700 font-bold">⚠️ No Stamp Document Linked</p>
                            <p className="text-[8px] text-slate-400 max-w-[180px] mt-0.5">Please provide an authorization document below.</p>
                          </div>
                        )}
                      </div>

                      {/* File Uploader for New Document */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-[#01411C] uppercase tracking-wider block">Upload Refined Stamp / Approval Document</label>
                        <div 
                          className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-500 bg-slate-50/50 rounded-xl p-3 text-center transition-all cursor-pointer relative h-[100px] flex flex-col justify-center items-center"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const files = e.dataTransfer.files;
                            if (files && files[0]) {
                              const r = new FileReader();
                              r.onload = () => {
                                const base64 = r.result as string;
                                fetch(`/api/users/profile/${user.id}`, {
                                  method: 'PUT',
                                  headers: apiHeaders(),
                                  body: JSON.stringify({ 
                                    verificationDocumentUrl: base64,
                                    verificationDocumentName: files[0].name
                                  })
                                })
                                .then(res => res.json())
                                .then(data => {
                                  setUser(data);
                                  localStorage.setItem('eh_user', JSON.stringify(data));
                                  showSucc(`Approval file "${files[0].name}" uploaded.`);
                                });
                              };
                              r.readAsDataURL(files[0]);
                            }
                          }}
                        >
                          <input 
                            type="file" 
                            accept="image/*,application/pdf"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files && files[0]) {
                                const r = new FileReader();
                                r.onload = () => {
                                  const base64 = r.result as string;
                                  fetch(`/api/users/profile/${user.id}`, {
                                    method: 'PUT',
                                    headers: apiHeaders(),
                                    body: JSON.stringify({ 
                                      verificationDocumentUrl: base64,
                                      verificationDocumentName: files[0].name
                                    })
                                  })
                                  .then(res => res.json())
                                  .then(data => {
                                    setUser(data);
                                    localStorage.setItem('eh_user', JSON.stringify(data));
                                    showSucc(`Approval file "${files[0].name}" uploaded.`);
                                  });
                                };
                                r.readAsDataURL(files[0]);
                              }
                            }}
                          />
                          <Upload className="w-4 h-4 text-slate-400 mx-auto" />
                          <p className="text-[10px] font-medium text-slate-600 dark:text-slate-300 mt-0.5">Drag refile here or select</p>
                          <p className="text-[8px] text-slate-400 font-mono">PDF, JPG, PNG under 2MB</p>
                        </div>
                      </div>
                    </div>

                    {/* Notes Textarea */}
                    <div className="space-y-1 pt-1">
                      <label className="text-[10px] font-extrabold text-[#01411C] uppercase tracking-wider block">Verification Review Basis / Delegation Notes</label>
                      <textarea 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-205 outline-none rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-emerald-500/25 h-16"
                        placeholder="State your authority (e.g. Approved by Director Student Affairs on date...)"
                        defaultValue={(user as OrganizerProfile).verificationNotes || ''}
                        onBlur={(e) => {
                          fetch(`/api/users/profile/${user.id}`, {
                            method: 'PUT',
                            headers: apiHeaders(),
                            body: JSON.stringify({ verificationNotes: e.target.value })
                          })
                          .then(res => res.json())
                          .then(data => {
                            setUser(data);
                            localStorage.setItem('eh_user', JSON.stringify(data));
                            showSucc("Verification delegation notes updated.");
                          });
                        }}
                      />
                    </div>
                  </div>

                  {/* LOGO AND UNIVERSITY STORY PROFILE PICTURE CHANGER */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3" id="profile-picture-uploader-block">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
                        <Upload className="w-4 h-4 text-emerald-600 animate-bounce" />
                        University Stories Profile Photo
                      </h4>
                      <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold">Reflects Live On University Stories!</span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                      
                      <div className="relative shrink-0">
                        <img 
                          src={(user as OrganizerProfile).logoUrl || 'https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=100&auto=format&fit=crop&q=60'} 
                          alt="Story logo" 
                          className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md bg-stone-100" 
                        />
                        <span className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-1 shadow border border-white">
                          <Check className="w-3 h-3" />
                        </span>
                      </div>

                      <div className="flex-1 space-y-2 w-full">
                        <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">Upload an image file (PNG/JPG) or select one of the vetted high-contrast preset campus avatars to change your live University story image immediately.</p>
                        
                        <div className="grid grid-cols-2 gap-2">
                          {/* File Uploader Target */}
                          <div className="relative border border-dashed border-slate-300 rounded-lg p-2 text-center bg-white dark:bg-slate-900 hover:border-emerald-500 transition-all cursor-pointer">
                            <input 
                              type="file" 
                              accept="image/*"
                              className="absolute inset-0 opacity-0 cursor-pointer"
                              onChange={(e) => {
                                const files = e.target.files;
                                if (files && files[0]) {
                                  const r = new FileReader();
                                  r.onload = () => {
                                    const base64 = r.result as string;
                                    fetch(`/api/users/profile/${user.id}`, {
                                      method: 'PUT',
                                      headers: apiHeaders(),
                                      body: JSON.stringify({ logoUrl: base64 })
                                    })
                                    .then(res => res.json())
                                    .then(data => {
                                      setUser(data);
                                      localStorage.setItem('eh_user', JSON.stringify(data));
                                      fetchStories(); // trigger quick view update
                                      showSucc("Story photo successfully uploaded!");
                                    });
                                  };
                                  r.readAsDataURL(files[0]);
                                }
                              }}
                            />
                            <div className="space-y-0.5 pointer-events-none">
                              <p className="text-[9.5px] font-bold text-slate-700 dark:text-slate-200">📤 Drag & Drop Upload</p>
                              <p className="text-[8px] text-slate-400">JPG, PNG, WebP</p>
                            </div>
                          </div>

                          {/* Presets Quick Link */}
                          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5 flex flex-col justify-center items-center gap-1">
                            <p className="text-[8px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-center">Quick Preset Mockups</p>
                            <div className="flex gap-1">
                              {[
                                'https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=120&q=80', // elegant tech
                                'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&q=80', // bright learn
                                'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=120&q=80', // graduation campus
                                'https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?w=120&q=80'  // library stone
                              ].map((preset, i) => (
                                <button
                                  key={preset}
                                  id={`btn-preset-${i}`}
                                  type="button"
                                  title={`Use campus model preset ${i+1}`}
                                  onClick={() => {
                                    fetch(`/api/users/profile/${user.id}`, {
                                      method: 'PUT',
                                      headers: apiHeaders(),
                                      body: JSON.stringify({ logoUrl: preset })
                                    })
                                    .then(res => res.json())
                                    .then(data => {
                                      setUser(data);
                                      localStorage.setItem('eh_user', JSON.stringify(data));
                                      fetchStories(); // trigger quick view update
                                      showSucc(`Story photo updated to preset ${i + 1}!`);
                                    });
                                  }}
                                  className="w-[20px] h-[20px] rounded-full overflow-hidden border border-slate-300 hover:border-emerald-600 transition-all cursor-pointer transform hover:scale-[1.12]"
                                >
                                  <img src={preset} className="w-full h-full object-cover" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                </div>

                {/* Organizer Account Deletion Area */}
                <div className="pt-6 border-t border-red-100 bg-red-50/25 p-4 rounded-2xl border border-red-100/60 space-y-4 shadow-sm" id="organizer-delete-account-zone">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-red-50 border border-red-150 flex items-center justify-center text-red-650 shrink-0">
                      <Trash2 className="w-5 h-5 text-red-505" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-red-955 uppercase tracking-wider">Organizer Profile Self-Deletion</h4>
                      <p className="text-[11px] text-slate-505 font-semibold leading-relaxed mt-0.5">
                        Permanently scrub your society profile, remove all hosted university event calendars, clear active attendee dashboards, and unregister all seat reserves from the EventHub secure network. This action is irreversible.
                      </p>
                    </div>
                  </div>

                  {confirmingDeleteProfileId === user.id ? (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 space-y-3 animate-in slide-in-from-top duration-200">
                      <p className="text-[10.5px] text-red-850 font-extrabold leading-relaxed">
                        ⚠️ WARNING: All your hosted events, attendee registration logs, and credentials profile will be permanently scrubbed. A confirmation email will be dispatched immediately to <span className="font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-red-150 text-red-900 font-extrabold">{user.email}</span>.
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteUserAccount(user.id)}
                          className="text-[11px] font-extrabold bg-red-650 hover:bg-red-750 text-white py-2 px-4 rounded-lg transition-all shadow-sm shadow-red-500/10 cursor-pointer"
                        >
                          Confirm Permanent Deletion
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingDeleteProfileId(null)}
                          className="text-[11px] font-extrabold bg-slate-200 hover:bg-slate-300 text-slate-705 py-2 px-3 rounded-lg cursor-pointer transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteProfileId(user.id)}
                      className="text-[11px] font-extrabold text-white bg-red-600 hover:bg-red-650 tracking-wider uppercase transition shadow-sm rounded-xl px-4 py-2.5 cursor-pointer max-w-fit items-center flex gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Scrub & Delete My Organizer Account</span>
                    </button>
                  )}
                </div>

              </div>
            )}

            {user.role === 'admin' && (
              // Admin Profile Info
              <div className="space-y-4 pt-1" id="admin-profile-panel">
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex items-center gap-3">
                  <span className="text-2xl">🛡️</span>
                  <div>
                    <h4 className="font-extrabold text-[#01411C] text-sm">System Administration Portal Profile</h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold mt-0.5">Control Access Level: <strong className="uppercase text-[#01411C]">Super Administrator</strong></p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                  You are logged into the central admin desk. You have diagnostic access across student event feeds, university organizers verifications queue, and global event metrics.
                </p>
              </div>
            )}

            <div className="border-t border-slate-100 dark:border-slate-800 pt-5 text-center flex justify-between items-center text-xs text-slate-400">
              <span className="font-mono">Security Authenticator Token Local Verified</span>
              <button onClick={handleLogout} className="text-red-500 hover:underline font-bold">Unauthorize & Disconnect</button>
            </div>

          </div>
        )}

      </main>

      {/* =======================================================
          MODAL DRAWER: SINGLE EVENT SPECIFICS (DETAIL MODAL)
          ======================================================= */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" id="event-detail-modal">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 relative my-8" id="modal-content-card">
            
            {/* Close button modal header */}
            <button 
              onClick={() => setSelectedEvent(null)}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 transition-all outline-none"
              id="btn-close-modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Banner block overlay */}
            <div className="relative h-44 bg-slate-100 dark:bg-slate-800">
              <img src={selectedEvent.bannerImage} alt={selectedEvent.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                <span className="bg-emerald-600 text-white text-[9px] uppercase font-black px-2.5 py-1 rounded-full inline-block tracking-wider">
                  {selectedEvent.category} - {selectedEvent.subcategory}
                </span>
                <h3 className="text-base sm:text-lg font-extrabold tracking-tightleading-tight">{selectedEvent.title}</h3>
              </div>
            </div>

            {/* modal body items description details */}
            <div className="p-5 sm:p-6 space-y-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto" id="modal-body">
              
              {/* Event stats / status info alerts */}
              {selectedEvent.status === 'cancelled' && (
                <div className="bg-red-50 border border-red-200/60 p-3 rounded-xl flex items-center gap-2 text-red-800">
                  <AlertTriangle className="w-4 h-4 text-red-650 shrink-0" />
                  <p className="font-bold">This scheduled sequence was marked Cancelled by the society coordinator.</p>
                </div>
              )}

              {/* Deadline ticking widget */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 flex justify-between items-center border border-slate-150 dark:border-slate-700" id="timer-indicator-widget">
                <div className="space-y-0.5">
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">RESERVATIONS CLOSE IN TIME</p>
                  <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(selectedEvent.registrationDeadline).toLocaleDateString()} at {new Date(selectedEvent.registrationDeadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                </div>
                {/* seat occupancy ratio metrics */}
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">VACANCY COUNT METER</p>
                  <p className="font-extrabold text-emerald-600">{selectedEvent.registeredCount}/{selectedEvent.capacityLimit} Seated</p>
                </div>
              </div>

              {/* Event core summary block description in markdown */}
              <div className="space-y-2">
                <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-xs uppercase tracking-wider">📌 Activities Description Outline</h4>
                <div className="bg-slate-50/50 p-4 border border-slate-100 dark:border-slate-800 rounded-xl space-y-2 leading-relaxed text-slate-600 dark:text-slate-300 font-medium whitespace-pre-wrap">
                  {selectedEvent.description}
                </div>
              </div>

              {/* Eligibility standards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-[10px] uppercase tracking-wider">⚖️ Candidate Eligibility</h4>
                  <p className="text-slate-500 dark:text-slate-400 font-semibold">{selectedEvent.eligibilityCriteria}</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-[10px] uppercase tracking-wider">📍 Event Location Area</h4>
                  <p className="text-slate-500 dark:text-slate-400 font-semibold">{selectedEvent.venue}</p>
                </div>
              </div>

              {/* Host and organization info details */}
              <div className="bg-slate-50/70 p-3 rounded-xl flex items-center justify-between border border-slate-150 dark:border-slate-700/70" id="host-card">
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">HOST COORDINATION SOCIETY</p>
                  <p className="font-bold text-slate-800 dark:text-slate-100 text-xs">{selectedEvent.organizerName}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{selectedEvent.contactInfo}</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded inline-block border border-emerald-100">
                  Verified university host
                </span>
              </div>

              {/* 👥 Registered Peers Networking Directory */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800" id="peer-attendees-networking-block">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-slate-850 text-[10px] uppercase tracking-wider flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-700" />
                    Registered Cohort Directory ({modalAttendees.length} Students)
                  </h4>
                  <span className="text-[9px] text-slate-400 font-semibold font-mono">Peer Network Active</span>
                </div>
                
                {modalAttendees.length === 0 ? (
                  <p className="text-center py-4 bg-slate-50 dark:bg-slate-800 border border-slate-150 dark:border-slate-700 rounded-xl text-slate-400 text-[10px] font-mono leading-relaxed">No registered peer students inside this event list yet. Be the pioneer to reserve and showcase!</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1" id="registered-cohort-pills-list">
                    {modalAttendees.map(m => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          const lookupId = m.studentId || m.userId || m.id;
                          fetch(`/api/users/profile/${lookupId}`, { headers: apiHeaders() })
                            .then(res => res.json())
                            .then(fullProfile => {
                              if (fullProfile && !fullProfile.error) {
                                setViewedStudentProfile(fullProfile);
                              } else {
                                setViewedStudentProfile({
                                  fullName: m.studentName || m.name,
                                  universityName: m.studentUniversity || m.universityName || selectedEvent?.organizerName || "",
                                  department: m.department || "Academic Department",
                                  batchYear: m.batchYear || "Class of 2026",
                                  bio: m.bio || "No custom department bio filled yet.",
                                  uploadedCertificates: m.uploadedCertificates || []
                                });
                              }
                            })
                            .catch(() => {
                              setViewedStudentProfile({
                                fullName: m.studentName || m.name,
                                universityName: m.studentUniversity || m.universityName || selectedEvent?.organizerName || "",
                                department: m.department || "Academic Department",
                                batchYear: m.batchYear || "Class of 2026",
                                bio: m.bio || "No custom department bio filled yet.",
                                uploadedCertificates: m.uploadedCertificates || []
                              });
                            });
                        }}
                        className="flex items-center gap-1 py-1 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-[#01411C] font-bold text-[10px] cursor-pointer transition-all shrink-0 hover:scale-[1.02] shadow-sm"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        {m.studentName || m.name}
                        <span className="text-[8px] text-emerald-600 font-mono font-bold">({(m.studentUniversity || m.universityName || "FAST").split(' ')[0]})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Modal actions footer checks */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex gap-2 justify-end items-center" id="modal-footer-triggers">
              {/* Share invite trigger */}
              <button 
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/?event=${selectedEvent.id}`;
                  if (navigator.share) {
                    navigator.share({
                      title: selectedEvent.title,
                      text: `Check out ${selectedEvent.title} hosted by ${selectedEvent.organizerName} on EventHub Pakistan!`,
                      url: shareUrl
                    })
                    .then(() => setSuccessMessage("Event shared successfully!"))
                    .catch((err) => {
                      if (err.name !== 'AbortError') {
                        setErrorMessage("Failed to share event.");
                      }
                    });
                  } else {
                    navigator.clipboard.writeText(shareUrl)
                      .then(() => setSuccessMessage("Direct event invite link copied to clipboard!"))
                      .catch(() => setErrorMessage("Failed to copy direct link. Please select manually."));
                  }
                }}
                className="mr-auto text-xs font-bold px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#01411C] border border-emerald-200 rounded-xl transition-all flex items-center gap-1.5 outline-none cursor-pointer hover:scale-[1.01]"
                title="Copy and distribute direct invite link"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Invite</span>
              </button>

              <button 
                onClick={() => setSelectedEvent(null)}
                className="text-xs font-bold px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:bg-slate-800 transition-all outline-none"
              >
                Close
              </button>

              {/* Student Register/Delete Trigger */}
              {user && user.role === 'student' && selectedEvent.status === 'published' && (() => {
                const regStatus = getStudentRegStatus(selectedEvent.id);
                if (regStatus) {
                  const isMarked = regStatus.attendanceStatus && regStatus.attendanceStatus !== 'pending';
                  if (isMarked) {
                    return (
                      <span className={`text-xs font-bold px-4 py-2 border rounded-xl uppercase tracking-wider ${
                        regStatus.attendanceStatus === 'attended' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        Attendance Marked: {regStatus.attendanceStatus}
                      </span>
                    );
                  }
                  if (confirmingCancelEventId === selectedEvent.id) {
                    return (
                      <div className="flex items-center gap-2 bg-red-50 border border-red-200 p-2 rounded-xl" id="confirm-cancel-sidebar">
                        <span className="text-xs text-red-700 font-black">Release Seat?</span>
                        <button 
                          onClick={() => cancelEventRegistration(selectedEvent.id)}
                          className="text-xs font-extrabold bg-red-600 text-white hover:bg-red-700 px-3 py-1 rounded cursor-pointer"
                        >
                          Yes, Cancel
                        </button>
                        <button 
                          onClick={() => setConfirmingCancelEventId(null)}
                          className="text-xs font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    );
                  }
                  return (
                    <button 
                      onClick={() => setConfirmingCancelEventId(selectedEvent.id)}
                      className="text-xs font-bold bg-white dark:bg-slate-900 text-red-500 border border-red-200 hover:bg-red-50 py-2 px-4 rounded-xl cursor-pointer"
                    >
                      Discard Registration order
                    </button>
                  );
                } else {
                  return (
                    <button 
                      onClick={() => registerForEvent(selectedEvent.id)}
                      disabled={new Date() > new Date(selectedEvent.registrationDeadline) || selectedEvent.registeredCount >= selectedEvent.capacityLimit}
                      className="text-xs font-bold leading-none uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 py-2 px-4 rounded-xl shadow cursor-pointer disabled:opacity-40"
                    >
                      {new Date() > new Date(selectedEvent.registrationDeadline) ? "Closed" : 
                       selectedEvent.registeredCount >= selectedEvent.capacityLimit ? "Full capacity" : "Confirm Seat Registration Match"}
                    </button>
                  );
                }
              })()}

              {/* Admin cancellation Moderation */}
              {user && user.role === 'admin' && selectedEvent.status !== 'cancelled' && (
                <button 
                  onClick={() => cancelEvent(selectedEvent.id)}
                  className="text-xs font-bold uppercase bg-red-600 text-white hover:bg-red-700 py-2 px-4 rounded-xl shadow cursor-pointer"
                >
                  Moderate Cancellation Check
                </button>
              )}

            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          MODAL DRAWER: PUBLIC STUDENT PROFILE SHOWCASE CARD
          ======================================================= */}
      {viewedStudentProfile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in" id="public-portfolio-showcase-overlay">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 relative my-8" id="public-portfolio-content-card">
            
            {/* Close button */}
            <button 
              onClick={() => setViewedStudentProfile(null)}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 transition-all outline-none cursor-pointer"
              id="btn-close-portfolio"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Profile card badge hero header */}
            <div className="bg-gradient-to-br from-[#01411C] via-[#015e29] to-[#01411C] p-5 text-white text-center space-y-3 relative">
              <div className="w-14 h-14 rounded-full border-2 border-white bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-lg text-[#01411C] mx-auto shadow-md">
                🎓
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold tracking-tight leading-tight flex items-center justify-center gap-1.5">
                  {viewedStudentProfile.fullName}
                  <PakistanFlag className="w-4 h-2.5 inline shrink-0" />
                </h3>
                <p className="text-[10px] text-emerald-250 font-bold uppercase tracking-widest">{viewedStudentProfile.universityName}</p>
              </div>
              <div className="absolute top-4 left-4">
                <span className="text-[7px] uppercase font-mono bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded font-black border border-emerald-800">
                  VERIFIED CADET ACCOUNT
                </span>
              </div>
            </div>

            {/* Profile specifications info list */}
            <div className="p-4 sm:p-5 space-y-4 text-xs text-slate-650 leading-relaxed max-h-[50vh] overflow-y-auto" id="portfolio-modal-body">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-150 dark:border-slate-700">
                <div>
                  <p className="text-[9px] text-slate-400 font-extrabold uppercase">Department Branch</p>
                  <p className="font-bold text-slate-800 dark:text-slate-100">{viewedStudentProfile.department || "General Sciences & Tech"}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-extrabold uppercase">Enrollment Batch</p>
                  <p className="font-bold text-slate-800 dark:text-slate-100">{viewedStudentProfile.batchYear || "Class of 2026"}</p>
                </div>
              </div>

              {/* Verified academic personal Bio summary */}
              <div className="space-y-1.5">
                <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-[10px] uppercase tracking-wider">🗒️ Student Biography / Experience</h4>
                <p className="bg-slate-50 dark:bg-slate-800 p-3.5 border border-slate-100 dark:border-slate-800 rounded-xl leading-relaxed text-slate-500 dark:text-slate-400 font-semibold italic">
                  "{viewedStudentProfile.bio || "This cadet prefers to keep their bio details private right now."}"
                </p>
              </div>

              {/* Student Achievements portfolio listings */}
              <div className="space-y-2.5">
                <h4 className="font-extrabold text-[#01411C] text-xs uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-4 h-4 text-emerald-600" />
                  Verified Achievements Portfolio
                </h4>
                
                {(!viewedStudentProfile.uploadedCertificates || viewedStudentProfile.uploadedCertificates.length === 0) ? (
                  <p className="text-center py-5 bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-200 dark:border-slate-700 text-[10px] text-slate-400 font-medium rounded-xl">This user has not linked external certificate records to their academic profile directory yet.</p>
                ) : (
                  <div className="space-y-2" id="portfolio-certificates-view-list">
                    {viewedStudentProfile.uploadedCertificates.map((c: any) => (
                      <div key={c.id} className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between gap-4 shadow-sm" id={`port-cert-item-${c.id}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-base">🏆</span>
                          <div>
                            <p className="font-black text-[11px] text-slate-800 dark:text-slate-100 leading-tight">{c.title}</p>
                            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-semibold">{c.issuer} • Issued {new Date(c.date).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <a 
                          href={c.fileData} 
                          download={`${c.title.replace(/\s+/g, '_')}_document.jpg`}
                          className="text-[9px] font-bold bg-[#01411C] hover:bg-emerald-800 text-white py-1 px-2.5 rounded-lg text-center transition-all cursor-pointer whitespace-nowrap shadow-sm"
                          target="_blank"
                          referrerPolicy="no-referrer"
                        >
                          View Doc
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer trigger button overlay */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end" id="portfolio-modal-footer">
              <button 
                type="button"
                onClick={() => setViewedStudentProfile(null)}
                className="text-xs font-bold px-4 py-2 bg-slate-900 border border-slate-900 text-white rounded-xl hover:bg-slate-850 cursor-pointer transition-all"
              >
                Close Academic File
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          MODAL DRAWER: CREATE / MODIFY HOST EVENT SEQUENCE FORM
          ======================================================= */}
      {eventFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" id="event-form-overlay">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700" id="form-scrollable-container">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-900 z-10">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">{eventToEdit ? 'Modify Hosted Event Details' : 'Publish New HEC Campus Event Sequence'}</h3>
              <button onClick={() => setEventFormOpen(false)} className="p-1 hover:bg-slate-100 dark:bg-slate-800 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-6 space-y-4 text-xs">
              
              {/* Event Title input */}
              <div>
                <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">EVENT CAMPAIGN TITLE</label>
                <input 
                  type="text" 
                  required 
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 focus:ring-2 focus:ring-emerald-500/25 outline-none font-medium text-slate-800 dark:text-slate-100"
                  placeholder="e.g. National Hackathon Brawl '26"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                />
              </div>

              {/* Category selector row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">MASTER CATEGORY</label>
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none focus:ring-2 focus:ring-emerald-500/25 text-slate-700 dark:text-slate-200"
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value as any)}
                  >
                    <option value="Academic">Academic</option>
                    <option value="Medical">Medical</option>
                    <option value="Arts & Culture">Arts & Culture</option>
                    <option value="Sports">Sports</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Fashion & Design">Fashion & Design</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">SUB-CLASSIFICATION TAG</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none"
                    placeholder="e.g. Hackathons, Medical Camp, Exhibitions"
                    value={eventSub}
                    onChange={(e) => setEventSub(e.target.value)}
                  />
                </div>
              </div>

              {/* Activity description form integrated with AI "Draft with Gemini" */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">📝 OUTLINE DESCRIPTION SPECIFICS</label>
                  <button 
                    type="button" 
                    onClick={askGeminiDescription}
                    className="text-[10px] text-emerald-600 hover:text-emerald-700 font-extrabold flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 py-1 px-2.5 rounded-lg border border-emerald-250 transition-all shadow-sm cursor-pointer"
                    id="btn-gemini-draft"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Draft Outline with Gemini AI Model
                  </button>
                </div>
                
                {/* Gemini generation status banner */}
                {geminiStatus && (
                  <p className="text-[10px] text-amber-600 font-extrabold animate-pulse">{geminiStatus}</p>
                )}

                <textarea 
                  required 
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none h-24 focus:ring-2 focus:ring-emerald-500/25"
                  placeholder="Describe activities, speaker info, cash incentives structure, rules guidelines..."
                  value={eventDesc}
                  onChange={(e) => setEventDesc(e.target.value)}
                />
              </div>

              {/* schedule & deadline inputs */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">📅 Event Date & Time</label>
                  <input 
                    type="datetime-local" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none focus:ring-2 focus:ring-emerald-500/25"
                    value={eventDateTime}
                    onChange={(e) => setEventDateTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">🛑 REGISTRATIONS DEADLINE</label>
                  <input 
                    type="datetime-local" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none focus:ring-2 focus:ring-emerald-500/25"
                    value={eventDeadline}
                    onChange={(e) => setEventDeadline(e.target.value)}
                  />
                </div>
              </div>

              {/* limits, eligibility, locations and contact */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">📍 CAMPUS VENUE LOCATION</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none focus:ring-2 focus:ring-emerald-500/25"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">👥 SEATS ENROLLMENT LIMIT</label>
                  <input 
                    type="number" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 outline-none focus:ring-2 focus:ring-emerald-500/25"
                    value={eventCapacity}
                    onChange={(e) => setEventCapacity(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">⚖️ CANDIDATES CRITERIA</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                    placeholder="e.g. Undergraduate CS Students Only"
                    value={eventEligibility}
                    onChange={(e) => setEventEligibility(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-widest">📞 ORGANIZER CONTACT EMAIL</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                    value={eventContact}
                    onChange={(e) => setEventContact(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-2 border-t border-slate-50">
                <label className="block font-bold text-slate-400 uppercase tracking-widest">🎨 EVENT BANNER PHOTO URL</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3"
                  placeholder="https://images.unsplash.com..."
                  value={eventBanner}
                  onChange={(e) => setEventBanner(e.target.value)}
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setEventFormOpen(false)}
                  className="px-4 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:bg-slate-800 outline-none"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  onClick={() => setEventStatus('draft')}
                  className="px-4 py-2 text-xs font-bold border border-amber-200 text-amber-850 bg-amber-50 hover:bg-amber-105 rounded-xl outline-none"
                >
                  📂 Save as Draft
                </button>
                <button 
                  type="submit" 
                  onClick={() => setEventStatus('pending_approval')}
                  className="px-5 py-2 text-xs font-bold uppercase tracking-wider bg-violet-600 text-white rounded-xl shadow hover:bg-violet-700 cursor-pointer"
                >
                  🚀 Submit for Approval
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* =======================================================
          MODAL DRAWER: UPLOAD EVENT RESULTS / WINNERS PANEL
          ======================================================= */}
      {resultsUploadEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" id="results-panel-overlay">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-700" id="results-panel-card">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-extrabold uppercase bg-emerald-100 text-emerald-800 py-0.5 px-2.5 rounded-full inline-block">
                  Vanguard Certificates Distribution Panel
                </span>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">Publish Achievements: {resultsUploadEvent.title}</h3>
              </div>
              <button onClick={() => setResultsUploadEvent(null)} className="p-1 hover:bg-slate-100 dark:bg-slate-800 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={uploadResultsSubmit} className="p-5 space-y-4 text-xs">
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">Specify ranking output designations (e.g. "1st Place Winner", "Distinction Runner-up", or "Participant") below. Finalized rows automatically update student history cards and issue validated downloadable certificates.</p>
              
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1" id="results-rows-container">
                {resultsRows.length === 0 ? (
                  <p className="text-center text-slate-400 py-8 font-mono">No registered participants to distribute results to.</p>
                ) : (
                  resultsRows.map(row => (
                    <div key={row.id} className="flex flex-col gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800" id={`row-item-${row.id}`}>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 dark:text-slate-100 truncate text-xs">{row.name}</p>
                          <p className="text-[10px] text-slate-400 truncate font-medium">{row.email}</p>
                        </div>
                        <div className="w-40 shrink-0">
                          <input 
                            type="text" 
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-2 outline-none font-bold text-[11px]"
                            value={row.result}
                            onChange={(e) => handleUpdateResultsRow(row.id, e.target.value)}
                            placeholder="e.g. 1st Place, Participant"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 items-center border-t border-slate-200 dark:border-slate-700/40 pt-2 bg-slate-100/30">
                        <div className="flex-1">
                          <span className="text-[9px] uppercase font-bold text-slate-400 block mb-0.5">Custom Certificate File/URL</span>
                          <input 
                            type="text" 
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg py-1 px-2 outline-none text-[10px] font-mono"
                            value={row.certificateUrl || ''}
                            onChange={(e) => {
                              setResultsRows(resultsRows.map(r => r.id === row.id ? { ...r, certificateUrl: e.target.value } : r));
                            }}
                            placeholder="e.g. https://files.edu/certs/id-123.pdf"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const generatedCode = `cert_${resultsUploadEvent.id}_${row.id}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
                            setResultsRows(resultsRows.map(r => r.id === row.id ? { ...r, certificateUrl: generatedCode } : r));
                          }}
                          className="px-2 py-1 text-[9px] bg-slate-200 text-slate-700 dark:text-slate-200 hover:bg-slate-350 font-bold rounded uppercase mt-4 self-center cursor-pointer transition-all shrink-0"
                          title="Generate a secure offline digital validation code"
                        >
                          Auto Code
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setResultsUploadEvent(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl font-bold hover:bg-slate-50 dark:bg-slate-800 cursor-pointer"
                >
                  Discard
                </button>
                <button 
                  type="submit" 
                  disabled={resultsRows.length === 0}
                  className="px-5 py-2 uppercase bg-emerald-600 text-white rounded-xl font-bold shadow hover:bg-emerald-700 cursor-pointer disabled:opacity-40"
                  id="btn-results-submit"
                >
                  Confirm & Issue Certificates
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* =======================================================
          FLOATING INTERACTIVE GUIDANCE ADVISOR CONSOLE
          ======================================================= */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none" id="floating-guidance-advisor">
        
        {/* Dynamic Expandable Instructions Guide Sheet */}
        {guideOpen && (
          <div 
            className="w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl border-2 border-[#01411C]/35 shadow-2xl flex flex-col overflow-hidden max-h-[72vh] pointer-events-auto animate-in slide-in-from-bottom-5 duration-300 transform origin-bottom-right"
            id="interactive-guidance-console-card"
          >
            {/* Advisor Title Header Block */}
            <div className="bg-[#01411C] p-3 px-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-300 animate-bounce" />
                <div>
                  <h4 className="font-black text-xs tracking-tight text-white uppercase">EventHub Orientation Guide</h4>
                  <p className="text-[8px] uppercase tracking-widest text-[#FFFFFF] font-bold">Smart Guide Desk • {user ? `${user.role} view` : 'guest view'}</p>
                </div>
              </div>
              <button 
                onClick={() => setGuideOpen(false)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1 rounded-full transition-all outline-none cursor-pointer"
                title="Collapse Assistant Help Window"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Guide descriptive body scrollable content */}
            <div className="p-4 space-y-4 text-xs overflow-y-auto" id="advisor-scroller-body">
              
              {/* Dynamic Header Tab Area Description */}
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-black bg-emerald-50 text-[#01411C] px-2 py-0.5 rounded border border-emerald-100 inline-block">
                  🎯 Current Screen: {currentTab.toUpperCase()}
                </span>
                <h5 className="font-extrabold text-slate-900 dark:text-white text-xs mt-1.5">{currentGuide.title}</h5>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">{currentGuide.description}</p>
              </div>

              {/* Step By Step Instructions sequence list */}
              {currentGuide.steps.length > 0 && (
                <div className="bg-emerald-50/35 border border-emerald-100 rounded-xl p-3 space-y-2">
                  <p className="text-[9.5px] font-black text-[#01411C] uppercase tracking-wider">✅ STEP-BY-STEP ACTIONS TO PERFORM:</p>
                  <ul className="space-y-1.5 text-[10px] text-slate-700 dark:text-slate-200 leading-relaxed pr-1 font-medium">
                    {currentGuide.steps.map((stepStr, stepIdx) => (
                      <li key={stepIdx} className="flex gap-1.5 items-start">
                        <span className="text-[#01411C] font-black shrink-0">{stepIdx + 1}.</span>
                        <span>{stepStr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Crucial Potential Difficulties & Confusions block */}
              {currentGuide.difficulties.length > 0 && (
                <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 space-y-2">
                  <p className="text-[9.5px] font-black text-amber-800 uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>⚠️ AVOID THESE CONFUSIONS:</span>
                  </p>
                  <ul className="space-y-1 text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed pr-1 font-medium select-none">
                    {currentGuide.difficulties.map((diffStr, diffIdx) => (
                      <li key={diffIdx} className="flex gap-1.5 items-start">
                        <span className="text-amber-700 text-sm leading-none shrink-0">•</span>
                        <span>{diffStr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* General Sandbox Interactive testing triggers */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <p className="text-[8.5px] uppercase tracking-widest font-extrabold text-slate-404 mb-2">Sandbox Quick testing utilities</p>
                <div className="grid grid-cols-2 gap-2 text-[9.5px]">
                  <button
                    type="button"
                    onClick={() => {
                      fetch('/api/events')
                        .then(res => res.json())
                        .then(data => {
                          setEvents(data);
                          showSucc("Dynamic Event Feed list refreshed successfully!");
                        });
                    }}
                    className="p-1 px-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-150 border rounded text-slate-700 dark:text-slate-200 font-bold text-center transition-all cursor-pointer"
                  >
                    🔄 Refresh Stream
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      fetchEmails();
                      setEmailsOpen(true);
                      showSucc("Sandbox Academic mailbox terminal launched!");
                    }}
                    className="p-1 px-2.5 bg-[#01411C] hover:bg-emerald-900 border border-[#01411C] rounded text-white font-bold text-center transition-all cursor-pointer"
                  >
                    📬 Mailbox Simulator
                  </button>
                </div>
              </div>

            </div>

            {/* Advisor bottom status indicator */}
            <div className="bg-slate-50 dark:bg-slate-800 p-2.5 px-4 text-center text-[9px] text-slate-400 border-t border-slate-100 dark:border-slate-800 select-none shrink-0">
              EventHub Consolidated Pakistan Framework • HEC Certified 🇵🇰
            </div>
          </div>
        )}

        {/* Advisor glowing float logo button */}
        <button 
          onClick={() => setGuideOpen(!guideOpen)}
          className="p-3.5 rounded-full bg-[#01411C] text-white hover:bg-[#002f14] shadow-2xl hover:scale-[1.04] transition-all cursor-pointer pointer-events-auto flex items-center justify-center relative border border-emerald-500/30 animate-pulse animate-duration-1000"
          id="advisor-glowing-float-trigger"
          title="Toggle Step-by-Step Interactive Guide Desk"
        >
          <Sparkles className="w-5 h-5 text-emerald-300" />
          {!guideOpen && (
            <span className="absolute right-14 bg-slate-900 text-[10px] text-white font-extrabold py-1 px-2.5 rounded-lg shadow-md whitespace-nowrap opacity-90 transition-all select-none">
              💡 Need Portal Guide? Click Here!
            </span>
          )}
        </button>

      </div>


      {/* 4. FOOTER CREDITS */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-[11px] py-6 tracking-wide mt-12" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-mono">EventHub Pakistan © 2026. Centralized HEC accredited verification network.</p>
          <div className="flex gap-5 text-slate-400">
            <span className="hover:text-emerald-400 cursor-pointer">Help Center Desk</span>
            <span className="hover:text-emerald-400 cursor-pointer">Accredited Schools Directory</span>
            <span className="hover:text-[#01411C] cursor-pointer">Security Standards Policy</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
