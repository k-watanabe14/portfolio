import "react";

// style に CSS の変数（--i など）を、型を外さずに渡せるようにする
declare module "react" {
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}
