import "./Button.css";

export default function Button({
  children,
  variant = "primary",
  type = "button",
  icon: Icon,
  fullWidth = false,
  className = "",
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        "btn",
        `btn--${variant}`,
        fullWidth ? "btn--full" : "",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {Icon && (
        <Icon size={20} aria-hidden="true" />
      )}
      {children}
    </button>
  );
}