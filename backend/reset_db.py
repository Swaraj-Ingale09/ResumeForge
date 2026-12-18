import os
import psycopg2

conn = psycopg2.connect(dbname="postgres", user="postgres", password=os.environ.get("DB_PASSWORD", "postgres"), host="localhost", port="5432")
conn.autocommit = True
cur = conn.cursor()
cur.execute("""
    SELECT pg_terminate_backend(pid) 
    FROM pg_stat_activity 
    WHERE datname = 'resumeforge' AND pid <> pg_backend_pid()
""")
cur.execute("DROP DATABASE IF EXISTS resumeforge")
cur.execute("CREATE DATABASE resumeforge")
print("Database recreated.")
conn.close()
