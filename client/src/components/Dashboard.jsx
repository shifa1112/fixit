// Summary counts, calculated from the complaints this user can see
export default function Dashboard({ complaints }) {
  const count = (test) => complaints.filter(test).length;

  const stats = [
    ['Total', complaints.length],
    ['Open', count((c) => c.status === 'open')],
    ['In progress', count((c) => c.status === 'in_progress')],
    ['Resolved', count((c) => c.status === 'resolved')],
    ['High priority pending', count((c) => c.priority === 'high' && c.status !== 'resolved')],
  ];

  return (
    <section>
      <h2>Overview</h2>
      <div className="stats">
        {stats.map(([label, value]) => (
          <article key={label}>
            <h3>{value}</h3>
            <p>{label}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
