const STATS = [
  ["2012", "Year established"],
  ["80+", "Companies supported"],
  ["250+", "Entrepreneurs mentored one to one"],
  ["150+", "Jobs created"],
  ["$42M", "New revenue"],
  ["$8.8M", "New investment"],
];

export default function Stats() {
  return (
    <section className="home-block home-impact" aria-labelledby="home-impact-title">
      <div className="container">
        <p className="home-label"><span aria-hidden="true" /> Our impact</p>
        <h2 id="home-impact-title">Growth you can see.</h2>
        <dl className="home-impact__grid">
          {STATS.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
