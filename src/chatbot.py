from dotenv import load_dotenv
from google import genai
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


load_dotenv()
client = genai.Client()

class Configuration:
    prev_id = None
    model = "gemini-3.5-flash-lite"

CFG = Configuration()


def get_reponse(user_input: str):
    try:
        reply = client.interactions.create(
            model=CFG.model,
            input=user_input,
            previous_interaction_id=CFG.prev_id
        )

    except Exception as error:
        return str(error)

    CFG.prev_id = reply.id
    return reply.output_text


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],    # On personal device testing only
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get('/')
def read_root():
    return {"message": "API is working"}

@app.get('/response')
def read_response(user_input: str):
    response = get_reponse(user_input)
    return {"response": response}
