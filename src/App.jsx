import React, { useEffect, useRef, useState } from "react";

export default function App() {
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const [audioSrc, setAudioSrc] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [guessHistory, setGuessHistory] = useState([]);
  const audioRef = useRef(null);

  // Load catalog and pick a random song
  const loadRandomSong = async () => {
    try {
      const res = await fetch("/server/data/catalog.json");
      if (!res.ok) throw new Error("catalog not found");
      const catalogData = await res.json();
      setCatalog(catalogData);
      if (!catalogData.tracks || Object.keys(catalogData.tracks).length === 0) {
        setMessage("No tracks in catalog.json");
        return;
      }
      const trackKeys = Object.keys(catalogData.tracks);
      const pickKey = trackKeys[Math.floor(Math.random() * trackKeys.length)];
      const pick = catalogData.tracks[pickKey];
      setAudioSrc(`/Shortened/${pick.context.source}`);
      setCurrentSong(pick);
      setMessage("");
    } catch (err) {
      setMessage("Could not load catalog.");
      console.error(err);
    }
  };

  useEffect(() => {
    loadRandomSong();
  }, []);

  const runCriticalTest = (data) => {
    console.log("--- Starting Critical Path Test ---");

    // 1. Verify Catalog Load
    if (!data || Object.keys(data).length === 0) throw new Error("CRITICAL: Catalog failed to load.");

    // 2. Test Random Selection & Data Integrity
    const trackKeys = Object.keys(data);
    const randomKey = trackKeys[Math.floor(Math.random() * trackKeys.length)];
    const randomTrack = data[randomKey];
    const requiredFields = ['title', 'artist'];

    requiredFields.forEach(field => {
      if (!randomTrack[field]) console.error(`MISSING DATA: Track ${randomTrack.id} has no ${field}`);
    });

    if (!randomTrack.context || !randomTrack.context.source) {
      console.error(`MISSING DATA: Track ${randomTrack.id} has no context.source`);
    }

    // 3. Audio Source Check
    const testAudio = new Audio();
    testAudio.src = `/Shortened/${randomTrack.context.source}`;
    console.log(`TEST: Audio source set to: ${testAudio.src}`);

    console.log("--- Test Complete: Critical Path is Clear ---");
  };

  const handleRunTest = () => {
    if (!catalog || !catalog.tracks) {
      setMessage("Catalog not loaded yet.");
      return;
    }
    try {
      runCriticalTest(catalog.tracks);
      setMessage("Critical path test completed. Check console for details.");
    } catch (err) {
      setMessage(`Test failed: ${err.message}`);
      console.error(err);
    }
  };

  const handleConfirm = () => {
    if (!guess.trim()) {
      setMessage("Please enter a guess first.");
      return;
    }
    if (!catalog || !currentSong) {
      setMessage("Catalog not loaded yet.");
      return;
    }
    const titles = Object.values(catalog.tracks).map(track => track.title.toLowerCase());
    const guessLower = guess.trim().toLowerCase();
    if (!titles.includes(guessLower)) {
      setMessage("Invalid guess. Please enter a valid song title from the catalog.");
      return;
    }
    // Find the guessed song
    const guessedSong = Object.values(catalog.tracks).find(track => track.title.toLowerCase() === guessLower);
    // Compare fields
    const matches = {
      title: guessedSong.title.toLowerCase() === currentSong.title.toLowerCase(),
      artist: guessedSong.artist.toLowerCase() === currentSong.artist.toLowerCase(),
      anime: guessedSong.context.anime.toLowerCase() === currentSong.context.anime.toLowerCase(),
      release_year: {
        match: guessedSong.context.release_year === currentSong.context.release_year,
        hint: guessedSong.context.release_year > currentSong.context.release_year ? '↓' : guessedSong.context.release_year < currentSong.context.release_year ? '↑' : '',
      },
    };
    // Add to history
    const newGuess = {
      song: guessedSong,
      matches,
    };
    setGuessHistory(prev => [...prev, newGuess]);
    // Check win condition
    if (matches.title && matches.artist && matches.anime && matches.release_year.match) {
      setMessage("Correct! Well done. Loading new song...");
      setGuessHistory([]); // Reset history for new song
      setTimeout(() => loadRandomSong(), 2000);
    } else {
      setMessage("Incorrect. Try again.");
    }
    setGuess("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-600 to-sky-500 flex items-center justify-center p-6">
      <div className="bg-white/90 rounded-lg p-8 shadow-xl w-full max-w-lg">
        <h1 className="text-3xl font-extrabold mb-4 text-center">AniSongdle</h1>

        <div className="mb-4">
          <div className="flex items-center gap-3">
            <button
              className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              onClick={() => audioRef.current && audioRef.current.play()}
            >
              Play
            </button>
            <button
              className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
              onClick={() => audioRef.current && audioRef.current.pause()}
            >
              Pause
            </button>
            <button
              className="ml-auto px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              onClick={loadRandomSong}
            >
              New random song
            </button>
            <button
              className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              onClick={handleRunTest}
            >
              Run Test
            </button>
          </div>
          <div className="mt-4">
            {audioSrc ? (
              <audio ref={audioRef} src={audioSrc} controls className="w-full" />
            ) : (
              <div className="text-sm text-gray-500">Loading song...</div>
            )}
          </div>
        </div>

        <div className="mb-2">
          <input
            className="w-full border rounded px-3 py-2 mb-3"
            placeholder="Type your guess (song title)"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
          />
          <button
            className="w-full bg-indigo-700 text-white rounded py-2 hover:bg-indigo-800"
            onClick={handleConfirm}
          >
            Confirm Guess
          </button>
        </div>

        {message && (
          <div className="mt-4 p-3 rounded bg-gray-100 text-gray-800">{message}</div>
        )}

        {guessHistory.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">Guess History</h3>
            <div className="mb-2 p-2 border rounded flex gap-2 font-semibold text-gray-700">
              <div className="p-1">Title</div>
              <div className="p-1">Artist</div>
              <div className="p-1">Anime</div>
              <div className="p-1">Year</div>
            </div>
            {guessHistory.map((guess, index) => (
              <div key={index} className="mb-2 p-2 border rounded flex gap-2">
                <div className={`p-1 border-2 ${guess.matches.title ? 'border-green-500' : 'border-red-500'}`}>{guess.song.title}</div>
                <div className={`p-1 border-2 ${guess.matches.artist ? 'border-green-500' : 'border-red-500'}`}>{guess.song.artist}</div>
                <div className={`p-1 border-2 ${guess.matches.anime ? 'border-green-500' : 'border-red-500'}`}>{guess.song.context.anime}</div>
                <div className={`p-1 border-2 ${guess.matches.release_year.match ? 'border-green-500' : 'border-red-500'}`}>
                  {guess.song.context.release_year} {guess.matches.release_year.hint}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
