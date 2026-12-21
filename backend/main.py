import csv
import io
import os
from datetime import datetime, timedelta, timezone
from typing import List, Optional
import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, File, UploadFile, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_db

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "change-this-secret-key-in-production")
ALGORITHM = "HS256"
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app = FastAPI(title="K-12 & +2 School ERP API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in ALLOWED_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def ensure_principal_account():
    try:
        for conn in get_db():
            cur = conn.cursor()
            cur.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;")
            cur.execute("SELECT id, role, is_active FROM users WHERE LOWER(login_id) = 'principal01';")
            existing = cur.fetchone()
            pw_hash = bcrypt.hashpw(b"School@123", bcrypt.gensalt()).decode("utf-8")
            if not existing:
                cur.execute(
                    """
                    INSERT INTO users (role, full_name, login_id, password_hash, is_active)
                    VALUES ('PRINCIPAL', 'Dr. K. Srinivas (Principal)', 'principal01', %s, TRUE);
                    """,
                    (pw_hash,),
                )
            else:
                cur.execute(
                    """
                    UPDATE users
                    SET role = 'PRINCIPAL', password_hash = %s, is_active = TRUE
                    WHERE id = %s;
                    """,
                    (pw_hash, existing["id"]),
                )
            conn.commit()
            cur.close()
            print("✓ Principal account ready: principal01 / School@123")
    except Exception as exc:
        print(f"✗ Principal seed error: {exc}")


def require_principal_token(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid Authorization Bearer token. Please sign in again.",
        )
    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid session token.")

    if str(payload.get("role", "")).upper() != "PRINCIPAL":
        raise HTTPException(
            status_code=403,
            detail="Fee Governance Policy: Cryptographic PRINCIPAL token required to set fees or approve recommendations.",
        )
    return payload


class LoginRequest(BaseModel):
    login_id: str
    password: str
    role: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    user_id: int
    current_password: str
    new_password: str


class ForgotPasswordResetRequest(BaseModel):
    login_id: str
    full_name_hint: str
    new_password: str


class AdminResetPasswordRequest(BaseModel):
    target_user_id: int
    new_password: str = "School@123"


class ToggleUserActiveRequest(BaseModel):
    is_active: bool


class AdmissionInquiryRequest(BaseModel):
    student_name: str
    parent_phone: str
    applying_grade: str
    previous_school: Optional[str] = ""
    transport_required: bool = False


class InquiryStatusUpdate(BaseModel):
    status: str


class EnrollInquiryRequest(BaseModel):
    stream_id: int
    term1_fee: int = 25000


class FeeCreateRequest(BaseModel):
    student_id: int
    installment_name: str
    amount_due: int
    actor_role: str = ""


class StudentFeeCustomizeRequest(BaseModel):
    actor_role: str = ""
    installment_name: str = "Annual Fee (2026-27) — Principal Approved"
    tuition_fee: int
    exam_lab_fee: int = 0
    transport_fee: int = 0
    concession: int = 0
    recommended_by: str = ""
    remarks: str = ""


class FeeCollectRequest(BaseModel):
    amount_paid: int
    payment_mode: str = "UPI"


class ClassCreateRequest(BaseModel):
    grade: str
    stream_name: str
    section: str = "A"
    academic_year: str = "2026-27"


class StudentTransferRequest(BaseModel):
    stream_id: int


class TimetableEntryRequest(BaseModel):
    stream_id: int
    day_of_week: str
    period_slot: str
    subject: str
    teacher_name: str


class AttendanceEntryRequest(BaseModel):
    student_id: int
    attendance_date: str
    subject: str
    status: str
    marked_by: int


class SingleAttendanceRow(BaseModel):
    student_id: int
    status: str


class BulkAttendanceRequest(BaseModel):
    attendance_date: str
    subject: str
    marked_by: int
    records: List[SingleAttendanceRow]


class SingleMarkRow(BaseModel):
    student_id: int
    theory_marks: int
    practical_marks: int = 0
    max_marks: int = 100


class BulkMarksRequest(BaseModel):
    exam_name: str
    subject: str
    records: List[SingleMarkRow]


class NoticeCreateRequest(BaseModel):
    title: str
    body: str
    target_role: str = "ALL"


@app.get("/")
def health_check():
    return {"status": "Nursery to +2 School ERP API is running"}


@app.get("/api/public/notices")
def get_public_notices(db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "SELECT id, title, body, published_at FROM notices WHERE target_role = 'ALL' ORDER BY published_at DESC LIMIT 6;"
    )
    rows = cur.fetchall()
    cur.close()
    return rows


@app.post("/api/auth/login")
def login(payload: LoginRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "SELECT id, role, full_name, login_id, password_hash, is_active FROM users WHERE LOWER(login_id) = LOWER(%s)",
        (payload.login_id.strip(),),
    )
    user = cur.fetchone()
    cur.close()

    if not user or not bcrypt.checkpw(
        payload.password.encode("utf-8"), user["password_hash"].encode("utf-8")
    ):
        raise HTTPException(status_code=401, detail="Invalid Login ID or Password")

    if not user["is_active"]:
        raise HTTPException(status_code=403, detail="Account is inactive. Contact school office.")

    token = jwt.encode(
        {
            "sub": str(user["id"]),
            "role": user["role"],
            "name": user["full_name"],
            "exp": datetime.now(timezone.utc) + timedelta(hours=12),
        },
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "role": user["role"],
            "full_name": user["full_name"],
            "login_id": user["login_id"],
        },
    }


@app.post("/api/auth/change-password")
def change_password(payload: ChangePasswordRequest, db=Depends(get_db)):
    if len(payload.new_password.strip()) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")

    cur = db.cursor()
    cur.execute("SELECT id, password_hash FROM users WHERE id = %s;", (payload.user_id,))
    user = cur.fetchone()
    if not user or not bcrypt.checkpw(
        payload.current_password.encode("utf-8"), user["password_hash"].encode("utf-8")
    ):
        cur.close()
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    new_hash = bcrypt.hashpw(payload.new_password.strip().encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute("UPDATE users SET password_hash = %s WHERE id = %s;", (new_hash, payload.user_id))
    db.commit()
    cur.close()
    return {"message": "Password updated successfully"}


@app.post("/api/auth/forgot-password")
def forgot_password_recovery(payload: ForgotPasswordResetRequest, db=Depends(get_db)):
    if len(payload.new_password.strip()) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")

    cur = db.cursor()
    cur.execute(
        "SELECT id, full_name, login_id FROM users WHERE LOWER(login_id) = LOWER(%s) AND is_active = TRUE;",
        (payload.login_id.strip(),),
    )
    user = cur.fetchone()
    if not user:
        cur.close()
        raise HTTPException(status_code=404, detail="Active Login ID not found")

    hint = payload.full_name_hint.strip().lower()
    if len(hint) < 3 or hint not in user["full_name"].lower():
        cur.close()
        raise HTTPException(
            status_code=401,
            detail="Verification failed: Name or registered mobile does not match our records",
        )

    new_hash = bcrypt.hashpw(payload.new_password.strip().encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute("UPDATE users SET password_hash = %s WHERE id = %s;", (new_hash, user["id"]))
    db.commit()
    cur.close()
    return {"message": f"Password updated for {user['login_id']}"}


@app.post("/api/admin/reset-password")
def admin_reset_password(payload: AdminResetPasswordRequest, db=Depends(get_db)):
    if len(payload.new_password.strip()) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    cur = db.cursor()
    new_hash = bcrypt.hashpw(payload.new_password.strip().encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute(
        "UPDATE users SET password_hash = %s WHERE id = %s RETURNING id, full_name, login_id;",
        (new_hash, payload.target_user_id),
    )
    updated = cur.fetchone()
    db.commit()
    cur.close()
    if not updated:
        raise HTTPException(status_code=404, detail="User account not found")
    return {
        "message": f"Password reset for {updated['full_name']} ({updated['login_id']})",
        "login_id": updated["login_id"],
    }


@app.patch("/api/admin/users/{target_user_id}/status")
def toggle_user_status(target_user_id: int, payload: ToggleUserActiveRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "UPDATE users SET is_active = %s WHERE id = %s RETURNING id, is_active;",
        (payload.is_active, target_user_id),
    )
    updated = cur.fetchone()
    db.commit()
    cur.close()
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return updated


@app.post("/api/admissions")
def create_admission_inquiry(payload: AdmissionInquiryRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO admission_inquiries (student_name, parent_phone, applying_grade, previous_school, transport_required)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id, submitted_at;
        """,
        (
            payload.student_name.strip(),
            payload.parent_phone.strip(),
            payload.applying_grade.strip(),
            (payload.previous_school or "").strip(),
            payload.transport_required,
        ),
    )
    created = cur.fetchone()
    db.commit()
    cur.close()
    return {"message": "Admission inquiry saved", "inquiry_id": created["id"]}


@app.patch("/api/admissions/{inquiry_id}")
def update_admission_status(inquiry_id: int, payload: InquiryStatusUpdate, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "UPDATE admission_inquiries SET status = %s WHERE id = %s RETURNING id, status;",
        (payload.status.upper(), inquiry_id),
    )
    updated = cur.fetchone()
    db.commit()
    cur.close()
    if not updated:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    return updated


@app.post("/api/admissions/{inquiry_id}/enroll")
def enroll_admitted_student(inquiry_id: int, payload: EnrollInquiryRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "SELECT id, student_name, parent_phone, applying_grade, status FROM admission_inquiries WHERE id = %s;",
        (inquiry_id,),
    )
    inq = cur.fetchone()
    if not inq:
        cur.close()
        raise HTTPException(status_code=404, detail="Admission inquiry not found")

    cur.execute("SELECT id, grade, stream_name FROM streams WHERE id = %s;", (payload.stream_id,))
    stream = cur.fetchone()
    if not stream:
        cur.close()
        raise HTTPException(status_code=404, detail="Selected class/stream not found")

    cur.execute("SELECT COALESCE(MAX(id), 100) + 1 AS next_seq FROM students;")
    seq = 100 + cur.fetchone()["next_seq"]
    clean_stream = "".join(ch for ch in stream["stream_name"].upper() if ch.isalnum())[:4] or "GEN"
    admission_no = f"2026{clean_stream}{seq}"
    parent_login = f"parent{seq}"
    default_pw_hash = bcrypt.hashpw(b"School@123", bcrypt.gensalt()).decode("utf-8")

    cur.execute(
        """
        INSERT INTO users (role, full_name, login_id, password_hash, is_active)
        VALUES ('STUDENT', %s, %s, %s, TRUE)
        RETURNING id;
        """,
        (inq["student_name"], admission_no, default_pw_hash),
    )
    student_user_id = cur.fetchone()["id"]

    cur.execute(
        """
        INSERT INTO users (role, full_name, login_id, password_hash, is_active)
        VALUES ('PARENT', %s, %s, %s, TRUE)
        RETURNING id;
        """,
        (f"Parent of {inq['student_name']} ({inq['parent_phone']})", parent_login, default_pw_hash),
    )
    parent_user_id = cur.fetchone()["id"]

    cur.execute(
        """
        INSERT INTO students (user_id, parent_user_id, admission_no, roll_no, stream_id)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id;
        """,
        (student_user_id, parent_user_id, admission_no, str(seq), payload.stream_id),
    )
    new_student_id = cur.fetchone()["id"]

    cur.execute(
        """
        INSERT INTO fee_payments (student_id, installment_name, amount_due, amount_paid, receipt_no, status)
        VALUES (%s, 'Term 1 Tuition Fee (2026-27)', %s, 0, NULL, 'PENDING');
        """,
        (new_student_id, payload.term1_fee),
    )

    cur.execute("UPDATE admission_inquiries SET status = 'ENROLLED' WHERE id = %s;", (inquiry_id,))

    db.commit()
    cur.close()
    return {
        "message": "Student enrolled successfully",
        "student_name": inq["student_name"],
        "admission_no": admission_no,
        "parent_login": parent_login,
        "default_password": "School@123",
    }


@app.patch("/api/erp/students/{student_id}/class")
def transfer_student_class(student_id: int, payload: StudentTransferRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "UPDATE students SET stream_id = %s WHERE id = %s RETURNING id;",
        (payload.stream_id, student_id),
    )
    updated = cur.fetchone()
    db.commit()
    cur.close()
    if not updated:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"message": "Student class/stream updated"}


@app.post("/api/erp/students/{student_id}/customize-fee")
def customize_student_fee(
    student_id: int,
    payload: StudentFeeCustomizeRequest,
    principal=Depends(require_principal_token),
    db=Depends(get_db),
):
    final_due = max(
        0,
        int(payload.tuition_fee)
        + int(payload.exam_lab_fee)
        + int(payload.transport_fee)
        - int(payload.concession),
    )
    meta_parts = []
    if payload.recommended_by.strip():
        meta_parts.append(f"Ref/Master: {payload.recommended_by.strip()}")
    if int(payload.concession) > 0:
        meta_parts.append(f"Concession: ₹{int(payload.concession)}")
    if payload.remarks.strip():
        meta_parts.append(payload.remarks.strip())

    label = payload.installment_name.strip()
    if meta_parts:
        label = f"{label} [{' | '.join(meta_parts)}]"

    cur = db.cursor()
    cur.execute(
        "SELECT id, amount_paid FROM fee_payments WHERE student_id = %s ORDER BY id ASC LIMIT 1;",
        (student_id,),
    )
    existing = cur.fetchone()
    if existing:
        paid = int(existing["amount_paid"] or 0)
        status = "PAID" if paid >= final_due else ("PARTIAL" if paid > 0 else "PENDING")
        cur.execute(
            """
            UPDATE fee_payments
            SET installment_name = %s, amount_due = %s, status = %s
            WHERE id = %s;
            """,
            (label, final_due, status, existing["id"]),
        )
    else:
        cur.execute(
            """
            INSERT INTO fee_payments (student_id, installment_name, amount_due, amount_paid, receipt_no, status)
            VALUES (%s, %s, %s, 0, NULL, 'PENDING');
            """,
            (student_id, label, final_due),
        )

    db.commit()
    cur.close()
    return {
        "message": f"Individual student fee locked by {principal.get('name', 'Principal')}",
        "final_due": final_due,
    }


@app.post("/api/erp/students/import-csv")
async def import_students_csv(file: UploadFile = File(...), db=Depends(get_db)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    raw_bytes = await file.read()
    text = raw_bytes.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    required_cols = {"student_name", "parent_phone", "grade", "stream_name"}
    if not reader.fieldnames or not required_cols.issubset(
        {col.strip().lower() for col in reader.fieldnames}
    ):
        raise HTTPException(
            status_code=400,
            detail="CSV must include columns: student_name, parent_phone, grade, stream_name (optional: section, term1_fee)",
        )

    cur = db.cursor()
    default_pw_hash = bcrypt.hashpw(b"School@123", bcrypt.gensalt()).decode("utf-8")

    imported = []
    skipped = []

    for row_num, raw_row in enumerate(reader, start=2):
        row = {k.strip().lower(): (v or "").strip() for k, v in raw_row.items() if k}
        name = row.get("student_name", "")
        phone = row.get("parent_phone", "")
        grade = row.get("grade", "")
        stream_name = row.get("stream_name", "")
        section = (row.get("section") or "A").upper()
        term1_fee = int(float(row.get("term1_fee") or 25000))

        if not name or not grade or not stream_name:
            skipped.append({"row": row_num, "reason": "Missing student_name, grade, or stream_name"})
            continue

        cur.execute(
            """
            SELECT id FROM streams
            WHERE LOWER(grade) = LOWER(%s) AND LOWER(stream_name) = LOWER(%s) AND UPPER(section) = %s
            LIMIT 1;
            """,
            (grade, stream_name, section),
        )
        stream = cur.fetchone()
        if stream:
            stream_id = stream["id"]
        else:
            cur.execute(
                """
                INSERT INTO streams (grade, stream_name, section, academic_year)
                VALUES (%s, %s, %s, '2026-27')
                RETURNING id;
                """,
                (grade, stream_name, section),
            )
            stream_id = cur.fetchone()["id"]

        cur.execute(
            """
            SELECT s.admission_no FROM students s
            JOIN users u ON s.user_id = u.id
            JOIN users pu ON s.parent_user_id = pu.id
            WHERE LOWER(u.full_name) = LOWER(%s) AND pu.full_name LIKE %s
            LIMIT 1;
            """,
            (name, f"%{phone}%"),
        )
        dup = cur.fetchone()
        if dup:
            skipped.append({"row": row_num, "reason": f"Already enrolled ({dup['admission_no']})"})
            continue

        cur.execute("SELECT COALESCE(MAX(id), 100) + 1 AS next_seq FROM students;")
        seq = 100 + cur.fetchone()["next_seq"]
        clean_stream = "".join(ch for ch in stream_name.upper() if ch.isalnum())[:4] or "GEN"
        admission_no = f"2026{clean_stream}{seq}"
        parent_login = f"parent{seq}"

        cur.execute(
            """
            INSERT INTO users (role, full_name, login_id, password_hash, is_active)
            VALUES ('STUDENT', %s, %s, %s, TRUE)
            RETURNING id;
            """,
            (name, admission_no, default_pw_hash),
        )
        student_user_id = cur.fetchone()["id"]

        cur.execute(
            """
            INSERT INTO users (role, full_name, login_id, password_hash, is_active)
            VALUES ('PARENT', %s, %s, %s, TRUE)
            RETURNING id;
            """,
            (f"Parent of {name} ({phone})", parent_login, default_pw_hash),
        )
        parent_user_id = cur.fetchone()["id"]

        cur.execute(
            """
            INSERT INTO students (user_id, parent_user_id, admission_no, roll_no, stream_id)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id;
            """,
            (student_user_id, parent_user_id, admission_no, str(seq), stream_id),
        )
        new_student_id = cur.fetchone()["id"]

        cur.execute(
            """
            INSERT INTO fee_payments (student_id, installment_name, amount_due, amount_paid, receipt_no, status)
            VALUES (%s, 'Term 1 Tuition Fee (2026-27)', %s, 0, NULL, 'PENDING');
            """,
            (new_student_id, term1_fee),
        )

        imported.append(
            {
                "student_name": name,
                "admission_no": admission_no,
                "parent_login": parent_login,
                "class": f"Grade {grade} - {stream_name} ({section})",
            }
        )

    db.commit()
    cur.close()
    return {
        "imported_count": len(imported),
        "skipped_count": len(skipped),
        "imported": imported,
        "skipped": skipped,
    }


@app.post("/api/erp/staff/import-csv")
async def import_staff_csv(file: UploadFile = File(...), db=Depends(get_db)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    raw_bytes = await file.read()
    text = raw_bytes.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    required_cols = {"full_name", "login_id"}
    if not reader.fieldnames or not required_cols.issubset(
        {col.strip().lower() for col in reader.fieldnames}
    ):
        raise HTTPException(
            status_code=400,
            detail="CSV must include columns: full_name, login_id (optional: role, password)",
        )

    cur = db.cursor()
    imported = []
    skipped = []

    for row_num, raw_row in enumerate(reader, start=2):
        row = {k.strip().lower(): (v or "").strip() for k, v in raw_row.items() if k}
        full_name = row.get("full_name", "")
        login_id = row.get("login_id", "")
        role = (row.get("role") or "TEACHER").upper()
        raw_pw = row.get("password") or "School@123"

        if role not in ("TEACHER", "RECEPTION", "ADMIN", "PRINCIPAL"):
            role = "TEACHER"

        if not full_name or not login_id:
            skipped.append({"row": row_num, "reason": "Missing full_name or login_id"})
            continue

        cur.execute("SELECT id FROM users WHERE LOWER(login_id) = LOWER(%s);", (login_id,))
        if cur.fetchone():
            skipped.append({"row": row_num, "reason": f"Login ID '{login_id}' already exists"})
            continue

        pw_hash = bcrypt.hashpw(raw_pw.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
        cur.execute(
            """
            INSERT INTO users (role, full_name, login_id, password_hash, is_active)
            VALUES (%s, %s, %s, %s, TRUE)
            RETURNING id;
            """,
            (role, full_name, login_id, pw_hash),
        )
        imported.append({"full_name": full_name, "login_id": login_id, "role": role})

    db.commit()
    cur.close()
    return {
        "imported_count": len(imported),
        "skipped_count": len(skipped),
        "imported": imported,
        "skipped": skipped,
    }


@app.post("/api/erp/parents/import-csv")
async def import_parents_csv(file: UploadFile = File(...), db=Depends(get_db)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    raw_bytes = await file.read()
    text = raw_bytes.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    required_cols = {"student_admission_no", "parent_name", "parent_login_id"}
    if not reader.fieldnames or not required_cols.issubset(
        {col.strip().lower() for col in reader.fieldnames}
    ):
        raise HTTPException(
            status_code=400,
            detail="CSV must include columns: student_admission_no, parent_name, parent_login_id (optional: parent_phone, password)",
        )

    cur = db.cursor()
    updated = []
    skipped = []

    for row_num, raw_row in enumerate(reader, start=2):
        row = {k.strip().lower(): (v or "").strip() for k, v in raw_row.items() if k}
        adm_no = row.get("student_admission_no", "")
        parent_name = row.get("parent_name", "")
        parent_login = row.get("parent_login_id", "")
        phone = row.get("parent_phone", "")
        raw_pw = row.get("password") or "School@123"

        if not adm_no or not parent_name or not parent_login:
            skipped.append({"row": row_num, "reason": "Missing student_admission_no, parent_name, or parent_login_id"})
            continue

        cur.execute("SELECT id, parent_user_id FROM students WHERE LOWER(admission_no) = LOWER(%s);", (adm_no,))
        student = cur.fetchone()
        if not student:
            skipped.append({"row": row_num, "reason": f"Student '{adm_no}' not found"})
            continue

        display_name = f"{parent_name} ({phone})" if phone else parent_name
        pw_hash = bcrypt.hashpw(raw_pw.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

        cur.execute("SELECT id FROM users WHERE LOWER(login_id) = LOWER(%s);", (parent_login,))
        existing_parent = cur.fetchone()

        if existing_parent:
            parent_id = existing_parent["id"]
            cur.execute("UPDATE users SET full_name = %s WHERE id = %s;", (display_name, parent_id))
        else:
            cur.execute(
                """
                INSERT INTO users (role, full_name, login_id, password_hash, is_active)
                VALUES ('PARENT', %s, %s, %s, TRUE)
                RETURNING id;
                """,
                (display_name, parent_login, pw_hash),
            )
            parent_id = cur.fetchone()["id"]

        cur.execute("UPDATE students SET parent_user_id = %s WHERE id = %s;", (parent_id, student["id"]))
        updated.append({"student_admission_no": adm_no, "parent_name": display_name, "parent_login_id": parent_login})

    db.commit()
    cur.close()
    return {
        "imported_count": len(updated),
        "skipped_count": len(skipped),
        "imported": updated,
        "skipped": skipped,
    }


@app.post("/api/erp/marks/import-csv")
async def import_marks_csv(file: UploadFile = File(...), db=Depends(get_db)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    raw_bytes = await file.read()
    text = raw_bytes.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    required_cols = {"admission_no", "exam_name", "subject", "theory_marks"}
    if not reader.fieldnames or not required_cols.issubset(
        {col.strip().lower() for col in reader.fieldnames}
    ):
        raise HTTPException(
            status_code=400,
            detail="CSV must include columns: admission_no, exam_name, subject, theory_marks (optional: practical_marks, max_marks)",
        )

    cur = db.cursor()
    saved = []
    skipped = []

    for row_num, raw_row in enumerate(reader, start=2):
        row = {k.strip().lower(): (v or "").strip() for k, v in raw_row.items() if k}
        adm_no = row.get("admission_no", "")
        exam_name = row.get("exam_name", "")
        subject = row.get("subject", "")

        if not adm_no or not exam_name or not subject:
            skipped.append({"row": row_num, "reason": "Missing admission_no, exam_name, or subject"})
            continue

        cur.execute("SELECT id FROM students WHERE LOWER(admission_no) = LOWER(%s);", (adm_no,))
        student = cur.fetchone()
        if not student:
            skipped.append({"row": row_num, "reason": f"Admission No '{adm_no}' not found"})
            continue

        theory = int(float(row.get("theory_marks") or 0))
        practical = int(float(row.get("practical_marks") or 0))
        max_marks = int(float(row.get("max_marks") or 100))

        cur.execute(
            """
            SELECT id FROM exams_marks
            WHERE student_id = %s AND LOWER(exam_name) = LOWER(%s) AND LOWER(subject) = LOWER(%s)
            LIMIT 1;
            """,
            (student["id"], exam_name, subject),
        )
        existing = cur.fetchone()
        if existing:
            cur.execute(
                """
                UPDATE exams_marks
                SET theory_marks = %s, practical_marks = %s, max_marks = %s
                WHERE id = %s;
                """,
                (theory, practical, max_marks, existing["id"]),
            )
        else:
            cur.execute(
                """
                INSERT INTO exams_marks (student_id, exam_name, subject, theory_marks, practical_marks, max_marks)
                VALUES (%s, %s, %s, %s, %s, %s);
                """,
                (student["id"], exam_name, subject, theory, practical, max_marks),
            )
        saved.append({"admission_no": adm_no, "exam_name": exam_name, "subject": subject, "total": theory + practical})

    db.commit()
    cur.close()
    return {
        "imported_count": len(saved),
        "skipped_count": len(skipped),
        "imported": saved,
        "skipped": skipped,
    }


@app.post("/api/erp/fees")
def add_fee_installment(
    payload: FeeCreateRequest,
    principal=Depends(require_principal_token),
    db=Depends(get_db),
):
    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO fee_payments (student_id, installment_name, amount_due, amount_paid, receipt_no, status)
        VALUES (%s, %s, %s, 0, NULL, 'PENDING')
        RETURNING id;
        """,
        (payload.student_id, payload.installment_name.strip(), payload.amount_due),
    )
    created = cur.fetchone()
    db.commit()
    cur.close()
    return {"message": "Fee installment added by Principal", "fee_id": created["id"]}


@app.post("/api/erp/fees/{fee_id}/collect")
def collect_fee_payment(fee_id: int, payload: FeeCollectRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        "SELECT id, student_id, installment_name, amount_due, amount_paid FROM fee_payments WHERE id = %s;",
        (fee_id,),
    )
    fee = cur.fetchone()
    if not fee:
        cur.close()
        raise HTTPException(status_code=404, detail="Fee record not found")

    new_paid = int(fee["amount_paid"] or 0) + int(payload.amount_paid)
    status = "PAID" if new_paid >= int(fee["amount_due"]) else "PARTIAL"
    receipt_no = f"RCP-2026-{1000 + fee_id}"

    cur.execute(
        """
        UPDATE fee_payments
        SET amount_paid = %s, receipt_no = %s, status = %s
        WHERE id = %s
        RETURNING id, installment_name, amount_due, amount_paid, receipt_no, status;
        """,
        (new_paid, receipt_no, status, fee_id),
    )
    updated = cur.fetchone()
    db.commit()
    cur.close()
    return updated


@app.post("/api/erp/classes")
def add_class_stream(payload: ClassCreateRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO streams (grade, stream_name, section, academic_year)
        VALUES (%s, %s, %s, %s)
        RETURNING id, grade, stream_name, section;
        """,
        (
            payload.grade.strip(),
            payload.stream_name.strip(),
            payload.section.strip().upper(),
            payload.academic_year.strip(),
        ),
    )
    created = cur.fetchone()
    db.commit()
    cur.close()
    return created


@app.post("/api/erp/timetable")
def add_timetable_slot(payload: TimetableEntryRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS class_timetables (
            id SERIAL PRIMARY KEY,
            stream_id INT REFERENCES streams(id) ON DELETE CASCADE,
            day_of_week VARCHAR(20) NOT NULL,
            period_slot VARCHAR(40) NOT NULL,
            subject VARCHAR(80) NOT NULL,
            teacher_name VARCHAR(100) NOT NULL
        );
        """
    )
    cur.execute(
        """
        INSERT INTO class_timetables (stream_id, day_of_week, period_slot, subject, teacher_name)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id;
        """,
        (
            payload.stream_id,
            payload.day_of_week.strip(),
            payload.period_slot.strip(),
            payload.subject.strip(),
            payload.teacher_name.strip(),
        ),
    )
    db.commit()
    cur.close()
    return {"message": "Timetable slot saved"}


@app.delete("/api/erp/timetable/{slot_id}")
def delete_timetable_slot(slot_id: int, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute("DELETE FROM class_timetables WHERE id = %s;", (slot_id,))
    db.commit()
    cur.close()
    return {"message": "Timetable slot removed"}


@app.post("/api/erp/attendance")
def mark_attendance(payload: AttendanceEntryRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO attendance (student_id, attendance_date, subject, status, marked_by)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id;
        """,
        (
            payload.student_id,
            payload.attendance_date,
            payload.subject.strip(),
            payload.status.upper(),
            payload.marked_by,
        ),
    )
    db.commit()
    cur.close()
    return {"message": "Attendance recorded"}


@app.post("/api/erp/attendance/bulk")
def mark_bulk_attendance(payload: BulkAttendanceRequest, db=Depends(get_db)):
    cur = db.cursor()
    subj = payload.subject.strip()

    for row in payload.records:
        cur.execute(
            """
            SELECT id FROM attendance
            WHERE student_id = %s AND attendance_date = %s AND LOWER(subject) = LOWER(%s)
            LIMIT 1;
            """,
            (row.student_id, payload.attendance_date, subj),
        )
        existing = cur.fetchone()
        if existing:
            cur.execute(
                """
                UPDATE attendance
                SET status = %s, marked_by = %s
                WHERE id = %s;
                """,
                (row.status.upper(), payload.marked_by, existing["id"]),
            )
        else:
            cur.execute(
                """
                INSERT INTO attendance (student_id, attendance_date, subject, status, marked_by)
                VALUES (%s, %s, %s, %s, %s);
                """,
                (row.student_id, payload.attendance_date, subj, row.status.upper(), payload.marked_by),
            )

    db.commit()
    cur.close()
    return {"message": f"Saved attendance for {len(payload.records)} students"}


@app.post("/api/erp/marks/bulk")
def save_bulk_marks(payload: BulkMarksRequest, db=Depends(get_db)):
    cur = db.cursor()
    exam = payload.exam_name.strip()
    subj = payload.subject.strip()

    for row in payload.records:
        cur.execute(
            """
            SELECT id FROM exams_marks
            WHERE student_id = %s AND LOWER(exam_name) = LOWER(%s) AND LOWER(subject) = LOWER(%s)
            LIMIT 1;
            """,
            (row.student_id, exam, subj),
        )
        existing = cur.fetchone()
        if existing:
            cur.execute(
                """
                UPDATE exams_marks
                SET theory_marks = %s, practical_marks = %s, max_marks = %s
                WHERE id = %s;
                """,
                (row.theory_marks, row.practical_marks, row.max_marks, existing["id"]),
            )
        else:
            cur.execute(
                """
                INSERT INTO exams_marks (student_id, exam_name, subject, theory_marks, practical_marks, max_marks)
                VALUES (%s, %s, %s, %s, %s, %s);
                """,
                (row.student_id, exam, subj, row.theory_marks, row.practical_marks, row.max_marks),
            )

    db.commit()
    cur.close()
    return {"message": f"Updated {len(payload.records)} student mark records"}


@app.post("/api/erp/notices")
def publish_notice(payload: NoticeCreateRequest, db=Depends(get_db)):
    cur = db.cursor()
    cur.execute(
        """
        INSERT INTO notices (title, body, target_role)
        VALUES (%s, %s, %s)
        RETURNING id;
        """,
        (payload.title.strip(), payload.body.strip(), payload.target_role.upper()),
    )
    db.commit()
    cur.close()
    return {"message": "Notice published"}


@app.get("/api/erp/dashboard/{role}/{user_id}")
def get_role_dashboard(role: str, user_id: int, db=Depends(get_db)):
    cur = db.cursor()
    role = role.upper()

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS class_timetables (
            id SERIAL PRIMARY KEY,
            stream_id INT REFERENCES streams(id) ON DELETE CASCADE,
            day_of_week VARCHAR(20) NOT NULL,
            period_slot VARCHAR(40) NOT NULL,
            subject VARCHAR(80) NOT NULL,
            teacher_name VARCHAR(100) NOT NULL
        );
        """
    )
    db.commit()

    cur.execute(
        "SELECT id, title, body, target_role, published_at FROM notices WHERE target_role IN ('ALL', %s) ORDER BY published_at DESC;",
        (role,),
    )
    notices = cur.fetchall()

    if role in ("STUDENT", "PARENT"):
        filter_col = "s.user_id" if role == "STUDENT" else "s.parent_user_id"
        cur.execute(
            f"""
            SELECT s.id AS student_id, s.admission_no, s.roll_no, s.stream_id,
                   u.full_name AS student_name,
                   st.grade, st.stream_name, st.section, st.academic_year
            FROM students s
            JOIN users u ON s.user_id = u.id
            LEFT JOIN streams st ON s.stream_id = st.id
            WHERE {filter_col} = %s
            LIMIT 1;
            """,
            (user_id,),
        )
        student = cur.fetchone()
        if not student:
            cur.close()
            return {"notices": notices, "student": None}

        sid = student["student_id"]
        cur.execute(
            "SELECT attendance_date, subject, status FROM attendance WHERE student_id = %s ORDER BY attendance_date DESC, id DESC;",
            (sid,),
        )
        attendance = cur.fetchall()

        cur.execute(
            "SELECT exam_name, subject, theory_marks, practical_marks, max_marks FROM exams_marks WHERE student_id = %s ORDER BY id DESC;",
            (sid,),
        )
        marks = cur.fetchall()

        cur.execute(
            "SELECT installment_name, amount_due, amount_paid, receipt_no, status FROM fee_payments WHERE student_id = %s ORDER BY id;",
            (sid,),
        )
        fees = cur.fetchall()

        cur.execute(
            """
            SELECT day_of_week, period_slot, subject, teacher_name
            FROM class_timetables
            WHERE stream_id = %s
            ORDER BY id;
            """,
            (student["stream_id"],),
        )
        timetable = cur.fetchall()

        cur.close()
        return {
            "student": student,
            "attendance": attendance,
            "marks": marks,
            "fees": fees,
            "timetable": timetable,
            "notices": notices,
        }

    # STAFF (TEACHER / RECEPTION / ADMIN / PRINCIPAL)
    cur.execute("SELECT id, grade, stream_name, section, academic_year FROM streams ORDER BY id;")
    classes_list = cur.fetchall()

    cur.execute(
        """
        SELECT s.id AS student_id, s.admission_no, s.stream_id,
               u.full_name AS student_name,
               pu.login_id AS parent_login_id,
               st.grade, st.stream_name, st.section
        FROM students s
        JOIN users u ON s.user_id = u.id
        LEFT JOIN users pu ON s.parent_user_id = pu.id
        LEFT JOIN streams st ON s.stream_id = st.id
        ORDER BY s.id;
        """
    )
    students_list = cur.fetchall()

    cur.execute(
        "SELECT student_id, exam_name, subject, theory_marks, practical_marks, max_marks FROM exams_marks ORDER BY id DESC;"
    )
    all_marks = cur.fetchall()

    cur.execute(
        """
        SELECT f.id, f.student_id, f.installment_name, f.amount_due, f.amount_paid, f.receipt_no, f.status,
               s.admission_no, s.stream_id, u.full_name AS student_name, st.grade, st.stream_name
        FROM fee_payments f
        JOIN students s ON f.student_id = s.id
        JOIN users u ON s.user_id = u.id
        LEFT JOIN streams st ON s.stream_id = st.id
        ORDER BY f.id DESC;
        """
    )
    all_fees = cur.fetchall()

    cur.execute(
        """
        SELECT t.id, t.stream_id, t.day_of_week, t.period_slot, t.subject, t.teacher_name,
               st.grade, st.stream_name, st.section
        FROM class_timetables t
        JOIN streams st ON t.stream_id = st.id
        ORDER BY t.id DESC;
        """
    )
    timetable = cur.fetchall()

    cur.execute("SELECT * FROM admission_inquiries ORDER BY submitted_at DESC;")
    inquiries = cur.fetchall()

    all_users = []
    if role in ("ADMIN", "PRINCIPAL"):
        cur.execute("SELECT id, role, full_name, login_id, is_active FROM users ORDER BY role, id;")
        all_users = cur.fetchall()

    cur.close()
    return {
        "classes": classes_list,
        "students": students_list,
        "all_marks": all_marks,
        "all_fees": all_fees,
        "timetable": timetable,
        "inquiries": inquiries,
        "notices": notices,
        "all_users": all_users,
    }