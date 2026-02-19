"""
CIME — Carbon Intelligence & Monetization Engine
Streamlit Deployment Wrapper

This app reads the existing HTML/CSS/JS files, inlines them into
a single self-contained HTML document, and renders the full
interactive dashboard inside Streamlit using st.components.v1.html().
"""

import streamlit as st
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# ——— Page Configuration ———
st.set_page_config(
    page_title="CIME — Carbon Intelligence & Monetization Engine",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# ——— Hide Streamlit chrome for a clean, full-screen app feel ———
st.markdown(
    """
    <style>
        /* Hide hamburger menu, header, and footer */
        #MainMenu {visibility: hidden;}
        header {visibility: hidden;}
        footer {visibility: hidden;}
        
        /* Remove default padding so the app fills the viewport */
        .block-container {
            padding-top: 0 !important;
            padding-bottom: 0 !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
            max-width: 100% !important;
        }
        
        /* Remove the top gap */
        .stApp > header {
            display: none;
        }
        
        /* Make iframe fill width */
        iframe {
            width: 100% !important;
            border: none !important;
        }
    </style>
    """,
    unsafe_allow_html=True,
)


def load_cime_dashboard():
    """
    Load and inline all assets (CSS, JS) into a single HTML string.
    Injects the Gemini API key from environment variables.
    """
    base_dir = os.path.dirname(os.path.abspath(__file__))

    # Read CSS
    css_path = os.path.join(base_dir, "index.css")
    with open(css_path, "r", encoding="utf-8") as f:
        css_content = f.read()

    # Read JS
    js_path = os.path.join(base_dir, "app.js")
    with open(js_path, "r", encoding="utf-8") as f:
        js_content = f.read()

    # Read HTML
    html_path = os.path.join(base_dir, "index.html")
    with open(html_path, "r", encoding="utf-8") as f:
        html_content = f.read()

    # ——— Inline CSS: replace <link rel="stylesheet" href="index.css"> ———
    html_content = html_content.replace(
        '<link rel="stylesheet" href="index.css">',
        f"<style>\n{css_content}\n</style>",
    )

    # ——— Inject API key from .env before the main JS ———
    gemini_key = os.getenv("GEMINI_API_KEY", "")
    api_key_script = f"<script>window.__GEMINI_API_KEY__ = '{gemini_key}';</script>"

    # ——— Inline JS: replace <script src="app.js"></script> ———
    html_content = html_content.replace(
        '<script src="app.js"></script>',
        f"{api_key_script}\n<script>\n{js_content}\n</script>",
    )

    return html_content


# ——— Render the dashboard ———
dashboard_html = load_cime_dashboard()

# Render with generous height so the full dashboard is visible
# without internal scrollbars fighting Streamlit's own scroll.
st.components.v1.html(dashboard_html, height=12500, scrolling=True)
