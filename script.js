// --------------------------------------------
// AUTO DETECT DISTRICT (works locally + online)
// --------------------------------------------
async function detectDistrict() {
  const subtitle = document.getElementById("subtitle");
  subtitle.textContent = "Detecting your district...";

  if (!navigator.geolocation) {
    subtitle.textContent = "Geolocation not supported by your browser.";
    return;
  }

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=en`
      );
      const data = await res.json();
      const district =
        data.address.city ||
        data.address.town ||
        data.address.village ||
        data.address.county ||
        "Unknown District";
      subtitle.textContent = `Your district: ${district}`;
      window.detectedDistrict = district;
    } catch (error) {
      subtitle.textContent = "Unable to detect district.";
      console.error("Reverse geocoding error:", error);
    }
  });
}

// --------------------------------------------
// PIE CHART
// --------------------------------------------
const chartOptions = {
  series: [65, 25, 10],
  chart: { type: "pie", width: 340 },
  labels: ["Employed Workers", "Unemployed Workers", "Women Workers"],
  colors: ["#3f51b5", "#03a9f4", "#4caf50"],
  legend: { position: "right" },
};
const chart = new ApexCharts(document.querySelector("#chart"), chartOptions);
chart.render();

// --------------------------------------------
// SPEECH FEATURE (English + Hindi)
// --------------------------------------------
const speakButton = document.getElementById("speakButton");
let currentLanguage = "en";

function setLanguage(lang) {
  currentLanguage = lang;
  toggleLanguage(lang); // update UI text too
}

function getVoice(langCode) {
  const voices = window.speechSynthesis.getVoices();
  if (langCode === "hi-IN") {
    return voices.find(v => v.lang === "hi-IN") || voices.find(v => v.lang.startsWith("hi")) || voices[0];
  } else {
    return voices.find(v => v.lang === "en-IN") || voices.find(v => v.lang.startsWith("en")) || voices[0];
  }
}

speakButton.addEventListener("click", () => {
  const synth = window.speechSynthesis;
  if (!synth) return alert("Speech not supported in this browser.");
  const district = window.detectedDistrict || "your district";
  const employed = 65, unemployed = 25, women = 10;

  const text = currentLanguage === "hi"
    ? `आपके जिले ${district} में मनरेगा के तहत ${employed} प्रतिशत लोग कार्यरत हैं, ${unemployed} प्रतिशत बेरोजगार हैं और ${women} प्रतिशत महिलाएं हैं।`
    : `In ${district}, ${employed}% people are employed under MGNREGA, ${unemployed}% are unemployed, and ${women}% are women workers.`;

  const u = new SpeechSynthesisUtterance(text);
  u.lang = currentLanguage === "hi" ? "hi-IN" : "en-IN";
  u.voice = getVoice(u.lang);
  u.rate = 1;
  synth.cancel();
  synth.speak(u);
});

speechSynthesis.onvoiceschanged = () => {};

// --------------------------------------------
// SIMPLE LANGUAGE TOGGLER (updates UI text)
// --------------------------------------------
function toggleLanguage(lang) {
  const elements = {
    title: document.getElementById("title"),
    langQuestion: document.getElementById("langQuestion"),
    speakButton: document.getElementById("speakButton"),
    subtitle: document.getElementById("subtitle"),
  };

  if (lang === "hi") {
    elements.title.textContent = "महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम";
    elements.langQuestion.textContent = "भाषा चुनें";
    elements.speakButton.textContent = "🔊 सारांश सुनें";
    if (elements.subtitle.textContent.startsWith("Your district"))
      elements.subtitle.textContent = "आपका जिला पहचान किया जा रहा है...";
    currentLanguage = "hi";
  } else {
    elements.title.textContent = "Mahatma Gandhi National Rural Employment Guarantee Act";
    elements.langQuestion.textContent = "Select Language / भाषा चुनें";
    elements.speakButton.textContent = "🔊 Hear Summary";
    if (elements.subtitle.textContent.startsWith("आपका जिला"))
      elements.subtitle.textContent = "Detecting your district...";
    currentLanguage = "en";
  }
}

// --------------------------------------------
// RUN ON LOAD
// --------------------------------------------
window.onload = () => {
  detectDistrict();
};
