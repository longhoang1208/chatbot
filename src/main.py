import os
from dotenv import load_dotenv
from google import genai
from fastapi import FastAPI
from fastapi import HTTPException
from fastapi.responses import RedirectResponse


load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
client  = genai.Client(api_key=api_key)
model   = "gemini-3.5-flash-lite"


app = FastAPI()

@app.get('/')
def read_root():
    return {"message: hello world"}

@app.get('/response')
def read_response(user_input: str, prev_id: str | None = None):
    try:
        reply = client.interactions.create(
            model=model,
            input=user_input,
            previous_interaction_id=prev_id
        )

    except Exception as error:
        print(f"Gemini error: {error}")
        raise HTTPException(status_code=502, detail="Can not call Gemini API")

    return {"response": reply.output_text, "id": reply.id}
