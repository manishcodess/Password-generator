import React, {
  useCallback,
  useEffect,
  useState,
  createContext,
  useContext,
} from "react";
import ReactDOM from "react-dom/client";

const ThemeContext = createContext({ theme: "dark", toggleTheme: () => {} });

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") || "dark";
    } catch (e) {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function PasswordGenerator() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(12);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(false);
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    let chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (useNumbers) chars += "0123456789";
    if (useSymbols) chars += "!@#$%^&*()-_=+[]{};:,.<>/?`~";
    let pass = "";
    for (let i = 0; i < length; i++) {
      pass += chars[Math.floor(Math.random() * chars.length)];
    }
    setPassword(pass);
  }, [length, useNumbers, useSymbols]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (e) {
      console.error(e);
    }
  };

  const strengthScore = () => {
    let score = 0;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (useNumbers) score++;
    if (useSymbols) score++;
    return score; // 0..4
  };

  const strengthText = ["Very weak", "Weak", "Okay", "Strong", "Very strong"];
  const score = strengthScore();
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <div className="app">
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <h1 className="title">Password Generator</h1>
          <div>
            <button
              className="btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>

        <div className="password-row">
          <input
            className="password-field"
            readOnly
            value={password}
            aria-label="Generated password"
          />
          <div className="actions">
            <button className="btn" onClick={generatePassword}>
              Regenerate
            </button>
            <button className="btn primary" onClick={copyToClipboard}>
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        <div className="controls">
          <label className="range-label">
            Length: <strong>{length}</strong>
          </label>
          <input
            type="range"
            min={5}
            max={20}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />

          <div className="checkboxes">
            <label>
              <input
                type="checkbox"
                checked={useNumbers}
                onChange={() => setUseNumbers(!useNumbers)}
              />{" "}
              Include numbers
            </label>
            <label>
              <input
                type="checkbox"
                checked={useSymbols}
                onChange={() => setUseSymbols(!useSymbols)}
              />{" "}
              Include symbols
            </label>
          </div>

          <div className="strength">
            <div
              className={`meter s-${score}`}
              style={{ "--score": score }}
              aria-hidden
            ></div>
            <div className="strength-label">{strengthText[score]}</div>
          </div>
        </div>

        <footer className="foot">Built with React</footer>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <PasswordGenerator />
  </ThemeProvider>,
);
