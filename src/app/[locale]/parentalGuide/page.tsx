import { getSiteDetail } from "@/app/lib/whitelabel"

export default async function ParentalGuide(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const site = {
    name: "DXLIVE",
    hostname: "www.dxlive.com",
  }
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    site.name = whitelabel.site.name
    site.hostname = whitelabel.site.hostname
  }

  return (
    <div className="p-5">
      <div className="max-w-4xl p-5 md:p-10 mx-auto">
        <h1 className="text-xl font-bold mb-5">Parental Guide</h1>
        <dl className="mb-10">
          <dt className="text-lg font-semibold mb-2">About this site</dt>
          <dd>
            This site contains (sexually explicit) content inappropriate for
            those under the age of 18. If you have children under the age of 18
            who use a computer, it is strongly recommended that you limit access
            to your browser, or use parental control/filter software to protect
            your child from accessing inappropriate content online. Parental
            Control settings are available in most internet browsers. Please
            refer to your device manual / internet browser help page to set
            these up.
          </dd>
        </dl>
        <dl className="mb-10">
          <dt className="text-lg font-semibold mb-2">About Filter Software</dt>
          <dd>
            <p className="mb-4">
              By using filter software to protect your children from harmful
              material found online, you have the ability to restrict your child
              from viewing specific sites containing such material.
            </p>
            <p className="mb-4">
              Internet filter software gives you the ability to control content
              displayed, block websites and set up passwords. Included in most
              software is a list of inappropriate sites for children which is
              updated automatically or can be through the manufacturers&apos;
              website. Filtering software doesn&apos;t just block access to
              adult-oriented content; you can configure your software to filter
              content pertaining to such topics as tobacco, drugs, alcohol,
              violence, or racism as well.
            </p>
            <p className="mb-4">
              Many filter software allow you the flexibility to create different
              levels of security and filtering options based on the age of user.
              Some programs can block personal information (i.e. phone numbers,
              addresses) from being sent on your computer, which is a great way
              to protect your children from the recent increase of online
              predators.
            </p>
            <p className="mb-4">
              It is important to understand that by installing filtering
              software does not guarantee that your child won&apos;t be exposed
              to inappropriate material. As new websites appear everyday it is
              important that you keep the software you use up-to-date. It is
              recommended that you educate yourself and take advantage of how
              your internet browser works in order to monitor and protect your
              children from sites they have and may visit.
            </p>
            <p className="mb-4">
              Using filter software will also assist you in installing the
              commercial software on your computer, as well as joining other
              filtering services offered by your provider. In addition to that,
              some ISPs (Internet Service Providers, the companies that let your
              modem connect to the Internet) provide content filtering as part
              of their basic service. For additional information, please contact
              your software maker or internet service provider.
              <br />
              <a href="http://www.cybersitter.com" target="_blank">
                http://www.cybersitter.com
              </a>
              <br />
              <a href="http://www.cyberpatrol.com" target="_blank">
                http://www.cyberpatrol.com
              </a>
              <br />
              <a href="http://www.netnanny.com" target="_blank">
                http://www.netnanny.com
              </a>
            </p>
            <p>
              Furthermore, it is advised that guardians who share a computer
              with children under the age of 18 refrain from storing any
              personal user ID or password on the machine.
            </p>
          </dd>
        </dl>
        <dl>
          <dt className="text-lg font-semibold mb-2">Disclaimer</dt>
          <dd>
            <p>
              Please note that this notification page is being provided to you
              as a courtesy of DTI services, Inc. and cannot be held responsible
              for failure to read the information on this page or any
              third-party software which malfunctions allowing the contents of
              this site to be viewed.
            </p>
          </dd>
        </dl>
      </div>
    </div>
  )
}
