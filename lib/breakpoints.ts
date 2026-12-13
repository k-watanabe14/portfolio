// 画面の幅の段階と本文の幅。CSS の @media と同じ値を JS でも使う。値は app/globals.css と同じにする（tests/unit/css.test.ts）
export const breakpoints = { sm: 390, md: 672, lg: 1056 } as const;

export const content = 1120;
