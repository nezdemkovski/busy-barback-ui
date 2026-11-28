import { HintKey, keyHint } from "@ui/key-hint";

export default () => [
  ...keyHint({ keyName: HintKey.start, label: "play", x: 4, y: 1, key: "a" }),
  ...keyHint({ keyName: HintKey.ok, label: "open", x: 4, y: 9, key: "b" }),
];
