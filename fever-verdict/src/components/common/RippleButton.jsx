import { useRef } from "react";

export default function RippleButton({
  onClick,
  disabled = false,
  className = "",
  children,
  rippleColor = "rgba(255,255,255,0.3)",
  onMouseDown,
  type = "button",
}) {
  const buttonRef = useRef(null);

  function handleClick(event) {
    const button = buttonRef.current;

    if (!button || disabled) {
      return;
    }

    const buttonBounds = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple-effect";
    ripple.style.left = event.clientX - buttonBounds.left + "px";
    ripple.style.top = event.clientY - buttonBounds.top + "px";
    ripple.style.backgroundColor = rippleColor;
    button.appendChild(ripple);

    window.setTimeout(() => {
      ripple.remove();
    }, 600);

    onClick?.();
  }

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={handleClick}
      disabled={disabled}
      onMouseDown={onMouseDown}
      className={"relative overflow-hidden " + className}
    >
      {children}
    </button>
  );
}
