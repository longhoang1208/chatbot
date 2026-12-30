from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client()
prev_id = None
model="gemini-3.5-flash-lite"

while True:
    user_input = str(input("\nYou: ")).strip()

    if user_input.lower() == "quit":
        break
    if not user_input:
        continue

    try:
        reply = client.interactions.create(
            model=model,
            input=user_input,
            previous_interaction_id=prev_id
        )

    except Exception as error:
        print(f"Error: {error}")
        continue

    prev_id = reply.id
    print(f'Bot: {reply.output_text}')