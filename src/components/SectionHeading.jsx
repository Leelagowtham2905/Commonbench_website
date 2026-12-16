export default function SectionHeading({ prefix, boxed, suffix, subtitle }) {
  return (
    <div className="section-heading">
      <h2 className="section-heading__title">
        {prefix && <span>{prefix}</span>}
        <span className="section-heading__box">{boxed}</span>
        {suffix && <span>{suffix}</span>}
      </h2>
      {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
    </div>
  );
}
