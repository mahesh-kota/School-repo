import bcrypt
import psycopg2

conn = psycopg2.connect(
    dbname="school_erp", user="postgres", password="@Mahesh739", host="localhost"
)
cur = conn.cursor()

# 1. Allow RECEPTION role in users table
cur.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;")
cur.execute("""
    ALTER TABLE users ADD CONSTRAINT users_role_check
    CHECK (role IN ('STUDENT', 'PARENT', 'TEACHER', 'RECEPTION', 'ADMIN'));
""")

# 2. Create Reception Desk account (reception01 / School@123)
pw_hash = bcrypt.hashpw(b"School@123", bcrypt.gensalt()).decode("utf-8")
cur.execute("""
    INSERT INTO users (role, full_name, login_id, password_hash, is_active)
    SELECT 'RECEPTION', 'Front Office & Exam Cell Desk', 'reception01', %s, TRUE
    WHERE NOT EXISTS (SELECT 1 FROM users WHERE login_id = 'reception01');
""", (pw_hash,))

conn.commit()
cur.close()
conn.close()
print("Reception Desk account (reception01 / School@123) ready!")
