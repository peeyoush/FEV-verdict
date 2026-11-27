export default function HighlightedText({ text, keywords }) {
  const wordsAndSpaces = text.split(/(\s+)/);

  return (
    <>
      {wordsAndSpaces.map((word, index) => {
        const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, "");
        const isMatchedKeyword = keywords.has(cleanWord);

        return (
          <span
            key={index}
            className={
              isMatchedKeyword
                ? "text-blue-400 font-semibold bg-blue-500/10 rounded px-0.5"
                : ""
            }
          >
            {word}
          </span>
        );
      })}
    </>
  );
}
