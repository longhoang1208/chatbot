

const inputEl = document.getElementById("usr-inp");
const txtContainerEl = document.getElementById("txt-container");
let prevId = null;


function createChatBubble(text, className) {
  const newBubble = document.createElement('p');
  newBubble.className = className;
  newBubble.textContent = text;
  txtContainerEl.append(newBubble);
}


inputEl.addEventListener("keydown", async (event) => {
  if (event.key !== "Enter" || event.isComposing || inputEl.disabled) return;

  const text = inputEl.value.trim();
  if (!text) return;
  createChatBubble(text, "usr");

  console.log(text);

  inputEl.value = "";
  inputEl.disabled = true;

  try {
    let url = "https://longhoang1208-chatbot.vercel.app/response?user_input=" + encodeURIComponent(text);
    if (prevId) url += "&prev_id=" + encodeURIComponent(prevId);
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Error! Status: ${response.status}`)
    }

    const data = await response.json();
    prevId = data.id;
    outputText = data.response;

    createChatBubble(outputText, "bot");
    console.log(data);
  
  } catch (error) {
    console.error("Failed to fetch data: ", error.message);
  
  } finally {
    inputEl.disabled = false;
    inputEl.focus();
  }
})