export default function EN(props: {
  site: { name: string; hostname: string }
}) {
  return (
    <>
      <h1>2257 Disclosure Statement</h1>
      <br />
      <span style={{ textDecoration: "underline" }}>Introduction</span>: This
      Website complies with the requirements of 18 U.S.C. §§2257, 2257A and/or
      28 C.F.R. §75 (&quot;Section 2257&quot;).
      <br />
      <br />
      <span style={{ textDecoration: "underline" }}>Compliant Content</span>:
      All models, actors, actresses, and other persons that appear in any visual
      portrayal of actual or simulated sexually explicit conduct appearing on,
      or otherwise contained in, this Website were over the age of eighteen (18)
      years at the time the visual image was produced. Records required for all
      depictions of actual or simulated sexually explicit conduct by Section
      2257 are on file with the appropriate Records Custodian. <br />
      <br />
      <span style={{ textDecoration: "underline" }}>Exempt Content</span>: All
      other visual depictions displayed on this Website are exempt from the
      provision of Section 2257 because: 1) they do not portray conduct as
      specifically listed in 18 U.S.C §2256 (2)(A) (i) through (iv); 2) they do
      not portray conduct as specifically listed in 18 U.S.C. §2257A produced
      after March 19, 2009; 3) they do not portray conduct listed in 18 U.S.C.
      §2256(2)(A)(v) produced after March 19, 2009; 4) the visual depictions
      were created prior to July 3, 1995; or, 5) this Company does not act as a
      “producer” with respect to the dissemination of such exempt images as that
      term is defined in 28 C.F.R. §75.1(c).
      <br />
      <br />
      The title of this work is: {props.site.name}
      <br />
      <br />
      All records associated with depictions contained herein, required to be
      maintained by federal law, will be made available to authorized inspectors
      by the Records Custodian at the following location: <br />
      101 N. Pacific Coast Hwy. #300 El Segundo, CA 90245
      <br />
      <br />
      <p className="cms-sitelink text-center">
        <a href={`https://${props.site.hostname}`}>{props.site.name}</a>
      </p>
    </>
  )
}
