from fastapi import FastAPI, Request
from pydantic import BaseModel
import os
import psycopg2
import openai  # works with Groq API
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Database connection
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/flowbitdb")
conn = psycopg2.connect(DATABASE_URL)

# Groq API setup (you can also replace openai with groq SDK if preferred)
openai.api_key = os.getenv("GROQ_API_KEY")

class QueryRequest(BaseModel):
    prompt: str

@app.post("/query")
async def query_data(req: QueryRequest):
    prompt = req.prompt

    # --- Step 1: Generate SQL from natural language ---
    try:
        completion = openai.ChatCompletion.create(
            model="mixtral-8x7b-32768",  # or another Groq model
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a data analyst AI. Convert the user's question into a valid SQL query "
                        "that runs on PostgreSQL using the invoices, vendors, customers, line_items, and payments tables."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
        )
        sql_query = completion.choices[0].message["content"].strip()
    except Exception as e:
        return {"error": f"Groq LLM failed to generate SQL: {str(e)}"}

    # --- Step 2: Execute SQL query ---
    try:
        cur = conn.cursor()
        cur.execute(sql_query)
        columns = [desc[0] for desc in cur.description]
        data = [dict(zip(columns, row)) for row in cur.fetchall()]
        cur.close()
    except Exception as e:
        return {"sql": sql_query, "error": f"SQL execution failed: {str(e)}"}

    return {"sql": sql_query, "data": data}
