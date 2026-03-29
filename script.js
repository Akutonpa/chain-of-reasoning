async function callTutor(side, stepNum, userAnswer, chainSoFar) {
  try {
    const response = await fetch("/.netlify/functions/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        side,
        stepNum,
        userAnswer,
        chainSoFar
      })
    });

    const data = await response.json();

    // If your backend returns JSON with { verdict, message, shortStep }
    // you can pass that back to your submitStep logic
    return data;

  } catch (error) {
    console.error("Error:", error);
    // This is the part you asked about — keep it
    document.getElementById("feedback").innerText =
      "Tutor unavailable. Try again later.";
    return { verdict: "error", message: "Tutor unavailable." };
  }
}
