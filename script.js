const form = document.getElementById("sentence");
const responseArea = document.getElementById("response");

async function sendPrompt(event) {
    event.preventDefault();

    const modelRequest = {
        model: 'qwen2.5:1.5b',
        prompt: document.getElementById('prompt').value,
        stream: false
    }

    const response = fetch("http://192.168.0.7:11434/api/generate", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(modelRequest)
    }).then(r => {
        if (r.ok) {
            return r.json();
        }

        throw new Error(`Error while fetching: ${r.status} ${r.statusText}`);
    })
    .catch(e => console.log(`Error while fetching: ${e.message}`))

    const result = await response;

    console.log(result.response);

    responseArea.innerHTML = `${result.response}`;
}

form.addEventListener('submit', sendPrompt);