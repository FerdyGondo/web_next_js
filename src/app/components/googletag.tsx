import Script from "next/script"

const GATAG = process.env.GATAG as string

export function GoogleTagHead({ whitelabel }: { whitelabel: any }) {
  // whitelabel
  if (whitelabel?.site?.whitelabel) {
    const gtag = whitelabel?.site?.analytics

    // GTM
    if (gtag && gtag?.includes("GTM-")) {
      return (
        <Script id="google-analytics-head">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','${gtag}')`}
        </Script>
      )
    }

    // GA 4
    if (gtag && gtag?.includes("G-")) {
      console.log("GoogleTagHead->GA 4")
      console.log(gtag)
      return (
        <>
          <Script
            id="google-analytics-head-ga4"
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${gtag}`}
          ></Script>
          <Script id="google-analytics-head-ga4-script">
            {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments)};
              gtag('js', new Date());
              gtag('config', '${gtag}');`}
          </Script>
        </>
      )
    }
  } else {
    // Dxlive
    return (
      <Script id="google-analytics-head">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${GATAG}')`}
      </Script>
    )
  }
}

export function GoogleTagBody({ whitelabel }: { whitelabel: any }) {
  const gatag = whitelabel?.site?.analytics || null

  // whitelabel has GTM or Dxlive
  if (
    (whitelabel?.site?.whitelabel && gatag && gatag?.includes("GTM-")) ||
    !whitelabel?.site?.whitelabel
  ) {
    return (
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${gatag ? gatag : GATAG}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        ></iframe>
      </noscript>
    )
  }
}

/*
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-H8CT33ZPCH"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-H8CT33ZPCH');
</script>



<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-MPJHTG9');</script>

*/
