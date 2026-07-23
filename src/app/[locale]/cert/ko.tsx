export default function KO(props: {
  site: { name: string; hostname: string }
}) {
  return (
    <>
      <h1>2257 공개 성명서</h1>
      <br />
      <span style={{ textDecoration: "underline" }}>소개</span>: 이 웹사이트는
      18 U.S.C. §§2257, 2257A 및/또는 28 C.F.R. §75 (&quot;섹션 2257&quot;)의
      요구사항을 준수합니다.
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>준수 콘텐츠</span>: 이
      웹사이트에 나타나거나 포함된 실제 또는 모의 성적으로 노골적인 행위의
      시각적 묘사에 등장하는 모든 모델, 배우, 여배우 및 기타 인물들은 시각적
      이미지가 제작된 시점에 18세 이상이었습니다. 섹션 2257에 의해 실제 또는
      모의 성적으로 노골적인 행위의 모든 묘사에 대해 필요한 기록들은 적절한 기록
      관리인의 파일에 보관되어 있습니다. <br />
      <br />
      <span style={{ textDecoration: "underline" }}>면제 콘텐츠</span>: 이
      웹사이트에 표시된 기타 모든 시각적 묘사들은 다음과 같은 이유로 섹션 2257의
      규정에서 면제됩니다: 1) 18 U.S.C §2256 (2)(A) (i)부터 (iv)까지에
      구체적으로 나열된 행위를 묘사하지 않음; 2) 2009년 3월 19일 이후 제작된 18
      U.S.C. §2257A에 구체적으로 나열된 행위를 묘사하지 않음; 3) 2009년 3월 19일
      이후 제작된 18 U.S.C. §2256(2)(A)(v)에 나열된 행위를 묘사하지 않음; 4)
      시각적 묘사가 1995년 7월 3일 이전에 제작됨; 또는, 5) 이 회사가 28 C.F.R.
      §75.1(c)에 정의된 용어로서 그러한 면제 이미지의 배포와 관련하여
      &quot;제작자&quot; 역할을 하지 않음.
      <br />
      <br />이 작품의 제목은: {props.site.name}
      <br />
      <br />
      연방법에 의해 유지되어야 하는, 여기에 포함된 묘사와 관련된 모든 기록들은
      다음 위치에서 기록 관리인에 의해 승인된 검사관들에게 제공될 것입니다:{" "}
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
