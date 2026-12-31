# For Lara

Tap the wax-sealed envelope beneath **For Lara** to start the story and “Alexandra” by Reality Club. Tap the track title to pause or resume it.

Five passages from Kerbie’s letter sit beside the photos on laptops and below them on portrait phones. The matching close-ups share one page. The full letter follows the last photo.

Swipe through the photos or use the on-screen controls or keyboard arrows. Tap a photo in the album to enlarge it. Scroll the letter vertically or select **Read on**. **Finish** reveals “Will you spend your 2027 with me?”

The No button dodges the pointer or a tap and Yes grows for 15 seconds. Only choosing Yes starts the fireworks and New Year greeting. No answer is stored or sent. **Back** returns to the letter. **Start again** on the greeting resets the story and music.

The stars and light drift on each page, moving to the margins for the letter. With reduced motion enabled, the background and fireworks are still and Yes grows in steps.

## Personal files

- [letter.txt](letter.txt) contains all 13 paragraphs. The signature comes from [story.toml](story.toml).
- [story.toml](story.toml) controls the names, photo order, excerpts and image descriptions. Edit each `excerpt` separately if you change the text in the letter. Surround a phrase with `*asterisks*` to italicize it.
- [index.html](index.html) contains the question. To change the two small prints above it, edit the photo numbers `[1, 6]` in [main.js](main.js).
- [photos/](photos/) holds the six numbered photos. Each memory shows one or two complete photos without date labels.
- [assets/alexandra.mp3](assets/alexandra.mp3) is the local music track. It plays once and can be played again.

## Preview

The standalone HTML contains all your personal content. It opens directly in a browser and works offline. After editing the source, run `python story.py` to generate a fresh `preview.html`.

To run the site locally from the original folder in PowerShell, use the prepared environment.

```powershell
.\.venv\Scripts\python.exe -m streamlit run app.py
```

For a fresh installation use Python 3.11 or later.

```sh
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

## Streamlit Community Cloud

1. Put the unpacked ZIP contents in a private GitHub repository with `app.py` at the root. Include the folders `.streamlit`, `assets` and `photos`.
2. In [Community Cloud](https://share.streamlit.io/), choose **Create app**, select that repository and branch and choose `app.py`. Set the **App URL** to an available name ending in `.streamlit.app`. See [Streamlit deployment](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy).
3. Confirm the app is private. Anyone with access receives the letter, pictures and audio. Inviting a viewer sends an email, so time it with the surprise. See [Streamlit sharing](https://docs.streamlit.io/deploy/streamlit-community-cloud/share-your-app).
4. Test on your chosen device before midnight. The standalone copy works as an offline backup.

The fonts are Cormorant Garamond and DM Sans. Their Open Font Licenses are in the assets folder. The music and personal photos are separate from those licenses.
