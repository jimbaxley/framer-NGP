import * as React from "react";
import { addPropertyControls, ControlType } from "framer";

type Props = {
  host: string;
  marketSource: string;
  fullWidth: boolean;
  fullHeight: boolean;
  iframeHeight: number;
  showMemorialOption: boolean;
  memorialLabel: string;
  memorialSuffix: string;
  memorialFontSize: number;
  memorialAlignment: "left" | "center" | "right";
  memorialBorderRadius: number;
  memorialBackground: string;
  memorialFontFamily: string;
};

export default function NGPDonateEmbed(props: Props) {
  const {
    host,
    marketSource,
    fullWidth,
    fullHeight,
    iframeHeight,
    showMemorialOption,
    memorialLabel,
    memorialSuffix,
    memorialFontSize,
    memorialAlignment,
    memorialBorderRadius,
    memorialBackground,
    memorialFontFamily,
  } = props;

  const [inMemory, setInMemory] = React.useState(false);

  const effectiveMarketSource = inMemory
    ? `${marketSource}${memorialSuffix}`
    : marketSource;

  const normalizedHost = React.useMemo(() => {
    if (!host) return "";
    if (!effectiveMarketSource) return host;
    const separator = host.includes("?") ? "&" : "?";
    return `${host}${separator}ms=${encodeURIComponent(effectiveMarketSource)}`;
  }, [host, effectiveMarketSource]);

  return (
    <div style={{ width: fullWidth ? "100%" : "auto", height: fullHeight ? "100%" : `${iframeHeight}px`, display: "flex", flexDirection: "column" }}>
      {showMemorialOption && (
        <label
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: memorialAlignment === "center" ? "center" : memorialAlignment === "right" ? "flex-end" : "flex-start",
            gap: "8px",
            padding: "12px",
            cursor: "pointer",
            fontSize: `${memorialFontSize}px`,
            fontFamily: memorialFontFamily,
            userSelect: "none",
            borderRadius: `${memorialBorderRadius}px`,
            backgroundColor: memorialBackground,
          }}
        >
          <input
            type="checkbox"
            checked={inMemory}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInMemory(e.target.checked)}
            style={{ width: "16px", height: "16px", cursor: "pointer", flexShrink: 0 }}
          />
          {memorialLabel}
        </label>
      )}
      <iframe
        src={normalizedHost}
        style={{
          width: "100%",
          flex: 1,
          border: "none",
        }}
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
        allowFullScreen
      />
    </div>
  );
}

NGPDonateEmbed.defaultProps = {
  host: "https://secure.ngpvan.com/_rVElkf_AkKyZklTH_JI1A2",
  marketSource: "",
  fullWidth: true,
  fullHeight: true,
  iframeHeight: 900,
  showMemorialOption: false,
  memorialLabel: "I would like to dedicate this gift in Memory of Amanda Briggs",
  memorialSuffix: "-briggs",
  memorialFontSize: 14,
  memorialAlignment: "left",
  memorialBorderRadius: 0,
  memorialBackground: "transparent",
  memorialFontFamily: "inherit",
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
  showMemorialOption: {
    title: "Show Memorial Checkbox",
    type: ControlType.Boolean,
  },
  memorialLabel: {
    title: "Memorial Label",
    type: ControlType.String,
    hidden: (props: Props) => !props.showMemorialOption,
  },
  memorialSuffix: {
    title: "Memorial MS Suffix",
    type: ControlType.String,
    description: "Appended to Market Source when checkbox is checked (e.g. \"-briggs\")",
    hidden: (props: Props) => !props.showMemorialOption,
  },
  memorialFontSize: {
    title: "Font Size",
    type: ControlType.Number,
    min: 10,
    max: 32,
    step: 1,
    displayStepper: true,
    hidden: (props: Props) => !props.showMemorialOption,
  },
  memorialAlignment: {
    title: "Alignment",
    type: ControlType.Enum,
    options: ["left", "center", "right"],
    optionTitles: ["Left", "Center", "Right"],
    hidden: (props: Props) => !props.showMemorialOption,
  },
  memorialBorderRadius: {
    title: "Corner Radius",
    type: ControlType.Number,
    min: 0,
    max: 50,
    step: 1,
    displayStepper: true,
    hidden: (props: Props) => !props.showMemorialOption,
  },
  memorialBackground: {
    title: "Background",
    type: ControlType.Color,
    hidden: (props: Props) => !props.showMemorialOption,
  },
  memorialFontFamily: {
    title: "Font",
    type: ControlType.Enum,
    options: [
      "inherit",
      "Inter, sans-serif",
      "Montserrat, sans-serif",
      "Georgia, serif",
      "Merriweather, serif",
      "Lato, sans-serif",
      "Open Sans, sans-serif",
      "Roboto, sans-serif",
    ],
    optionTitles: [
      "Inherit",
      "Inter",
      "Montserrat",
      "Georgia",
      "Merriweather",
      "Lato",
      "Open Sans",
      "Roboto",
    ],
    hidden: (props: Props) => !props.showMemorialOption,
  },
});