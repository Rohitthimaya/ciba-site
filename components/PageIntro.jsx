import Contours from "@/components/Contours";

export default function PageIntro({ label, title, note, children, aside }) {
  return (
    <header className={`site-intro${aside ? " site-intro--media" : ""}`}>
      <Contours />
      <div className="container site-intro__inner">
        <div>
          <p className="site-label"><span aria-hidden="true" /> {label}</p>
          <h1>{title}</h1>
          {children && <p className="site-intro__lead">{children}</p>}
        </div>
        {aside || (note && <p className="site-intro__note">{note}</p>)}
      </div>
    </header>
  );
}
