import { Component } from "react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        console.error("[ErrorBoundary]", error, info?.componentStack);
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div
                    style={{
                        minHeight: "100vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "24px",
                        background: "var(--bg, #0f172a)",
                        color: "var(--text-primary, #f8fafc)",
                    }}
                >
                    <div
                        style={{
                            maxWidth: "420px",
                            width: "100%",
                            padding: "28px",
                            borderRadius: "16px",
                            background: "var(--surface, #1e293b)",
                            border: "1px solid var(--border, #334155)",
                            textAlign: "center",
                        }}
                    >
                        <h2 style={{ marginTop: 0, marginBottom: "10px" }}>
                            Something went wrong
                        </h2>
                        <p
                            style={{
                                marginTop: 0,
                                marginBottom: "20px",
                                color: "var(--text-muted, #94a3b8)",
                                fontSize: "14px",
                            }}
                        >
                            An unexpected error occurred. Reload the page to continue.
                        </p>
                        <button
                            type="button"
                            onClick={this.handleReload}
                            style={{
                                padding: "10px 20px",
                                borderRadius: "10px",
                                border: "none",
                                background: "var(--primary)",
                                color: "#ffffff",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            Reload page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
