import mysql.connector
from dotenv import load_dotenv
import os
from contextlib import contextmanager

load_dotenv()
db_host = os.getenv("DB_HOST")
db_user = os.getenv("DB_USER")
db_password = os.getenv("DB_PASSWORD")
db_database = os.getenv("DB_DATABASE")

try:
    db_socket = os.getenv("DB_SOCKET")
    pool_config = dict(
        pool_name="cs348_pool",
        pool_size=5,
        pool_reset_session=True,
        user=db_user,
        password=db_password,
        database=db_database,
        use_pure=True,
    )
    if db_socket:
        pool_config["unix_socket"] = db_socket
    else:
        pool_config["host"] = db_host
    db_pool = mysql.connector.pooling.MySQLConnectionPool(**pool_config)
except Exception as e:
    print(f"Failed to create MySQL connection pool: {e}")

@contextmanager
def get_cursor(commit: bool = False):
    cnx = db_pool.get_connection()
    cursor = cnx.cursor()
    try:
        yield cursor
        if commit:
            cnx.commit()
    except:
        cnx.rollback()
        raise
    finally:
        cursor.close()
        cnx.close()