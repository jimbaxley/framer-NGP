import * as React from "react";
import { addPropertyControls, ControlType } from "framer";

type Props = {
  host: string;
  marketSource: string;
  fullWidth: boolean;
  fullHeight: boolean;
  iframeHeight: number;
};

export default function NGPDonateEmbed(props: Props) {
  const {
    host,
    marketSource,
    fullWidth,
    fullHeight,
    iframeHeight,
  } = props;

  const normalizedHost = React.useMemo(() => {
    if (!host) return "";
    if (!marketSource) return host;
    const separator = host.includes("?") ? "&" : "?";
    return `${host}${separator}ms=${encodeURIComponent(marketSource)}`;
  }, [host, marketSource]);

  return (
    <iframe
      src={normalizedHost}
      style={{
        width: fullWidth ? "100%" : "auto",
        height: fullHeight ? "100%" : `${iframeHeight}px`,
        border: "none",
      }}
      loading="lazy"
      referrerPolicy="no-referrer"
      sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
      allowFullScreen
    />
  );
}

NGPDonateEmbed.defaultProps = {
  host: "https://secure.ngpvan.com/_rVElkf_AkKyZklTH_JI1A2",
  marketSource: "",
  fullWidth: true,
  fullHeight: true,
  iframeHeight: 900,
};

addPropertyControls(NGPDonateEmbed, {
  host: { title: "Host URL", type: ControlType.String },
  marketSource: { title: "Market Source", type: ControlType.String },
  fullWidth: { title: "Full Width", type: ControlType.Boolean },
  fullHeight: { title: "Full Height", type: ControlType.Boolean },
  iframeHeight: {
    title: "Iframe Height",
    type: ControlType.Number,
    min: 300,
    step: 50,
  },
});