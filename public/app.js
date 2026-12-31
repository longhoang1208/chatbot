

const inputEl = document.getElementById("usr-inp");
let prevId = null;

inputEl.addEventListener("keydown", async (event) => {
  if (event.key !== "Enter" || event.isComposing || inputEl.disabled) return;

  const text = inputEl.value.trim();
  if (!text) return;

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
    prevId = data.id
    console.log(data)
  
  } catch (error) {
    console.error("Failed to fetch data: ", error.message);
  
  } finally {
    inputEl.disabled = false;
    inputEl.focus();
  }
})