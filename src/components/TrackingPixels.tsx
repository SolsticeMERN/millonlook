"use client";

import React from "react";
import Script from "next/script";
import { useStore } from "@/context/StoreContext";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function TrackingPixels() {
  const { siteSettings } = useStore();

  const pixelId = /^\d{8,24}$/.test((siteSettings.meta_pixel_id || "").trim())
    ? siteSettings.meta_pixel_id.trim()
    : "";

  const gaId = /^(G|GT|AW)-[A-Z0-9]{4,20}$/i.test(
    (siteSettings.ga_measurement_id || "").trim()
  )
    ? siteSettings.ga_measurement_id.trim()
    : "";

  return (
    <>
      {pixelId && (
        <Script id="millonlook-meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="millonlook-ga4" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}
          </Script>
        </>
      )}
    </>
  );
}
