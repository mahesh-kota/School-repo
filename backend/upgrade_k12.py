import psycopg2

conn = psycopg2.connect(
    dbname="school_erp", user="postgres", password="@Mahesh739", host="localhost"
)
cur = conn.cursor()

# 1. Remove the old 11/12-only check constraint and ensure grade stores K-12 labels
cur.execute("ALTER TABLE streams DROP CONSTRAINT IF EXISTS streams_grade_check;")
cur.execute("ALTER TABLE streams ALTER COLUMN grade TYPE VARCHAR(20) USING grade::VARCHAR;")

# 2. Seed full Nursery to Class 12 (+2) grade levels in streams table
k12_levels = [
    ("Nursery", "Pre-Primary (Montessori)", "A", "2026-27"),
    ("LKG", "Pre-Primary (PP-I)", "A", "2026-27"),
    ("UKG", "Pre-Primary (PP-II)", "A", "2026-27"),
    ("5", "Primary School (General)", "A", "2026-27"),
    ("8", "Middle School (General)", "A", "2026-27"),
    ("10", "High School (SSC / CBSE)", "A", "2026-27"),
    ("11", "Senior Secondary — MPC", "A", "2026-27"),
    ("11", "Senior Secondary — BiPC", "A", "2026-27"),
    ("11", "Senior Secondary — MEC", "A", "2026-27"),
    ("11", "Senior Secondary — CEC", "A", "2026-27"),
    ("12", "Senior Secondary — BiPC", "A", "2026-27"),
    ("12", "Senior Secondary — MEC", "A", "2026-27"),
    ("12", "Senior Secondary — CEC", "A", "2026-27"),
]

for lvl in k12_levels:
    cur.execute("""
        INSERT INTO streams (grade, stream_name, section, academic_year)
        SELECT %s, %s, %s, %s
        WHERE NOT EXISTS (
            SELECT 1 FROM streams WHERE grade = %s AND stream_name = %s AND section = %s
        );
    """, (lvl[0], lvl[1], lvl[2], lvl[3], lvl[0], lvl[1], lvl[2]))

# 3. Create Admission Inquiries table (Nursery to +2)
cur.execute("""
    CREATE TABLE IF NOT EXISTS admission_inquiries (
        id SERIAL PRIMARY KEY,
        student_name VARCHAR(100) NOT NULL,
        parent_phone VARCHAR(20) NOT NULL,
        applying_grade VARCHAR(80) NOT NULL,
        previous_school VARCHAR(120),
        transport_required BOOLEAN DEFAULT FALSE,
        status VARCHAR(20) DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'ADMITTED', 'CLOSED')),
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
""")

# 4. Seed live attendance, marks, fees & notices for demo student 2026MPC101
cur.execute("SELECT id FROM students WHERE admission_no = '2026MPC101';")
stu_row = cur.fetchone()
cur.execute("SELECT id FROM users WHERE login_id = 'teacher01';")
tch_row = cur.fetchone()

if stu_row and tch_row:
    sid, tid = stu_row[0], tch_row[0]

    cur.execute("SELECT COUNT(*) FROM attendance WHERE student_id = %s;", (sid,))
    if cur.fetchone()[0] == 0:
        cur.executemany("""
            INSERT INTO attendance (student_id, attendance_date, subject, status, marked_by)
            VALUES (%s, %s, %s, %s, %s);
        """, [
            (sid, "2026-12-10", "Mathematics", "PRESENT", tid),
            (sid, "2026-12-11", "Physics", "PRESENT", tid),
            (sid, "2026-12-12", "Chemistry", "PRESENT", tid),
            (sid, "2026-12-13", "Computer Science", "PRESENT", tid),
            (sid, "2026-12-14", "English", "ABSENT", tid),
            (sid, "2026-12-15", "Physics", "PRESENT", tid),
        ])

    cur.execute("SELECT COUNT(*) FROM exams_marks WHERE student_id = %s;", (sid,))
    if cur.fetchone()[0] == 0:
        cur.executemany("""
            INSERT INTO exams_marks (student_id, exam_name, subject, theory_marks, practical_marks, max_marks)
            VALUES (%s, %s, %s, %s, %s, %s);
        """, [
            (sid, "Pre-Board / IPE Term 1", "Mathematics", 94, 0, 100),
            (sid, "Pre-Board / IPE Term 1", "Physics", 64, 28, 100),
            (sid, "Pre-Board / IPE Term 1", "Chemistry", 62, 29, 100),
            (sid, "Pre-Board / IPE Term 1", "Computer Science", 66, 30, 100),
            (sid, "Pre-Board / IPE Term 1", "English Core", 88, 0, 100),
        ])

    cur.execute("SELECT COUNT(*) FROM fee_payments WHERE student_id = %s;", (sid,))
    if cur.fetchone()[0] == 0:
        cur.executemany("""
            INSERT INTO fee_payments (student_id, installment_name, amount_due, amount_paid, payment_mode, transaction_id, receipt_no, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s);
        """, [
            (sid, "Term 1 Tuition & Lab Fee", 25000, 25000, "UPI", "UPI99812341", "RCP-2026-101", "PAID"),
            (sid, "Term 2 Tuition & Exam Fee", 22000, 0, None, None, None, "PENDING"),
        ])

cur.execute("SELECT COUNT(*) FROM notices;")
if cur.fetchone()[0] == 0:
    cur.executemany("""
        INSERT INTO notices (title, body, target_role)
        VALUES (%s, %s, %s);
    """, [
        ("Annual Sports & Cultural Fest (Nursery to Class 12)", "Inter-house events begin January 12, 2027. Parents of Pre-Primary & Primary students are invited to the morning showcase.", "ALL"),
        ("Class 10 SSC/CBSE & +2 Practical Schedule", "Pre-final hall tickets and Physics/Chemistry practical batch timings are now available in the ERP portal.", "STUDENT"),
    ])

conn.commit()
cur.close()
conn.close()
print("Nursery-to-12 grades, admission_inquiries table, and live ERP data ready!")
