function LaterSection({ id, label }) {
  return (
    <section id={id} aria-label={label}>
      <p>{label} — designed in a later part</p>
    </section>
  );
}

export default LaterSection;
