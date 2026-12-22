import { useState, useEffect } from "react";
import PublicHome from "./components/PublicHome";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const WINGS_DATA = [
  {
    id: "PRE_PRIMARY",
    label: "Pre-Primary (Nursery–UKG)",
    ages: "Ages 3 to 5.5 Years",
    grades: "Nursery • LKG • UKG",
    defaultApplyGrade: "Nursery",
    headline: "Gentle, Joyful First Steps Into Learning",
    summary:
      "Activity-based Montessori classrooms, phonics and storytelling, safe play areas, and caring teachers.",
    highlights: [
      "Play-Way & Montessori Activity Rooms",
      "No-Bag Joyful Learning & Phonics",
      "Dedicated Female Caregivers & Safe Campus",
      "Doorstep School Bus Pickup & Drop",
    ],
  },
  {
    id: "PRIMARY_MIDDLE",
    label: "Primary & Middle (1–8)",
    ages: "Classes 1 to 8",
    grades: "SSC Curriculum",
    defaultApplyGrade: "Class 1 to 5 (Primary)",
    headline: "Strong Foundations in Academics, English & Sports",
    summary:
      "Clear conceptual teaching in Mathematics, Science, Languages, and Computer Basics with regular parent updates.",
    highlights: [
      "Computer Lab & Activity-Based Science",
      "English Speaking & Reading Habits",
      "Outdoor Sports, Yoga & Cultural Activities",
      "Regular Class Tests & Parent-Teacher Meetings",
    ],
  },
  {
    id: "HIGH_SCHOOL",
    label: "High School (9–10)",
    ages: "Classes 9 & 10",
    grades: "Board Exam Preparation",
    defaultApplyGrade: "Class 10 (SSC)",
    headline: "Focused Class 10 Board Preparation & Mentorship",
    summary:
      "Structured SSC board exam coaching with weekly practice tests, science labs, and personal doubt clearing.",
    highlights: [
      "Weekly Board-Pattern Practice Tests",
      "Physics, Chemistry & Biology Practical Labs",
      "Dedicated Study Hours & Doubt Clearing",
      "Career Guidance for +2 Stream Selection",
    ],
  },
  {
    id: "SENIOR_SECONDARY",
    label: "Junior College (+1 & +2)",
    ages: "Classes 11 & 12",
    grades: "MPC • BiPC • MEC • CEC",
    defaultApplyGrade: "Class 11 (+2) — MPC (Maths, Physics, Chemistry)",
    headline: "Integrated +2 Junior College on the Same Trusted Campus",
    summary:
      "Board and entrance preparation (EAPCET, JEE, NEET, CA Foundation) under experienced subject lecturers.",
    highlights: [
      "MPC & BiPC with Entrance Practice",
      "MEC & CEC Commerce & Civics Tracks",
      "Dedicated +2 Science & Computer Laboratories",
      "Regular Mock Tests & Principal Mentorship",
    ],
  },
];

const APPROX_FEE_TABLE = [
  { grade: "Nursery", wing: "Pre-Primary", approx: 6000 },
  { grade: "LKG & UKG", wing: "Pre-Primary", approx: 9000 },
  { grade: "Class 1 to 5", wing: "Primary School", approx: 17000 },
  { grade: "Class 6 to 8", wing: "Middle School", approx: 27000 },
  { grade: "Class 9 & 10", wing: "High School", approx: 36000 },
  { grade: "Class 11 (+1) & 12 (+2)", wing: "Junior College (MPC/BiPC/MEC/CEC)", approx: 45000 },
];

const BUS_ROUTES = [
  {
    routeNo: "Route 01",
    area: "Julurupadu Local • Padamata Narsapuram • Kakarla",
    driver: "M. Srinivas (+91 98480 33101)",
  },
  {
    routeNo: "Route 02",
    area: "Kothagudem • Palwancha • Sujathanagar • Julurupadu",
    driver: "K. Rambabu (+91 98480 33102)",
  },
  {
    routeNo: "Route 03",
    area: "Enkoor • Tallada • Gubbagurthi • Julurupadu",
    driver: "P. Nagaraju (+91 98480 33103)",
  },
];

const DEFAULT_EXAMS = [
  "Pre-Board / IPE Term 1",
  "Formative Assessment 1 (FA-1)",
  "Summative Assessment 1 (SA-1)",
  "Final Board Pre-Test",
];

const DEFAULT_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "English Core",
  "Commerce / Economics",
];

export default function App() {
  const [userSession, setUserSession] = useState(() => {
    try {
      const saved = localStorage.getItem("erp_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem("erp_user") ? "DASHBOARD" : "HOME";
    } catch {
      return "HOME";
    }
  });

  const [activeWing, setActiveWing] = useState("PRE_PRIMARY");
  const [publicNotices, setPublicNotices] = useState([]);

  const [rememberMe, setRememberMe] = useState(() => {
    try { return Boolean(localStorage.getItem("erp_remember_id")); } catch { return false; }
  });
  const [loginId, setLoginId] = useState(() => {
    try { return localStorage.getItem("erp_remember_id") || ""; } catch { return ""; }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoIds, setShowDemoIds] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotForm, setForgotForm] = useState({
    login_id: "",
    full_name_hint: "",
    new_password: "",
  });
  const [forgotError, setForgotError] = useState("");

  // Public Admission Form
  const [inquiryForm, setInquiryForm] = useState({
    student_name: "",
    parent_phone: "",
    applying_grade: "Nursery",
    previous_school: "",
    transport_required: false,
  });
  const [inquirySuccess, setInquirySuccess] = useState("");

  // Shared Active Class Select Box
  const [activeClassId, setActiveClassId] = useState("ALL");
  const [customExams, setCustomExams] = useState(DEFAULT_EXAMS);
  const [customSubjects, setCustomSubjects] = useState(DEFAULT_SUBJECTS);
  const [newExamInput, setNewExamInput] = useState("");
  const [newSubjectInput, setNewSubjectInput] = useState("");
  const [showAddClass, setShowAddClass] = useState(false);
  const [newClassForm, setNewClassForm] = useState({
    grade: "",
    stream_name: "",
    section: "A",
  });

  // Enrollment State
  const [enrollingId, setEnrollingId] = useState(null);
  const [enrollClassId, setEnrollClassId] = useState("");
  const [enrollFee, setEnrollFee] = useState(25000);
  const [enrolledReceipt, setEnrolledReceipt] = useState(null);

  // Universal CSV Bulk Import State
  const [csvImportType, setCsvImportType] = useState("STUDENTS");
  const [marksClassFilter, setMarksClassFilter] = useState("ALL");
  const [importingCsv, setImportingCsv] = useState(false);
  const [csvImportResult, setCsvImportResult] = useState(null);

  // Fee Counter, Principal-Only Fee Customizer, Receipt, Report Card & Certificates Modals
  const [newFeeForm, setNewFeeForm] = useState({
    student_id: "",
    installment_name: "Term 2 Tuition Fee (2026-27)",
    amount_due: 20000,
  });
  const [customFeeStudent, setCustomFeeStudent] = useState(null);
  const [customFeeForm, setCustomFeeForm] = useState({
    tuition_fee: 25000,
    exam_lab_fee: 3000,
    transport_fee: 0,
    concession: 0,
    recommended_by: "",
    remarks: "",
  });
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [showReportCard, setShowReportCard] = useState(false);
  const [certStudent, setCertStudent] = useState(null);
  const [certType, setCertType] = useState("BONAFIDE / STUDY CERTIFICATE");

  // Timetable Form State
  const [ttForm, setTtForm] = useState({
    stream_id: "",
    day_of_week: "Monday",
    period_slot: "09:00 AM - 09:45 AM",
    subject: "Mathematics",
    teacher_name: "Senior Faculty",
  });

  // Change Password (All Roles) & Admin Password Reset State
  const [showChangePwModal, setShowChangePwModal] = useState(false);
  const [pwForm, setPwForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [pwError, setPwError] = useState("");
  const [userSearchQuery, setUserSearchQuery] = useState("");

  // Faculty Bulk Attendance State
  const [attForm, setAttForm] = useState({
    attendance_date: new Date().toISOString().slice(0, 10),
    subject: "Mathematics",
  });
  const [attListStatus, setAttListStatus] = useState({});

  // Reception Centralized Bulk Marks Sheet State
  const [bulkExamName, setBulkExamName] = useState("Pre-Board / IPE Term 1");
  const [bulkSubject, setBulkSubject] = useState("Mathematics");
  const [bulkRows, setBulkRows] = useState({});

  // Notice State
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    body: "",
    target_role: "ALL",
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/public/notices`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setPublicNotices(data);
      })
      .catch(() => {});
  }, []);

  const computeGrade = (pct) => {
    if (pct >= 91) return "A1";
    if (pct >= 81) return "A2";
    if (pct >= 71) return "B1";
    if (pct >= 61) return "B2";
    if (pct >= 51) return "C1";
    if (pct >= 41) return "C2";
    return "D";
  };

  const syncBulkSheet = (studentsList, allMarks, exam, subject) => {
    const map = {};
    (studentsList || []).forEach((st) => {
      const existing = (allMarks || []).find(
        (m) =>
          m.student_id === st.student_id &&
          m.exam_name.toLowerCase() === exam.trim().toLowerCase() &&
          m.subject.toLowerCase() === subject.trim().toLowerCase()
      );
      map[st.student_id] = {
        theory_marks: existing ? existing.theory_marks : 0,
        practical_marks: existing ? existing.practical_marks : 0,
        max_marks: existing ? existing.max_marks : 100,
      };
    });
    setBulkRows(map);
  };

  const refreshDashboard = (session = userSession) => {
    if (!session) return;
    fetch(`${API_BASE}/api/erp/dashboard/${session.role}/${session.id}`)
      .then((res) => res.json())
      .then((data) => {
        setDashboardData(data);

        if (data.all_marks?.length > 0) {
          const dbExams = Array.from(new Set(data.all_marks.map((m) => m.exam_name)));
          const dbSubjects = Array.from(new Set(data.all_marks.map((m) => m.subject)));
          setCustomExams((prev) => Array.from(new Set([...prev, ...dbExams])));
          setCustomSubjects((prev) => Array.from(new Set([...prev, ...dbSubjects])));
        }

        if (data.students?.length > 0) {
          syncBulkSheet(data.students, data.all_marks, bulkExamName, bulkSubject);
          const defaultAtt = {};
          data.students.forEach((st) => {
            defaultAtt[st.student_id] = "PRESENT";
          });
          setAttListStatus((prev) => ({ ...defaultAtt, ...prev }));
        }
      })
      .catch(() => setDashboardData(null));
  };

  useEffect(() => {
    if (userSession) refreshDashboard(userSession);
  }, [userSession]);

  useEffect(() => {
    if (dashboardData?.students) {
      syncBulkSheet(dashboardData.students, dashboardData.all_marks, bulkExamName, bulkSubject);
    }
  }, [bulkExamName, bulkSubject]);

  const showToast = (msg) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(""), 4000);
  };

  const handleApplyForWing = (defaultGrade) => {
    setInquiryForm((prev) => ({ ...prev, applying_grade: defaultGrade }));
    setView("HOME");
    setTimeout(() => {
      document.getElementById("admissions")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          login_id: loginId,
          password: password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Login failed");
      if (rememberMe) {
        localStorage.setItem("erp_remember_id", loginId);
      } else {
        localStorage.removeItem("erp_remember_id");
      }
      localStorage.setItem("erp_token", data.access_token);
      localStorage.setItem("erp_user", JSON.stringify(data.user));
      setUserSession(data.user);
      setActiveClassId("ALL");
      setView("DASHBOARD");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotError("");
    const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(forgotForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setForgotError(data.detail || "Recovery failed");
      return;
    }
    setLoginId(forgotForm.login_id);
    setPassword("");
    setForgotForm({ login_id: "", full_name_hint: "", new_password: "" });
    setShowForgotModal(false);
    showToast("Password reset! Sign in with your new password.");
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquirySuccess("");
    try {
      const res = await fetch(`${API_BASE}/api/admissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiryForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error("Failed to submit inquiry");
      setInquirySuccess(
        `Application #${data.inquiry_id} registered! Our school office will call you within 24 hours.`
      );
      setInquiryForm({
        student_name: "",
        parent_phone: "",
        applying_grade: "Nursery",
        previous_school: "",
        transport_required: false,
      });
    } catch {
      alert("Could not reach backend server. Ensure FastAPI is running on port 8000.");
    }
  };

  const handleAddNewClass = async (e) => {
    e.preventDefault();
    if (!newClassForm.grade.trim() || !newClassForm.stream_name.trim()) return;
    const res = await fetch(`${API_BASE}/api/erp/classes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClassForm),
    });
    if (res.ok) {
      const created = await res.json();
      setNewClassForm({ grade: "", stream_name: "", section: "A" });
      setShowAddClass(false);
      setActiveClassId(String(created.id));
      showToast(`Added Grade ${created.grade} (${created.stream_name} - Sec ${created.section})!`);
      refreshDashboard();
    }
  };

  const handleAddExam = () => {
    const val = newExamInput.trim();
    if (!val) return;
    setCustomExams((prev) => Array.from(new Set([...prev, val])));
    setBulkExamName(val);
    setNewExamInput("");
    showToast(`Added exam "${val}"`);
  };

  const handleAddSubject = () => {
    const val = newSubjectInput.trim();
    if (!val) return;
    setCustomSubjects((prev) => Array.from(new Set([...prev, val])));
    setBulkSubject(val);
    setAttForm((prev) => ({ ...prev, subject: val }));
    setNewSubjectInput("");
    showToast(`Added subject "${val}"`);
  };

  const handleStatusChange = async (inquiryId, newStatus) => {
    await fetch(`${API_BASE}/api/admissions/${inquiryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    showToast(`Inquiry #${inquiryId} marked as ${newStatus}`);
    refreshDashboard();
  };

  const handleEnrollSubmit = async (inquiryId) => {
    const targetStreamId = enrollClassId || dashboardData?.classes?.[0]?.id;
    if (!targetStreamId) {
      alert("Please create at least one Class/Stream first.");
      return;
    }

    const res = await fetch(`${API_BASE}/api/admissions/${inquiryId}/enroll`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stream_id: Number(targetStreamId),
        term1_fee: Number(enrollFee),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setEnrollingId(null);
      setEnrolledReceipt(data);
      showToast(`Enrolled ${data.student_name} (${data.admission_no})!`);
      refreshDashboard();
    } else {
      alert(data.detail || "Enrollment failed");
    }
  };

  const handleCustomFeeSubmit = async (e) => {
    e.preventDefault();
    if (!customFeeStudent) return;
    const token = localStorage.getItem("erp_token") || "";
    const res = await fetch(
      `${API_BASE}/api/erp/students/${customFeeStudent.student_id}/customize-fee`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tuition_fee: Number(customFeeForm.tuition_fee),
          exam_lab_fee: Number(customFeeForm.exam_lab_fee),
          transport_fee: Number(customFeeForm.transport_fee),
          concession: Number(customFeeForm.concession),
          recommended_by: customFeeForm.recommended_by,
          remarks: customFeeForm.remarks,
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      alert(data.detail || "JWT Principal verification failed");
      return;
    }
    showToast(`Principal locked fee ₹${data.final_due} for ${customFeeStudent.student_name}!`);
    setCustomFeeStudent(null);
    refreshDashboard();
  };

  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    student_name: "",
    parent_phone: "",
    grade: "",
    stream_name: "",
    section: "A",
    term1_fee: "",
    address: "",
  });

  const handleAddNewStudent = async (e) => {
    e.preventDefault();
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      "student_name,parent_phone,grade,stream_name,section,term1_fee,address",
      [
        esc(newStudentForm.student_name),
        esc(newStudentForm.parent_phone),
        esc(newStudentForm.grade),
        esc(newStudentForm.stream_name),
        esc(newStudentForm.section),
        esc(newStudentForm.term1_fee),
        esc(newStudentForm.address),
      ].join(","),
    ].join("\n");
    const fd = new FormData();
    fd.append("file", new Blob([csv], { type: "text/csv" }), "single_student.csv");
    try {
      const res = await fetch(`${API_BASE}/api/erp/students/import-csv`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(`Added student ${newStudentForm.student_name}!`);
        setNewStudentForm({
          student_name: "",
          parent_phone: "",
          grade: "",
          stream_name: "",
          section: "A",
          term1_fee: "",
          address: "",
        });
        setShowAddStudent(false);
        refreshDashboard();
      } else {
        alert(data.detail || "Failed to add student");
      }
    } catch (err) {
      alert("Network error while adding student");
    }
  };

  const CSV_CONFIG = {
    STUDENTS: {
      endpoint: "/api/erp/students/import-csv",
      filename: "srisai_students_template.csv",
      sample: [
        "student_name,parent_phone,grade,stream_name,section,term1_fee,address",
        '"Rohan Sharma",9849011122,11,MPC,A,32000,"Julurupadu, Bhadradri Kothagudem"',
        '"Ananya Reddy",9849022233,11,BiPC,A,32000,"Khammam Road, Julurupadu"',
        '"Sai Charan",9849033344,10,SSC,A,22000,"Main Bazaar, Julurupadu"',
        '"Diya Nair",9849044455,Nursery,Pre-Primary,A,18000,"Near Bus Stand, Julurupadu"',
      ].join("\n"),
    },
    STAFF: {
      endpoint: "/api/erp/staff/import-csv",
      filename: "srisai_faculty_staff_template.csv",
      sample: [
        "full_name,login_id,role,password",
        "Dr. Ramesh Kumar (Physics),teacher_ramesh,TEACHER,School@123",
        "Smt. Kavitha Devi (Maths),teacher_kavitha,TEACHER,School@123",
        "Srikanth Rao (Accounts),reception_srikanth,RECEPTION,School@123",
      ].join("\n"),
    },
    PARENTS: {
      endpoint: "/api/erp/parents/import-csv",
      filename: "srisai_parents_link_template.csv",
      sample: [
        "student_admission_no,parent_name,parent_login_id,parent_phone,password",
        "2026MPC101,Venkatesh Sharma,parent101,9849011122,School@123",
        "2026BIPC102,Srinivas Reddy,parent102,9849022233,School@123",
      ].join("\n"),
    },
    MARKS: {
      endpoint: "/api/erp/marks/import-csv",
      filename: "srisai_exam_marks_template.csv",
      sample: [
        "admission_no,exam_name,subject,theory_marks,practical_marks,max_marks",
        "2026MPC101,Pre-Board / IPE Term 1,Mathematics,72,24,100",
        "2026MPC101,Pre-Board / IPE Term 1,Physics,65,28,100",
      ].join("\n"),
    },
  };

  const handleDownloadSampleCsv = () => {
    const cfg = CSV_CONFIG[csvImportType];
    const blob = new Blob([cfg.sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = cfg.filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCredentialsCsv = () => {
    if (!classFilteredStudents.length) {
      alert("No enrolled students found for the selected class filter.");
      return;
    }

    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const header = [
      "Student Name",
      "Grade",
      "Stream",
      "Section",
      "Student Login ID (Admission No)",
      "Parent Login ID",
      "Default Password",
    ];

    const rows = classFilteredStudents.map((st) => [
      st.student_name,
      st.grade || "",
      st.stream_name || "",
      st.section || "A",
      st.admission_no,
      st.parent_login_id || "",
      "School@123",
    ]);

    const csvContent = [header, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const classTag = selectedClassObj
      ? `grade_${selectedClassObj.grade}_${selectedClassObj.stream_name}`.replace(/\s+/g, "_")
      : "all_classes";
    link.download = `srisai_login_credentials_${classTag}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} student & parent login credential(s)!`);
  };

  const handleCsvFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingCsv(true);
    setCsvImportResult(null);

    const cfg = CSV_CONFIG[csvImportType];
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}${cfg.endpoint}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "CSV import failed");
      setCsvImportResult({ ...data, type: csvImportType });
      showToast(`Imported ${data.imported_count} ${csvImportType.toLowerCase()} record(s)!`);
      refreshDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setImportingCsv(false);
      e.target.value = "";
    }
  };

  const handleAddFeeInstallment = async (e) => {
    e.preventDefault();
    const targetStudent = newFeeForm.student_id || classFilteredStudents[0]?.student_id;
    if (!targetStudent) return;
    const token = localStorage.getItem("erp_token") || "";
    const res = await fetch(`${API_BASE}/api/erp/fees`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        student_id: Number(targetStudent),
        installment_name: newFeeForm.installment_name,
        amount_due: Number(newFeeForm.amount_due),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Fee installment added by Principal!");
      refreshDashboard();
    } else {
      alert(data.detail || "Only Principal can add fees");
    }
  };

  const handleCollectFee = async (feeRow) => {
    const balance = Number(feeRow.amount_due) - Number(feeRow.amount_paid || 0);
    const res = await fetch(`${API_BASE}/api/erp/fees/${feeRow.id}/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount_paid: balance > 0 ? balance : Number(feeRow.amount_due),
        payment_mode: "UPI / Counter",
      }),
    });
    const updated = await res.json();
    if (res.ok) {
      setActiveReceipt({
        ...feeRow,
        ...updated,
        paid_on: new Date().toLocaleDateString("en-IN"),
      });
      showToast(`Fee collected! Receipt ${updated.receipt_no} generated.`);
      refreshDashboard();
    }
  };

  const handleAddTimetableSlot = async (e) => {
    e.preventDefault();
    const targetStream =
      ttForm.stream_id ||
      (activeClassId !== "ALL" ? activeClassId : dashboardData?.classes?.[0]?.id);
    if (!targetStream) return;

    const res = await fetch(`${API_BASE}/api/erp/timetable`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stream_id: Number(targetStream),
        day_of_week: ttForm.day_of_week,
        period_slot: ttForm.period_slot,
        subject: ttForm.subject,
        teacher_name: ttForm.teacher_name,
      }),
    });
    if (res.ok) {
      showToast(`Added ${ttForm.day_of_week} (${ttForm.subject}) to timetable!`);
      refreshDashboard();
    }
  };

  const handleDeleteTimetableSlot = async (slotId) => {
    await fetch(`${API_BASE}/api/erp/timetable/${slotId}`, { method: "DELETE" });
    showToast("Timetable slot removed");
    refreshDashboard();
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError("");
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwError("New password and confirm password do not match.");
      return;
    }
    const res = await fetch(`${API_BASE}/api/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userSession.id,
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwError(data.detail || "Could not update password");
      return;
    }
    setPwForm({ current_password: "", new_password: "", confirm_password: "" });
    setShowChangePwModal(false);
    showToast("Your password has been updated!");
  };

  const handleAdminResetPassword = async (targetUser) => {
    const res = await fetch(`${API_BASE}/api/admin/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_user_id: targetUser.id,
        new_password: "School@123",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Reset password for ${targetUser.login_id} to School@123`);
    } else {
      alert(data.detail || "Reset failed");
    }
  };

  const handleToggleUserActive = async (targetUser) => {
    const res = await fetch(`${API_BASE}/api/admin/users/${targetUser.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !targetUser.is_active }),
    });
    if (res.ok) {
      showToast(
        `${targetUser.login_id} is now ${!targetUser.is_active ? "ACTIVE" : "INACTIVE"}`
      );
      refreshDashboard();
    }
  };

  const toggleStudentAttendance = (studentId, status) => {
    setAttListStatus((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAllStudents = (status) => {
    const next = { ...attListStatus };
    classFilteredStudents.forEach((st) => {
      next[st.student_id] = status;
    });
    setAttListStatus(next);
  };

  const handleBulkAttendanceSubmit = async (e) => {
    e.preventDefault();
    const records = classFilteredStudents.map((st) => ({
      student_id: st.student_id,
      status: attListStatus[st.student_id] || "PRESENT",
    }));

    const res = await fetch(`${API_BASE}/api/erp/attendance/bulk`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        attendance_date: attForm.attendance_date,
        subject: attForm.subject,
        marked_by: userSession.id,
        records,
      }),
    });

    if (res.ok) {
      showToast(`Saved attendance for ${records.length} student(s) in ${attForm.subject}!`);
    }
  };

  const handleBulkRowChange = (studentId, field, value) => {
    setBulkRows((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { theory_marks: 0, practical_marks: 0, max_marks: 100 }),
        [field]: Number(value),
      },
    }));
  };

  const handleBulkMarksSave = async (e) => {
    e.preventDefault();
    const records = classFilteredStudents.map((st) => ({
      student_id: st.student_id,
      theory_marks: bulkRows[st.student_id]?.theory_marks ?? 0,
      practical_marks: bulkRows[st.student_id]?.practical_marks ?? 0,
      max_marks: bulkRows[st.student_id]?.max_marks ?? 100,
    }));

    const res = await fetch(`${API_BASE}/api/erp/marks/bulk`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exam_name: bulkExamName,
        subject: bulkSubject,
        records,
      }),
    });
    if (res.ok) {
      showToast(`Saved ${records.length} student marks for ${bulkSubject} (${bulkExamName})!`);
      refreshDashboard();
    }
  };

  const handleNoticeSubmit = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE}/api/erp/notices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(noticeForm),
    });
    setNoticeForm({ title: "", body: "", target_role: "ALL" });
    showToast("School circular published!");
    refreshDashboard();
  };

  const handleLogout = () => {
    localStorage.removeItem("erp_token");
    localStorage.removeItem("erp_user");
    setUserSession(null);
    setDashboardData(null);
    setView("HOME");
  };

  const currentWing = WINGS_DATA.find((w) => w.id === activeWing) || WINGS_DATA[0];

  const classFilteredStudents = (dashboardData?.students || []).filter((st) =>
    activeClassId === "ALL" ? true : String(st.stream_id) === String(activeClassId)
  );

  const selectedClassObj = (dashboardData?.classes || []).find(
    (c) => String(c.id) === String(activeClassId)
  );

  const isStaff =
    userSession &&
    ["RECEPTION", "TEACHER", "ADMIN", "PRINCIPAL"].includes(userSession.role);

  const isFrontOfficeOrLeader =
    userSession &&
    ["RECEPTION", "ADMIN", "PRINCIPAL"].includes(userSession.role);

  const isPrincipal = userSession?.role === "PRINCIPAL";
  const isSecurityAdmin = userSession && ["ADMIN", "PRINCIPAL"].includes(userSession.role);

  const attendancePct =
    dashboardData?.attendance?.length > 0
      ? Math.round(
          (dashboardData.attendance.filter((a) => a.status === "PRESENT").length /
            dashboardData.attendance.length) *
            1000
        ) / 10
      : 0;

  const totalObtained =
    dashboardData?.marks?.reduce(
      (sum, m) => sum + Number(m.theory_marks) + Number(m.practical_marks),
      0
    ) || 0;
  const totalMax =
    dashboardData?.marks?.reduce((sum, m) => sum + Number(m.max_marks), 0) || 0;
  const examPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;
  const pendingFee = dashboardData?.fees?.find((f) => f.status !== "PAID");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-amber-300 selection:text-blue-950">
      {view === "HOME" ? (
        <PublicHome
          onLoginClick={() => {
            setView("LOGIN");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          inquiryForm={inquiryForm}
          setInquiryForm={setInquiryForm}
          handleInquirySubmit={handleInquirySubmit}
          inquirySuccess={inquirySuccess}
          publicNotices={publicNotices}
        />
      ) : (
        <>
{/* Top Info Strip */}
      <div className="sticky top-0 z-50">
      <div className="bg-blue-950 text-blue-100 text-xs py-2 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <span>Telangana Recognized K–12 & +2 Campus • Julurupadu, Bhadradri Kothagudem</span>
          <div className="flex items-center gap-4">
            <a
              href="https://maps.app.goo.gl/bkoDvdyKtiSewJ429"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:underline font-semibold"
            >
              📍 Campus Map
            </a>
            <span>Office: +91 94417 00094</span>
          </div>
        </div>
      </div>

      {/* Single-Row School Header */}
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
          <div
            onClick={() => setView("HOME")}
            className="cursor-pointer flex items-center gap-3 shrink-0"
          >
            <img
              src="/school-logo.png"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              alt="Sai Excellent School Julurupadu Logo"
              className="w-11 h-11 object-contain shrink-0"
            />
            <div>
              <h1 className="font-extrabold text-sm sm:text-base text-blue-950 leading-tight whitespace-nowrap">
                Sai Excellent School
              </h1>
              <p className="hidden xl:block text-[11px] text-slate-500 font-medium whitespace-nowrap">
                Learn • Practice • Excel • Julurupadu
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5 text-xs font-semibold text-slate-700">
  <button
    type="button"
    onClick={() => {
      if (typeof setView === "function") setView("HOME");
      window.history.replaceState(null, "", "#home");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
    className="hover:text-blue-900 cursor-pointer shrink-0"
  >
    Home
  </button>
  {[
    ["Academics", "wings"],
    ["Campus & Notices", "campus"],
    ["Fee Guide", "fees-guide"],
    ["Admissions", "admissions"],
  ].map(([label, id]) => (
    <a
      key={id}
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault();
        if (typeof setView === "function") setView("HOME");
        window.history.replaceState(null, "", `#${id}`);
        requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }}
      className="hover:text-blue-900 shrink-0"
    >
      {label}
    </a>
  ))}
  <button
    type="button"
    onClick={() => {
      if (typeof setView === "function") setView("LOGIN");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
    className="ml-1 inline-flex items-center gap-1 rounded-xl bg-blue-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-800 transition-colors cursor-pointer"
  >
    ERP Login →
  </button>
</nav>
        </div>
      </header>
</div>

      {/* SIMPLE, CLEAN PUBLIC SCHOOL WEBSITE */}
      {view === "HOME" && (
        <main key="HOME" className="animate-fade-up">
          {/* Hero Section with School Photo in the Background */}
          <section className="relative bg-slate-950 text-white min-h-[480px] md:min-h-[540px] py-16 md:py-24 px-4 flex items-center overflow-hidden border-b border-slate-200" id="home">
            <img
              src="/campus-hero.jpg"
              alt="Sai Excellent School School Building"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/45 to-slate-950/45" />

            <div className="max-w-6xl mx-auto relative z-10 grid lg:grid-cols-12 gap-8 items-end mb-10 lg:pr-6">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-block bg-amber-400 text-blue-950 text-xs font-extrabold px-3.5 py-1 rounded-full">
                  Admissions Open 2026–27 • Nursery to Class 12 (+2)
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                  Quality Education & Caring Mentorship From Nursery to +2
                </h2>
                <p className="text-slate-200 text-base leading-relaxed max-w-2xl">
                  Sai Excellent School offers strong foundations from Pre-Primary and High School
                  (SSC) through Senior Secondary +2 (MPC, BiPC, MEC, CEC) in a safe,
                  disciplined campus.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href="#admissions" onClick={() => { if (typeof setView === "function") setView("HOME"); }}
                    className="bg-amber-400 hover:bg-amber-500 text-blue-950 font-extrabold px-6 py-3 rounded-xl text-sm shadow-sm"
                  >
                    Apply for Admission
                  </a>
                  <button
                    onClick={() => setView("LOGIN")}
                    className="bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold px-6 py-3 rounded-xl text-sm"
                  >
                    Parent & Student Portal →
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-slate-950/75 backdrop-blur-xs border border-white/20 rounded-2xl p-5 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="text-xl font-extrabold text-amber-400">Nursery–12</div>
                    <div className="text-xs text-slate-300 mt-0.5">Complete Campus</div>
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-emerald-400">98.6%</div>
                    <div className="text-xs text-slate-300 mt-0.5">Board Pass Record</div>
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-sky-300">GPS & CCTV</div>
                    <div className="text-xs text-slate-300 mt-0.5">Safe Transport</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Academic Wings (Simple 4-Tab View) */}
          <section id="wings" className="max-w-6xl mx-auto py-10 px-4 scroll-mt-28">
            <div className="mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                ACADEMICS
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Classes & +2 Streams Offered
              </h3>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {WINGS_DATA.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setActiveWing(w.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    activeWing === w.id
                      ? "bg-blue-950 text-white"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-blue-400"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            <div
              key={currentWing.id}
              className="animate-fade-up bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 grid md:grid-cols-12 gap-6 items-center"
            >
              <div className="md:col-span-7 space-y-3">
                <div className="text-xs font-bold text-amber-700">
                  {currentWing.ages} • {currentWing.grades}
                </div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {currentWing.headline}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">{currentWing.summary}</p>
                <div className="pt-2">
                  <button
                    onClick={() => handleApplyForWing(currentWing.defaultApplyGrade)}
                    className="bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs px-5 py-2.5 rounded-xl"
                  >
                    Enquire for {currentWing.label} →
                  </button>
                </div>
              </div>

              <div className="md:col-span-5 bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-2.5">
                {currentWing.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Campus Facilities & Live School Notice Board */}
          <section id="campus" className="bg-white border-y border-slate-200 py-10 px-4 scroll-mt-28">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                    CAMPUS & FACILITIES
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                    Safe Classrooms, Science Labs & Transport
                  </h3>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    {
                      title: "Child-Safe Campus",
                      desc: "24/7 CCTV monitoring, caring Pre-Primary staff, and clean drinking water.",
                    },
                    {
                      title: "Science & Computer Labs",
                      desc: "Well-equipped Physics, Chemistry, Biology & Computer labs for High School & +2.",
                    },
                    {
                      title: "School Bus Transport",
                      desc: "Safe daily bus coverage across Julurupadu, Kothagudem, Palwancha & Enkoor.",
                    },
                    {
                      title: "Sports & Science Fair",
                      desc: "Playground coaching, annual science exhibition, and cultural celebrations.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200"
                    >
                      <h4 className="font-bold text-blue-950 text-sm">{item.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Circulars from ERP */}
              <div className="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200 p-6 space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                    SCHOOL NOTICE BOARD
                  </span>
                  <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">
                    Latest Circulars & Announcements
                  </h4>
                </div>

                <div className="space-y-3">
                  {(publicNotices.length > 0
                    ? publicNotices
                    : [
                        {
                          id: "n1",
                          title: "2026–27 Admissions Open (Nursery to Class 12 +2)",
                          body: "Parents can visit the campus office Mon–Sat (8:30 AM – 5:00 PM) or submit an inquiry below.",
                        },
                        {
                          id: "n2",
                          title: "Annual Science Fair & Parent Meet",
                          body: "Students from Classes 1 to +2 will present science and robotics models this Saturday.",
                        },
                      ]
                  ).map((n) => (
                    <div
                      key={n.id}
                      className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs"
                    >
                      <div className="font-bold text-slate-900">{n.title}</div>
                      <p className="text-slate-600 mt-1 leading-relaxed">{n.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Simple Indicative Fee Guide & Bus Routes */}
          <section id="fees-guide" className="max-w-6xl mx-auto py-10 px-4 grid lg:grid-cols-12 gap-8 items-start scroll-mt-28">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  FEE GUIDE
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                  Approximate Annual Fee Structure
                </h3>
              </div>

              <div className="bg-amber-50 border border-amber-200 text-amber-950 p-3.5 rounded-xl text-xs">
                <strong>Note:</strong> Figures below are indicative approximate annual fees only.
                Exact individual fees, sibling discounts, and merit/official concessions are fixed
                by the <strong>Principal</strong> upon admission review.
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                  <thead className="bg-blue-950 text-white text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Class / Stage</th>
                      <th className="px-4 py-3">Wing</th>
                      <th className="px-4 py-3">Approx. Annual Fee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {APPROX_FEE_TABLE.map((row) => (
                      <tr key={row.grade} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-bold text-slate-900">{row.grade}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-600">{row.wing}</td>
                        <td className="px-4 py-2.5 font-extrabold text-blue-950">
                          Approx. ₹{row.approx.toLocaleString("en-IN")} / yr
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  TRANSPORT
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                  School Bus Routes
                </h3>
              </div>

              <div className="space-y-3">
                {BUS_ROUTES.map((bus) => (
                  <div
                    key={bus.routeNo}
                    className="bg-white p-4 rounded-2xl border border-slate-200 text-xs space-y-1"
                  >
                    <div className="font-extrabold text-blue-950 text-sm">{bus.routeNo}</div>
                    <div className="text-slate-700 font-medium">{bus.area}</div>
                    <div className="text-slate-500">Driver: {bus.driver}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Simple Admission Form & Campus Location */}
          {/* CHAIRMAN MESSAGE / PROFILE */}
          <section className="max-w-6xl mx-auto px-4 py-8">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 flex flex-col md:flex-row items-center gap-8">
              <img
                src="/chairman.jpg"
                alt="Areboina Krishna Prasad - Chairman"
                className="w-40 h-40 md:w-48 md:h-48 rounded-2xl object-cover object-top border-4 border-amber-400 shadow-md shrink-0"
              />
              <div className="text-center md:text-left space-y-2">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-blue-900 bg-blue-100 px-3 py-1 rounded-full">
                  Chairman
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                  Areboina Krishna Prasad
                </h2>
                <p className="text-sm text-slate-600 font-medium">
                  Sai Excellent School, Julurupadu
                </p>
              </div>
            </div>
          </section>

          <section id="admissions" className="bg-slate-100 py-10 px-4 border-t border-slate-200 scroll-mt-28">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  2026–27 ADMISSIONS
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-1 mb-2">
                  Admission Inquiry Form
                </h3>
                <p className="text-xs text-slate-600 mb-5">
                  Fill in your child's details below. Our office will contact you with
                  admission and Principal fee details.
                </p>

                {inquirySuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl mb-5 font-semibold">
                    {inquirySuccess}
                  </div>
                )}

                <form onSubmit={handleInquirySubmit} className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Student Name *
                    </label>
                    <input
                      required
                      value={inquiryForm.student_name}
                      onChange={(e) =>
                        setInquiryForm({ ...inquiryForm, student_name: e.target.value })
                      }
                      placeholder="e.g. Aarav Reddy"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Parent Mobile Number *
                    </label>
                    <input
                      required
                      value={inquiryForm.parent_phone}
                      onChange={(e) =>
                        setInquiryForm({ ...inquiryForm, parent_phone: e.target.value })
                      }
                      placeholder="e.g. 94417 00094"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Class / +2 Stream *
                    </label>
                    <select
                      value={inquiryForm.applying_grade}
                      onChange={(e) =>
                        setInquiryForm({ ...inquiryForm, applying_grade: e.target.value })
                      }
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      <option>Nursery</option>
                      <option>LKG (PP-I)</option>
                      <option>UKG (PP-II)</option>
                      <option>Class 1 to 5 (Primary)</option>
                      <option>Class 6 to 8 (Middle School)</option>
                      <option>Class 9 (High School)</option>
                      <option>Class 10 (SSC)</option>
                      <option>Class 11 (+2) — MPC (Maths, Physics, Chemistry)</option>
                      <option>Class 11 (+2) — BiPC (Biology, Physics, Chemistry)</option>
                      <option>Class 11 (+2) — MEC (Maths, Economics, Commerce)</option>
                      <option>Class 11 (+2) — CEC (Civics, Economics, Commerce)</option>
                    <option value="Class 12 (+2) — MPC">Class 12 (+2) — MPC (Maths, Physics, Chemistry)</option>
                    <option value="Class 12 (+2) — BiPC">Class 12 (+2) — BiPC (Biology, Physics, Chemistry)</option>
                    <option value="Class 12 (+2) — MEC">Class 12 (+2) — MEC (Maths, Economics, Commerce)</option>
                    <option value="Class 12 (+2) — CEC">Class 12 (+2) — CEC (Civics, Economics, Commerce)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Village / Previous School (Optional)
                    </label>
                    <input
                      value={inquiryForm.previous_school}
                      onChange={(e) =>
                        setInquiryForm({ ...inquiryForm, previous_school: e.target.value })
                      }
                      placeholder="Village or previous school"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inquiryForm.transport_required}
                      onChange={(e) =>
                        setInquiryForm({
                          ...inquiryForm,
                          transport_required: e.target.checked,
                        })
                      }
                    />
                    Need School Bus Transport
                  </label>
                  <button
                    type="submit"
                    className="sm:col-span-2 bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 rounded-xl text-sm"
                  >
                    Submit Inquiry
                  </button>
                </form>
              </div>

              <div id="contact" className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 scroll-mt-24">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                    CAMPUS LOCATION
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                    Sai Excellent School, Julurupadu
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Main Road, Julurupadu Mandal, Bhadradri Kothagudem District, Telangana — 507166
                  </p>
                  <p className="text-xs text-slate-700 font-semibold mt-2">
                    Phone: +91 94417 00094 • Mon–Sat: 8:30 AM – 5:00 PM
                  </p>
                </div>

                <div className="rounded-xl overflow-hidden border border-slate-200">
                  <iframe
                    title="Sai Excellent School Julurupadu Location Map"
                    src="https://maps.google.com/maps?q=Julurupadu,+Telangana+507166&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-72 border-0"
                    loading="lazy"
                  />
                </div>

                <a
                  href="https://maps.app.goo.gl/bkoDvdyKtiSewJ429"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 rounded-xl text-xs"
                >
                  📍 Open Location in Google Maps ↗
                </a>
              </div>
            </div>
          </section>

          <footer className="bg-slate-950 text-slate-400 py-8 px-4 text-xs pb-24">
          <div className="max-w-7xl mx-auto px-4 pb-6 grid sm:grid-cols-3 gap-4 text-xs text-slate-300 border-b border-white/10">
            <div>
              <p className="font-bold text-white">Sai Excellent School, Julurupadu</p>
              <p className="mt-1">Main Road, Julurupadu Mandal, Bhadradri Kothagudem — 507166</p>
            </div>
            <div>
              <p className="font-bold text-white">Office & Admissions</p>
              <p className="mt-1">Phone: +91 94417 00094 • Mon–Sat: 8:30 AM – 5:00 PM</p>
            </div>
            <div>
              <p className="font-bold text-white">Programs (2026–27)</p>
              <p className="mt-1">Nursery–10 (SSC) & +2 Streams (MPC, BiPC, MEC, CEC)</p>
            </div>
          </div>
            <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-4">
              <div>
                © 2026 Sai Excellent School, Julurupadu, Bhadradri Kothagudem Dist., Telangana.
              </div>
              <div className="flex items-center gap-4">
                <a href="https://maps.app.goo.gl/bkoDvdyKtiSewJ429" target="_blank" rel="noreferrer" className="hover:text-white">
                  Google Maps
                </a>
                <button
                  onClick={() => setView("LOGIN")}
                  className="text-amber-400 hover:underline font-bold"
                >
                  ERP Login →
                </button>
              </div>
            </div>
          </footer>
        </main>
      )}

              </>
      )}

      {/* CLEAN SINGLE-FORM ERP LOGIN */}
      {view === "LOGIN" && (
        <main key="LOGIN" className="animate-fade-up min-h-[calc(100vh-140px)] bg-[#F5F7FB] py-8 sm:py-12 px-4 flex items-center justify-center">
          <div className="w-full max-w-5xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(23,37,84,0.08)] border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <section className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
              <div className="mb-7">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E40AF] bg-[#F5F7FB] px-3 py-1 rounded-full border border-slate-200/70">
                  Campus ERP &bull; Role Auto-Detected
                </span>
                <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#172554] tracking-tight">
                  Welcome Back!
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Please login to your account.
                </p>
              </div>

              {error && (
                <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="erp-login-id" className="block text-xs font-bold text-[#172554] mb-1.5">
                    User ID / Admission Number
                  </label>
                  <input
                    id="erp-login-id"
                    type="text"
                    autoComplete="username"
                    required
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter User ID or Admission No."
                    className="w-full rounded-xl border border-slate-300 bg-[#F5F7FB]/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 transition"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="erp-password" className="block text-xs font-bold text-[#172554]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs font-semibold text-[#1E40AF] hover:text-[#172554] transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="erp-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-300 bg-[#F5F7FB]/60 pl-4 pr-16 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-600 hover:text-[#172554] px-2 py-1 rounded-md transition-colors"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#172554] focus:ring-[#1E40AF]"
                    />
                    <span>Remember Me</span>
                  </label>
                  <a
                    href="tel:+919441700094"
                    className="font-semibold text-[#1E40AF] hover:text-[#172554] transition-colors"
                  >
                    Contact Administrator
                  </a>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#172554] hover:bg-[#1E40AF] text-white font-bold py-3.5 px-5 text-sm shadow-sm disabled:opacity-60 transition-colors"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <span>Sign In &rarr;</span>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>Need admissions info?</span>
                <button
                  type="button"
                  onClick={() => openPublicSection("admissions")}
                  className="font-semibold text-[#172554] hover:text-[#1E40AF] transition-colors"
                >
                  Back to Public Website
                </button>
              </div>
            </section>

            <aside className="lg:col-span-6 bg-gradient-to-br from-[#172554] via-[#1E40AF] to-[#172554] text-white p-7 sm:p-10 lg:p-12 flex flex-col items-center justify-between text-center relative overflow-hidden">
              <div className="flex flex-col items-center gap-3 z-10">
                <img
                  src="/school-logo.png"
                  alt="Sai Excellent School Logo"
                  className="h-16 w-16 sm:h-20 sm:w-20 object-contain rounded-2xl bg-white/95 p-2 shadow-md"
                />
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                    Sai Excellent School
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-semibold text-[#F4B400] tracking-wide">
                    Learn &bull; Practice &bull; Excel &bull; Julurupadu
                  </p>
                </div>
              </div>

              <div className="my-6 sm:my-8 w-44 sm:w-56 lg:w-64 aspect-square flex items-center justify-center rounded-3xl bg-white/10 border border-white/15 p-5 shadow-inner z-10">
                <svg viewBox="0 0 220 200" className="w-full h-full drop-shadow-xl" role="img" aria-label="3D graduation cap, stacked books, and diploma">
                  <defs>
                    <linearGradient id="capGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#172554" />
                    </linearGradient>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FCD34D" />
                      <stop offset="100%" stopColor="#F4B400" />
                    </linearGradient>
                  </defs>
                  <rect x="42" y="136" width="124" height="24" rx="6" fill="#FFFFFF" />
                  <rect x="42" y="152" width="124" height="8" rx="4" fill="#CBD5E1" />
                  <rect x="54" y="112" width="108" height="22" rx="6" fill="#F4B400" />
                  <rect x="54" y="126" width="108" height="8" rx="4" fill="#D97706" />
                  <rect x="118" y="86" width="64" height="18" rx="9" transform="rotate(-14 118 86)" fill="#FEF9C3" />
                  <rect x="145" y="82" width="8" height="22" rx="2" transform="rotate(-14 145 82)" fill="#F4B400" />
                  <polygon points="110,24 192,62 110,100 28,62" fill="url(#capGrad)" stroke="#F4B400" strokeWidth="2.5" />
                  <path d="M68,81 v24 c0,12 84,12 84,0 V81" fill="#1E40AF" opacity="0.92" />
                  <path d="M178,66 v42" stroke="#F4B400" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="178" cy="112" r="7" fill="url(#goldGrad)" />
                </svg>
              </div>

              <blockquote className="z-10 max-w-sm space-y-2">
                <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
                  &ldquo;Discipline builds character, knowledge opens doors, and consistent effort turns potential into excellence.&rdquo;
                </p>
                <footer className="text-xs font-semibold text-[#F4B400]">
                  Chairman: Areboina Krishna Prasad &bull; +91 94417 00094
                </footer>
              </blockquote>
            </aside>
          </div>
        </main>
      )}
    
            {/* Premium Floating WhatsApp Inquiry Button */}
      <a
        href="https://wa.me/916300331150?text=Hello%20Sai%20Excellent%20School%2C%20I%20would%20like%20to%20enquire%20about%20admissions."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sai Excellent School on WhatsApp"
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-md hover:bg-emerald-700 transition-colors"
      >
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:scale-110">
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-lime-300 opacity-75" />
          <span className="relative -top-0.5 -right-0.5 hidden" />
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5 text-white"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.06-.1-.23-.16-.48-.29z" />
          </svg>
        </span>
        <span className="flex flex-col leading-tight text-left">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100">
            Admissions Help
          </span>
          <span className="text-sm font-extrabold tracking-tight">
            Chat on WhatsApp
          </span>
        </span>
      </a></div>
  );
}


























