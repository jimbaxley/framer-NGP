import { addPropertyControls, ControlType } from "framer"
import { useEffect, useRef } from "react"

interface NGPFormProps {
    formUrl: string
    hideTitle?: boolean
    fastactionEndpoint?: string
}

/**
 * NGP/EveryAction Form Component
 *
 * Renders an NGP form directly on the page following EveryAction's standard embed pattern.
 * Includes Montserrat font and hides form title/description via custom CSS.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function NGPFormComponent({
    formUrl,
    hideTitle = true,
    fastactionEndpoint = "https://fastaction.ngpvan.com",
}: NGPFormProps) {
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!formUrl || !formUrl.trim()) {
            return
        }

        // Load Montserrat font
        if (!document.querySelector('link[href*="Montserrat"]')) {
            const fontLink = document.createElement("link")
            fontLink.href =
                "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap"
            fontLink.rel = "stylesheet"
            document.head.appendChild(fontLink)
        }

        // Load at.min.css
        if (!document.querySelector('link[href*="at.min.css"]')) {
            const styleLink = document.createElement("link")
            styleLink.rel = "stylesheet"
            styleLink.href =
                "https://static.everyaction.com/ea-actiontag/at.min.css"
            document.head.appendChild(styleLink)
        }

        // Load custom CSS
        const customCssUrl =
            "https://nvlupin.blob.core.windows.net/designs/CustomStylesheet_59b9b6652237f4d3f99e4a4fd4ff8226a80b0c8492a2499f229bb760a7026c18.css"
        if (!document.querySelector(`link[href="${customCssUrl}"]`)) {
            const customStyleLink = document.createElement("link")
            customStyleLink.rel = "stylesheet"
            customStyleLink.href = customCssUrl
            document.head.appendChild(customStyleLink)
        }

        // Add custom CSS to hide title/description and apply Montserrat font
        if (!document.querySelector("#ngp-form-custom-styles")) {
            const style = document.createElement("style")
            style.id = "ngp-form-custom-styles"
            style.textContent = `
                /* Hide form title and description */
                ${hideTitle ? `
                .ngp-form h2,
                .ngp-form .form-title,
                .ngp-form .form-description,
                .ngp-form .at-title,
                .ngp-form header.at-title,
                .ea-form h2,
                .ea-form .form-title,
                .ea-form .form-description,
                .ngp-form header.at-markup,
                .ngp-form header.HeaderHtml,
                .ngp-form .at-markup.HeaderHtml {
                    display: none !important;
                }
                ` : ''}
                
                /* Apply Montserrat font to all form elements */
                .ngp-form,
                .ngp-form *,
                .ngp-form input,
                .ngp-form select,
                .ngp-form textarea,
                .ngp-form button,
                .ngp-form label {
                    font-family: Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
                }
            `
            document.head.appendChild(style)
        }

        // Function to initialize the form
        let retryCount = 0
        const maxRetries = 5

        const initializeForm = () => {
            const win = window as any

            // Check if nvtag exists and has methods
            if (win.nvtag) {
                // Check if this specific element has already been processed AND has content
                const alreadyProcessed =
                    containerRef.current?.classList.contains("at") &&
                    containerRef.current?.children.length > 0

                if (alreadyProcessed) {
                    return
                }

                // Force manual instantiation (don't rely on process())
                if (containerRef.current && win.nvtag.NVTagView && win.jQuery) {
                    try {
                        const view = new win.nvtag.NVTagView({
                            el: containerRef.current,
                        })

                        // Don't add to nvtag.tags if it's already there
                        if (
                            !win.nvtag.tags.find(
                                (t: any) => t.el === containerRef.current
                            )
                        ) {
                            win.nvtag.tags.push(view)
                        }

                        return // Success!
                    } catch (e) {
                        // Fallback to process() if manual creation failed
                        if (typeof win.nvtag.process === "function") {
                            try {
                                win.nvtag.process()
                            } catch (e) {
                                // Silent fail
                            }
                        }
                    }
                }
            }

            retryCount++
            if (retryCount < maxRetries) {
                setTimeout(initializeForm, 500)
            }
        }

        // Load at.js script - always in the current document context
        const existingScript = document.querySelector('script[src*="at.js"]')

        if (!existingScript) {
            const script = document.createElement("script")
            script.src = "https://static.everyaction.com/ea-actiontag/at.js"
            script.type = "text/javascript"
            script.crossOrigin = "anonymous"
            script.onload = () => {
                setTimeout(initializeForm, 1000)
            }
            document.head.appendChild(script)
        } else {
            // Remove existing script to force fresh initialization
            existingScript.remove()

            // Also remove the nvtag object to force clean reload
            const win = window as any
            if (win.nvtag) {
                delete win.nvtag
            }

            // Reload the script
            const script = document.createElement("script")
            script.src = "https://static.everyaction.com/ea-actiontag/at.js"
            script.type = "text/javascript"
            script.crossOrigin = "anonymous"
            script.onload = () => {
                setTimeout(initializeForm, 1000)
            }
            document.head.appendChild(script)
        }

        // Cleanup function
        return () => {
            // Clean up the form if needed
            if (containerRef.current) {
                containerRef.current.innerHTML = ""
            }
        }
    }, [formUrl, hideTitle])

    return (
        <div
            ref={containerRef}
            className="ngp-form"
            data-form-url={formUrl}
            data-custom-css="https://nvlupin.blob.core.windows.net/designs/CustomStylesheet_59b9b6652237f4d3f99e4a4fd4ff8226a80b0c8492a2499f229bb760a7026c18.css"
            data-fastaction-endpoint={fastactionEndpoint}
            data-inline-errors="true"
            data-fastaction-nologin="false"
            data-mobile-autofocus="false"
            style={{
                width: "100%",
                height: "100%",
                fontFamily:
                    "Montserrat, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
            }}
        />
    )
}

// Property controls for Framer
addPropertyControls(NGPFormComponent, {
    formUrl: {
        type: ControlType.String,
        title: "Form URL",
        description:
            "The full NGP/EveryAction form URL (starts with https://secure.ngpvan.com/v1/Forms/...)",
        defaultValue: "",
        displayTextArea: true,
    },
    fastactionEndpoint: {
        type: ControlType.String,
        title: "FastAction Endpoint",
        description: "Override FastAction base URL (use a proxy if needed)",
        defaultValue: "https://fastaction.ngpvan.com",
        displayTextArea: false,
    },
    hideTitle: {
        type: ControlType.Boolean,
        title: "Hide Title",
        description: "Hide the form title and description from NGP",
        defaultValue: true,
    },
})
