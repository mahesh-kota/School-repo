import psycopg2

conn = psycopg2.connect(
    dbname="school_erp", user="postgres", password="@Mahesh739", host="localhost"
)
cur = conn.cursor()

# 1. Create Admission Inquiries table for public website leads
cur.execute("""
    CREATE TABLE IF NOT EXISTS admission_inquiries (
        id SERIAL PRIMARY KEY,
        student_name VARCHAR(100) NOT NULL,
        parent_phone VARCHAR(20) NOT NULL,
        preferred_stream VARCHAR(60) NOT NULL,
        previous_school VARCHAR(120),
        status VARCHAR(20) DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'ADMITTED', 'CLOSED')),
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
""")

# 2. Fetch Aarav Kumar's student_id and Ramesh Sharma's teacher_id
cur.execute("SELECT id FROM students WHERE admission_no = '2026MPC101';")
student_id = cur.fetchone()[0]

cur.execute("SELECT id FROM users WHERE login_id = 'teacher01';")
teacher_id = cur.fetchone()[0]

# 3. Seed Sample Attendance Records (if empty)
cur.execute("SELECT COUNT(*) FROM attendance WHERE student_id = %s;", (student_id,))
if cur.fetchone()[0] == 0:
    attendance_rows = [
        (student_id, "2026-12-10", "Mathematics", "PRESENT", teacher_id),
        (student_id, "2026-12-11", "Physics", "PRESENT", teacher_id),
        (student_id, "2026-12-12", "Chemistry", "PRESENT", teacher_id),
        (student_id, "2026-12-13", "Computer Science", "PRESENT", teacher_id),
        (student_id, "2026-12-14", "English", "ABSENT", teacher_id),
        (student_id, "2026-12-15", "Physics", "PRESENT", teacher_id),
    ]
    cur.executemany("""
        INSERT INTO attendance (student_id, attendance_date, subject, status, marked_by)
        VALUES (%s, %s, %s, %s, %s);
    """, attendance_rows)

# 4. Seed Sample +2 Mid-Term Exam Marks (if empty)
cur.execute("SELECT COUNT(*) FROM exams_marks WHERE student_id = %s;", (student_id,))
if cur.fetchone()[0] == 0:
    marks_rows = [
        (student_id, "Pre-Board Term 1", "Mathematics", 94, 0, 100),
        (student_id, "Pre-Board Term 1", "Physics", 64, 28, 100),
        (student_id, "Pre-Board Term 1", "Chemistry", 62, 29, 100),
        (student_id, "Pre-Board Term 1", "Computer Science", 66, 30, 100),
        (student_id, "Pre-Board Term 1", "English Core", 88, 0, 100),
    ]
    cur.executemany("""
        INSERT INTO exams_marks (student_id, exam_name, subject, theory_marks, practical_marks, max_marks)
        VALUES (%s, %s, %s, %s, %s, %s);
    """, marks_rows)

# 5. Seed Sample Fee Installments (if empty)
cur.execute("SELECT COUNT(*) FROM fee_payments WHERE student_id = %s;", (student_id,))
if cur.fetchone()[0] == 0:
    fee_rows = [
        (student_id, "Term 1 Tuition & Lab Fee", 25000, 25000, "UPI", "UPI99812341", "RCP-2026-101", "PAID"),
        (student_id, "Term 2 Tuition & Exam Fee", 22000, 0, None, None, None, "PENDING"),
    ]
    cur.executemany("""
        INSERT INTO fee_payments (student_id, installment_name, amount_due, amount_paid, payment_mode, transaction_id, receipt_no, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s);
    """, fee_rows)

# 6. Seed Sample Notices (if empty)
cur.execute("SELECT COUNT(*) FROM notices;")
if cur.fetchone()[0] == 0:
    cur.executemany("""
        INSERT INTO notices (title, body, target_role)
        VALUES (%s, %s, %s);
    """, [
        ("Class 12 Practical Board Schedule Released", "Physics & Chemistry external practical exams begin January 18, 2027. Lab records must be signed by January 10.", "ALL"),
        ("JEE Main Mock Test #4 This Saturday", "Mandatory CBT mock exam for all Grade 12 MPC students from 9:00 AM to 12:00 PM in Computer Lab 1.", "STUDENT"),
    ])

conn.commit()
cur.close()
conn.close()
print("Admission inquiries table & live academic records seeded successfully!")
