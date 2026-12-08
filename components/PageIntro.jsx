export default function PageIntro({ label, title, note, children, aside }) {
  return (
    <header className={`site-intro${aside ? " site-intro--media" : ""}`}>
      <div className="container site-intro__inner">
        <div>
          <h1>{title}</h1>
          {children && <p className="site-intro__lead">{children}</p>}
        </div>
        {aside || ((note || label) && <p className="site-intro__note">{note || label}</p>)}
      </div>
    </header>
  );
}
