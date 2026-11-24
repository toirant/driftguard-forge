// UI Kit Textfield/TextArea onChange passes a change event, not a string.
// Normalize to the typed text so controlled inputs never hold an object.
export function inputValue(eventOrValue) {
  if (typeof eventOrValue === "string") return eventOrValue;
  const value = eventOrValue?.target?.value;
  return typeof value === "string" ? value : "";
}
