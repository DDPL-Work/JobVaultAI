/**
 * Renders single-line truncated text with a native HTML `title` attribute
 * so hovering displays the full content in the browser's standard tooltip.
 */
export default function TruncatedText({
  as: Tag = "span",
  text,
  children,
  className = "",
  onMouseEnter,
  ...props
}) {
  const content = text ?? children;
  const titleText =
    content !== null && content !== undefined && String(content).trim() !== ""
      ? String(content)
      : undefined;

  const handleMouseEnter = (e) => {
    const el = e.currentTarget;
    if (titleText && el.scrollWidth > el.clientWidth + 1) {
      el.setAttribute("title", titleText);
    } else {
      el.removeAttribute("title");
    }
    onMouseEnter?.(e);
  };

  return (
    <Tag onMouseEnter={handleMouseEnter} className={className} {...props}>
      {content}
    </Tag>
  );
}
