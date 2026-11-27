import { useCallback, useState } from "react";
import { MAX_HISTORY_ITEMS } from "../constants/appConstants";

export function useHistory() {
  const [history, setHistory] = useState([]);

  const addHistoryItem = useCallback((item) => {
    setHistory((currentHistory) => [
      item,
      ...currentHistory.slice(0, MAX_HISTORY_ITEMS - 1),
    ]);
  }, []);

  return { history, addHistoryItem };
}
