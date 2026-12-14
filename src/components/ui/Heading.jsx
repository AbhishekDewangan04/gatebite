export default function Heading({ children, as: Tag = "h1", dot = true, className = "", style }) {
  return (
    <Tag style={style} className={`font-display uppercase leading-none tracking-[-0.005em] text-ink ${className}`}>
      {children}
      {dot ? (
        <span aria-hidden="true" className="text-flag">
          .
        </span>
      ) : null}
    </Tag>
  );
}