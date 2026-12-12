// CSS の決まり（docs/rules/test.md 2章）。npm run check が流す
// 色・角の丸み・文字の大きさ・画面の幅の段階は、globals.css の変数と lib/breakpoints.ts の値からだけ選ぶ
const demos = "app/**/_components/demo/**/*.css";

const config = {
  rules: {
    // 文字の大きさは rem で決める。ブラウザの文字の大きさの設定に従わせる
    "declaration-property-unit-disallowed-list": { "font-size": ["px"], "/^--text-/": ["px"] },
    // 画面の幅の段階は lib/breakpoints.ts の 390・672・1056 だけ
    "media-feature-name-value-allowed-list": {
      "max-width": ["389px", "671px", "1055px"],
      "min-width": ["390px", "672px", "1056px"],
    },
  },
  overrides: [
    {
      files: ["app/**/*.css"],
      rules: {
        "declaration-property-value-allowed-list": {
          "/^border(-[a-z]+)*-radius$/": ["/^((var\\(--radius-(sm|md|lg|full)\\)|0)(\\s+|$))+$/"],
        },
        // 色は globals.css の変数で書く。マスクの形に使う色は、色として見せないので除く
        "declaration-property-value-disallowed-list": {
          "/^(?!(-webkit-)?mask(-image)?$)/": ["/#[0-9a-fA-F]{3,8}\\b/", "/\\b(rgba?|hsla?|oklch)\\(/"],
        },
        "declaration-no-important": true,
        "selector-disallowed-list": ["/^\\.page\\s+[.:#\\w]/"],
      },
    },
    {
      // デモの中は、画面の中の画面を描くので、色と角の丸みを自分で持ってよい
      files: [demos],
      rules: {
        "declaration-property-value-allowed-list": null,
        "declaration-property-value-disallowed-list": null,
        "declaration-no-important": null,
        "selector-disallowed-list": null,
      },
    },
    {
      // 色の変数を決める場所
      files: ["app/globals.css"],
      rules: { "declaration-property-value-disallowed-list": null },
    },
  ],
};

export default config;
