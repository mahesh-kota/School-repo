import bcrypt
import psycopg2

conn = psycopg2.connect(
    dbname="school_erp", user="postgres", password="@Mahesh739", host="localhost"
)
cur = conn.cursor()

cur.execute("""
    INSERT INTO streams (grade, stream_name, section, academic_year)
    VALUES ('12', 'Science (MPC)', 'A', '2026-27')
    ON CONFLICT DO NOTHING RETURNING id;
""")
row = cur.fetchone()
stream_id = row[0] if row else 1

hashed = bcrypt.hashpw(b"School@123", bcrypt.gensalt()).decode("utf-8")

users = [
    ("ADMIN", "Principal Admin", "admin01", "9876543210", "admin@school.edu.in", hashed),
    ("TEACHER", "Ramesh Sharma (Physics)", "teacher01", "9876543211", "ramesh@school.edu.in", hashed),
    ("STUDENT", "Aarav Kumar", "2026MPC101", "9876543212", "aarav@student.edu.in", hashed),
    ("PARENT", "Suresh Kumar", "parent101", "9876543213", "suresh@gmail.com", hashed),
]

for u in users:
    cur.execute("""
        INSERT INTO users (role, full_name, login_id, phone, email, password_hash)
        VALUES (%s, %s, %s, %s, %s, %s)
        ON CONFLICT (login_id) DO NOTHING;
    """, u)

cur.execute("SELECT id FROM users WHERE login_id = '2026MPC101';")
stu_user_id = cur.fetchone()[0]
cur.execute("SELECT id FROM users WHERE login_id = 'parent101';")
par_user_id = cur.fetchone()[0]

cur.execute("""
    INSERT INTO students (admission_no, user_id, parent_user_id, stream_id, roll_no)
    VALUES ('2026MPC101', %s, %s, %s, 101)
    ON CONFLICT (admission_no) DO NOTHING;
""", (stu_user_id, par_user_id, stream_id))

conn.commit()
cur.close()
conn.close()
print("Seed complete! Login IDs: admin01, teacher01, 2026MPC101, parent101 | Password: School@123")
