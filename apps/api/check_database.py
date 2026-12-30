from sqlalchemy import text
from database import engine

with engine.connect() as connection:
    result = connection.execute(text("SELECT 1"))
    value = result.scalar_one()

    print("Database connection successful!")
    print(f"Result: {value}")