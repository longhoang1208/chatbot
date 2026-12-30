from dotenv import load_dotenv
from google import genai
from fastapi import FastAPI
from fastapi.responses import RedirectResponse


load_dotenv()
client = genai.Client()
model = "gemini-3.5-flash-lite"


def get_reponse(user_input: str, prev_id: str | None = None):
    try:
        reply = client.interactions.create(
            model=model,
            input=user_input,
            previous_interaction_id=prev_id
        )

    except Exception as error:
        return str(error)

    prev_id = reply.id
    return {reply.output_text}


app = FastAPI()

@app.get('/')
def read_root():
    return RedirectResponse("../index.html")

@app.get('/response')
def read_response(user_input: str, prev_id: str | None = None):
    try:
        reply = client.interactions.create(
            model=model,
            input=user_input,
            previous_interaction_id=prev_id
        )

    except Exception as error:
        return str(error)

    response = reply.output_text
    return {"response": response, "id": reply.id}
