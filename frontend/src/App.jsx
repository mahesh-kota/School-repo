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
      {view !== "LOGIN" && (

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

      )}</div>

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
        <main key="LOGIN" className="animate-fade-up max-w-5xl mx-auto my-6 sm:my-12 px-4">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200/90 overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="p-6 sm:p-10 flex flex-col justify-center">
              <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Welcome Back!
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Please login to your account
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView("HOME")}
                  className="text-xs font-bold text-slate-500 hover:text-blue-900 border border-slate-200 rounded-lg px-2.5 py-1.5 transition-colors whitespace-nowrap"
                >
                  ? Home
                </button>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="erp-login-id" className="block text-xs font-bold text-slate-700 mb-1">
                  Login ID / Admission Number
                </label>
                <input id="erp-login-id" autoComplete="username"
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Enter your Login ID"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-blue-900"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotError("");
                      setShowForgotModal(true);
                    }}
                    className="text-xs font-bold text-blue-800 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm pr-16 focus:outline-none focus:border-blue-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-xs font-bold text-slate-600 px-2 py-1 rounded bg-slate-100"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-blue-900 focus:ring-blue-900"
                  />
                  <span>Remember my Login ID</span>
                </label>
                <a
                  href="tel:+919441700094"
                  className="font-semibold text-slate-500 hover:text-blue-900 transition-colors"
                >
                  Contact Admin
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 rounded-xl text-sm disabled:opacity-60 transition-colors"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Sign In →</span>
                )}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDemoIds(!showDemoIds)}
                className="w-full text-center text-[11px] font-semibold text-slate-400 hover:text-blue-800"
              >
                {showDemoIds ? "Hide Quick Testing IDs ▲" : "Quick Testing IDs ▼"}
              </button>
              {showDemoIds && (
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {[
                    { label: "Principal", id: "principal01" },
                    { label: "Reception", id: "reception01" },
                    { label: "Faculty", id: "teacher01" },
                    { label: "Student", id: "2026MPC101" },
                    { label: "Parent", id: "parent101" },
                    { label: "Admin", id: "admin01" },
                  ].map((demo) => (
                    <button
                      key={demo.id}
                      type="button"
                      onClick={() => {
                        setLoginId(demo.id);
                        setPassword("School@123");
                        setError("");
                      }}
                      className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 text-[11px]"
                    >
                      <span className="text-slate-500">{demo.label}: </span>
                      <b className="font-mono text-blue-950">{demo.id}</b>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setView("HOME");
                }}
                className="font-bold text-slate-600 hover:text-slate-900"
              >
                ← Back to Website
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotError("");
                  setShowForgotModal(true);
                }}
                className="font-bold text-slate-500 hover:text-blue-800"
              >
                Reset Credentials
              </button>
            </div>
          </div>

          {showForgotModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-extrabold text-slate-900">Reset Password</h3>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-lg"
                  >
                    Close
                  </button>
                </div>

                {forgotError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5 rounded-xl">
                    {forgotError}
                  </div>
                )}

                <form onSubmit={handleForgotPasswordSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Your Login ID *</label>
                    <input
                      required
                      value={forgotForm.login_id}
                      onChange={(e) =>
                        setForgotForm({ ...forgotForm, login_id: e.target.value })
                      }
                      placeholder="e.g. principal01, 2026MPC101, or parent101"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Registered Name or Mobile *
                    </label>
                    <input
                      required
                      value={forgotForm.full_name_hint}
                      onChange={(e) =>
                        setForgotForm({ ...forgotForm, full_name_hint: e.target.value })
                      }
                      placeholder="Enter registered name or phone number"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      New Password (min 6 characters) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={forgotForm.new_password}
                      onChange={(e) =>
                        setForgotForm({ ...forgotForm, new_password: e.target.value })
                      }
                      placeholder="Enter new password"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            
            </div>

            <div className="hidden md:flex flex-col items-center justify-between bg-slate-50 border-l border-slate-100 p-8 sm:p-10 text-center">
              <div className="flex items-center gap-3">
                <img
                  src="/school-logo.png"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  alt="Sai Excellent School Julurupadu Logo"
                  className="w-16 h-16 object-contain shrink-0"
                />
                <div className="text-left leading-tight">
                  <div className="text-xl font-extrabold text-blue-950 tracking-tight">
                    Sai Excellent School
                  </div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">
                    Julurupadu ? Learn ? Practice ? Excel
                  </div>
                </div>
              </div>

              <svg
                viewBox="0 0 280 180"
                className="w-64 h-44 my-4 drop-shadow-sm"
                aria-hidden="true"
              >
                <rect x="42" y="122" width="196" height="32" rx="6" fill="#eab308" />
                <rect x="52" y="128" width="176" height="20" rx="3" fill="#fef9c3" />
                <rect x="28" y="88" width="210" height="36" rx="6" fill="#1e3a8a" />
                <rect x="40" y="95" width="186" height="22" rx="3" fill="#dbeafe" />
                <polygon points="140,22 232,58 140,94 48,58" fill="#0f172a" />
                <path d="M84,72 v22 c0,14 112,14 112,0 v-22" fill="#1e293b" />
                <line x1="210" y1="64" x2="210" y2="108" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
                <circle cx="210" cy="112" r="6" fill="#eab308" />
                <rect x="112" y="64" width="110" height="20" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" transform="rotate(-10 167 74)" />
                <rect x="160" y="60" width="12" height="28" rx="2" fill="#dc2626" transform="rotate(-10 166 74)" />
              </svg>

              <div>
                <blockquote className="text-sm font-bold italic text-slate-800 leading-relaxed max-w-xs mx-auto">
                  ?Education is the most powerful weapon which you can use to change the world.?
                </blockquote>
                <p className="text-xs font-semibold text-slate-500 mt-2">
                  ? Nelson Mandela
                </p>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* LIVE POSTGRESQL ROLE DASHBOARD */}
      {view === "DASHBOARD" && userSession && (
        <main key="DASHBOARD" className="animate-fade-up max-w-6xl mx-auto py-10 px-4 space-y-8">
          {actionMessage && (
            <div className="animate-slide-in fixed bottom-4 right-4 z-40 bg-emerald-600 text-white text-sm font-semibold px-5 py-3.5 rounded-xl shadow-xl">
              ✓ {actionMessage}
            </div>
          )}

          {/* PRINCIPAL-ONLY: Individual Student Fee & Master Recommendation Modal */}
          {customFeeStudent && isPrincipal && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="animate-fade-up bg-white rounded-3xl max-w-lg w-full p-7 shadow-2xl border border-slate-200 space-y-5">
                <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
                      PRINCIPAL EXCLUSIVE FEE GOVERNANCE
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Fix Individual Fee — {customFeeStudent.student_name}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      {customFeeStudent.admission_no} • Grade {customFeeStudent.grade} (
                      {customFeeStudent.stream_name})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomFeeStudent(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleCustomFeeSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Tuition Fee (₹)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={customFeeForm.tuition_fee}
                        onChange={(e) =>
                          setCustomFeeForm({ ...customFeeForm, tuition_fee: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Exam & Lab (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={customFeeForm.exam_lab_fee}
                        onChange={(e) =>
                          setCustomFeeForm({ ...customFeeForm, exam_lab_fee: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Transport (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={customFeeForm.transport_fee}
                        onChange={(e) =>
                          setCustomFeeForm({ ...customFeeForm, transport_fee: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-emerald-800 mb-1">
                        Scholarship / Concession (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={customFeeForm.concession}
                        onChange={(e) =>
                          setCustomFeeForm({ ...customFeeForm, concession: e.target.value })
                        }
                        className="w-full border border-emerald-300 bg-emerald-50/40 rounded-xl px-3 py-2 font-bold text-emerald-800"
                      />
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold uppercase text-blue-900">
                        Final Locked Annual Fee
                      </span>
                      <span className="text-lg font-extrabold text-blue-950">
                        ₹
                        {Math.max(
                          0,
                          Number(customFeeForm.tuition_fee || 0) +
                            Number(customFeeForm.exam_lab_fee || 0) +
                            Number(customFeeForm.transport_fee || 0) -
                            Number(customFeeForm.concession || 0)
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-blue-950 mb-1">
                      Recommended By (Master / Official / Trustee Reference)
                    </label>
                    <input
                      value={customFeeForm.recommended_by}
                      onChange={(e) =>
                        setCustomFeeForm({ ...customFeeForm, recommended_by: e.target.value })
                      }
                      placeholder="e.g. Recommended by Sri Ramaiah Master (Physics) / Merit Quota"
                      className="w-full border border-blue-200 bg-blue-50/40 rounded-xl px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Principal Order Remarks (Optional)
                    </label>
                    <input
                      value={customFeeForm.remarks}
                      onChange={(e) =>
                        setCustomFeeForm({ ...customFeeForm, remarks: e.target.value })
                      }
                      placeholder="e.g. Approved under Principal discretionary concession"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-950 hover:bg-blue-900 text-white font-bold py-3 rounded-xl shadow"
                  >
                    Lock Fee & Recommendation Order
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Printable Fee Receipt Modal */}
          {activeReceipt && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="animate-fade-up bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl border border-slate-200 space-y-5">
                <div className="border-b border-dashed border-slate-300 pb-4 text-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-800">
                    OFFICIAL FEE RECEIPT
                  </span>
                  <h3 className="text-lg font-extrabold text-blue-950 mt-1">
                    Sai Excellent School • Integrated School & Junior College
                  </h3>
                  <p className="text-xs text-slate-500">
                    Nursery to Class 10 & +2 • Telangana Recognized Campus
                  </p>
                </div>

                <div className="text-xs space-y-2.5 text-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Receipt No:</span>
                    <span className="font-mono font-bold text-blue-950">
                      {activeReceipt.receipt_no || "RCP-2026-PAID"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date:</span>
                    <span className="font-semibold">
                      {activeReceipt.paid_on || new Date().toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Student Name:</span>
                    <span className="font-bold text-slate-900">
                      {activeReceipt.student_name || dashboardData?.student?.student_name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Admission No:</span>
                    <span className="font-mono font-semibold">
                      {activeReceipt.admission_no || dashboardData?.student?.admission_no}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fee Particulars:</span>
                    <span className="font-semibold text-right max-w-[220px]">
                      {activeReceipt.installment_name}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
                    <span className="font-bold text-slate-900">Amount Paid:</span>
                    <span className="text-lg font-extrabold text-emerald-700">
                      ₹{activeReceipt.amount_paid}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs py-3 rounded-xl"
                  >
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveReceipt(null)}
                    className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 rounded-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Printable Student Progress Report Card Modal */}
          {showReportCard && dashboardData?.student && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="animate-fade-up bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 space-y-6 my-8">
                <div className="border-b-2 border-blue-950 pb-4 text-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
                    ACADEMIC YEAR {dashboardData.student.academic_year || "2026–27"} • PROGRESS REPORT
                  </span>
                  <h3 className="text-xl font-extrabold text-blue-950 mt-1">
                    Sai Excellent School • Integrated School & Junior College
                  </h3>
                  <p className="text-xs text-slate-500">
                    Nursery to Class 10 (SSC) & Senior Secondary +2 • Telangana Recognized Campus
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500">Student Name:</span>{" "}
                    <b className="text-slate-900">{dashboardData.student.student_name}</b>
                  </div>
                  <div>
                    <span className="text-slate-500">Admission No:</span>{" "}
                    <b className="font-mono text-blue-950">{dashboardData.student.admission_no}</b>
                  </div>
                  <div>
                    <span className="text-slate-500">Class / Stream:</span>{" "}
                    <b>
                      Grade {dashboardData.student.grade} — {dashboardData.student.stream_name} (Sec{" "}
                      {dashboardData.student.section || "A"})
                    </b>
                  </div>
                  <div>
                    <span className="text-slate-500">Overall Attendance:</span>{" "}
                    <b className="text-emerald-700">{attendancePct}%</b>
                  </div>
                </div>

                <div className="erp-table-wrap"><table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-blue-950 text-white uppercase">
                    <tr>
                      <th className="px-4 py-2.5">Exam</th>
                      <th className="px-4 py-2.5">Subject</th>
                      <th className="px-4 py-2.5">Theory</th>
                      <th className="px-4 py-2.5">Practical</th>
                      <th className="px-4 py-2.5">Total</th>
                      <th className="px-4 py-2.5">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(dashboardData.marks || []).map((m, idx) => {
                      const subTotal = Number(m.theory_marks) + Number(m.practical_marks);
                      const subPct = m.max_marks > 0 ? (subTotal / Number(m.max_marks)) * 100 : 0;
                      return (
                        <tr key={idx}>
                          <td className="px-4 py-2.5 text-slate-500">{m.exam_name}</td>
                          <td className="px-4 py-2.5 font-bold text-slate-900">{m.subject}</td>
                          <td className="px-4 py-2.5">{m.theory_marks}</td>
                          <td className="px-4 py-2.5">{m.practical_marks}</td>
                          <td className="px-4 py-2.5 font-bold">
                            {subTotal} / {m.max_marks}
                          </td>
                          <td className="px-4 py-2.5 font-extrabold text-blue-900">
                            {computeGrade(subPct)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table></div>

                <div className="flex flex-wrap items-center justify-between gap-4 bg-blue-50/70 border border-blue-200 rounded-2xl p-4 text-xs">
                  <div>
                    Grand Total: <b className="text-sm text-blue-950">{totalObtained} / {totalMax}</b>
                  </div>
                  <div>
                    Percentage: <b className="text-sm text-emerald-700">{examPct}%</b>
                  </div>
                  <div>
                    Overall Grade: <b className="text-sm text-blue-950">{computeGrade(examPct)}</b>
                  </div>
                </div>

                <div className="pt-4 flex justify-between text-[11px] text-slate-500">
                  <span>Class Teacher Signature</span>
                  <span>Parent / Guardian Signature</span>
                  <span>Principal Seal & Signature</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs py-3 rounded-xl"
                  >
                    Print / Save Report Card PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReportCard(false)}
                    className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 rounded-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Printable Bonafide / Conduct / Transfer Certificate Modal */}
          {certStudent && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="animate-fade-up bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl border-2 border-blue-950 space-y-6">
                <div className="border-b-2 border-blue-950 pb-4 text-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
                    OFFICIAL INSTITUTIONAL CERTIFICATE
                  </span>
                  <h3 className="text-xl font-extrabold text-blue-950 mt-1">
                    Sai Excellent School • Integrated School & Junior College
                  </h3>
                  <p className="text-xs text-slate-500">
                    UDISE & TGBIE Recognized • Telangana State, India
                  </p>
                </div>

                <div className="text-center">
                  <span className="inline-block bg-blue-950 text-white text-xs font-extrabold tracking-widest px-4 py-1.5 rounded-full">
                    {certType}
                  </span>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  This is to certify that <b>{certStudent.student_name}</b>, bearing Admission
                  Number <b className="font-mono">{certStudent.admission_no}</b>, is a bonafide
                  student of this institution studying in{" "}
                  <b>
                    Grade {certStudent.grade} — {certStudent.stream_name} (Section{" "}
                    {certStudent.section || "A"})
                  </b>{" "}
                  during the Academic Year <b>2026–27</b>. Their conduct and character have
                  been found to be exemplary.
                </p>

                <div className="pt-8 flex justify-between text-xs text-slate-600">
                  <span>Date: {new Date().toLocaleDateString("en-IN")}</span>
                  <span>Office Seal</span>
                  <span className="font-bold text-blue-950">Principal Signature</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs py-3 rounded-xl"
                  >
                    Print / Save Certificate PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setCertStudent(null)}
                    className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 rounded-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Change Password Modal (All Logged-In Roles) */}
          {showChangePwModal && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="animate-fade-up bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl border border-slate-200 space-y-5">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-800">
                    ACCOUNT SECURITY
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                    Change Your Portal Password
                  </h3>
                  <p className="text-xs text-slate-500">
                    Updating password for <b>{userSession.login_id}</b>
                  </p>
                </div>

                {pwError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
                    {pwError}
                  </div>
                )}

                <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={pwForm.current_password}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, current_password: e.target.value })
                      }
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      New Password (min 6 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={pwForm.new_password}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, new_password: e.target.value })
                      }
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={pwForm.confirm_password}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, confirm_password: e.target.value })
                      }
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs py-3 rounded-xl"
                    >
                      Save New Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowChangePwModal(false)}
                      className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 rounded-xl"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Welcome Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase bg-blue-100 text-blue-900 px-3 py-1 rounded-full">
                {userSession.role} PORTAL
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                Welcome, {userSession.full_name}
              </h2>
              <p className="text-sm text-slate-500">
                Login ID: {userSession.login_id}
                {dashboardData?.student &&
                  ` • Ward: ${dashboardData.student.student_name} (Grade ${dashboardData.student.grade} — ${dashboardData.student.stream_name})`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setView("HOME")}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
              >
                ← School Website
              </button>
              <button
                type="button"
                onClick={() => {
                  setPwError("");
                  setShowChangePwModal(true);
                }}
                className="bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-sm px-4 py-2 rounded-lg border border-amber-200 transition-colors"
              >
                Change Password
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-sm px-4 py-2 rounded-lg border border-red-200 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* DEDICATED CLASS SELECT BOX BAR FOR STAFF */}
          {isStaff && dashboardData && (
            <div className="bg-blue-950 text-white rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                  CLASS & SECTION WORKSPACE FILTER
                </span>
                <h3 className="text-base font-bold">
                  {selectedClassObj
                    ? `Active Class: Grade ${selectedClassObj.grade} — ${selectedClassObj.stream_name} (Sec ${selectedClassObj.section})`
                    : "Active Class: All Grades & Streams (Nursery to +2)"}
                </h3>
                <p className="text-xs text-blue-200">
                  {classFilteredStudents.length} enrolled student(s) currently loaded in your workspace
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-blue-200 mb-1">
                    Select Class / Stream
                  </label>
                  <select
                    value={activeClassId}
                    onChange={(e) => setActiveClassId(e.target.value)}
                    className="bg-white text-slate-900 font-bold text-sm rounded-xl px-4 py-2.5 border-2 border-amber-400 focus:outline-none min-w-[260px]"
                  >
                    <option value="ALL">
                      All Classes ({dashboardData.students?.length || 0} Students)
                    </option>
                    {dashboardData.classes?.map((cls) => {
                      const count = (dashboardData.students || []).filter(
                        (s) => String(s.stream_id) === String(cls.id)
                      ).length;
                      return (
                        <option key={cls.id} value={cls.id}>
                          Grade {cls.grade} — {cls.stream_name} (Sec {cls.section}) [{count} Stu]
                        </option>
                      );
                    })}
                  </select>
                </div>

                {isFrontOfficeOrLeader && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowAddClass(!showAddClass)}
                      className="self-end bg-amber-400 hover:bg-amber-500 text-blue-950 font-bold text-xs px-4 py-3 rounded-xl transition-colors"
                    >
                      {showAddClass ? "Close" : "+ New Class"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowAddStudent(!showAddStudent); setShowAddClass(false); }}
                      className="self-end bg-white hover:bg-slate-100 text-blue-950 font-bold text-xs px-4 py-3 rounded-xl border-2 border-amber-400 transition-colors"
                    >
                      {showAddStudent ? "Close" : "+ Add student"}
                    </button>
                  </>
                )}
              </div>

              {showAddStudent && (
                <form
                  onSubmit={handleAddNewStudent}
                  className="animate-fade-up w-full pt-3 border-t border-white/15 grid sm:grid-cols-4 gap-3 text-xs text-slate-900"
                >
                  <input
                    required
                    value={newStudentForm.student_name}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, student_name: e.target.value })}
                    placeholder="student_name *"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    value={newStudentForm.parent_phone}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, parent_phone: e.target.value })}
                    placeholder="parent_phone *"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    value={newStudentForm.grade}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, grade: e.target.value })}
                    placeholder="grade (e.g. 10, 11, Nursery) *"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    value={newStudentForm.stream_name}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, stream_name: e.target.value })}
                    placeholder="stream_name (e.g. SSC, MPC) *"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    value={newStudentForm.section}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, section: e.target.value })}
                    placeholder="section (e.g. A) *"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    type="number"
                    value={newStudentForm.term1_fee}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, term1_fee: e.target.value })}
                    placeholder="term1_fee *"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    value={newStudentForm.address}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, address: e.target.value })}
                    placeholder="address"
                    className="bg-white rounded-lg px-3 py-2 font-medium sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-4 bg-amber-400 hover:bg-amber-500 text-blue-950 font-bold py-2.5 rounded-lg transition-colors"
                  >
                    Save & Add Student
                  </button>
                </form>
              )}

              {showAddClass && (
                <form
                  onSubmit={handleAddNewClass}
                  className="animate-fade-up w-full pt-3 border-t border-white/15 grid sm:grid-cols-4 gap-3 text-xs text-slate-900"
                >
                  <input
                    required
                    value={newClassForm.grade}
                    onChange={(e) =>
                      setNewClassForm({ ...newClassForm, grade: e.target.value })
                    }
                    placeholder="Grade (e.g. Nursery, 10, 12)"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    value={newClassForm.stream_name}
                    onChange={(e) =>
                      setNewClassForm({ ...newClassForm, stream_name: e.target.value })
                    }
                    placeholder="Stream (e.g. SSC, MPC, BiPC)"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <input
                    required
                    value={newClassForm.section}
                    onChange={(e) =>
                      setNewClassForm({ ...newClassForm, section: e.target.value })
                    }
                    placeholder="Section (e.g. A, B)"
                    className="bg-white rounded-lg px-3 py-2 font-medium"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg py-2"
                  >
                    Save New Class
                  </button>
                </form>
              )}
            </div>
          )}

          {/* PRINCIPAL EXCLUSIVE: FEE & RECOMMENDATION AUDIT KPI BAR */}
          {isPrincipal && dashboardData && (() => {
            const fees = dashboardData.all_fees || [];
            const totalReceivable = fees.reduce((s, f) => s + Number(f.amount_due || 0), 0);
            const totalCollected = fees.reduce((s, f) => s + Number(f.amount_paid || 0), 0);
            const totalPending = Math.max(0, totalReceivable - totalCollected);
            const recommendedCount = fees.filter(
              (f) =>
                (f.installment_name || "").toLowerCase().includes("ref/master") ||
                (f.installment_name || "").toLowerCase().includes("concession")
            ).length;

            return (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-extrabold uppercase text-slate-400">
                    Principal-Locked Receivable
                  </div>
                  <div className="text-2xl font-extrabold text-blue-950 mt-1">
                    ₹{totalReceivable.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Across {fees.length} active ledger entries
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-extrabold uppercase text-slate-400">
                    Total Fee Collected
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                    ₹{totalCollected.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                    Verified counter receipts
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-extrabold uppercase text-slate-400">
                    Pending Balance Due
                  </div>
                  <div className="text-2xl font-extrabold text-rose-600 mt-1">
                    ₹{totalPending.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Payable at office counter
                  </div>
                </div>

                <div className="bg-amber-50 p-5 rounded-2xl border border-amber-300 shadow-xs">
                  <div className="text-[11px] font-extrabold uppercase text-amber-900">
                    Master / Official Recommendations
                  </div>
                  <div className="text-2xl font-extrabold text-amber-950 mt-1">
                    {recommendedCount} Student(s)
                  </div>
                  <div className="text-[11px] text-amber-800 font-semibold mt-1">
                    JWT-verified Principal orders
                  </div>
                </div>
              </div>
            );
          })()}

          {/* STUDENT & PARENT PORTAL */}
          {(userSession.role === "STUDENT" || userSession.role === "PARENT") &&
            dashboardData && (
              <>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:-translate-y-1 transition-transform duration-300">
                    <div className="text-xs font-bold text-slate-400 uppercase">
                      Live Attendance
                    </div>
                    <div className="text-3xl font-extrabold text-emerald-600 mt-2">
                      {attendancePct}%
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${attendancePct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      {dashboardData.attendance?.filter((a) => a.status === "PRESENT").length}{" "}
                      of {dashboardData.attendance?.length} classes attended
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:-translate-y-1 transition-transform duration-300">
                    <div className="text-xs font-bold text-slate-400 uppercase">
                      Exam Aggregate
                    </div>
                    <div className="text-3xl font-extrabold text-blue-900 mt-2">
                      {totalObtained} / {totalMax}
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                      <div
                        className="bg-blue-800 h-full rounded-full transition-all duration-700"
                        style={{ width: `${examPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2">{examPct}% Overall Score</p>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:-translate-y-1 transition-transform duration-300">
                    <div className="text-xs font-bold text-slate-400 uppercase">
                      Principal-Fixed Fee Status
                    </div>
                    <div className="text-3xl font-extrabold text-amber-600 mt-2">
                      {pendingFee ? `₹${pendingFee.amount_due}` : "All Paid"}
                    </div>
                    <p className="text-xs text-slate-500 mt-3">
                      {pendingFee ? pendingFee.installment_name : "No pending dues"}
                    </p>
                  </div>
                </div>

                {dashboardData.marks?.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-bold text-blue-950">Subject-Wise Marks Report</span>
                      <button
                        type="button"
                        onClick={() => setShowReportCard(true)}
                        className="bg-blue-950 hover:bg-blue-900 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-xs transition-colors"
                      >
                        Print / Download Report Card
                      </button>
                    </div>
                    <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                        <tr>
                          <th className="px-6 py-3">Exam</th>
                          <th className="px-6 py-3">Subject</th>
                          <th className="px-6 py-3">Theory</th>
                          <th className="px-6 py-3">Practical</th>
                          <th className="px-6 py-3">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dashboardData.marks.map((m, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-6 py-3 text-slate-500">{m.exam_name}</td>
                            <td className="px-6 py-3 font-medium">{m.subject}</td>
                            <td className="px-6 py-3">{m.theory_marks}</td>
                            <td className="px-6 py-3">{m.practical_marks}</td>
                            <td className="px-6 py-3 font-bold text-blue-900">
                              {Number(m.theory_marks) + Number(m.practical_marks)} / {m.max_marks}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                  </div>
                )}

                {dashboardData.fees?.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 font-bold text-blue-950">
                      Fee Payments & Downloadable Receipts
                    </div>
                    <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                        <tr>
                          <th className="px-6 py-3">Installment</th>
                          <th className="px-6 py-3">Amount Due</th>
                          <th className="px-6 py-3">Paid</th>
                          <th className="px-6 py-3">Status</th>
                          <th className="px-6 py-3 text-right">Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dashboardData.fees.map((f, idx) => (
                          <tr key={idx}>
                            <td className="px-6 py-3 font-medium">{f.installment_name}</td>
                            <td className="px-6 py-3">₹{f.amount_due}</td>
                            <td className="px-6 py-3 text-emerald-700 font-semibold">
                              ₹{f.amount_paid}
                            </td>
                            <td className="px-6 py-3 font-bold text-xs">{f.status}</td>
                            <td className="px-6 py-3 text-right">
                              {f.status === "PAID" ? (
                                <button
                                  type="button"
                                  onClick={() => setActiveReceipt(f)}
                                  className="bg-blue-950 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                                >
                                  Print Receipt
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">Payable at Office</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                  </div>
                )}

                {dashboardData.timetable?.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 font-bold text-blue-950">
                      Weekly Class Timetable
                    </div>
                    <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                        <tr>
                          <th className="px-6 py-3">Day</th>
                          <th className="px-6 py-3">Period / Timing</th>
                          <th className="px-6 py-3">Subject</th>
                          <th className="px-6 py-3">Faculty</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dashboardData.timetable.map((slot, idx) => (
                          <tr key={idx}>
                            <td className="px-6 py-3 font-bold text-blue-950">{slot.day_of_week}</td>
                            <td className="px-6 py-3 font-mono text-xs">{slot.period_slot}</td>
                            <td className="px-6 py-3 font-semibold">{slot.subject}</td>
                            <td className="px-6 py-3 text-slate-500">{slot.teacher_name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                  </div>
                )}
              </>
            )}

          {/* FRONT OFFICE & LEADERSHIP: CENTRALIZED ALL-STUDENTS MARKS ENTRY */}
          {isFrontOfficeOrLeader && dashboardData && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 bg-blue-50/60 space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                    CENTRALIZED EXAM CELL
                  </span>
                  <h3 className="font-extrabold text-blue-950 text-lg">
                    Class Marks Entry & Live Update Sheet
                  </h3>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                  <div>
                      <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between h-full"><label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        SELECT CLASS
                      </label>
                      <select
                        value={marksClassFilter}
                        onChange={(e) => setMarksClassFilter(e.target.value)}
                        className="w-full border border-slate-300 bg-white rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900"
                      >
                        <option value="ALL">
                          All Classes ({dashboardData?.students?.length || 0} Students)
                        </option>
                        {dashboardData?.classes?.map((cls) => {
                          const count = (dashboardData?.students || []).filter(
                            (st) => String(st.stream_id) === String(cls.id)
                          ).length;
                          return (
                            <option key={cls.id} value={cls.id}>
                              Grade {cls.grade} — {cls.stream_name} (Sec {cls.section}) [{count} Stu]
                            </option>
                          );
                        })}
                      </select></div>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      Select or Add Exam
                    </label>
                    <select
                      value={bulkExamName}
                      onChange={(e) => setBulkExamName(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                    >
                      {customExams.map((ex) => (
                        <option key={ex} value={ex}>
                          {ex}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1.5">
                      <input
                        value={newExamInput}
                        onChange={(e) => setNewExamInput(e.target.value)}
                        placeholder="Add new exam name..."
                        className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddExam}
                        className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                      >
                        + Add
                      </button>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      Select or Add Subject
                    </label>
                    <select
                      value={bulkSubject}
                      onChange={(e) => setBulkSubject(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                    >
                      {customSubjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1.5">
                      <input
                        value={newSubjectInput}
                        onChange={(e) => setNewSubjectInput(e.target.value)}
                        placeholder="Add new subject name..."
                        className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddSubject}
                        className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleBulkMarksSave}>
                <div className="overflow-x-auto">
                  <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3">Admission No</th>
                        <th className="px-6 py-3">Student Name</th>
                        <th className="px-6 py-3">Class / Stream</th>
                        <th className="px-6 py-3 w-32">Theory Marks</th>
                        <th className="px-6 py-3 w-32">Practical Marks</th>
                        <th className="px-6 py-3 w-28">Max Marks</th>
                        <th className="px-6 py-3">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {classFilteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-xs text-slate-500">
                            No students enrolled in this selected class yet. Select “All Classes” in the blue bar above.
                          </td>
                        </tr>
                      ) : (
                        classFilteredStudents.filter((st) => marksClassFilter === "ALL" || String(st.stream_id) === String(marksClassFilter)).map((st) => {
                          const row = bulkRows[st.student_id] || {
                            theory_marks: 0,
                            practical_marks: 0,
                            max_marks: 100,
                          };
                          const total = Number(row.theory_marks) + Number(row.practical_marks);
                          return (
                            <tr key={st.student_id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-3 font-mono text-xs font-bold text-blue-900">
                                {st.admission_no}
                              </td>
                              <td className="px-6 py-3 font-semibold text-slate-900">
                                {st.student_name}
                              </td>
                              <td className="px-6 py-3 text-xs text-slate-500">
                                Grade {st.grade} ({st.stream_name})
                              </td>
                              <td className="px-6 py-3">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={row.theory_marks}
                                  onChange={(e) =>
                                    handleBulkRowChange(st.student_id, "theory_marks", e.target.value)
                                  }
                                  className="w-24 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold focus:border-blue-800 focus:outline-none"
                                />
                              </td>
                              <td className="px-6 py-3">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={row.practical_marks}
                                  onChange={(e) =>
                                    handleBulkRowChange(st.student_id, "practical_marks", e.target.value)
                                  }
                                  className="w-24 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold focus:border-blue-800 focus:outline-none"
                                />
                              </td>
                              <td className="px-6 py-3">
                                <input
                                  type="number"
                                  min="1"
                                  max="200"
                                  value={row.max_marks}
                                  onChange={(e) =>
                                    handleBulkRowChange(st.student_id, "max_marks", e.target.value)
                                  }
                                  className="w-20 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm text-slate-600 focus:border-blue-800 focus:outline-none"
                                />
                              </td>
                              <td className="px-6 py-3 font-extrabold text-emerald-700">
                                {total} / {row.max_marks}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table></div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Showing {classFilteredStudents.length} student(s) • Updates sync live to Student & Parent portals.
                  </span>
                  <button
                    type="submit"
                    disabled={classFilteredStudents.length === 0}
                    className="bg-blue-950 hover:bg-blue-900 disabled:opacity-50 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow transition-all"
                  >
                    Save & Update Class Marks
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* FACULTY (TEACHER) DAILY CLASS ATTENDANCE ROLL-CALL LIST */}
          {userSession.role === "TEACHER" && dashboardData && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 bg-emerald-50/60 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    CLASS ROLL-CALL SHEET
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    Mark Daily Class Attendance ({classFilteredStudents.length} Students)
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => markAllStudents("PRESENT")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors"
                  >
                    ✓ Mark All Present
                  </button>
                  <button
                    type="button"
                    onClick={() => markAllStudents("ABSENT")}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold px-3.5 py-2 rounded-lg transition-colors"
                  >
                    Mark All Absent
                  </button>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 grid sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Attendance Date
                  </label>
                  <input
                    type="date"
                    value={attForm.attendance_date}
                    onChange={(e) =>
                      setAttForm({ ...attForm, attendance_date: e.target.value })
                    }
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Select Subject / Period
                  </label>
                  <select
                    value={attForm.subject}
                    onChange={(e) => setAttForm({ ...attForm, subject: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold"
                  >
                    {customSubjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Add New Subject
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      value={newSubjectInput}
                      onChange={(e) => setNewSubjectInput(e.target.value)}
                      placeholder="New subject name..."
                      className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubject}
                      className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>

              {classFilteredStudents.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No students enrolled in this selected class yet. Switch to “All Classes” in the blue bar above.
                </div>
              ) : (
                <form onSubmit={handleBulkAttendanceSubmit}>
                  <div className="overflow-x-auto">
                    <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3">#</th>
                          <th className="px-6 py-3">Admission No</th>
                          <th className="px-6 py-3">Student Name</th>
                          <th className="px-6 py-3">Class / Stream</th>
                          <th className="px-6 py-3 text-right">Mark Attendance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {classFilteredStudents.map((st, idx) => {
                          const currentStatus = attListStatus[st.student_id] || "PRESENT";
                          return (
                            <tr key={st.student_id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-3.5 text-xs text-slate-400 font-semibold">
                                {idx + 1}
                              </td>
                              <td className="px-6 py-3.5 font-mono text-xs font-bold text-blue-900">
                                {st.admission_no}
                              </td>
                              <td className="px-6 py-3.5 font-semibold text-slate-900">
                                {st.student_name}
                              </td>
                              <td className="px-6 py-3.5 text-xs text-slate-500">
                                Grade {st.grade} ({st.stream_name})
                              </td>
                              <td className="px-6 py-3.5 text-right">
                                <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleStudentAttendance(st.student_id, "PRESENT")}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                      currentStatus === "PRESENT"
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900"
                                    }`}
                                  >
                                    Present
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleStudentAttendance(st.student_id, "ABSENT")}
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                      currentStatus === "ABSENT"
                                        ? "bg-rose-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900"
                                    }`}
                                  >
                                    Absent
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table></div>
                  </div>

                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      Present:{" "}
                      <b className="text-emerald-700">
                        {
                          classFilteredStudents.filter(
                            (s) => (attListStatus[s.student_id] || "PRESENT") === "PRESENT"
                          ).length
                        }
                      </b>{" "}
                      • Absent:{" "}
                      <b className="text-rose-700">
                        {
                          classFilteredStudents.filter(
                            (s) => attListStatus[s.student_id] === "ABSENT"
                          ).length
                        }
                      </b>
                    </span>

                    <button
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow transition-all"
                    >
                      Save Entire Class Attendance
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* FRONT OFFICE & LEADERSHIP WORKSPACE */}
          {isFrontOfficeOrLeader && dashboardData && (
            <div className="space-y-6">
              {/* Universal Bulk Excel / CSV Data Importer Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                      UNIVERSAL EXCEL / CSV BULK IMPORTER
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-lg">
                      Import Students, Faculty, Parents, or Exam Marks in Seconds
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      1. Choose data type • 2. Download Excel CSV template • 3. Fill rows & upload.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCredentialsCsv}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                  >
                    ↓ Export Student & Parent IDs ({classFilteredStudents.length})
                  </button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[240px]">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Select Data Category to Import
                    </label>
                    <select
                      value={csvImportType}
                      onChange={(e) => {
                        setCsvImportType(e.target.value);
                        setCsvImportResult(null);
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900"
                    >
                      <option value="STUDENTS">1. Students (+ Auto Parent IDs & Fee Ledger)</option>
                      <option value="STAFF">2. Faculty & Office Staff (Teachers / Reception)</option>
                      <option value="PARENTS">3. Parent Profiles & Student Linking</option>
                      <option value="MARKS">4. Bulk Exam Marks (Theory + Practical)</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadSampleCsv}
                    className="self-end bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs px-4 py-2.5 rounded-lg border border-slate-300 transition-colors"
                  >
                    ↓ Download {csvImportType} Template
                  </button>

                  <label className="self-end cursor-pointer bg-blue-950 hover:bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-xs transition-colors">
                    {importingCsv ? "Importing..." : `↑ Upload ${csvImportType} .CSV`}
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCsvFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {csvImportResult && (
                  <div className="animate-fade-up bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-emerald-900">
                        ✓ Imported {csvImportResult.imported_count} record(s) • Skipped{" "}
                        {csvImportResult.skipped_count}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCsvImportResult(null)}
                        className="text-emerald-800 font-bold hover:underline"
                      >
                        Close
                      </button>
                    </div>
                    {csvImportResult.imported?.length > 0 && (
                      <div className="max-h-36 overflow-y-auto bg-white rounded-lg border border-emerald-200 p-2.5 font-mono text-[11px] space-y-1">
                        {csvImportResult.imported.map((item, idx) => (
                          <div key={idx}>{JSON.stringify(item)}</div>
                        ))}
                      </div>
                    )}
                    {csvImportResult.skipped?.length > 0 && (
                      <div className="text-[11px] text-amber-900">
                        Skipped rows:{" "}
                        {csvImportResult.skipped
                          .map((s) => `Row ${s.row} (${s.reason})`)
                          .join(" • ")}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Enrolled Student Directory: Class Transfer, Principal Fee Governance & Certificates */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                      STUDENT RECORDS, PRINCIPAL FEE GOVERNANCE & CERTIFICATES
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      Enrolled Directory ({classFilteredStudents.length} Students)
                    </h3>
                  </div>
                  {!isPrincipal && (
                    <span className="text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-full">
                      Fee & Recommendation Discounts: Principal Access Only
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200 sticky top-0">
                      <tr>
                        <th className="px-6 py-3">Admission No</th>
                        <th className="px-6 py-3">Student Name</th>
                        <th className="px-6 py-3">Parent ID</th>
                        <th className="px-6 py-3">Transfer Class / Stream</th>
                        <th className="px-6 py-3 text-right">Actions & Certificates</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {classFilteredStudents.map((st) => (
                        <tr key={st.student_id} className="hover:bg-slate-50">
                          <td className="px-6 py-3 font-mono text-xs font-bold text-blue-900">
                            {st.admission_no}
                          </td>
                          <td className="px-6 py-3 font-semibold text-slate-900">
                            {st.student_name}
                          </td>
                          <td className="px-6 py-3 font-mono text-xs text-slate-500">
                            {st.parent_login_id}
                          </td>
                          <td className="px-6 py-3">
                            <select
                              value={st.stream_id || ""}
                              onChange={async (e) => {
                                await fetch(
                                  `${API_BASE}/api/erp/students/${st.student_id}/class`,
                                  {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ stream_id: Number(e.target.value) }),
                                  }
                                );
                                showToast(`Updated class for ${st.student_name}`);
                                refreshDashboard();
                              }}
                              className="border border-slate-300 rounded-lg px-2 py-1 text-xs bg-white"
                            >
                              {dashboardData.classes?.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                  Grade {cls.grade} — {cls.stream_name} ({cls.section})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-3 text-right space-x-1.5 whitespace-nowrap">
                            {isPrincipal && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCustomFeeStudent(st);
                                  setCustomFeeForm({
                                    tuition_fee: 25000,
                                    exam_lab_fee: 3000,
                                    transport_fee: 0,
                                    concession: 0,
                                    recommended_by: "",
                                    remarks: "",
                                  });
                                }}
                                className="bg-amber-400 hover:bg-amber-500 text-blue-950 font-extrabold text-xs px-2.5 py-1.5 rounded-lg"
                              >
                                Fix Fee / Ref
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setCertType("BONAFIDE / STUDY CERTIFICATE");
                                setCertStudent(st);
                              }}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs px-2.5 py-1.5 rounded-lg"
                            >
                              Bonafide
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCertType("CONDUCT & CHARACTER CERTIFICATE");
                                setCertStudent(st);
                              }}
                              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs px-2.5 py-1.5 rounded-lg"
                            >
                              Conduct
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCertType("TRANSFER CERTIFICATE (TC)");
                                setCertStudent(st);
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-2.5 py-1.5 rounded-lg"
                            >
                              Print TC
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table></div>
                </div>
              </div>

              {/* Weekly Class Timetable Builder */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                      ACADEMIC SCHEDULER
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      Weekly Class Timetable Builder
                    </h3>
                  </div>

                  <form onSubmit={handleAddTimetableSlot} className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={ttForm.stream_id}
                      onChange={(e) => setTtForm({ ...ttForm, stream_id: e.target.value })}
                      className="border border-slate-300 bg-white rounded-lg px-2.5 py-2 font-semibold"
                    >
                      <option value="">Active / First Class...</option>
                      {dashboardData.classes?.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          Grade {cls.grade} — {cls.stream_name} ({cls.section})
                        </option>
                      ))}
                    </select>
                    <select
                      value={ttForm.day_of_week}
                      onChange={(e) => setTtForm({ ...ttForm, day_of_week: e.target.value })}
                      className="border border-slate-300 bg-white rounded-lg px-2.5 py-2 font-semibold"
                    >
                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <input
                      required
                      value={ttForm.period_slot}
                      onChange={(e) => setTtForm({ ...ttForm, period_slot: e.target.value })}
                      placeholder="09:00 AM - 09:45 AM"
                      className="border border-slate-300 bg-white rounded-lg px-2.5 py-2 w-40"
                    />
                    <input
                      required
                      value={ttForm.subject}
                      onChange={(e) => setTtForm({ ...ttForm, subject: e.target.value })}
                      placeholder="Subject"
                      className="border border-slate-300 bg-white rounded-lg px-2.5 py-2 w-32"
                    />
                    <input
                      required
                      value={ttForm.teacher_name}
                      onChange={(e) => setTtForm({ ...ttForm, teacher_name: e.target.value })}
                      placeholder="Faculty Name"
                      className="border border-slate-300 bg-white rounded-lg px-2.5 py-2 w-36"
                    />
                    <button
                      type="submit"
                      className="bg-blue-950 hover:bg-blue-900 text-white font-bold px-3.5 py-2 rounded-lg"
                    >
                      + Add Slot
                    </button>
                  </form>
                </div>

                {dashboardData.timetable?.length > 0 && (
                  <div className="overflow-x-auto max-h-64 overflow-y-auto">
                    <div className="erp-table-wrap"><table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-2.5">Class</th>
                          <th className="px-6 py-2.5">Day</th>
                          <th className="px-6 py-2.5">Timing</th>
                          <th className="px-6 py-2.5">Subject</th>
                          <th className="px-6 py-2.5">Faculty</th>
                          <th className="px-6 py-2.5 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dashboardData.timetable
                          .filter((t) =>
                            activeClassId === "ALL"
                              ? true
                              : String(t.stream_id) === String(activeClassId)
                          )
                          .map((t) => (
                            <tr key={t.id}>
                              <td className="px-6 py-2.5 font-semibold">
                                Grade {t.grade} ({t.stream_name}-{t.section})
                              </td>
                              <td className="px-6 py-2.5 font-bold text-blue-950">{t.day_of_week}</td>
                              <td className="px-6 py-2.5 font-mono">{t.period_slot}</td>
                              <td className="px-6 py-2.5">{t.subject}</td>
                              <td className="px-6 py-2.5 text-slate-500">{t.teacher_name}</td>
                              <td className="px-6 py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTimetableSlot(t.id)}
                                  className="text-red-600 hover:underline font-bold"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table></div>
                  </div>
                )}
              </div>

              {/* Fee Collection Counter */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-200 bg-amber-50/60 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                      ACCOUNTS & FEE DESK
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-lg">
                      Principal-Governed Fee Ledger & Instant Receipt Counter
                    </h3>
                  </div>

                  {isPrincipal ? (
                    <form onSubmit={handleAddFeeInstallment} className="flex flex-wrap items-center gap-2 text-xs">
                      <select
                        value={newFeeForm.student_id}
                        onChange={(e) => setNewFeeForm({ ...newFeeForm, student_id: e.target.value })}
                        className="border border-slate-300 bg-white rounded-lg px-2.5 py-2 font-semibold"
                      >
                        <option value="">Select Student...</option>
                        {classFilteredStudents.map((st) => (
                          <option key={st.student_id} value={st.student_id}>
                            {st.admission_no} — {st.student_name}
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        value={newFeeForm.installment_name}
                        onChange={(e) =>
                          setNewFeeForm({ ...newFeeForm, installment_name: e.target.value })
                        }
                        placeholder="Installment (e.g. Term 2 / Bus Fee)"
                        className="border border-slate-300 bg-white rounded-lg px-2.5 py-2"
                      />
                      <input
                        type="number"
                        required
                        value={newFeeForm.amount_due}
                        onChange={(e) =>
                          setNewFeeForm({ ...newFeeForm, amount_due: e.target.value })
                        }
                        className="w-24 border border-slate-300 bg-white rounded-lg px-2.5 py-2 font-semibold"
                      />
                      <button
                        type="submit"
                        className="bg-blue-950 hover:bg-blue-900 text-white font-bold px-3.5 py-2 rounded-lg"
                      >
                        + Add Fee (Principal)
                      </button>
                    </form>
                  ) : (
                    <span className="text-xs font-bold bg-white text-slate-700 border border-amber-300 px-3.5 py-2 rounded-xl">
                      Fee amounts & master recommendations locked by Principal • Counter open for collection
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3">Student</th>
                        <th className="px-6 py-3">Principal-Fixed Particulars</th>
                        <th className="px-6 py-3">Due</th>
                        <th className="px-6 py-3">Paid</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(dashboardData.all_fees || [])
                        .filter((f) =>
                          activeClassId === "ALL"
                            ? true
                            : String(f.stream_id) === String(activeClassId)
                        )
                        .map((fee) => (
                          <tr key={fee.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-3">
                              <div className="font-bold text-slate-900">{fee.student_name}</div>
                              <div className="font-mono text-[11px] text-slate-500">
                                {fee.admission_no} • Grade {fee.grade}
                              </div>
                            </td>
                            <td className="px-6 py-3 text-xs">{fee.installment_name}</td>
                            <td className="px-6 py-3 font-semibold">₹{fee.amount_due}</td>
                            <td className="px-6 py-3 font-semibold text-emerald-700">
                              ₹{fee.amount_paid}
                            </td>
                            <td className="px-6 py-3">
                              <span
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                  fee.status === "PAID"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-900"
                                }`}
                              >
                                {fee.status}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-right">
                              {fee.status === "PAID" ? (
                                <button
                                  type="button"
                                  onClick={() => setActiveReceipt(fee)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-lg"
                                >
                                  View Receipt ({fee.receipt_no})
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleCollectFee(fee)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-xs"
                                >
                                  Collect ₹{Number(fee.amount_due) - Number(fee.amount_paid)}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table></div>
                </div>
              </div>

              {/* Newly Generated Student & Parent Credentials Banner */}
              {enrolledReceipt && (
                <div className="animate-fade-up bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                      ✓ NEW STUDENT ENROLLED & PORTAL ACTIVATED
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900 mt-1">
                      {enrolledReceipt.student_name}
                    </h4>
                    <p className="text-xs text-slate-700 mt-1 font-mono">
                      Student ID: <b>{enrolledReceipt.admission_no}</b> • Parent ID:<b>{enrolledReceipt.parent_login_id}</b>
                      <b>{enrolledReceipt.parent_login}</b> • Password:{" "}
                      <b>{enrolledReceipt.default_password}</b>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnrolledReceipt(null)}
                    className="text-xs font-bold text-emerald-900 bg-emerald-200/70 hover:bg-emerald-200 px-3 py-1.5 rounded-lg"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Admission Inquiries Pipeline */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-blue-950">
                    Admission Inquiries Pipeline (Nursery to +2)
                  </span>
                  <span className="text-xs bg-blue-100 text-blue-900 font-bold px-3 py-1 rounded-full">
                    {dashboardData.inquiries?.length || 0} Leads
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3">Student Name</th>
                        <th className="px-6 py-3">Grade / Stream</th>
                        <th className="px-6 py-3">Parent Phone</th>
                        <th className="px-6 py-3">Transport</th>
                        <th className="px-6 py-3">Status & Enrollment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dashboardData.inquiries?.map((inq) => (
                        <tr key={inq.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-3 font-medium">{inq.student_name}</td>
                          <td className="px-6 py-3">{inq.applying_grade}</td>
                          <td className="px-6 py-3">{inq.parent_phone}</td>
                          <td className="px-6 py-3">
                            {inq.transport_required ? "Yes" : "No"}
                          </td>
                          <td className="px-6 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={inq.status}
                                onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                                className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold bg-amber-50 text-amber-900 cursor-pointer"
                              >
                                <option value="NEW">NEW</option>
                                <option value="CONTACTED">CONTACTED</option>
                                <option value="ADMITTED">ADMITTED</option>
                                <option value="ENROLLED">ENROLLED</option>
                                <option value="CLOSED">CLOSED</option>
                              </select>

                              {inq.status !== "ENROLLED" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEnrollingId(enrollingId === inq.id ? null : inq.id);
                                    setEnrollClassId(
                                      String(dashboardData.classes?.[0]?.id || "")
                                    );
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1 rounded-lg shadow-xs transition-colors"
                                >
                                  {enrollingId === inq.id ? "Cancel" : "Enroll →"}
                                </button>
                              )}
                            </div>

                            {enrollingId === inq.id && (
                              <div className="animate-fade-up mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 min-w-[240px]">
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                                    Assign Class / Stream
                                  </label>
                                  <select
                                    value={enrollClassId}
                                    onChange={(e) => setEnrollClassId(e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-2 py-1 text-xs mt-0.5 bg-white"
                                  >
                                    {dashboardData.classes?.map((cls) => (
                                      <option key={cls.id} value={cls.id}>
                                        Grade {cls.grade} — {cls.stream_name} ({cls.section})
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                                    Initial Term 1 Fee (₹)
                                  </label>
                                  <input
                                    type="number"
                                    value={enrollFee}
                                    onChange={(e) => setEnrollFee(e.target.value)}
                                    className="w-full border border-slate-300 rounded-lg px-2 py-1 text-xs mt-0.5 bg-white"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleEnrollSubmit(inq.id)}
                                  className="w-full bg-blue-950 hover:bg-blue-900 text-white text-xs font-bold py-1.5 rounded-lg"
                                >
                                  Confirm & Generate IDs
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table></div>
                </div>
              </div>

              {/* Publish School Circular */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="font-bold text-blue-950 mb-4">
                  Publish New School Circular / Notice
                </h3>
                <form onSubmit={handleNoticeSubmit} className="grid sm:grid-cols-3 gap-4 text-sm">
                  <input
                    required
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    placeholder="Circular Headline"
                    className="sm:col-span-2 border border-slate-300 rounded-lg px-3 py-2"
                  />
                  <select
                    value={noticeForm.target_role}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, target_role: e.target.value })
                    }
                    className="border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="STUDENT">Students Only</option>
                    <option value="STUDENT">Student</option>
                    <option value="CLASS">Class</option>
                    <option value="PARENT">Parents Only</option>
                    <option value="TEACHER">Faculty Only</option>
                  </select>
                  <textarea
                    required
                    rows={2}
                    value={noticeForm.body}
                    onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })}
                    placeholder="Circular message details..."
                    className="sm:col-span-3 border border-slate-300 rounded-lg px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-3 bg-blue-950 hover:bg-blue-900 text-white font-bold py-2.5 rounded-lg transition-all"
                  >
                    Publish Circular Live
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* PRINCIPAL & ADMIN ONLY: USER ACCOUNTS, STATUS TOGGLE & 1-CLICK PASSWORD RESET */}
          {isSecurityAdmin && dashboardData?.all_users?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                    LEADERSHIP SECURITY CONTROL
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    User Accounts, Access Status & 1-Click Password Reset
                  </h3>
                </div>
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Search name, ID, or role..."
                  className="border border-slate-300 bg-white rounded-xl px-3.5 py-2 text-xs min-w-[230px]"
                />
              </div>

              <div className="overflow-x-auto max-h-80 overflow-y-auto">
                <div className="erp-table-wrap"><table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Full Name</th>
                      <th className="px-6 py-3">Login ID</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Security Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dashboardData.all_users
                      .filter((u) => {
                        const q = userSearchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          u.full_name.toLowerCase().includes(q) ||
                          u.login_id.toLowerCase().includes(q) ||
                          u.role.toLowerCase().includes(q)
                        );
                      })
                      .map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3">
                            <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full">
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-3 font-medium text-slate-900">{u.full_name}</td>
                          <td className="px-6 py-3 font-mono text-xs font-bold text-slate-700">
                            {u.login_id}
                          </td>
                          <td className="px-6 py-3">
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                u.is_active
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {u.is_active ? "ACTIVE" : "INACTIVE"}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => handleToggleUserActive(u)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg transition-colors"
                            >
                              {u.is_active ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdminResetPassword(u)}
                              className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs px-3 py-1.5 rounded-lg transition-colors"
                            >
                              Reset to School@123
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table></div>
              </div>
            </div>
          )}

          {/* Circulars & Notices */}
          {dashboardData?.notices?.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="font-bold text-blue-950 mb-4">School Circulars & Notices</h3>
              <div className="space-y-3">
                {dashboardData.notices.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-blue-200 transition-colors"
                  >
                    <div className="font-bold text-sm text-slate-900">{n.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      )}
    
            {/* Premium Floating WhatsApp Inquiry Button */}
      <a
        href="https://wa.me/916300331150?text=Hello%20Sai%20Excellent%20School%2C%20I%20would%20like%20to%20enquire%20about%20admissions."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Sai Excellent School on WhatsApp"
        className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] inline-flex items-center gap-2 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-md hover:bg-emerald-700 transition-colors truncate"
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


























