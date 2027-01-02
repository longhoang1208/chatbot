

const inputEl = document.getElementById("inp-box");
const txtContainerEl = document.getElementById("txt-container");

let prevId = null;
if (!prevId) txtContainerEl.style.display = "none";


function createChatBubble(text, className) {
  const newBubble = document.createElement('div');
  newBubble.className = "bubble";
  newBubble.classList.add(className);

  if (className === "bot"){
    const html = marked.parse(text, { breaks: true });
    newBubble.innerHTML = DOMPurify.sanitize(html);
  } else {
    newBubble.textContent = text;
  }
  txtContainerEl.append(newBubble);
}


async function sendText() {
  const text = inputEl.value.trim();
  if (!text) return;
  
  console.log(text);
  
  inputEl.value = "";
  inputEl.disabled = true;
  
  txtContainerEl.style.display = "flex";
  createChatBubble(text, "usr");
  txtContainerEl.scrollTop = txtContainerEl.scrollHeight;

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
    txtContainerEl.scrollTop = txtContainerEl.scrollHeight;
    // console.log(data);
  
  } catch (error) {
    console.error("Failed to fetch data: ", error.message);
  
  } finally {
    inputEl.disabled = false;
    inputEl.focus();
  }
}


inputEl.addEventListener("keydown", async (event) => {
  if (event.key !== "Enter" || event.isComposing || inputEl.disabled) return;
  sendText();
})


const chatAreaEl = document.getElementById("chat-area");
const hideChatBtnEl = document.getElementById("hide-chat");
const showChatBtnEl = document.getElementById("show-chat")

function hideChat() {
  chatAreaEl.classList.add("is-hidden");
  showChatBtnEl.classList.add("is-visible");
}

function showChat() {
  chatAreaEl.classList.remove("is-hidden");
  showChatBtnEl.classList.remove("is-visible");
}