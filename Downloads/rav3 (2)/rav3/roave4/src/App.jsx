import "./styles/global.css";

export default function App(){
  return (
    <div className="minimal-app">
      <header className="hero">
        <h1>Minimal Working Site</h1>
        <p>Clean, fast, and ready to extend.</p>
      </header>
      <main className="content">
        <section>
          <h2>Welcome</h2>
          <p>This is a minimal React app extracted from the project.</p>
        </section>
      </main>
      <footer className="foot">© {new Date().getFullYear()} Minimal Site</footer>
    </div>
  );
}
