export default function ZH_HANS(props: {
  site: { name: string; hostname: string }
}) {
  return (
    <>
      <h1>2257 披露声明</h1>
      <br />
      <span style={{ textDecoration: "underline" }}>介绍</span>: 本 网站符合 18
      U.S.C. §§2257, 2257A 和/或 28 C.F.R. §75 (&quot;第2257节&quot;) 的要求。
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>合规内容</span>:
      出现在本网站上或包含在本网站中的任何真实或模拟性明确行为的视觉描绘中
      出现的所有模特、演员、女演员和其他人员在 制作视觉图像时均已年满十八 (18)
      岁。第 2257节要求的所有真实或模拟性明确行为描绘的记录
      均由适当的记录保管人存档。 <br />
      <br />
      <span style={{ textDecoration: "underline" }}>豁免内容</span>: 本
      网站上显示的所有其他视觉描绘均免于 第2257节的规定，因为：1) 它们没有描绘
      18 U.S.C §2256 (2)(A) (i) 至 (iv) 中具体列出的行为；2) 它们没有 描绘
      2009年3月19日后制作的 18 U.S.C. §2257A 中具体列出的行为； 3) 它们没有描绘
      2009年3月19日后制作的 18 U.S.C. §2256(2)(A)(v) 中列出的行为；4) 视觉描绘
      创建于1995年7月3日之前；或者，5) 本公司不作为
      &quot;制作者&quot;参与此类豁免图像的传播，该 术语在 28 C.F.R. §75.1(c)
      中有定义。
      <br />
      <br />
      本作品的标题是：{props.site.name}
      <br />
      <br />
      根据联邦法律要求维护的与此处包含的描绘相关的所有记录，
      将由记录保管人在以下地点向授权检查员提供： <br />
      101 N. Pacific Coast Hwy. #300 El Segundo, CA 90245
      <br />
      <br />
      <p className="cms-sitelink text-center">
        <a href={`https://${props.site.hostname}`}>{props.site.name}</a>
      </p>
    </>
  )
}
