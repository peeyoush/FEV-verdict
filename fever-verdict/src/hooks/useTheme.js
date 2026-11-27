import { useState } from "react";

export function useTheme() {
  const [dark, setDark] = useState(true);

  function toggleTheme() {
    setDark((currentTheme) => !currentTheme);
  }

  return { dark, toggleTheme };
}
