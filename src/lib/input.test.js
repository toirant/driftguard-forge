import { test } from "node:test";
import assert from "node:assert/strict";
import { inputValue } from "./input.js";

test("inputValue reads text from a UI Kit change event", () => {
  assert.equal(inputValue({ target: { value: "Confirmed in design review" } }), "Confirmed in design review");
});

test("inputValue keeps an empty string so the field can be cleared", () => {
  assert.equal(inputValue({ target: { value: "" } }), "");
});

test("inputValue passes plain strings through", () => {
  assert.equal(inputValue("abc"), "abc");
});

test("inputValue never returns an object", () => {
  assert.equal(inputValue({}), "");
  assert.equal(inputValue(undefined), "");
  assert.equal(inputValue({ target: { value: { nested: 1 } } }), "");
});
