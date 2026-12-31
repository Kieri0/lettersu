"""Run with python -m streamlit run app.py."""
import streamlit as st

from story import render_story

st.set_page_config(page_title="A Year of Us", page_icon="💌", layout="wide")
st.html("""
<style>
    [data-testid="stHeader"] { display: none }
    [data-testid="stMainBlockContainer"] { padding: 0 }
    iframe[title="A Year of Us"] {
        position: fixed !important;
        inset: 0;
        width: 100% !important;
        height: 100vh !important;
        height: 100dvh !important;
        border: 0;
        z-index: 10;
    }
</style>
""")
try:
    page = render_story()
except (ValueError, OSError) as error:
    st.error(f"Please check your story files. {error}")
else:
    st.iframe(page, height="stretch", alt="A Year of Us")
