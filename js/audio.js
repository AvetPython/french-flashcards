// Speech synthesis and optional A/B shadowing recorder (reference audio, then learner recording).
(() => {
  let recorder = null;
  let stream = null;
  let chunks = [];
  let recordingUrl = null;
  let recordingBlob = null;
  let activeUtterance = null;
  let onStatus = () => {};

  function availableVoices() {
    if (!("speechSynthesis" in window)) return [];
    return window.speechSynthesis.getVoices();
  }

  function speak(text, slow = false, callback = () => {}) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      callback("Your browser does not support speech synthesis. Try a recent version of Chrome, Edge or Safari.", false);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = String(text || "").replace(/\s*\/\s*/g, " ou ").replace(/‿/g, " ").trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = availableVoices();
    const frenchVoice = voices.find(voice => voice.lang && voice.lang.toLowerCase() === "fr-fr") ||
      voices.find(voice => voice.lang && voice.lang.toLowerCase().startsWith("fr"));
    utterance.lang = "fr-FR";
    if (frenchVoice) utterance.voice = frenchVoice;
    utterance.rate = slow ? 0.72 : 1;
    utterance.pitch = 1;
    activeUtterance = utterance;
    callback(frenchVoice ? `Playing with ${frenchVoice.name} (${frenchVoice.lang}).` : "No French voice is listed; asking the browser's speech engine to use fr-FR.", true);
    utterance.onend = () => { activeUtterance = null; callback("Playback finished.", false); };
    utterance.onerror = event => {
      activeUtterance = null;
      callback(`Audio could not be played (${event.error || "speech error"}).`, false);
    };
    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    activeUtterance = null;
  }

  function cleanupStream() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
  }

  async function startRecording(statusCallback = () => {}) {
    onStatus = statusCallback;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      statusCallback("Recording is not supported in this browser. Use a recent browser on HTTPS or localhost.", false);
      return false;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      const options = {};
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) options.mimeType = "audio/webm;codecs=opus";
      recorder = new MediaRecorder(stream, options);
      recorder.addEventListener("dataavailable", event => { if (event.data && event.data.size) chunks.push(event.data); });
      recorder.addEventListener("stop", () => {
        recordingBlob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (recordingUrl) URL.revokeObjectURL(recordingUrl);
        recordingUrl = URL.createObjectURL(recordingBlob);
        cleanupStream();
        onStatus("Recording saved in this tab. Play it back to compare with the reference.", false);
        document.dispatchEvent(new CustomEvent("shadowing-recorded"));
      });
      recorder.start();
      statusCallback("Recording… say the word or sentence now.", true);
      return true;
    } catch (error) {
      cleanupStream();
      const message = error && error.name === "NotAllowedError" ? "Microphone permission was denied. Allow microphone access in your browser settings." : `Could not start recording: ${error.message || "unknown error"}.`;
      statusCallback(message, false);
      return false;
    }
  }

  function stopRecording(statusCallback = () => {}) {
    onStatus = statusCallback;
    if (!recorder || recorder.state === "inactive") {
      statusCallback("There is no active recording.", false);
      return false;
    }
    recorder.stop();
    statusCallback("Finishing your recording…", true);
    return true;
  }

  function playRecording(statusCallback = () => {}) {
    if (!recordingUrl) {
      statusCallback("Record your voice first.", false);
      return false;
    }
    const audio = new Audio(recordingUrl);
    audio.onended = () => statusCallback("Your recording has finished.", false);
    audio.onerror = () => statusCallback("The recording could not be played in this browser.", false);
    audio.play().then(() => statusCallback("Playing your recording…", true)).catch(error => statusCallback(`Playback failed: ${error.message}`, false));
    return true;
  }

  window.AudioFeature = { speak, stop, startRecording, stopRecording, playRecording };
})();
