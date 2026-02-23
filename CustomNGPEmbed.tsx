import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Props = {
    url?: string
    height: number
}

export function CustomNGPEmbed(props: Props) {
    const { url, height } = props
    const [src, setSrc] = React.useState<string>("")
    const srcRef = React.useRef<string>("")

    const updateSrc = (newUrl: string) => {
        if (!newUrl) return
        if (srcRef.current !== newUrl) {
            srcRef.current = newUrl
            setSrc(newUrl)
        }
    }

    React.useEffect(() => {
        const win = window as any

        // Helper to merge merch data into a base URL
        const MERCH_STORAGE_KEY = "merchOrder"
        const applyMerchToUrl = (base: string, merch: any) => {
            try {
                const u = new URL(base)
                const p = u.searchParams
                if (merch.firstName) p.set("fn", merch.firstName)
                if (merch.lastName) p.set("ln", merch.lastName)
                if (merch.email) p.set("em", merch.email)
                if (merch.amount) p.set("am", String(merch.amount))
                if (merch.orderId) p.set("ms", merch.orderId)
                updateSrc(u.toString())
            } catch {}
        }

        // 1) If explicit url prop provided, start from that
        if (url && url.length > 0) {
            updateSrc(url)
        }

        // 2) If global ngpCheckoutUrl exists, use it as a base
        if (win.ngpCheckoutUrl && typeof win.ngpCheckoutUrl === "string") {
            updateSrc(win.ngpCheckoutUrl)
        }

        // 3) Read stored merch order (if any) and apply immediately
        try {
            const raw = sessionStorage.getItem(MERCH_STORAGE_KEY)
            if (raw) {
                const merch = JSON.parse(raw)
                const base = url || win.ngpCheckoutUrl || "https://secure.ngpvan.com/c2-FlrXAK0-WOamN2VeEaw2"
                applyMerchToUrl(base, merch)
            }
        } catch {}

        // 4) Listen for live updates from the merch page
        const onMerch = (ev: Event) => {
            try {
                const merch = (ev as CustomEvent).detail
                const base = url || win.ngpCheckoutUrl || "https://secure.ngpvan.com/c2-FlrXAK0-WOamN2VeEaw2"
                applyMerchToUrl(base, merch)
            } catch {}
        }

        window.addEventListener("merchOrder:updated", onMerch)

        // 5) Polling fallback for window.ngpCheckoutUrl changes (infrequent)
        const interval = setInterval(() => {
            try {
                if (win.ngpCheckoutUrl && typeof win.ngpCheckoutUrl === "string") {
                    updateSrc(win.ngpCheckoutUrl)
                }
            } catch {}
        }, 1500)

        return () => {
            clearInterval(interval)
            window.removeEventListener("merchOrder:updated", onMerch)
        }
    }, [url])

    const hasSrc = !!src

    return (
        <div
            style={{
                width: "100%",
                height: hasSrc ? height : 0, // intrinsic size: 0 before submit, expands after
                overflow: "hidden",
                border: "none",
                display: "block",
                transition: "height 0.25s ease",
            }}
        >
            {hasSrc && (
                <iframe
                    src={src}
                    style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                        display: "block",
                    }}
                    loading="lazy"
                />
            )}
        </div>
    )
}

addPropertyControls(CustomNGPEmbed, {
    url: {
        type: ControlType.String,
        title: "URL",
    },
    height: {
        type: ControlType.Number,
        title: "Height",
        defaultValue: 1000,
        min: 200,
        max: 2000,
    },
})
