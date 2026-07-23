export default function JA(props: {
  site: { name: string; hostname: string }
}) {
  return (
    <>
      <h1>2257開示声明</h1>
      <br />
      <span style={{ textDecoration: "underline" }}>はじめに</span>:
      本ウェブサイトは18 U.S.C. §§2257、2257A および/または 28 C.F.R. §75
      (&quot;セクション2257&quot;) の要件に準拠しています。
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>準拠コンテンツ</span>:
      本ウェブサイトに表示される、または本ウェブサイトに含まれる実際の、または模擬された性的に露骨な行為の視覚的描写に現れるすべてのモデル、俳優、女優、およびその他の人物は、視覚的イメージが制作された時点で18歳以上でした。セクション2257による実際の、または模擬された性的に露骨な行為のすべての描写に必要な記録は、適切な記録管理人のファイルにあります。
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>免除コンテンツ</span>:
      本ウェブサイトに表示されるその他のすべての視覚的描写は、以下の理由によりセクション2257の規定から免除されています：1)
      18 U.S.C §2256 (2)(A) (i) から (iv)
      に具体的にリストされた行為を描写していない；2)
      2009年3月19日以降に制作された18 U.S.C.
      §2257Aに具体的にリストされた行為を描写していない；3)
      2009年3月19日以降に制作された18 U.S.C.
      §2256(2)(A)(v)にリストされた行為を描写していない；4)
      視覚的描写が1995年7月3日より前に作成された；または、5) 本会社が28 C.F.R.
      §75.1(c)に定義されるように、そのような免除画像の配布に関して「制作者」として行動していない。
      <br />
      <br />
      この作品のタイトルは：{props.site.name}
      <br />
      <br />
      連邦法により維持が必要な、ここに含まれる描写に関連するすべての記録は、以下の場所で記録管理人により認可された検査官に提供されます：
      <br />
      101 N. Pacific Coast Hwy. #300 El Segundo, CA 90245
      <br />
      <br />
      <p className="cms-sitelink text-center">
        <a href={`https://${props.site.hostname}`}>{props.site.name}</a>
      </p>
    </>
  )
}
