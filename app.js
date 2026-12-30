

const inputEl = document.getElementById("usr-inp");

inputEl.addEventListener("keydown", async (event) => {
  if (event.key !== "Enter" || event.isComposing || inputEl.disabled) return;

  const text = inputEl.value.trim();
  if (!text) return;

  console.log(text);

  inputEl.value = "";
  inputEl.disabled = true;

  try {
    const url = "http://127.0.0.1:8000/response?user_input=" + encodeURIComponent(text);
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Error! Status: ${response.status}`)
    }

    const data = await response.json();
    console.log(data)
  
  } catch (error) {
    console.error("Failed to fetch data: ", error.message);
  
  } finally {
    inputEl.disabled = false;
    inputEl.focus();
  }
})