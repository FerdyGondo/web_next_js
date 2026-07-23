export default function ZH_HANT(props: {
  site: { name: string; hostname: string }
}) {
  return (
    <>
      <h1>2257 披露聲明</h1>
      <br />
      <span style={{ textDecoration: "underline" }}>介紹</span>: 本 網站符合 18
      U.S.C. §§2257, 2257A 和/或 28 C.F.R. §75 (&quot;第2257節&quot;) 的要求。
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>合規內容</span>:
      出現在本網站上或包含在本網站中的任何真實或模擬性明確行為的視覺描繪中
      出現的所有模特、演員、女演員和其他人員在 製作視覺圖像時均已年滿十八 (18)
      歲。第 2257節要求的所有真實或模擬性明確行為描繪的記錄
      均由適當的記錄保管人存檔。 <br />
      <br />
      <span style={{ textDecoration: "underline" }}>豁免內容</span>: 本
      網站上顯示的所有其他視覺描繪均免於 第2257節的規定，因為：1) 它們沒有描繪
      18 U.S.C §2256 (2)(A) (i) 至 (iv) 中具體列出的行為；2) 它們沒有 描繪
      2009年3月19日後製作的 18 U.S.C. §2257A 中具體列出的行為； 3) 它們沒有描繪
      2009年3月19日後製作的 18 U.S.C. §2256(2)(A)(v) 中列出的行為；4) 視覺描繪
      創建於1995年7月3日之前；或者，5) 本公司不作為
      &quot;製作者&quot;參與此類豁免圖像的傳播，該 術語在 28 C.F.R. §75.1(c)
      中有定義。
      <br />
      <br />
      本作品的標題是：{props.site.name}
      <br />
      <br />
      根據聯邦法律要求維護的與此處包含的描繪相關的所有記錄，
      將由記錄保管人在以下地點向授權檢查員提供： <br />
      101 N. Pacific Coast Hwy. #300 El Segundo, CA 90245
      <br />
      <br />
      <p className="cms-sitelink text-center">
        <a href={`https://${props.site.hostname}`}>{props.site.name}</a>
      </p>
    </>
  )
}
