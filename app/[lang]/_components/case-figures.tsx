import Image from "next/image";
import type { ReactNode } from "react";
import library from "@/public/images/hontabi/library.png";
import map from "@/public/images/hontabi/map.png";
import gathering from "@/public/images/hontabi/gathering.jpg";
import { MergeIcon, PersonIcon, ScanIcon, AreaIcon } from "./icons";

// 事例の詳細のページに置く図（docs/decisions/0043）。経歴書の図を、このサイトの見た目で描き直したもの。
// 帳票や画面の中身は説明用のイメージで、お客さんの実物ではない。実物の画面は、ほんたびだけ

function Arrow({ dir = "right" }: { dir?: "right" | "down" }) {
  return <span className={`fig-arrow fig-arrow-${dir}`} aria-hidden="true" />;
}

function DocumentReading() {
  return (
    <figure className="fig">
      <div className="fig-ocr">
        <div className="fig-paper" aria-label="帳票の画像の例">
          <p className="fig-paper-h">請求書</p>
          <p>株式会社サンプル商事 御中</p>
          <p className="fig-paper-r">請求日 2026/10/31</p>
          <p className="fig-paper-total">合計金額 ¥128,700</p>
          <p>作業費A　1　90,000</p>
          <p>作業費B　3　27,000</p>
          <p>支払期限 2026/11/30</p>
        </div>
        <Arrow />
        <div className="fig-stack">
          <div className="fig-node">
            <p className="fig-node-h">
              <ScanIcon size={20} />
              OCR
            </p>
            <p>文字とその位置を、確信度を付けて読む</p>
          </div>
          <p className="fig-parallel">並行して読む</p>
          <div className="fig-node fig-node-accent">
            <p className="fig-node-h">
              <AreaIcon area="生成 AI" size={20} />
              生成 AI
            </p>
            <p>どこに何の項目があるかを読む</p>
          </div>
        </div>
        <Arrow />
        <div className="fig-node fig-node-line">
          <p className="fig-node-h">
            <MergeIcon size={20} />
            突合
          </p>
          <p>独自のアルゴリズムで照らし合わせ、値を確定する</p>
        </div>
        <Arrow />
        <table className="fig-table">
          <caption>取り出した項目</caption>
          <tbody>
            <tr>
              <th scope="row">請求元</th>
              <td>サンプル商事</td>
            </tr>
            <tr>
              <th scope="row">請求日</th>
              <td>2026-10-31</td>
            </tr>
            <tr>
              <th scope="row">合計</th>
              <td>128,700</td>
            </tr>
            <tr>
              <th scope="row">支払期限</th>
              <td>2026-11-30</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="fig-team">
        <span className="fig-team-icons" aria-hidden="true">
          <span className="fig-team-lead">
            <PersonIcon size={22} />
          </span>
          <PersonIcon size={22} />
          <PersonIcon size={22} />
          <PersonIcon size={22} />
        </span>
        <p>PM と、外国籍のエンジニア3名のチームで開発</p>
      </div>
      <figcaption>帳票と値は、説明用のイメージです</figcaption>
    </figure>
  );
}

function Hontabi() {
  const flow = ["方針・承認・出荷の判断（私）", "実装とテスト（AI エージェント）", "lint・テスト・CI", "Vercel で公開"];
  return (
    <figure className="fig">
      <div className="fig-hontabi">
        <ol className="fig-steps">
          {flow.map((step, i) => (
            <li key={step}>
              {step}
              {i < flow.length - 1 ? <Arrow dir="down" /> : null}
            </li>
          ))}
        </ol>
        <Arrow />
        <div className="fig-shots">
          <figure className="screen">
            <Image src={library} alt="ほんたびの画面。参加者が読みたい本の一覧" sizes="(max-width: 860px) 40vw, 200px" />
            <figcaption>読みたい本と読んだ本を、みんなで見られる</figcaption>
          </figure>
          <figure className="screen">
            <Image src={map} alt="ほんたびの画面。会で使う書店やカフェの地図" sizes="(max-width: 860px) 40vw, 200px" />
            <figcaption>会で使う書店やカフェを、地図で探せる</figcaption>
          </figure>
        </div>
      </div>
      <figure className="photo">
        <Image src={gathering} alt="本と旅人の読書会の参加者が、本を手に集まった写真" sizes="(max-width: 860px) 100vw, 640px" />
        <figcaption>アプリが回している読書会「本と旅人」</figcaption>
      </figure>
    </figure>
  );
}

// まだ図の無い事例は、図を置かない
const figures: Record<string, () => ReactNode> = {
  "document-reading": DocumentReading,
  hontabi: Hontabi,
};

export function CaseFigure({ slug }: { slug: string }) {
  const Figure = figures[slug];
  return Figure ? <Figure /> : null;
}

export const hasFigure = (slug: string) => slug in figures;
